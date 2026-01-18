# 🏗️ Architektura Projektu

## Przegląd Systemu

```
┌─────────────────────────────────────────────────────────────┐
│                         UŻYTKOWNIK                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Pages      │  │  Components  │  │   Services   │     │
│  │              │  │              │  │              │     │
│  │ - Home       │  │ - Forms      │  │ - API Client │     │
│  │ - Dashboard  │  │ - Editor     │  │ - Auth       │     │
│  │ - Create     │  │ - Preview    │  │ - Upload     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Node.js/Express)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Controllers  │  │   Services   │  │  Middleware  │     │
│  │              │  │              │  │              │     │
│  │ - Auth       │  │ - AI         │  │ - Auth JWT   │     │
│  │ - Fairytale  │  │ - PDF        │  │ - Upload     │     │
│  │ - Order      │  │ - Payment    │  │ - Validator  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
           │                  │                  │
           ▼                  ▼                  ▼
    ┌──────────┐      ┌──────────┐      ┌──────────┐
    │ MongoDB  │      │Blackbox  │      │  Stripe  │
    │          │      │   AI     │      │          │
    │ - Users  │      │          │      │ Payments │
    │ - Tales  │      │ - Text   │      │          │
    │ - Orders │      │ - Images │      │          │
    └──────────┘      └──────────┘      └──────────┘
```

## Stack Technologiczny

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: TailwindCSS
- **Routing**: React Router v6
- **State Management**: Zustand + Context API
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js + TypeScript
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer
- **PDF Generation**: PDFKit
- **Image Processing**: Sharp
- **Validation**: Joi + Express Validator
- **Logging**: Winston + Morgan
- **Security**: Helmet, CORS, Rate Limiting

### External Services
- **AI Content**: Blackbox AI API
- **AI Images**: Blackbox AI API
- **Payments**: Stripe
- **Email**: SMTP (opcjonalnie)
- **Storage**: Local/AWS S3 (opcjonalnie)

### DevOps
- **Containerization**: Docker + Docker Compose
- **Database**: MongoDB 6
- **Cache**: Redis (opcjonalnie)
- **Reverse Proxy**: Nginx (opcjonalnie)

## Struktura Katalogów

```
fairytale-generator/
│
├── backend/                      # Backend API
│   ├── src/
│   │   ├── controllers/         # Route handlers
│   │   │   ├── authController.ts
│   │   │   ├── fairytaleController.ts
│   │   │   └── orderController.ts
│   │   │
│   │   ├── models/              # MongoDB schemas
│   │   │   ├── User.ts
│   │   │   ├── Fairytale.ts
│   │   │   └── Order.ts
│   │   │
│   │   ├── routes/              # API routes
│   │   │   ├── auth.ts
│   │   │   ├── fairytales.ts
│   │   │   ├── orders.ts
│   │   │   └── payments.ts
│   │   │
│   │   ├── services/            # Business logic
│   │   │   ├── aiService.ts     # Blackbox AI integration
│   │   │   ├── pdfService.ts    # PDF generation
│   │   │   └── paymentService.ts # Stripe integration
│   │   │
│   │   ├── middleware/          # Custom middleware
│   │   │   ├── auth.ts          # JWT verification
│   │   │   └── upload.ts        # File upload config
│   │   │
│   │   ├── utils/               # Utilities
│   │   │   └── logger.ts
│   │   │
│   │   ├── config/              # Configuration
│   │   │   └── database.ts
│   │   │
│   │   └── server.ts            # Express app setup
│   │
│   ├── uploads/                 # Temporary uploads
│   ├── generated-pdfs/          # Generated PDFs
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── frontend/                     # React application
│   ├── src/
│   │   ├── pages/               # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── CreateFairytale.tsx
│   │   │   ├── Editor.tsx
│   │   │   ├── Preview.tsx
│   │   │   ├── Checkout.tsx
│   │   │   └── Orders.tsx
│   │   │
│   │   ├── components/          # Reusable components
│   │   │   ├── FairytaleForm.tsx
│   │   │   ├── ImageEditor.tsx
│   │   │   ├── BookPreview.tsx
│   │   │   └── ...
│   │   │
│   │   ├── services/            # API calls
│   │   │   └── api.ts
│   │   │
│   │   ├── context/             # React Context
│   │   │   └── AuthContext.tsx
│   │   │
│   │   ├── utils/               # Utilities
│   │   ├── types/               # TypeScript types
│   │   ├── assets/              # Static assets
│   │   ├── App.tsx              # Main app component
│   │   ├── index.tsx            # Entry point
│   │   └── index.css            # Global styles
│   │
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── Dockerfile
│
├── shared/                       # Shared types
│   └── types/
│       └── index.ts             # Common TypeScript types
│
├── docker-compose.yml           # Docker orchestration
├── .env                         # Environment variables
├── .gitignore
├── README.md
├── INSTALLATION.md
├── QUICKSTART.md
├── TODO.md
└── ARCHITECTURE.md
```

## Flow Danych

### 1. Tworzenie Bajki

```
User Input → Frontend Form → API Request → Backend Controller
                                                    ↓
                                            Upload Photos
                                                    ↓
                                            Save to DB (Draft)
                                                    ↓
                                            AI Service
                                                    ↓
                                    Generate Content (Blackbox AI)
                                                    ↓
                                    Generate Images (Blackbox AI)
                                                    ↓
                                            Update DB
                                                    ↓
                                            Return to Frontend
                                                    ↓
                                            Display Preview
```

### 2. Edycja Ilustracji

```
User selects image → Frontend Editor → API Request
                                            ↓
                                    Backend Controller
                                            ↓
                                    AI Service (regenerate)
                                            ↓
                                    Save new version
                                            ↓
                                    Update history
                                            ↓
                                    Return new image
                                            ↓
                                    Update Frontend
```

### 3. Generowanie PDF

```
User approves → API Request → Backend Controller
                                    ↓
                            PDF Service
                                    ↓
                        Fetch all content & images
                                    ↓
                        Generate PDF (PDFKit)
                                    ↓
                        Save to storage
                                    ↓
                        Update DB with PDF URL
                                    ↓
                        Return PDF URL
                                    ↓
                        Frontend downloads
```

### 4. Płatność i Zamówienie

```
User selects package → Checkout → Stripe Checkout Session
                                            ↓
                                    User pays on Stripe
                                            ↓
                                    Stripe Webhook
                                            ↓
                                    Backend verifies payment
                                            ↓
                                    Create Order in DB
                                            ↓
                                    Send confirmation email
                                            ↓
                                    Update order status
```

## Bezpieczeństwo

### Authentication Flow
```
1. User registers → Hash password (bcrypt) → Save to DB
2. User logs in → Verify password → Generate JWT
3. Protected routes → Verify JWT → Allow/Deny access
```

### Data Protection
- Passwords: bcrypt hashing (10 rounds)
- JWT: Signed tokens with expiration
- File uploads: Type & size validation
- Input: Sanitization & validation
- HTTPS: Required in production
- CORS: Configured for frontend domain
- Rate limiting: Prevent abuse

## Skalowanie

### Horizontal Scaling
- **Frontend**: Deploy to CDN (Vercel, Netlify)
- **Backend**: Multiple instances behind load balancer
- **Database**: MongoDB replica set
- **Cache**: Redis for sessions & frequently accessed data
- **Storage**: AWS S3 for files & PDFs

### Performance Optimization
- **Frontend**: Code splitting, lazy loading, image optimization
- **Backend**: Database indexing, query optimization, caching
- **API**: Response compression, pagination
- **Images**: Resize, compress, WebP format

## Monitoring & Logging

### Logs
- **Application**: Winston (structured logging)
- **HTTP**: Morgan (request logging)
- **Errors**: Centralized error handling

### Metrics
- Response times
- Error rates
- User activity
- API usage
- Database performance

### Alerts
- Server down
- High error rate
- Database issues
- Payment failures

## Deployment Architecture (Production)

```
                    ┌──────────────┐
                    │   Cloudflare │
                    │      CDN     │
                    └──────────────┘
                           │
                ┌──────────┴──────────┐
                │                     │
         ┌──────▼──────┐      ┌──────▼──────┐
         │   Vercel    │      │   AWS EC2   │
         │  (Frontend) │      │  (Backend)  │
         └─────────────┘      └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    │                │                │
            ┌───────▼──────┐  ┌──────▼──────┐  ┌─────▼─────┐
            │ MongoDB Atlas│  │   AWS S3    │  │   Stripe  │
            │  (Database)  │  │  (Storage)  │  │ (Payments)│
            └──────────────┘  └─────────────┘  └───────────┘
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Fairytales
- `POST /api/fairytales` - Create fairytale
- `GET /api/fairytales` - List user's fairytales
- `GET /api/fairytales/:id` - Get fairytale details
- `PUT /api/fairytales/:id` - Update fairytale
- `DELETE /api/fairytales/:id` - Delete fairytale
- `POST /api/fairytales/:id/generate-content` - Generate content
- `POST /api/fairytales/:id/generate-images` - Generate images
- `PUT /api/fairytales/:id/images/:imageId` - Update image
- `POST /api/fairytales/:id/generate-pdf` - Generate PDF

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - List user's orders
- `GET /api/orders/:id` - Get order details

### Payments
- `POST /api/payments/create-checkout` - Create Stripe checkout
- `POST /api/payments/webhook` - Stripe webhook

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Fairytales Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  childInfo: {
    name: String,
    age: Number,
    ageGroup: String,
    interests: [String],
    favoriteAnimals: [String],
    favoriteColors: [String]
  },
  photos: [String], // URLs
  content: {
    title: String,
    pages: [{
      pageNumber: Number,
      text: String,
      imagePrompt: String,
      imageUrl: String,
      imageHistory: [{
        url: String,
        prompt: String,
        timestamp: Date
      }]
    }]
  },
  status: String,
  pdfUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Orders Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  fairytaleId: ObjectId (ref: Fairytale),
  packageType: String,
  quantity: Number,
  coverType: String,
  shippingAddress: {
    fullName: String,
    street: String,
    city: String,
    postalCode: String,
    country: String,
    phone: String
  },
  totalAmount: Number,
  status: String,
  stripePaymentId: String,
  createdAt: Date,
