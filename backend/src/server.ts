import express, { Application, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import utilities
import logger from './utils/logger';
import connectDB from './config/database';

// Import routes
import authRoutes from './routes/auth';
import fairytaleRoutes from './routes/fairytales';
import orderRoutes from './routes/orders';
import paymentRoutes from './routes/payments';

// Initialize express app
const app: Application = express();

// Connect to database
connectDB();

// Create necessary directories
const uploadsDir = process.env.UPLOAD_DIR || './uploads';
const pdfDir = process.env.PDF_OUTPUT_DIR || './generated-pdfs';
const logsDir = './logs';

[uploadsDir, pdfDir, logsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    logger.info(`Created directory: ${dir}`);
  }
});

// Security middleware
app.use(helmet());

// CORS configuration
const allowedOrigins = [
  'http://localhost:3000',
  'https://fairytale.codebro.pl',
  'https://www.fairytale.codebro.pl',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Zbyt wiele żądań z tego adresu IP, spróbuj ponownie później.'
});

app.use('/api/', limiter);

// Serve static files
app.use('/uploads', express.static(uploadsDir));
app.use('/pdfs', express.static(pdfDir));

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/fairytales', fairytaleRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);

// API documentation endpoint
app.get('/api', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Fairytale Generator API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        updateProfile: 'PUT /api/auth/profile',
        changePassword: 'PUT /api/auth/password'
      },
      fairytales: {
        create: 'POST /api/fairytales',
        list: 'GET /api/fairytales',
        get: 'GET /api/fairytales/:id',
        update: 'PUT /api/fairytales/:id',
        delete: 'DELETE /api/fairytales/:id',
        generateContent: 'POST /api/fairytales/:id/generate-content',
        generateImages: 'POST /api/fairytales/:id/generate-images',
        regenerateImage: 'PUT /api/fairytales/:id/images/:pageNumber',
        generatePDF: 'POST /api/fairytales/:id/generate-pdf',
        download: 'GET /api/fairytales/:id/download'
      },
      orders: {
        create: 'POST /api/orders',
        list: 'GET /api/orders',
        get: 'GET /api/orders/:id',
        checkout: 'POST /api/orders/:id/checkout',
        cancel: 'PUT /api/orders/:id/cancel',
        stats: 'GET /api/orders/stats'
      },
      payments: {
        webhook: 'POST /api/payments/webhook'
      }
    }
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint nie znaleziony'
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error('Server error:', err);

  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Błąd serwera'
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  logger.info(`API documentation available at http://localhost:${PORT}/api`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled Promise Rejection:', err);
  // Close server & exit process
  process.exit(1);
});

export default app;
