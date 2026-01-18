#!/bin/bash

# Fairytale Generator - Quick Start Script
# This script helps you quickly start the application

set -e

echo "🧚 Fairytale Generator - Quick Start"
echo "===================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://www.docker.com/get-started"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Copying from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your API keys if needed."
    echo ""
fi

# Ask user what to do
echo "What would you like to do?"
echo "1) Start the application (docker-compose up)"
echo "2) Start in background (docker-compose up -d)"
echo "3) Stop the application (docker-compose down)"
echo "4) Rebuild and start (docker-compose up --build)"
echo "5) View logs (docker-compose logs -f)"
echo "6) Check status (docker-compose ps)"
echo "7) Install dependencies locally (npm install)"
echo "8) Exit"
echo ""
read -p "Enter your choice (1-8): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Starting Fairytale Generator..."
        echo "   Frontend will be available at: http://localhost:3000"
        echo "   Backend will be available at: http://localhost:5000"
        echo ""
        docker-compose up
        ;;
    2)
        echo ""
        echo "🚀 Starting Fairytale Generator in background..."
        docker-compose up -d
        echo ""
        echo "✅ Application started!"
        echo "   Frontend: http://localhost:3000"
        echo "   Backend: http://localhost:5000"
        echo ""
        echo "To view logs, run: docker-compose logs -f"
        echo "To stop, run: docker-compose down"
        ;;
    3)
        echo ""
        echo "🛑 Stopping Fairytale Generator..."
        docker-compose down
        echo "✅ Application stopped!"
        ;;
    4)
        echo ""
        echo "🔨 Rebuilding and starting..."
        docker-compose up --build -d
        echo ""
        echo "✅ Application rebuilt and started!"
        echo "   Frontend: http://localhost:3000"
        echo "   Backend: http://localhost:5000"
        ;;
    5)
        echo ""
        echo "📋 Viewing logs (Ctrl+C to exit)..."
        docker-compose logs -f
        ;;
    6)
        echo ""
        echo "📊 Container status:"
        docker-compose ps
        ;;
    7)
        echo ""
        echo "📦 Installing dependencies..."
        echo ""
        echo "Installing backend dependencies..."
        cd backend && npm install
        echo "✅ Backend dependencies installed!"
        echo ""
        echo "Installing frontend dependencies..."
        cd ../frontend && npm install
        echo "✅ Frontend dependencies installed!"
        echo ""
        echo "✅ All dependencies installed!"
        ;;
    8)
        echo "👋 Goodbye!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo "✨ Done!"
