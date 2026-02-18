#!/bin/bash

echo "🗄️  PostgreSQL Database Setup"
echo "=============================="
echo ""

# Create database and user
sudo -u postgres psql << EOF
-- Create database
CREATE DATABASE fastapi_db;

-- Create user (if needed)
-- CREATE USER fastapi_user WITH PASSWORD 'fastapi_pass';

-- Grant privileges
-- GRANT ALL PRIVILEGES ON DATABASE fastapi_db TO fastapi_user;

-- Show databases
\l

EOF

echo ""
echo "✅ Database 'fastapi_db' created successfully!"
echo ""
echo "Update your .env file with:"
echo "DATABASE_URL=postgresql://postgres:@localhost:5432/fastapi_db"
echo ""
