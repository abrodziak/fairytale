# 🧪 Testing Guide - Backend Services

## Przegląd

Ten dokument opisuje jak testować kluczowe serwisy backendu aplikacji Fairytale Generator.

## Wymagania

- Node.js zainstalowany
- Zależności zainstalowane (`npm install` w katalogu backend)
- Plik `.env` skonfigurowany z `BLACKBOX_API_KEY`

## Dostępne Testy

### 1. Test AI Service (test-ai.js)

Testuje integrację z Blackbox AI API dla generowania treści bajek i obrazów.

**Uruchomienie:**
```bash
cd fairytale-generator
node backend/test-ai.js
```

**Co testuje:**
- ✅ Generowanie treści bajki (tekst)
- ✅ Generowanie obrazów (ilustracje)
- ✅ Parsowanie odpowiedzi JSON
- ✅ Obsługa błędów

**Oczekiwany wynik:**
```
╔════════════════════════════════════════════╗
║   AI Service Integration Tests            ║
╚════════════════════════════════════════════╝

=== Test 1: Generate Fairytale Content ===
✅ Content generated successfully!
⏱️  Duration: 15.23s
📖 Title: Zosia i Magiczny Jednorożec
📄 Pages: 8

=== Test 2: Generate Image ===
✅ Image generated successfully!
⏱️  Duration: 25.45s
🖼️  Image URL: https://...

╔════════════════════════════════════════════╗
║   Test Results Summary                     ║
╚════════════════════════════════════════════╝

Content Generation: ✅ PASSED
Image Generation: ✅ PASSED

Success Rate: 2/2 (100%)

🎉 All tests passed! AI Service is working correctly.
```

### 2. Test PDF Service (test-pdf.js)

Testuje generowanie plików PDF z bajkami.

**Uruchomienie:**
```bash
cd fairytale-generator
node backend/test-pdf.js
```

**Co testuje:**
- ✅ Tworzenie prostego PDF
- ✅ Generowanie PDF z danymi bajki
- ✅ Layout A4 landscape
- ✅ Formatowanie tekstu
- ✅ Okładka i strony treści

**Oczekiwany wynik:**
```
╔════════════════════════════════════════════╗
║   PDF Service Integration Tests           ║
╚════════════════════════════════════════════╝

=== Test 1: Generate Simple PDF ===
✅ PDF generated successfully!
📄 File: ./backend/generated-pdfs/test-simple-1234567890.pdf
📊 Size: 12.45 KB
📖 Pages: 3 (Cover, Content, Back Cover)

=== Test 2: Generate PDF with Fairytale Data ===
✅ PDF generated successfully!
📄 File: ./backend/generated-pdfs/test-fairytale-1234567890.pdf
📊 Size: 18.67 KB
📖 Pages: 6 (Cover + Content + Back Cover)

╔════════════════════════════════════════════╗
║   Test Results Summary                     ║
╚════════════════════════════════════════════╝

Simple PDF: ✅ PASSED
Fairytale PDF: ✅ PASSED

Success Rate: 2/2 (100%)

🎉 All tests passed! PDF Service is working correctly.
📁 Generated PDFs are in: ./backend/generated-pdfs
```

## Rozwiązywanie Problemów

### Problem: "BLACKBOX_API_KEY not set"

**Rozwiązanie:**
1. Upewnij się, że plik `.env` istnieje w głównym katalogu projektu
2. Dodaj linię: `BLACKBOX_API_KEY=sk-tKcpIJtdVL6clKZZwoMy2A`
3. Uruchom test ponownie

### Problem: "Error: connect ECONNREFUSED"

**Rozwiązanie:**
- Sprawdź połączenie internetowe
- Upewnij się, że Blackbox AI API jest dostępne
- Sprawdź czy firewall nie blokuje połączeń

### Problem: "Timeout" podczas generowania

**Rozwiązanie:**
- To normalne - generowanie może trwać 15-30 sekund
- Timeout jest ustawiony na 60s dla treści i 120s dla obrazów
- Jeśli nadal występuje problem, sprawdź połączenie internetowe

### Problem: PDF nie zawiera obrazów

**Rozwiązanie:**
- To oczekiwane zachowanie w testach - używamy placeholderów
- Pełna integracja z obrazami wymaga:
  1. Wygenerowania obrazów przez AI Service
  2. Pobrania i zapisania obrazów lokalnie
  3. Dodania ich do PDF

## Następne Kroki

Po pomyślnym przejściu testów:

1. **Przetestuj pełny flow:**
   ```bash
   # Uruchom backend
   cd backend
   npm run dev
   
   # W innym terminalu, przetestuj API endpoints
   curl http://localhost:5000/health
   ```

2. **Przetestuj z frontendem:**
   - Uruchom frontend (`npm start` w katalogu frontend)
   - Zarejestruj użytkownika
   - Spróbuj stworzyć bajkę

3. **Monitoruj logi:**
   - Backend logi: `backend/logs/`
   - Sprawdź czy nie ma błędów

## Dodatkowe Testy

### Test całego flow (manualny)

1. Uruchom aplikację (Docker lub lokalnie)
2. Zarejestruj się / Zaloguj
3. Stwórz nową bajkę:
   - Wypełnij dane dziecka
   - Upload 2-5 zdjęć
   - Kliknij "Generuj"
4. Poczekaj na wygenerowanie treści (~30s)
5. Poczekaj na wygenerowanie obrazów (~2-3 min)
6. Edytuj ilustracje jeśli potrzeba
7. Wygeneruj PDF
8. Pobierz i sprawdź PDF

### Test wydajności

```bash
# Test czasu generowania treści
time node backend/test-ai.js

# Test czasu generowania PDF
time node backend/test-pdf.js
```

## Metryki Sukcesu

- ✅ Czas generowania treści: < 30s
- ✅ Czas generowania obrazu: < 60s
- ✅ Czas generowania PDF: < 5s
- ✅ Rozmiar PDF: 10-50 KB (bez obrazów), 2-10 MB (z obrazami)
- ✅ Success rate: > 95%

## Kontakt

W razie problemów:
1. Sprawdź logi w `backend/logs/`
2. Sprawdź dokumentację API: http://localhost:5000/api
3. Przejrzyj TODO.md dla znanych problemów

---

**Ostatnia aktualizacja:** 2024-01-01
