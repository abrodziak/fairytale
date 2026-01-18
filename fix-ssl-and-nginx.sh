#!/bin/bash

# Skrypt naprawczy dla aplikacji Fairytale Generator
# Naprawia problemy z SSL i Nginx

set -e

echo "=================================================="
echo "  Fairytale Generator - Naprawa SSL i Nginx"
echo "=================================================="
echo ""

# Kolory dla outputu
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Funkcja do wyświetlania statusu
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_error() {
    echo -e "${RED}[✗]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

# Sprawdź czy jesteś w odpowiednim katalogu
if [ ! -f "docker-compose.yml" ]; then
    print_error "Nie znaleziono docker-compose.yml. Uruchom skrypt z katalogu fairytale-generator"
    exit 1
fi

print_status "Znaleziono docker-compose.yml"

# Krok 1: Zatrzymaj wszystkie kontenery
echo ""
echo "Krok 1: Zatrzymywanie kontenerów..."
docker compose down
print_status "Kontenery zatrzymane"

# Krok 2: Usuń przestarzałą wersję z docker-compose.yml
echo ""
echo "Krok 2: Aktualizacja docker-compose.yml..."
if grep -q "^version:" docker-compose.yml; then
    sed -i '/^version:/d' docker-compose.yml
    print_status "Usunięto przestarzałą linię 'version' z docker-compose.yml"
else
    print_status "docker-compose.yml już zaktualizowany"
fi

# Krok 3: Sprawdź czy domena wskazuje na ten serwer
echo ""
echo "Krok 3: Sprawdzanie konfiguracji DNS..."
DOMAIN="fairytale.codebro.pl"
SERVER_IP=$(curl -s ifconfig.me)
DOMAIN_IP=$(dig +short $DOMAIN | tail -n1)

echo "IP serwera: $SERVER_IP"
echo "IP domeny $DOMAIN: $DOMAIN_IP"

if [ "$SERVER_IP" != "$DOMAIN_IP" ]; then
    print_warning "UWAGA: Domena $DOMAIN nie wskazuje na ten serwer!"
    print_warning "Certyfikaty Let's Encrypt mogą nie zostać wygenerowane poprawnie."
    echo ""
    read -p "Czy chcesz kontynuować mimo to? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_error "Przerwano przez użytkownika"
        exit 1
    fi
else
    print_status "DNS skonfigurowany poprawnie"
fi

# Krok 4: Sprawdź czy porty 80 i 443 są dostępne
echo ""
echo "Krok 4: Sprawdzanie dostępności portów..."

if lsof -Pi :80 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    print_warning "Port 80 jest już zajęty"
    lsof -Pi :80 -sTCP:LISTEN
    read -p "Czy chcesz kontynuować? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    print_status "Port 80 jest dostępny"
fi

if lsof -Pi :443 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    print_warning "Port 443 jest już zajęty"
    lsof -Pi :443 -sTCP:LISTEN
    read -p "Czy chcesz kontynuować? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    print_status "Port 443 jest dostępny"
fi

# Krok 5: Uruchom backend, frontend, mongodb, redis
echo ""
echo "Krok 5: Uruchamianie podstawowych serwisów..."
docker compose up -d mongodb redis backend frontend
sleep 5
print_status "Podstawowe serwisy uruchomione"

# Krok 6: Sprawdź czy backend działa
echo ""
echo "Krok 6: Weryfikacja backendu..."
for i in {1..10}; do
    if curl -s http://localhost:5000/health > /dev/null; then
        print_status "Backend działa poprawnie"
        break
    fi
    if [ $i -eq 10 ]; then
        print_error "Backend nie odpowiada po 10 próbach"
        docker compose logs backend --tail=20
        exit 1
    fi
    echo "Czekam na backend... ($i/10)"
    sleep 2
done

# Krok 7: Inicjalizacja Let's Encrypt
echo ""
echo "Krok 7: Inicjalizacja certyfikatów SSL..."

if [ ! -f "init-letsencrypt.sh" ]; then
    print_error "Nie znaleziono skryptu init-letsencrypt.sh"
    exit 1
fi

chmod +x init-letsencrypt.sh

print_warning "Uruchamianie init-letsencrypt.sh..."
print_warning "Ten proces może zająć kilka minut..."
echo ""

if ./init-letsencrypt.sh; then
    print_status "Certyfikaty SSL zostały wygenerowane"
else
    print_error "Błąd podczas generowania certyfikatów SSL"
    print_warning "Sprawdź logi powyżej"
    exit 1
fi

# Krok 8: Sprawdź czy nginx działa
echo ""
echo "Krok 8: Weryfikacja Nginx..."
sleep 3

if docker compose ps | grep -q "fairytale-nginx.*Up"; then
    print_status "Nginx działa poprawnie"
else
    print_error "Nginx nie jest uruchomiony"
    docker compose logs nginx --tail=30
    exit 1
fi

# Krok 9: Testy końcowe
echo ""
echo "Krok 9: Testy końcowe..."

# Test HTTP redirect
echo "Test 1: HTTP → HTTPS redirect..."
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/)
if [ "$HTTP_CODE" = "301" ] || [ "$HTTP_CODE" = "302" ]; then
    print_status "HTTP redirect działa (kod: $HTTP_CODE)"
else
    print_warning "HTTP redirect może nie działać poprawnie (kod: $HTTP_CODE)"
fi

# Test HTTPS
echo "Test 2: HTTPS endpoint..."
if curl -k -s https://localhost/ > /dev/null 2>&1; then
    print_status "HTTPS endpoint odpowiada"
else
    print_warning "HTTPS endpoint może nie działać poprawnie"
fi

# Test API
echo "Test 3: API endpoint..."
if curl -k -s https://localhost/api > /dev/null 2>&1; then
    print_status "API endpoint odpowiada"
else
    print_warning "API endpoint może nie działać poprawnie"
fi

# Podsumowanie
echo ""
echo "=================================================="
echo "  PODSUMOWANIE"
echo "=================================================="
echo ""

docker compose ps

echo ""
print_status "Naprawa zakończona!"
echo ""
echo "Aplikacja powinna być dostępna pod adresem:"
echo "  https://fairytale.codebro.pl"
echo ""
echo "Sprawdź logi w razie problemów:"
echo "  docker compose logs nginx"
echo "  docker compose logs backend"
echo "  docker compose logs frontend"
echo ""
echo "Certyfikaty SSL będą automatycznie odnawiane przez certbot."
echo ""
