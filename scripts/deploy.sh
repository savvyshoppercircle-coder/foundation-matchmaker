#!/bin/bash

# Foundation Matchmaker Deployment Script
set -e

echo "🚀 Starting Foundation Matchmaker deployment..."

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Build frontend
echo "📦 Building frontend..."
cd frontend
npm install
npm run build
cd ..

# Build backend
echo "🔧 Building backend..."
cd backend
npm install
cd ..

# Run database migrations
echo "🗄️ Running database migrations..."
psql $DATABASE_URL -f database/migrations/001_initial_schema.sql

# Seed sample data (optional)
if [ "$SEED_DATA" = "true" ]; then
    echo "🌱 Seeding sample data..."
    node backend/scripts/seed.js
fi

echo "✅ Deployment completed successfully!"