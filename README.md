# FastAPI CRUD Application with PostgreSQL

A modern, full-stack CRUD application built with FastAPI and PostgreSQL, featuring a beautiful dark-themed frontend interface.

## Features

- ✨ **Complete CRUD Operations** for Users, Products, and Orders
- 🗄️ **PostgreSQL Database** with SQLAlchemy ORM
- 🔗 **Relational Data** with foreign keys and cascading deletes
- 🎨 **Modern UI** with dark theme, gradients, and animations
- 📱 **Responsive Design** works on all devices
- ⚡ **Real-time Updates** with async operations
- 🔔 **Toast Notifications** for user feedback
- 📊 **Data Validation** with Pydantic schemas

## Database Schema

### Users Table
- `id` (Primary Key)
- `name`
- `email` (Unique)
- `phone`
- `created_at`

### Products Table
- `id` (Primary Key)
- `name`
- `description`
- `price`
- `stock`
- `category`
- `created_at`

### Orders Table
- `id` (Primary Key)
- `user_id` (Foreign Key → Users)
- `product_id` (Foreign Key → Products)
- `quantity`
- `total_price`
- `status` (pending, processing, completed, cancelled)
- `created_at`

## Prerequisites

- Python 3.8+
- PostgreSQL 12+

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd /home/creole/Mit/fastAPI
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Linux/Mac
   # or
   venv\Scripts\activate  # On Windows
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL:**
   
   Create a database:
   ```sql
   CREATE DATABASE fastapi_db;
   ```

5. **Configure environment variables:**
   
   Copy `.env.example` to `.env` and update with your database credentials:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```
   DATABASE_URL=postgresql://your_username:your_password@localhost:5432/fastapi_db
   ```

## Running the Application

1. **Start the FastAPI server:**
   ```bash
   uvicorn main:app --reload
   ```

2. **Access the application:**
   - Frontend: http://localhost:8000
   - API Documentation: http://localhost:8000/docs
   - Alternative API Docs: http://localhost:8000/redoc

## API Endpoints

### Users
- `GET /api/users/` - List all users
- `POST /api/users/` - Create a new user
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### Products
- `GET /api/products/` - List all products
- `POST /api/products/` - Create a new product
- `GET /api/products/{id}` - Get product by ID
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

### Orders
- `GET /api/orders/` - List all orders
- `POST /api/orders/` - Create a new order
- `GET /api/orders/{id}` - Get order by ID
- `PUT /api/orders/{id}` - Update order
- `DELETE /api/orders/{id}` - Delete order

## Project Structure

```
fastAPI/
├── main.py              # FastAPI application and routes
├── models.py            # SQLAlchemy database models
├── schemas.py           # Pydantic schemas for validation
├── database.py          # Database configuration
├── requirements.txt     # Python dependencies
├── .env.example         # Example environment variables
├── .env                 # Your environment variables (create this)
└── static/
    ├── index.html       # Main HTML page
    ├── css/
    │   └── styles.css   # Styling
    └── js/
        └── app.js       # Frontend JavaScript
```

## Features Explained

### Stock Management
- When an order is created, product stock is automatically decreased
- When an order is deleted, product stock is restored
- Orders cannot be created if insufficient stock

### Cascading Deletes
- Deleting a user deletes all their orders
- Deleting a product deletes all orders for that product

### Data Validation
- Email validation for users
- Price and stock must be positive numbers
- Required fields are enforced

### Status Management
- Orders have status: pending, processing, completed, cancelled
- Status can be updated when editing an order

## Development

To run in development mode with auto-reload:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Production Deployment

For production, use a production-grade server:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Technologies Used

- **Backend:**
  - FastAPI - Modern Python web framework
  - SQLAlchemy - SQL toolkit and ORM
  - Pydantic - Data validation
  - PostgreSQL - Relational database
  - Uvicorn - ASGI server

- **Frontend:**
  - HTML5
  - CSS3 (Custom styling with gradients and animations)
  - Vanilla JavaScript (ES6+)
  - Inter Font (Google Fonts)

## License

MIT License - feel free to use this project for learning or production!
