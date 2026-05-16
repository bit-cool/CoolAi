#!/bin/bash

set -e

echo "=== CoolAi Development Setup ==="
echo ""

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "pnpm is required but not installed. Installing..." >&2; npm install -g pnpm; }
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting." >&2; exit 1; }

echo "✓ Prerequisites checked"

# Clone or navigate to project
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    pnpm install
fi

# Copy environment file
if [ ! -f .env.local ]; then
    echo "📝 Setting up environment variables..."
    cp .env.example .env.local
    echo "✓ Created .env.local - Please configure it with your credentials"
fi

# Start databases
echo "🗄️  Starting databases..."
docker-compose up -d postgres redis

# Wait for databases to be ready
echo "⏳ Waiting for databases to be ready..."
sleep 5

# Run migrations
echo "📊 Running database migrations..."
pnpm db:migrate

# Build packages
echo "🔨 Building packages..."
pnpm build

echo ""
echo "=== Setup Complete! ==="
echo ""
echo "To start the development server:"
echo "  pnpm dev"
echo ""
echo "To start the databases:"
echo "  docker-compose up -d"
echo ""
