#!/bin/bash

# Database backup script
set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="foundation_matchmaker_backup_$TIMESTAMP.sql"

echo "💾 Creating database backup: $BACKUP_FILE"

pg_dump $DATABASE_URL > backups/$BACKUP_FILE

# Compress backup
gzip backups/$BACKUP_FILE

echo "✅ Backup created: backups/$BACKUP_FILE.gz"

# Keep only last 7 backups
cd backups && ls -t | tail -n +8 | xargs rm -f

echo "🧹 Cleaned up old backups"