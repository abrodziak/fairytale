import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import logger from '../utils/logger';
import { IFairytale } from '../models/Fairytale';

export class PDFService {
  private outputDir: string;

  constructor() {
    this.outputDir = process.env.PDF_OUTPUT_DIR || './generated-pdfs';
    
    // Ensure output directory exists
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  /**
   * Generate PDF from fairytale
   */
  async generatePDF(fairytale: IFairytale): Promise<string> {
    try {
      if (!fairytale.content) {
        throw new Error('Fairytale content not generated');
      }

      const filename = `fairytale-${fairytale._id}-${Date.now()}.pdf`;
      const filepath = path.join(this.outputDir, filename);

      logger.info(`Generating PDF for fairytale ${fairytale._id}`);

      // Create PDF document - A4 landscape for better book layout
      const doc = new PDFDocument({
        size: [841.89, 595.28], // A4 landscape in points (1 point = 1/72 inch)
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50
        },
        info: {
          Title: fairytale.content.title,
          Author: 'Fairytale Generator',
          Subject: `Personalized fairytale for ${fairytale.childInfo.name}`
        }
      });

      // Pipe to file
      const stream = fs.createWriteStream(filepath);
      doc.pipe(stream);

      // Add cover page
      await this.addCoverPage(doc, fairytale);

      // Add content pages
      for (const page of fairytale.content.pages) {
        doc.addPage();
        await this.addContentPage(doc, page, fairytale.childInfo.name);
      }

      // Add back cover
      doc.addPage();
      this.addBackCover(doc, fairytale);

      // Finalize PDF
      doc.end();

      // Wait for stream to finish
      await new Promise((resolve, reject) => {
        stream.on('finish', resolve);
        stream.on('error', reject);
      });

      logger.info(`PDF generated successfully: ${filepath}`);
      return filepath;
    } catch (error: any) {
      logger.error('Error generating PDF:', error.message);
      throw new Error('Nie udało się wygenerować PDF');
    }
  }

  /**
   * Add cover page
   */
  private async addCoverPage(doc: PDFKit.PDFDocument, fairytale: IFairytale): Promise<void> {
    const { content, childInfo } = fairytale;
    
    if (!content) return;

    // Background color
    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#FFE5B4');

    // Title
    doc.fontSize(48)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text(content.title, 50, 150, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Subtitle
    doc.fontSize(24)
       .fillColor('#34495E')
       .font('Helvetica')
       .text(`Bajka dla ${childInfo.name}`, 50, 250, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Cover image if available
    if (content.pages[0]?.imageUrl) {
      try {
        const imageBuffer = await this.downloadImage(content.pages[0].imageUrl);
        const tempImagePath = path.join(this.outputDir, `temp-cover-${Date.now()}.jpg`);
        fs.writeFileSync(tempImagePath, imageBuffer);
        
        doc.image(tempImagePath, 
          (doc.page.width - 400) / 2, 
          320, 
          { width: 400, height: 400 }
        );

        // Clean up temp file
        fs.unlinkSync(tempImagePath);
      } catch (error) {
        logger.warn('Could not add cover image:', error);
      }
    }

    // Footer
    doc.fontSize(14)
       .fillColor('#7F8C8D')
       .text('Stworzone z miłością przez Fairytale Generator', 50, doc.page.height - 80, {
         width: doc.page.width - 100,
         align: 'center'
       });
  }

  /**
   * Add content page
   */
  private async addContentPage(
    doc: PDFKit.PDFDocument,
    page: any,
    childName: string
  ): Promise<void> {
    // Page number
    doc.fontSize(12)
       .fillColor('#95A5A6')
       .text(`${page.pageNumber}`, 50, 30, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Image on left side
    if (page.imageUrl) {
      try {
        const imageBuffer = await this.downloadImage(page.imageUrl);
        const tempImagePath = path.join(this.outputDir, `temp-page-${Date.now()}.jpg`);
        fs.writeFileSync(tempImagePath, imageBuffer);
        
        doc.image(tempImagePath, 50, 80, {
          width: 350,
          height: 350
        });

        // Clean up temp file
        fs.unlinkSync(tempImagePath);
      } catch (error) {
        logger.warn(`Could not add image for page ${page.pageNumber}:`, error);
        
        // Placeholder rectangle
        doc.rect(50, 80, 350, 350)
           .stroke('#E0E0E0');
      }
    }

    // Text on right side
    doc.fontSize(16)
       .fillColor('#2C3E50')
       .font('Helvetica')
       .text(page.text, 420, 100, {
         width: 350,
         align: 'left',
         lineGap: 8
       });
  }

  /**
   * Add back cover
   */
  private addBackCover(doc: PDFKit.PDFDocument, fairytale: IFairytale): void {
    // Background
    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill('#E8F4F8');

    // Message
    doc.fontSize(20)
       .fillColor('#2C3E50')
       .font('Helvetica-Bold')
       .text('Koniec bajki!', 50, 200, {
         width: doc.page.width - 100,
         align: 'center'
       });

    doc.fontSize(16)
       .fillColor('#34495E')
       .font('Helvetica')
       .text(`Mamy nadzieję, że ${fairytale.childInfo.name} pokochał tę przygodę!`, 50, 250, {
         width: doc.page.width - 100,
         align: 'center'
       });

    // Info
    doc.fontSize(12)
       .fillColor('#7F8C8D')
       .text(`Wygenerowano: ${new Date().toLocaleDateString('pl-PL')}`, 50, doc.page.height - 100, {
         width: doc.page.width - 100,
         align: 'center'
       });
  }

  /**
   * Download image from URL
   */
  private async downloadImage(url: string): Promise<Buffer> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000
      });
      return Buffer.from(response.data);
    } catch (error) {
      logger.error('Error downloading image:', error);
      throw error;
    }
  }

  /**
   * Delete PDF file
   */
  async deletePDF(filepath: string): Promise<void> {
    try {
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        logger.info(`Deleted PDF: ${filepath}`);
      }
    } catch (error) {
      logger.error('Error deleting PDF:', error);
    }
  }
}

export default new PDFService();
