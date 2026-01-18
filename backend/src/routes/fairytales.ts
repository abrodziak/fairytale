import express from 'express';
import {
  createFairytale,
  getFairytales,
  getFairytale,
  generateContent,
  generateImages,
  regenerateImage,
  updateFairytale,
  generatePDF,
  downloadPDF,
  deleteFairytale
} from '../controllers/fairytaleController';
import { protect } from '../middleware/auth';
import upload from '../middleware/upload';

const router = express.Router();

// All routes are protected
router.use(protect);

// Fairytale CRUD
router.post('/', upload.array('photos', 5), createFairytale);
router.get('/', getFairytales);
router.get('/:id', getFairytale);
router.put('/:id', updateFairytale);
router.delete('/:id', deleteFairytale);

// Content generation
router.post('/:id/generate-content', generateContent);
router.post('/:id/generate-images', generateImages);
router.put('/:id/images/:pageNumber', regenerateImage);

// PDF generation and download
router.post('/:id/generate-pdf', generatePDF);
router.get('/:id/download', downloadPDF);

export default router;
