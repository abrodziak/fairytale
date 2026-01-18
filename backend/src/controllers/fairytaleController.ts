import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Fairytale from '../models/Fairytale';
import aiService from '../services/aiService';
import pdfService from '../services/pdfService';
import logger from '../utils/logger';
import { FairytaleStatus, AgeGroup } from '../../shared/types';
import fs from 'fs';
import path from 'path';

/**
 * @desc    Create new fairytale
 * @route   POST /api/fairytales
 * @access  Private
 */
export const createFairytale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Parse childInfo from JSON string (FormData sends it as string)
    let childInfo = req.body.childInfo;
    if (typeof childInfo === 'string') {
      try {
        childInfo = JSON.parse(childInfo);
      } catch (e) {
        res.status(400).json({
          success: false,
          error: 'Nieprawidłowy format danych dziecka'
        });
        return;
      }
    }
    
    const files = req.files as Express.Multer.File[];

    if (!childInfo || !childInfo.name || !childInfo.age) {
      res.status(400).json({
        success: false,
        error: 'Wymagane są dane dziecka (imię i wiek)'
      });
      return;
    }

    if (!files || files.length < 2 || files.length > 5) {
      res.status(400).json({
        success: false,
        error: 'Wymagane są 2-5 zdjęć dziecka'
      });
      return;
    }

    // Determine age group
    const age = parseInt(childInfo.age);
    let ageGroup: AgeGroup;
    
    if (age >= 1 && age <= 3) {
      ageGroup = AgeGroup.TODDLER;
    } else if (age >= 4 && age <= 6) {
      ageGroup = AgeGroup.PRESCHOOL;
    } else if (age >= 7 && age <= 9) {
      ageGroup = AgeGroup.EARLY_SCHOOL;
    } else if (age >= 10 && age <= 12) {
      ageGroup = AgeGroup.PRETEEN;
    } else {
      res.status(400).json({
        success: false,
        error: 'Wiek dziecka musi być w zakresie 1-12 lat'
      });
      return;
    }

    // Store photo paths
    const photoPaths = files.map(file => file.path);

    // Create fairytale
    const fairytale = await Fairytale.create({
      userId: req.user!._id,
      childInfo: {
        ...childInfo,
        age,
        ageGroup
      },
      photos: photoPaths,
      status: FairytaleStatus.DRAFT
    });

    logger.info(`Fairytale created: ${fairytale._id} for user ${req.user!._id}`);

    res.status(201).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Create fairytale error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas tworzenia bajki'
    });
  }
};

/**
 * @desc    Get all fairytales for user
 * @route   GET /api/fairytales
 * @access  Private
 */
export const getFairytales = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const fairytales = await Fairytale.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Fairytale.countDocuments({ userId: req.user!._id });

    res.status(200).json({
      success: true,
      data: fairytales,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    logger.error('Get fairytales error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania bajek'
    });
  }
};

/**
 * @desc    Get single fairytale
 * @route   GET /api/fairytales/:id
 * @access  Private
 */
export const getFairytale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Get fairytale error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania bajki'
    });
  }
};

/**
 * @desc    Generate fairytale content
 * @route   POST /api/fairytales/:id/generate-content
 * @access  Private
 */
export const generateContent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    // Update status
    fairytale.status = FairytaleStatus.GENERATING_CONTENT;
    await fairytale.save();

    // Generate content using AI
    const content = await aiService.generateFairytaleContent(fairytale.childInfo);

    // Update fairytale with content
    fairytale.content = {
      title: content.title,
      pages: content.pages,
      totalPages: content.pages.length
    };
    fairytale.status = FairytaleStatus.READY_FOR_REVIEW;
    await fairytale.save();

    logger.info(`Content generated for fairytale ${fairytale._id}`);

    res.status(200).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Generate content error:', error);
    
    // Reset status on error
    const fairytale = await Fairytale.findById(req.params.id);
    if (fairytale) {
      fairytale.status = FairytaleStatus.DRAFT;
      await fairytale.save();
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Błąd podczas generowania treści'
    });
  }
};

/**
 * @desc    Generate fairytale images
 * @route   POST /api/fairytales/:id/generate-images
 * @access  Private
 */
export const generateImages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    if (!fairytale.content) {
      res.status(400).json({
        success: false,
        error: 'Najpierw wygeneruj treść bajki'
      });
      return;
    }

    // Update status
    fairytale.status = FairytaleStatus.GENERATING_IMAGES;
    await fairytale.save();

    // Analyze child photos
    const childDescription = await aiService.analyzeChildPhotos(fairytale.photos);

    // Generate images for each page
    for (let i = 0; i < fairytale.content.pages.length; i++) {
      const page = fairytale.content.pages[i];
      
      try {
        const imageUrl = await aiService.generateImage(
          page.imagePrompt,
          childDescription
        );
        
        page.imageUrl = imageUrl;
        page.imageHistory = [
          {
            url: imageUrl,
            prompt: page.imagePrompt,
            timestamp: new Date()
          }
        ];
      } catch (error) {
        logger.error(`Error generating image for page ${page.pageNumber}:`, error);
        // Continue with other pages
      }
    }

    fairytale.status = FairytaleStatus.READY_FOR_REVIEW;
    await fairytale.save();

    logger.info(`Images generated for fairytale ${fairytale._id}`);

    res.status(200).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Generate images error:', error);
    
    // Reset status on error
    const fairytale = await Fairytale.findById(req.params.id);
    if (fairytale) {
      fairytale.status = FairytaleStatus.READY_FOR_REVIEW;
      await fairytale.save();
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Błąd podczas generowania ilustracji'
    });
  }
};

/**
 * @desc    Regenerate single image
 * @route   PUT /api/fairytales/:id/images/:pageNumber
 * @access  Private
 */
export const regenerateImage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { newPrompt } = req.body;
    const pageNumber = parseInt(req.params.pageNumber);

    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale || !fairytale.content) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    const page = fairytale.content.pages.find(p => p.pageNumber === pageNumber);
    if (!page) {
      res.status(404).json({
        success: false,
        error: 'Strona nie znaleziona'
      });
      return;
    }

    // Analyze child photos
    const childDescription = await aiService.analyzeChildPhotos(fairytale.photos);

    // Generate new image
    const imageUrl = await aiService.generateImage(
      newPrompt || page.imagePrompt,
      childDescription
    );

    // Update page
    page.imageUrl = imageUrl;
    
    // Add to history (keep max 3)
    if (!page.imageHistory) {
      page.imageHistory = [];
    }
    page.imageHistory.unshift({
      url: imageUrl,
      prompt: newPrompt || page.imagePrompt,
      timestamp: new Date()
    });
    if (page.imageHistory.length > 3) {
      page.imageHistory = page.imageHistory.slice(0, 3);
    }

    // Update prompt if new one provided
    if (newPrompt) {
      page.imagePrompt = newPrompt;
    }

    await fairytale.save();

    logger.info(`Image regenerated for fairytale ${fairytale._id}, page ${pageNumber}`);

    res.status(200).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Regenerate image error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Błąd podczas regeneracji ilustracji'
    });
  }
};

/**
 * @desc    Update fairytale text
 * @route   PUT /api/fairytales/:id
 * @access  Private
 */
export const updateFairytale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content } = req.body;

    const fairytale = await Fairytale.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user!._id
      },
      { content },
      { new: true, runValidators: true }
    );

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: fairytale
    });
  } catch (error: any) {
    logger.error('Update fairytale error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas aktualizacji bajki'
    });
  }
};

/**
 * @desc    Generate PDF
 * @route   POST /api/fairytales/:id/generate-pdf
 * @access  Private
 */
export const generatePDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    if (!fairytale.content) {
      res.status(400).json({
        success: false,
        error: 'Bajka nie ma treści'
      });
      return;
    }

    // Generate PDF
    const pdfPath = await pdfService.generatePDF(fairytale);

    // Update fairytale with PDF URL
    fairytale.pdfUrl = pdfPath;
    fairytale.status = FairytaleStatus.PDF_GENERATED;
    await fairytale.save();

    logger.info(`PDF generated for fairytale ${fairytale._id}`);

    res.status(200).json({
      success: true,
      data: {
        pdfUrl: pdfPath,
        fairytale
      }
    });
  } catch (error: any) {
    logger.error('Generate PDF error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Błąd podczas generowania PDF'
    });
  }
};

/**
 * @desc    Download PDF
 * @route   GET /api/fairytales/:id/download
 * @access  Private
 */
export const downloadPDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale || !fairytale.pdfUrl) {
      res.status(404).json({
        success: false,
        error: 'PDF nie znaleziony'
      });
      return;
    }

    const pdfPath = fairytale.pdfUrl;
    
    if (!fs.existsSync(pdfPath)) {
      res.status(404).json({
        success: false,
        error: 'Plik PDF nie istnieje'
      });
      return;
    }

    const filename = `bajka-${fairytale.childInfo.name}-${Date.now()}.pdf`;
    
    res.download(pdfPath, filename, (err) => {
      if (err) {
        logger.error('Download error:', err);
        res.status(500).json({
          success: false,
          error: 'Błąd podczas pobierania PDF'
        });
      }
    });
  } catch (error: any) {
    logger.error('Download PDF error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas pobierania PDF'
    });
  }
};

/**
 * @desc    Delete fairytale
 * @route   DELETE /api/fairytales/:id
 * @access  Private
 */
export const deleteFairytale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const fairytale = await Fairytale.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!fairytale) {
      res.status(404).json({
        success: false,
        error: 'Bajka nie znaleziona'
      });
      return;
    }

    // Delete uploaded photos
    for (const photoPath of fairytale.photos) {
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }

    // Delete PDF if exists
    if (fairytale.pdfUrl && fs.existsSync(fairytale.pdfUrl)) {
      fs.unlinkSync(fairytale.pdfUrl);
    }

    await fairytale.deleteOne();

    logger.info(`Fairytale deleted: ${fairytale._id}`);

    res.status(200).json({
      success: true,
      message: 'Bajka została usunięta'
    });
  } catch (error: any) {
    logger.error('Delete fairytale error:', error);
    res.status(500).json({
      success: false,
      error: 'Błąd podczas usuwania bajki'
    });
  }
};
