# 📋 TODO - Lista Zadań do Ukończenia

## ✅ Ukończone

- [x] Struktura projektu (backend, frontend, shared)
- [x] Konfiguracja TypeScript
- [x] Konfiguracja Docker
- [x] Modele MongoDB (User, Fairytale, Order)
- [x] Backend API routes i controllers
- [x] Serwisy AI, PDF, Payment (szkielet)
- [x] Middleware (auth, upload)
- [x] Frontend routing i podstawowe strony
- [x] AuthContext i API service
- [x] Konfiguracja TailwindCSS
- [x] Dokumentacja instalacji
- [x] **Testy backend services (test-ai.js, test-pdf.js)**
- [x] **Dokumentacja testowania (TESTING.md)**

## 🚧 W Trakcie - Sprint Aktualny

### Backend - Testowanie i Weryfikacja
- [x] Utworzenie skryptów testowych dla AI Service
- [x] Utworzenie skryptów testowych dla PDF Service
- [x] Dokumentacja testowania
- [x] **Uruchomienie testów i weryfikacja**
- [x] **PDF Service: ✅ DZIAŁA POPRAWNIE**
- [ ] **AI Service: ❌ PROBLEM Z ENDPOINTAMI (404)**
- [ ] Naprawa integracji Blackbox AI (endpointy się zmieniły)
- [ ] Alternatywne rozwiązanie AI (OpenAI, Claude, etc.)

### Frontend - Komponenty UI (Priorytet)
- [x] **LoadingSpinner** - Animowany spinner z tekstem
- [x] **Toast** - System powiadomień
- [x] **ProgressBar** - Progress bar dla długich operacji
- [x] **Modal** - Uniwersalny modal dialog
- [x] **Button** - Komponenty przycisków
- [x] **ImageUploader** - Komponent uploadu zdjęć z drag & drop

### Frontend - CreateFairytale Form (Następny)
- [ ] Multi-step wizard (3 kroki)
- [ ] Krok 1: Dane dziecka
- [ ] Krok 2: Upload zdjęć (drag & drop)
- [ ] Krok 3: Podsumowanie
- [ ] Walidacja formularza
- [ ] Integracja z API

## 🚧 Do Implementacji - Priorytet Wysoki

### Backend

- [ ] **Implementacja generowania treści bajki (aiService.ts)**
  - [ ] Integracja z Blackbox AI API dla generowania tekstu
  - [ ] Prompt engineering dla różnych grup wiekowych
  - [ ] Walidacja i formatowanie wygenerowanej treści
  - [ ] Podział na strony zgodnie z wiekiem

- [ ] **Implementacja generowania ilustracji (aiService.ts)**
  - [ ] Integracja z Blackbox AI dla generowania obrazów
  - [ ] Ekstrakcja cech z uploadowanych zdjęć dziecka
  - [ ] Generowanie promptów dla ilustracji
  - [ ] Optymalizacja obrazów (resize, compress)

- [ ] **Implementacja generowania PDF (pdfService.ts)**
  - [ ] Layout strony A4 landscape
  - [ ] Okładka (przód, grzbiet, tył)
  - [ ] Formatowanie tekstu i obrazów
  - [ ] Numeracja stron
  - [ ] Marginesy i bleed (3mm)
  - [ ] Konwersja do CMYK, 300 DPI

- [ ] **Integracja Stripe (paymentService.ts)**
  - [ ] Stripe Checkout Session
  - [ ] Webhook handling
  - [ ] Zarządzanie statusami płatności
  - [ ] Generowanie faktur

- [ ] **Walidacja uploadowanych zdjęć**
  - [ ] Content moderation API
  - [ ] Sprawdzanie typu i rozmiaru plików
  - [ ] Bezpieczne przechowywanie

### Frontend

- [ ] **Strona CreateFairytale - Formularz tworzenia bajki**
  - [ ] Formularz z danymi dziecka
  - [ ] Upload 2-5 zdjęć (drag & drop)
  - [ ] Walidacja formularza (React Hook Form + Zod)
  - [ ] Preview uploadowanych zdjęć
  - [ ] Wysyłka do API

- [x] **Strona Editor - Edytor ilustracji**
  - [x] Galeria miniatur wszystkich ilustracji
  - [x] Podgląd wybranej ilustracji
  - [x] Pole do edycji prompta
  - [x] Przyciski: Regeneruj, Zatwierdź, Cofnij
  - [x] Historia zmian (max 3 wersje)
  - [ ] Sugestie promptów

- [x] **Strona Preview - Podgląd bajki**
  - [x] Widok książki (strona po stronie)
  - [x] Nawigacja między stronami
  - [x] Edycja tekstu (inline editing)
  - [x] Zatwierdzanie ilustracji
  - [x] Opcja regeneracji całości lub pojedynczych stron

- [ ] **Strona Checkout - Koszyk i płatność**
  - [ ] Wybór pakietu (Basic, Standard, Premium)
  - [ ] Wybór ilości egzemplarzy
  - [ ] Wybór typu oprawy
  - [ ] Formularz adresu dostawy
  - [ ] Integracja Stripe Checkout
  - [ ] Potwierdzenie zamówienia

- [ ] **Strona Dashboard - Panel klienta**
  - [ ] Lista bajek użytkownika
  - [ ] Karty z podglądem bajek
  - [ ] Opcje: Edytuj, Pobierz PDF, Duplikuj, Usuń
  - [ ] Filtrowanie i sortowanie

- [ ] **Strona Orders - Historia zamówień**
  - [ ] Lista zamówień
  - [ ] Status zamówienia
  - [ ] Szczegóły zamówienia
  - [ ] Ponowne pobieranie PDF
  - [ ] Tracking przesyłki (opcjonalnie)

### Komponenty

- [ ] **FairytaleForm - Formularz tworzenia**
  - [ ] Multi-step wizard
  - [ ] Walidacja na każdym kroku
  - [ ] Progress indicator

- [ ] **ImageEditor - Edytor obrazów**
  - [ ] Canvas do podglądu
  - [ ] Toolbar z opcjami
  - [ ] History management

- [ ] **BookPreview - Podgląd książki**
  - [ ] 3D flip effect (opcjonalnie)
  - [ ] Zoom in/out
  - [ ] Fullscreen mode

- [ ] **LoadingSpinner - Komponent ładowania**
  - [ ] Animowany spinner
  - [ ] Progress bar dla długich operacji

- [ ] **Toast Notifications**
  - [ ] Sukces, błąd, info, warning
  - [ ] Auto-dismiss
  - [ ] Pozycjonowanie

## 🔧 Do Implementacji - Priorytet Średni

- [ ] **Testy jednostkowe**
  - [ ] Backend: Controllers, Services, Models
  - [ ] Frontend: Components, Pages, Utils

- [ ] **Testy integracyjne**
  - [ ] API endpoints
  - [ ] User flows (E2E)

- [ ] **Optymalizacja wydajności**
  - [ ] Lazy loading komponentów
  - [ ] Image optimization
  - [ ] Caching (Redis)
  - [ ] CDN dla statycznych plików

- [ ] **Internationalization (i18n)**
  - [ ] Polski (PL)
  - [ ] Angielski (EN)
  - [ ] Przełącznik języka

- [ ] **Responsywność**
  - [ ] Mobile-first design
  - [ ] Tablet optimization
  - [ ] Desktop optimization

- [ ] **Accessibility (a11y)**
  - [ ] ARIA labels
  - [ ] Keyboard navigation
  - [ ] Screen reader support
  - [ ] Color contrast

## 🎨 Do Implementacji - Priorytet Niski

- [ ] **Email notifications**
  - [ ] Potwierdzenie rejestracji
  - [ ] Reset hasła
  - [ ] Potwierdzenie zamówienia
  - [ ] Status zamówienia

- [ ] **Admin Panel**
  - [ ] Zarządzanie użytkownikami
  - [ ] Zarządzanie zamówieniami
  - [ ] Statystyki
  - [ ] Moderacja treści

- [ ] **Social features**
  - [ ] Udostępnianie bajek (link)
  - [ ] Galeria publicznych bajek
  - [ ] Oceny i komentarze

- [ ] **Advanced features**
  - [ ] Wersje audio bajek (TTS)
  - [ ] Animowane ilustracje
  - [ ] Interaktywne elementy
  - [ ] Personalizowane dedykacje

## 🔒 Bezpieczeństwo i Compliance

- [ ] **RODO Compliance**
  - [ ] Privacy Policy
  - [ ] Terms of Service
  - [ ] Cookie consent
  - [ ] Data export/delete

- [ ] **Security**
  - [ ] Rate limiting
  - [ ] Input sanitization
  - [ ] SQL injection prevention
  - [ ] XSS prevention
  - [ ] CSRF protection
  - [ ] Helmet.js headers

- [ ] **Monitoring**
  - [ ] Error tracking (Sentry)
  - [ ] Performance monitoring
  - [ ] User analytics
  - [ ] Server monitoring

## 📚 Dokumentacja

- [ ] **API Documentation**
  - [ ] Swagger/OpenAPI
  - [ ] Przykłady użycia
  - [ ] Error codes

- [ ] **User Documentation**
  - [ ] Jak stworzyć bajkę (tutorial)
  - [ ] FAQ
  - [ ] Video tutorials

- [ ] **Developer Documentation**
  - [ ] Architecture overview
  - [ ] Contributing guidelines
  - [ ] Code style guide

## 🚀 Deployment

- [ ] **CI/CD Pipeline**
  - [ ] GitHub Actions
  - [ ] Automated tests
  - [ ] Automated deployment

- [ ] **Production Environment**
  - [ ] Frontend hosting (Vercel/Netlify)
  - [ ] Backend hosting (AWS/Heroku)
  - [ ] Database (MongoDB Atlas)
  - [ ] File storage (AWS S3)
  - [ ] CDN setup

- [ ] **Monitoring & Logging**
  - [ ] Application logs
  - [ ] Error tracking
  - [ ] Performance metrics
  - [ ] Uptime monitoring

## 📊 Metryki Sukcesu

- [ ] Czas generowania bajki < 2 minuty
- [ ] Jakość ilustracji > 90% zadowolenia użytkowników
- [ ] Uptime > 99.9%
- [ ] Response time API < 200ms
- [ ] Conversion rate > 5%

---

## 🎯 Najbliższe Kroki (Sprint 1)

1. **Tydzień 1-2: Backend Core**
   - Implementacja generowania treści (Blackbox AI)
   - Implementacja generowania ilustracji (Blackbox AI)
   - Testy integracji z API

2. **Tydzień 3-4: Frontend Core**
   - Formularz tworzenia bajki
   - Edytor ilustracji
   - Podgląd bajki

3. **Tydzień 5-6: PDF & Payments**
   - Generowanie PDF
   - Integracja Stripe
   - Testy end-to-end

4. **Tydzień 7-8: Polish & Deploy**
   - UI/UX improvements
   - Testing
   - Deployment

---

**Ostatnia aktualizacja:** 2024-01-01
