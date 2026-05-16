#!/bin/bash

set -e

if [ -z "$1" ]; then
    echo "Usage: $0 <backup_file>"
    echo "Example: $0 /backups/postgres_20240514_120000.dump"
    exit 1
fi

BACKUP_FILE="$1"
DB_NAME="${DB_NAME:-coolai}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"

echo "=== CoolAi Database Restore ==="
echo "Backup file: $BACKUP_FILE"
echo "Database: $DB_NAME"
echo ""

# Stop services
echo "⏸️  Stopping services..."
docker-compose stop

# Drop existing database
echo "⚠️  Dropping existing database..."
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U "$DB_USER" -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"

# Create database
echo "🗄️  Creating database..."
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;"

# Restore backup
echo "📦 Restoring backup..."
PGPASSWORD="$DB_PASSWORD" pg_restore -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -v "$BACKUP_FILE"

# Start services
echo "▶️  Starting services..."
docker-compose start

echo ""
echo "=== Restore Complete! ==="
