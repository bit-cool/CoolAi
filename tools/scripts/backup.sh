#!/bin/bash

set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/ backups"
DB_NAME="${DB_NAME:-coolai}"
DB_USER="${DB_USER:-postgres}"
DB_HOST="${DB_HOST:-localhost}"
S3_BUCKET="${S3_BUCKET:-coolai-backups}"

mkdir -p "$BACKUP_DIR"

echo "=== CoolAi Database Backup ==="
echo "Timestamp: $TIMESTAMP"
echo "Database: $DB_NAME"
echo ""

# Backup PostgreSQL
echo "📦 Backing up PostgreSQL..."
PGPASSWORD="$DB_PASSWORD" pg_dump -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" -F c -b -v -f "$BACKUP_DIR/postgres_$TIMESTAMP.dump"

# Backup Redis
echo "📦 Backing up Redis..."
redis-cli -h "$DB_HOST" SAVE
cp /var/lib/redis/dump.rdb "$BACKUP_DIR/redis_$TIMESTAMP.rdb"

# Upload to S3 (if configured)
if [ -n "$S3_BUCKET" ]; then
    echo "☁️  Uploading backups to S3..."
    aws s3 cp "$BACKUP_DIR/postgres_$TIMESTAMP.dump" "s3://$S3_BUCKET/postgres/"
    aws s3 cp "$BACKUP_DIR/redis_$TIMESTAMP.rdb" "s3://$S3_BUCKET/redis/"
fi

# Clean old local backups (keep last 7 days)
echo "🧹 Cleaning old backups..."
find "$BACKUP_DIR" -type f -mtime +7 -delete

echo ""
echo "=== Backup Complete! ==="
echo "Backup files:"
ls -lh "$BACKUP_DIR"/*"$TIMESTAMP"*
