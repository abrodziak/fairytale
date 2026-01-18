# 🧚 Fairytale Generator - Aplikacja do Generowania Spersonalizowanych Bajek

Kompleksowa aplikacja webowa do tworzenia spersonalizowanych bajek dla dzieci z AI-generowanymi ilustracjami i możliwością druku.

## 🚀 Funkcjonalności

- **Personalizacja**: Imię, wiek, zainteresowania dziecka
- **Upload zdjęć**: 2-5 zdjęć dziecka do włączenia w ilustracje
- **AI Content Generation**: Treść dostosowana do wieku (1-12 lat)
- **AI Illustrations**: Ilustracje z wizerunkiem dziecka
- **Edytor Ilustracji**: Modyfikacja i regeneracja obrazów
- **PDF Generation**: Profesjonalny PDF gotowy do druku (300 DPI, CMYK)
- **System Płatności**: Stripe integration (3 pakiety)
- **Panel Klienta**: Historia zamówień, ponowne pobieranie PDF

## 🛠️ Stack Technologiczny

### Frontend
- React 18 + TypeScript
- TailwindCSS
- React Router v6
- Axios
- React Hook Form
- Zustand (state management)

### Backend
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT Authentication
- Multer (file uploads)
- Blackbox AI API
- Stripe
- PDFKit

### DevOps
- Docker & Docker Compose
- Nginx (reverse proxy)

## 📋 Wymagania

- Node.js 18+
- MongoDB 6+
- Docker & Docker Compose (opcjonalnie)
- Klucze API:
  - Blackbox AI API Key
  - Stripe API Key (test/production)

## 🔧 Instalacja

### Metoda 1: Docker (Zalecana)

```bash
# Sklonuj repozytorium
git clone <repo-url>
cd fairytale-generator

# Skonfiguruj zmienne środowiskowe
cp .env.example .env
# Edytuj .env i dodaj swoje klucze API

# Uruchom z Docker Compose
docker-compose up -d

# Aplikacja dostępna na:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

### Metoda 2: Lokalna instalacja

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (w nowym terminalu)
cd frontend
npm install
npm start
```

## 🔑 Konfiguracja Zmiennych Środowiskowych

Utwórz plik `.env` w katalogu głównym:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/fairytale-generator

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d

# Blackbox AI
BLACKBOX_API_KEY=sk-tKcpIJtdVL6clKZZwoMy2A

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# App
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
```

## 📁 Struktura Projektu

```
fairytale-generator/
├── frontend/                 # React aplikacja
│   ├── src/
│   │   ├── components/      # Komponenty UI
│   │   ├── pages/           # Strony
│   │   ├── services/        # API calls
│   │   ├── context/         # Context providers
│   │   ├── utils/           # Utility functions
│   │   └── types/           # TypeScript types
│   └── public/
├── backend/                  # Node.js API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   ├── services/        # Business logic
│   │   └── utils/           # Utility functions
│   └── uploads/             # Temporary file storage
├── shared/                   # Shared types
└── docker-compose.yml
```

## 🎯 Pakiety Cenowe

- **Basic**: 1 bajka (PDF) - 49 PLN
- **Standard**: 1 bajka + 3 wydruki - 99 PLN
- **Premium**: 1 bajka + 5 wydruków + twarda oprawa - 149 PLN

## 🔒 Bezpieczeństwo

- Szyfrowanie haseł (bcrypt)
- JWT authentication
- Walidacja uploadowanych plików
- Rate limiting
- CORS protection
- Helmet.js security headers
- RODO compliance

## 📖 API Documentation

API dokumentacja dostępna po uruchomieniu na: `http://localhost:5000/api-docs`

### Główne Endpointy

```
POST   /api/auth/register          - Rejestracja
POST   /api/auth/login             - Logowanie
GET    /api/auth/me                - Profil użytkownika

POST   /api/fairytales             - Utwórz bajkę
GET    /api/fairytales             - Lista bajek użytkownika
GET    /api/fairytales/:id         - Szczegóły bajki
PUT    /api/fairytales/:id         - Aktualizuj bajkę
DELETE /api/fairytales/:id         - Usuń bajkę

POST   /api/fairytales/:id/generate-content    - Generuj treść
POST   /api/fairytales/:id/generate-images     - Generuj ilustracje
PUT    /api/fairytales/:id/images/:imageId     - Edytuj ilustrację
POST   /api/fairytales/:id/generate-pdf        - Generuj PDF

POST   /api/orders                 - Utwórz zamówienie
GET    /api/orders                 - Lista zamówień
GET    /api/orders/:id             - Szczegóły zamówienia

POST   /api/payments/create-checkout  - Stripe checkout
POST   /api/payments/webhook          - Stripe webhook
```

## 🧪 Testowanie

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 🚀 Deployment

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd backend
npm run build

# Deploy with Docker
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 Licencja

Proprietary - All rights reserved

## 👥 Autorzy

Fairytale Generator Team

## 🐛 Zgłaszanie Błędów

Zgłoś błąd przez GitHub Issues lub skontaktuj się z zespołem wsparcia.

## 📞 Kontakt

Email: support@fairytale-generator.com
