#!/bin/bash

# Skrypt testowy komunikacji Frontend <> Backend
# Dla aplikacji Fairytale Generator

echo "=================================================="
echo "  Test Komunikacji Frontend <> Backend"
echo "=================================================="
echo ""

# Kolory
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_test() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

print_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

print_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[INFO]${NC} $1"
}

# Test 1: Status kontenerów
print_test "Sprawdzanie statusu kontenerów Docker..."
echo ""
docker compose ps
echo ""

if docker compose ps | grep -q "fairytale-backend.*Up"; then
    print_pass "Backend kontener działa"
else
    print_fail "Backend kontener nie działa"
fi

if docker compose ps | grep -q "fairytale-frontend.*Up"; then
    print_pass "Frontend kontener działa"
else
    print_fail "Frontend kontener nie działa"
fi

if docker compose ps | grep -q "fairytale-nginx.*Up"; then
    print_pass "Nginx kontener działa"
else
    print_fail "Nginx kontener nie działa - KRYTYCZNY PROBLEM!"
fi

echo ""

# Test 2: Backend Health Check
print_test "Test Backend Health Check (localhost:5000)..."
BACKEND_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/health)
if [ "$BACKEND_RESPONSE" = "200" ]; then
    print_pass "Backend odpowiada: HTTP $BACKEND_RESPONSE"
    curl -s http://localhost:5000/health | jq '.' 2>/dev/null || curl -s http://localhost:5000/health
else
    print_fail "Backend nie odpowiada poprawnie: HTTP $BACKEND_RESPONSE"
fi
echo ""

# Test 3: Backend API Documentation
print_test "Test Backend API Documentation..."
BACKEND_API=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api)
if [ "$BACKEND_API" = "200" ]; then
    print_pass "Backend API endpoint odpowiada: HTTP $BACKEND_API"
else
    print_fail "Backend API endpoint nie odpowiada: HTTP $BACKEND_API"
fi
echo ""

# Test 4: Nginx HTTP (port 80)
print_test "Test Nginx HTTP (port 80)..."
NGINX_HTTP=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:80/ 2>/dev/null)
if [ "$NGINX_HTTP" = "301" ] || [ "$NGINX_HTTP" = "302" ]; then
    print_pass "Nginx HTTP redirect działa: HTTP $NGINX_HTTP"
elif [ "$NGINX_HTTP" = "200" ]; then
    print_pass "Nginx HTTP odpowiada: HTTP $NGINX_HTTP"
elif [ -z "$NGINX_HTTP" ]; then
    print_fail "Nginx nie odpowiada na porcie 80 - NGINX NIE DZIAŁA!"
else
    print_fail "Nginx HTTP nieoczekiwana odpowiedź: HTTP $NGINX_HTTP"
fi
echo ""

# Test 5: Nginx HTTPS (port 443)
print_test "Test Nginx HTTPS (port 443)..."
NGINX_HTTPS=$(curl -k -s -o /dev/null -w "%{http_code}" https://localhost:443/ 2>/dev/null)
if [ "$NGINX_HTTPS" = "200" ]; then
    print_pass "Nginx HTTPS odpowiada: HTTP $NGINX_HTTPS"
elif [ -z "$NGINX_HTTPS" ]; then
    print_fail "Nginx nie odpowiada na porcie 443 - NGINX NIE DZIAŁA!"
else
    print_fail "Nginx HTTPS nieoczekiwana odpowiedź: HTTP $NGINX_HTTPS"
fi
echo ""

# Test 6: Nginx -> Backend proxy
print_test "Test Nginx -> Backend proxy (/api)..."
NGINX_API=$(curl -k -s -o /dev/null -w "%{http_code}" https://localhost/api 2>/dev/null)
if [ "$NGINX_API" = "200" ]; then
    print_pass "Nginx -> Backend proxy działa: HTTP $NGINX_API"
elif [ -z "$NGINX_API" ]; then
    print_fail "Nginx nie odpowiada - proxy nie działa"
else
    print_info "Nginx -> Backend proxy odpowiedź: HTTP $NGINX_API"
fi
echo ""

# Test 7: Nginx -> Backend health check
print_test "Test Nginx -> Backend health check..."
NGINX_HEALTH=$(curl -k -s -o /dev/null -w "%{http_code}" https://localhost/health 2>/dev/null)
if [ "$NGINX_HEALTH" = "200" ]; then
    print_pass "Nginx -> Backend health check działa: HTTP $NGINX_HEALTH"
    curl -k -s https://localhost/health 2>/dev/null | jq '.' 2>/dev/null || curl -k -s https://localhost/health 2>/dev/null
else
    print_fail "Nginx -> Backend health check nie działa: HTTP $NGINX_HEALTH"
fi
echo ""

# Test 8: Sprawdź certyfikaty SSL
print_test "Sprawdzanie certyfikatów SSL..."
if [ -d "certbot/conf/live/fairytale.codebro.pl" ]; then
    print_pass "Katalog certyfikatów istnieje"
    ls -lh certbot/conf/live/fairytale.codebro.pl/
    echo ""
    
    # Sprawdź datę ważności certyfikatu
    if [ -f "certbot/conf/live/fairytale.codebro.pl/fullchain.pem" ]; then
        print_info "Data ważności certyfikatu:"
        openssl x509 -in certbot/conf/live/fairytale.codebro.pl/fullchain.pem -noout -dates 2>/dev/null || print_info "Nie można odczytać daty"
    fi
else
    print_fail "Katalog certyfikatów NIE istnieje - SSL nie skonfigurowany!"
fi
echo ""

# Test 9: Sprawdź logi błędów
print_test "Ostatnie błędy w logach..."
echo ""
echo "=== Backend Errors ==="
docker compose logs backend --tail=10 2>&1 | grep -i error || echo "Brak błędów"
echo ""
echo "=== Nginx Errors ==="
docker compose logs nginx --tail=10 2>&1 | grep -i error || echo "Brak błędów lub nginx nie działa"
echo ""
echo "=== Frontend Errors ==="
docker compose logs frontend --tail=10 2>&1 | grep -i error || echo "Brak błędów"
echo ""

# Test 10: Sprawdź sieć Docker
print_test "Sprawdzanie sieci Docker..."
docker network inspect fairytale-generator_fairytale-network --format '{{range .Containers}}{{.Name}}: {{.IPv4Address}}{{"\n"}}{{end}}' 2>/dev/null || print_fail "Nie można sprawdzić sieci Docker"
echo ""

# Podsumowanie
echo "=================================================="
echo "  PODSUMOWANIE"
echo "=================================================="
echo ""

# Zlicz testy
TOTAL_TESTS=10
PASSED=0
FAILED=0

# Sprawdź każdy komponent
if docker compose ps | grep -q "fairytale-backend.*Up"; then ((PASSED++)); else ((FAILED++)); fi
if docker compose ps | grep -q "fairytale-frontend.*Up"; then ((PASSED++)); else ((FAILED++)); fi
if docker compose ps | grep -q "fairytale-nginx.*Up"; then ((PASSED++)); else ((FAILED++)); fi

if [ "$BACKEND_RESPONSE" = "200" ]; then ((PASSED++)); else ((FAILED++)); fi
if [ "$NGINX_HTTP" = "301" ] || [ "$NGINX_HTTP" = "302" ] || [ "$NGINX_HTTP" = "200" ]; then ((PASSED++)); else ((FAILED++)); fi
if [ "$NGINX_HTTPS" = "200" ]; then ((PASSED++)); else ((FAILED++)); fi
if [ "$NGINX_HEALTH" = "200" ]; then ((PASSED++)); else ((FAILED++)); fi

if [ -d "certbot/conf/live/fairytale.codebro.pl" ]; then ((PASSED++)); else ((FAILED++)); fi

echo "Testy zakończone: $PASSED/$TOTAL_TESTS zaliczone"
echo ""

if [ $FAILED -eq 0 ]; then
    print_pass "Wszystkie testy zaliczone! Aplikacja działa poprawnie."
elif docker compose ps | grep -q "fairytale-nginx.*Up"; then
    print_info "Aplikacja częściowo działa. Sprawdź błędy powyżej."
else
    print_fail "KRYTYCZNY PROBLEM: Nginx nie działa!"
    echo ""
    echo "Aby naprawić, uruchom:"
    echo "  ./fix-ssl-and-nginx.sh"
fi

echo ""
echo "Więcej informacji w pliku: DIAGNOSTIC_REPORT.md"
echo ""
