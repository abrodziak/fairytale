# 🚀 Instrukcja Instalacji i Uruchomienia

## Wymagania Wstępne

- **Node.js** 18+ ([pobierz tutaj](https://nodejs.org/))
- **MongoDB** 6+ ([pobierz tutaj](https://www.mongodb.com/try/download/community))
- **Docker & Docker Compose** (opcjonalnie, zalecane) ([pobierz tutaj](https://www.docker.com/))
- **Git** ([pobierz tutaj](https://git-scm.com/))

## Metoda 1: Uruchomienie z Docker (Zalecane) 🐳

### Krok 1: Przejdź do katalogu projektu
```bash
cd fairytale-generator
```

### Krok 2: Uruchom aplikację
```bash
docker-compose up -d
```

### Krok 3: Sprawdź status
```bash
docker-compose ps
```

### Dostęp do aplikacji:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### Zatrzymanie aplikacji:
```bash
docker-compose down
```

### Zatrzymanie i usunięcie danych:
```bash
docker-compose down -v
```

---

## Metoda 2: Instalacja Lokalna (Bez Docker) 💻

### Krok 1: Instalacja MongoDB

**Windows:**
1. Pobierz MongoDB Community Server
2. Zainstaluj i uruchom jako serwis
3. MongoDB będzie dostępne na `mongodb://localhost:27017`

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Krok 2: Instalacja Backend

```bash
# Przejdź do katalogu backend
cd fairytale-generator/backend

# Zainstaluj zależności
npm install

# Uruchom serwer deweloperski
npm run dev
```

Backend będzie dostępny na: **http://localhost:5000**

### Krok 3: Instalacja Frontend (w nowym terminalu)

```bash
# Przejdź do katalogu frontend
cd fairytale-generator/frontend

# Zainstaluj zależności
npm install

# Uruchom aplikację React
npm start
```

Frontend będzie dostępny na: **http://localhost:3000**

---

## Konfiguracja Zmiennych Środowiskowych

Plik `.env` w głównym katalogu jest już skonfigurowany z podstawowymi wartościami:

```env
# MongoDB
MONGODB_URI=mongodb://mongodb:27017/fairytale-generator  # Dla Docker
# MONGODB_URI=mongodb://localhost:27017/fairytale-generator  # Dla lokalnej instalacji

# JWT
JWT_SECRET=fairytale-super-secret-jwt-key-2024-change-in-production
JWT_EXPIRE=7d

# Blackbox AI
BLACKBOX_API_KEY=sk-tKcpIJtdVL6clKZZwoMy2A

# Stripe (dodaj gdy będą dostępne)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### Dla lokalnej instalacji:
Zmień `MONGODB_URI` w pliku `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/fairytale-generator
```

---

## Weryfikacja Instalacji

### 1. Sprawdź Backend
```bash
curl http://localhost:5000/api/health
```

Powinieneś otrzymać:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Sprawdź Frontend
Otwórz przeglądarkę i przejdź do: http://localhost:3000

Powinieneś zobaczyć stronę główną aplikacji.

### 3. Sprawdź MongoDB
```bash
# Dla Docker
docker exec -it fairytale-mongodb mongosh

# Dla lokalnej instalacji
mongosh
```

W MongoDB shell:
```javascript
show dbs
use fairytale-generator
show collections
```

---

## Rozwiązywanie Problemów

### Problem: Port 3000 lub 5000 jest zajęty

**Rozwiązanie:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Problem: MongoDB nie może się połączyć

**Rozwiązanie dla Docker:**
```bash
docker-compose down
docker-compose up -d mongodb
docker-compose logs mongodb
```

**Rozwiązanie dla lokalnej instalacji:**
```bash
# Sprawdź status MongoDB
sudo systemctl status mongodb  # Linux
brew services list  # macOS

# Uruchom ponownie
sudo systemctl restart mongodb  # Linux
brew services restart mongodb-community  # macOS
```

### Problem: Błędy TypeScript w IDE

**Rozwiązanie:**
```bash
# Backend
cd backend
npm install
npx tsc --noEmit

# Frontend
cd frontend
npm install
```

Następnie zrestartuj VS Code.

### Problem: CORS errors

Upewnij się, że:
1. Backend działa na porcie 5000
2. Frontend działa na porcie 3000
3. W pliku `.env` jest ustawione: `FRONTEND_URL=http://localhost:3000`

---

## Testowanie API

### Rejestracja użytkownika:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Jan",
    "lastName": "Kowalski"
  }'
```

### Logowanie:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

---

## Przydatne Komendy

### Docker:
```bash
# Zobacz logi
docker-compose logs -f

# Zobacz logi konkretnego serwisu
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart serwisu
docker-compose restart backend

# Rebuild i restart
docker-compose up -d --build

# Wejdź do kontenera
docker exec -it fairytale-backend sh
```

### NPM:
```bash
# Backend
npm run dev      # Uruchom serwer deweloperski
npm run build    # Zbuduj produkcyjną wersję
npm start        # Uruchom produkcyjną wersję
npm test         # Uruchom testy

# Frontend
npm start        # Uruchom serwer deweloperski
npm run build    # Zbuduj produkcyjną wersję
npm test         # Uruchom testy
```

---

## Następne Kroki

1. ✅ Aplikacja działa lokalnie
2. 📝 Przetestuj rejestrację i logowanie
3. 🎨 Stwórz pierwszą bajkę
4. 🔧 Dodaj klucze Stripe gdy będą dostępne
5. 🚀 Wdróż na produkcję (opcjonalnie)

---

## Wsparcie

Jeśli napotkasz problemy:
1. Sprawdź logi: `docker-compose logs` lub logi w terminalu
2. Sprawdź czy wszystkie porty są dostępne
3. Upewnij się, że MongoDB działa
4. Sprawdź zmienne środowiskowe w `.env`

---

## Deployment (Produkcja)

Instrukcje deployment będą dodane w przyszłości. Aplikacja jest gotowa do wdrożenia na:
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Backend**: Heroku, AWS EC2, DigitalOcean, Railway
- **Database**: MongoDB Atlas, AWS DocumentDB

---

**Powodzenia! 🎉**
