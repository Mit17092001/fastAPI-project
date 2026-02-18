# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
# Run the setup script
./setup.sh

# Or manually:
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Step 2: Configure Database

**Option A: Use PostgreSQL (Recommended)**
```bash
# Install PostgreSQL if not already installed
sudo apt-get install postgresql postgresql-contrib  # Ubuntu/Debian
# or
brew install postgresql  # macOS

# Start PostgreSQL service
sudo service postgresql start  # Linux
# or
brew services start postgresql  # macOS

# Create database
sudo -u postgres psql
CREATE DATABASE fastapi_db;
CREATE USER fastapi_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE fastapi_db TO fastapi_user;
\q

# Update .env file
DATABASE_URL=postgresql://fastapi_user:your_password@localhost:5432/fastapi_db
```

**Option B: Use Docker (Easy Setup)**
```bash
# Run PostgreSQL in Docker
docker run --name fastapi-postgres \
  -e POSTGRES_DB=fastapi_db \
  -e POSTGRES_USER=fastapi_user \
  -e POSTGRES_PASSWORD=fastapi_pass \
  -p 5432:5432 \
  -d postgres:15

# Update .env file
DATABASE_URL=postgresql://fastapi_user:fastapi_pass@localhost:5432/fastapi_db
```

### Step 3: Run the Application
```bash
# Activate virtual environment
source venv/bin/activate

# Start the server
uvicorn main:app --reload

# Open in browser
# http://localhost:8000
```

## 📝 First Time Usage

1. **Add Users**: Click "Add User" button in the Users tab
2. **Add Products**: Switch to Products tab and add some products
3. **Create Orders**: Go to Orders tab and create orders linking users and products

## 🎯 Sample Data

You can use the API to quickly add sample data:

```bash
# Add a sample user
curl -X POST "http://localhost:8000/api/users/" \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "phone": "+1234567890"}'

# Add a sample product
curl -X POST "http://localhost:8000/api/products/" \
  -H "Content-Type: application/json" \
  -d '{"name": "Laptop", "description": "High-performance laptop", "price": 999.99, "stock": 10, "category": "Electronics"}'
```

## 🔍 Troubleshooting

### Database Connection Error
- Check if PostgreSQL is running: `sudo service postgresql status`
- Verify credentials in `.env` file
- Ensure database exists: `psql -U postgres -c "\l"`

### Port Already in Use
```bash
# Use a different port
uvicorn main:app --reload --port 8001
```

### Module Not Found
```bash
# Ensure virtual environment is activated
source venv/bin/activate
# Reinstall dependencies
pip install -r requirements.txt
```

## 📚 Learn More

- FastAPI Documentation: https://fastapi.tiangolo.com/
- SQLAlchemy Documentation: https://docs.sqlalchemy.org/
- PostgreSQL Documentation: https://www.postgresql.org/docs/
