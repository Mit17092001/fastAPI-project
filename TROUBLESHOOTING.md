# Troubleshooting Guide

## Common Issues and Solutions

### 1. Database Connection Errors

#### Error: "could not connect to server: Connection refused"

**Solution:**
```bash
# Check if PostgreSQL is running
sudo service postgresql status

# If not running, start it
sudo service postgresql start

# Or with Docker
docker-compose up -d
```

#### Error: "FATAL: database 'fastapi_db' does not exist"

**Solution:**
```bash
# Create the database
sudo -u postgres psql
CREATE DATABASE fastapi_db;
\q

# Or with Docker (database is auto-created)
docker-compose up -d
```

#### Error: "FATAL: password authentication failed"

**Solution:**
- Check your `.env` file credentials
- Make sure they match your PostgreSQL setup
- For Docker setup, use: `postgresql://fastapi_user:fastapi_pass@localhost:5432/fastapi_db`

### 2. Python/Dependency Issues

#### Error: "ModuleNotFoundError: No module named 'fastapi'"

**Solution:**
```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Error: "No module named 'psycopg2'"

**Solution:**
```bash
# Install PostgreSQL development libraries first
sudo apt-get install libpq-dev python3-dev  # Ubuntu/Debian
# or
brew install postgresql  # macOS

# Then install psycopg2
pip install psycopg2-binary
```

### 3. Port Already in Use

#### Error: "Address already in use"

**Solution:**
```bash
# Find process using port 8000
lsof -i :8000

# Kill the process
kill -9 <PID>

# Or use a different port
uvicorn main:app --reload --port 8001
```

### 4. Frontend Issues

#### Issue: Blank page or "Cannot GET /"

**Solution:**
- Make sure the server is running: `uvicorn main:app --reload`
- Check that `static/` directory exists with all files
- Clear browser cache and reload

#### Issue: "Failed to load users/products/orders"

**Solution:**
- Open browser console (F12) to see error details
- Check if API is accessible: http://localhost:8000/api/users/
- Verify database connection in backend

#### Issue: "Email already registered" when creating user

**Solution:**
- This is expected behavior - emails must be unique
- Use a different email address
- Or delete the existing user first

### 5. CORS Issues (if accessing from different domain)

**Solution:**
Add CORS middleware to `main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 6. Docker Issues

#### Error: "Cannot connect to the Docker daemon"

**Solution:**
```bash
# Start Docker service
sudo service docker start

# Or
sudo systemctl start docker
```

#### Error: "port is already allocated"

**Solution:**
```bash
# Stop existing container
docker-compose down

# Or change port in docker-compose.yml
ports:
  - "5433:5432"  # Use 5433 instead of 5432
```

### 7. Database Migration Issues

#### Issue: Tables not created

**Solution:**
```bash
# The tables are auto-created when you start the app
# But you can force recreation by:

# 1. Stop the app
# 2. Drop and recreate database
sudo -u postgres psql
DROP DATABASE fastapi_db;
CREATE DATABASE fastapi_db;
\q

# 3. Restart the app
uvicorn main:app --reload
```

### 8. Performance Issues

#### Issue: Slow queries or timeouts

**Solution:**
- Add indexes to frequently queried columns (already done for email)
- Use pagination parameters: `/api/users/?skip=0&limit=10`
- Check PostgreSQL logs for slow queries

### 9. Seed Data Script Issues

#### Error: "Cannot connect to API"

**Solution:**
```bash
# Make sure the server is running first
uvicorn main:app --reload

# Then in another terminal
python seed_data.py
```

#### Error: "Email already registered" during seeding

**Solution:**
```bash
# Clear existing data first
# Option 1: Delete via UI
# Option 2: Recreate database
# Option 3: Modify seed_data.py with different emails
```

### 10. Static Files Not Loading

#### Error: 404 on CSS/JS files

**Solution:**
- Verify directory structure:
  ```
  static/
  ├── index.html
  ├── css/
  │   └── styles.css
  └── js/
      └── app.js
  ```
- Check file permissions: `chmod -R 755 static/`
- Restart the server

## Getting Help

If you're still having issues:

1. **Check the logs:**
   ```bash
   # Server logs show in the terminal where you ran uvicorn
   # Look for error messages and stack traces
   ```

2. **Test the API directly:**
   - Visit http://localhost:8000/docs
   - Try API endpoints manually
   - Check response codes and messages

3. **Verify environment:**
   ```bash
   # Check Python version (should be 3.8+)
   python --version
   
   # Check PostgreSQL version (should be 12+)
   psql --version
   
   # List installed packages
   pip list
   ```

4. **Enable debug mode:**
   In `main.py`, add:
   ```python
   app = FastAPI(debug=True)
   ```

5. **Check database connection:**
   ```python
   # Run this in Python shell
   from database import engine
   from sqlalchemy import text
   
   with engine.connect() as conn:
       result = conn.execute(text("SELECT 1"))
       print(result.fetchone())
   ```

## Still Need Help?

- Check FastAPI documentation: https://fastapi.tiangolo.com/
- Check SQLAlchemy documentation: https://docs.sqlalchemy.org/
- Review the code comments in the project files
- Check PostgreSQL logs: `sudo tail -f /var/log/postgresql/postgresql-*.log`
