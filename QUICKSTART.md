# ⚡ Quick Start Guide

## Najszybszy sposób uruchomienia (Docker)

```bash
# 1. Przejdź do katalogu projektu
cd fairytale-generator

# 2. Uruchom wszystko jedną komendą
docker-compose up -d

# 3. Poczekaj ~30 sekund na uruchomienie wszystkich serwisów

# 4. Otwórz przeglądarkę
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

## Sprawdź czy działa

```bash
# Sprawdź status kontenerów
docker-compose ps

# Sprawdź logi
docker-compose logs -f

# Test API
curl http://localhost:5000/api/health
```

## Pierwsze kroki w aplikacji

1. **Otwórz** http://localhost:3000
2. **Kliknij** "Zarejestruj się"
3. **Wypełnij** formularz rejestracji
4. **Zaloguj się** swoimi danymi
5. **Kliknij** "Stwórz Nową Bajkę"

## Zatrzymanie

```bash
# Zatrzymaj aplikację
docker-compose down

# Zatrzymaj i usuń dane
docker-compose down -v
```

## Problemy?

Zobacz szczegółową instrukcję: [INSTALLATION.md](./INSTALLATION.md)

## Kluczowe endpointy API

```bash
# Rejestracja
POST http://localhost:5000/api/auth/register
{
  "email": "test@example.com",
  "password": "password123",
  "firstName": "Jan",
  "lastName": "Kowalski"
}

# Logowanie
POST http://localhost:5000/api/auth/login
{
  "email": "test@example.com",
  "password": "password123"
}

# Profil (wymaga tokenu)
GET http://localhost:5000/api/auth/me
Authorization: Bearer <token>
```

## Zmienne środowiskowe

Plik `.env` jest już skonfigurowany z:
- ✅ Blackbox API Key: `sk-tKcpIJtdVL6clKZZwoMy2A`
- ⏳ Stripe Keys: Dodaj gdy będą dostępne

## Następne kroki

1. ✅ Aplikacja działa
2. 📖 Przeczytaj [README.md](./README.md)
3. 📋 Zobacz [TODO.md](./TODO.md) - co jest do zrobienia
4. 🚀 Zacznij rozwijać funkcjonalności!

---

**Potrzebujesz pomocy?** Sprawdź [INSTALLATION.md](./INSTALLATION.md) dla szczegółowych instrukcji.
