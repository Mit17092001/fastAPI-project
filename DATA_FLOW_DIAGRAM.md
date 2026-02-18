# FastAPI CRUD Application - Data Flow Diagram

This document explains the complete data flow in the FastAPI CRUD application, showing how data moves between different files and components.

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER (Browser)                       │
│  ┌────────────────┐              ┌──────────────────────┐          │
│  │  index.html    │ ────────────▶│      app.js          │          │
│  │  (UI Layer)    │              │  (JavaScript Logic)  │          │
│  └────────────────┘              └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP Requests (AJAX/Fetch)
                                    │ (JSON Data)
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         SERVER LAYER (FastAPI)                       │
│  ┌────────────────┐              ┌──────────────────────┐          │
│  │    main.py     │ ◀───────────▶│     schemas.py       │          │
│  │  (API Routes)  │              │  (Data Validation)   │          │
│  └────────────────┘              └──────────────────────┘          │
│         │                                                            │
│         │ Uses                                                       │
│         ▼                                                            │
│  ┌────────────────┐              ┌──────────────────────┐          │
│  │   models.py    │ ◀───────────▶│    database.py       │          │
│  │ (ORM Models)   │              │  (DB Connection)     │          │
│  └────────────────┘              └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ SQL Queries
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER (PostgreSQL)                     │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │    users     │  │   products   │  │    orders    │             │
│  │    table     │  │    table     │  │    table     │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Detailed Data Flow by Operation

### 1️⃣ **Application Initialization Flow**

```
┌──────────────┐
│   main.py    │
│  (Line 1-14) │
└──────┬───────┘
       │
       ├─▶ Imports models.py ──────────┐
       │                                │
       ├─▶ Imports schemas.py          │
       │                                │
       ├─▶ Imports database.py ─────┐  │
       │                             │  │
       │                             ▼  ▼
       │                    ┌────────────────┐
       │                    │  database.py   │
       │                    │  - Loads .env  │
       │                    │  - Creates     │
       │                    │    engine      │
       │                    └────────┬───────┘
       │                             │
       ▼                             ▼
┌──────────────────┐      ┌─────────────────┐
│    models.py     │◀─────│  Base class     │
│  - User model    │      │  from database  │
│  - Product model │      └─────────────────┘
│  - Order model   │
└──────────────────┘
       │
       │ Line 10: models.Base.metadata.create_all(bind=engine)
       │
       ▼
┌──────────────────┐
│   PostgreSQL     │
│  Creates tables  │
│  if not exist    │
└──────────────────┘
```

**Files Involved:**
- `main.py` → Entry point
- `database.py` → Database connection setup
- `models.py` → Table definitions
- `.env` → Database credentials

---

### 2️⃣ **Page Load Flow (Frontend)**

```
User Opens Browser
       │
       ▼
┌──────────────────┐
│   main.py:17     │
│  @app.get("/")   │
└────────┬─────────┘
         │
         │ Returns
         ▼
┌──────────────────────┐
│  static/index.html   │
│  - Loads HTML        │
│  - Loads CSS         │
│  - Loads app.js      │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   app.js:10-15       │
│  DOMContentLoaded    │
│  - initTabs()        │
│  - loadUsers()       │
│  - loadProducts()    │
│  - loadOrders()      │
└──────────────────────┘
```

**Files Involved:**
- `main.py` (Line 16-18) → Serves HTML
- `static/index.html` → UI structure
- `static/js/app.js` → Frontend logic

---

### 3️⃣ **CREATE Operation Flow (Example: Creating a User)**

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (app.js)                                               │
└─────────────────────────────────────────────────────────────────┘

User clicks "Add User" button
       │
       ▼
app.js:123-128 (showUserModal)
       │
       │ User fills form and clicks "Save"
       ▼
app.js:149-189 (submitUser)
       │
       │ Collects form data (lines 152-156)
       │ userData = { name, email, phone }
       │
       │ Makes POST request (lines 169-173)
       ▼
fetch('/api/users/', {
    method: 'POST',
    body: JSON.stringify(userData)
})

       │ HTTP POST with JSON
       │
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (main.py)                                               │
└─────────────────────────────────────────────────────────────────┘

main.py:20-30 (@app.post("/api/users/"))
       │
       │ 1. Receives request
       ▼
schemas.py:11-12 (UserCreate)
       │
       │ 2. Validates data using Pydantic
       │    - Checks email format
       │    - Validates required fields
       ▼
main.py:22-24
       │
       │ 3. Checks if email already exists
       │    db.query(models.User).filter(...)
       ▼
database.py:16-21 (get_db)
       │
       │ 4. Gets database session
       ▼
main.py:26-29
       │
       │ 5. Creates User model instance
       │    db_user = models.User(**user.dict())
       │    db.add(db_user)
       │    db.commit()
       ▼
models.py:6-16 (User class)
       │
       │ 6. SQLAlchemy converts to SQL INSERT
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ DATABASE (PostgreSQL)                                           │
└─────────────────────────────────────────────────────────────────┘

INSERT INTO users (name, email, phone, created_at)
VALUES ('John Doe', 'john@example.com', '1234567890', NOW())
       │
       │ Returns inserted row with ID
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (main.py)                                               │
└─────────────────────────────────────────────────────────────────┘

main.py:29-30
       │
       │ db.refresh(db_user)
       │ return db_user (converted to JSON via schemas.User)
       ▼
schemas.py:19-24 (User schema)
       │
       │ Serializes to JSON response
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (app.js)                                               │
└─────────────────────────────────────────────────────────────────┘

app.js:176-180
       │
       │ Receives success response
       │ - Shows success toast
       │ - Closes modal
       │ - Calls loadUsers() to refresh table
       ▼
app.js:90-121 (loadUsers)
       │
       │ Fetches updated user list
       │ Updates table in index.html
       ▼
User sees new user in table
```

**Files Involved (in order):**
1. `static/js/app.js` → User interaction
2. `main.py` → API endpoint
3. `schemas.py` → Data validation
4. `database.py` → DB session
5. `models.py` → ORM model
6. PostgreSQL → Data storage
7. Back through the chain to frontend

---

### 4️⃣ **READ Operation Flow (Example: Loading Users)**

```
┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (app.js)                                               │
└─────────────────────────────────────────────────────────────────┘

app.js:90 (loadUsers function called)
       │
       │ GET request
       ▼
fetch('/api/users/')

       │
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (main.py)                                               │
└─────────────────────────────────────────────────────────────────┘

main.py:32-35 (@app.get("/api/users/"))
       │
       │ 1. Receives GET request
       ▼
database.py:16-21 (get_db)
       │
       │ 2. Gets database session
       ▼
main.py:34
       │
       │ 3. Queries database
       │    users = db.query(models.User).offset(skip).limit(limit).all()
       ▼
models.py:6-16 (User model)
       │
       │ 4. SQLAlchemy generates SQL SELECT
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ DATABASE (PostgreSQL)                                           │
└─────────────────────────────────────────────────────────────────┘

SELECT * FROM users LIMIT 100 OFFSET 0
       │
       │ Returns rows
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ BACKEND (main.py)                                               │
└─────────────────────────────────────────────────────────────────┘

main.py:35
       │
       │ return users
       ▼
schemas.py:19-24 (List[User])
       │
       │ Converts to JSON array
       ▼

┌─────────────────────────────────────────────────────────────────┐
│ FRONTEND (app.js)                                               │
└─────────────────────────────────────────────────────────────────┘

app.js:92-93
       │
       │ Receives JSON array of users
       ▼
app.js:102-116
       │
       │ Generates HTML table rows
       │ Updates DOM (index.html tbody)
       ▼
User sees data in table
```

---

### 5️⃣ **UPDATE Operation Flow (Example: Editing a User)**

```
User clicks "Edit" button on a user row
       │
       ▼
app.js:130-147 (editUser function)
       │
       │ 1. Fetches user details
       │    GET /api/users/{id}
       ▼
main.py:37-42 (@app.get("/api/users/{user_id}"))
       │
       │ Returns user data
       ▼
app.js:135-142
       │
       │ 2. Populates form with existing data
       │ 3. Shows modal
       │
       │ User modifies data and clicks "Save"
       ▼
app.js:149-189 (submitUser)
       │
       │ 4. Detects currentUserId is set
       │    Makes PUT request (lines 162-166)
       ▼
fetch('/api/users/{id}', {
    method: 'PUT',
    body: JSON.stringify(userData)
})

       │
       ▼
main.py:44-56 (@app.put("/api/users/{user_id}"))
       │
       │ 1. Validates with schemas.UserUpdate
       ▼
schemas.py:14-17 (UserUpdate)
       │
       │ 2. Allows partial updates (Optional fields)
       ▼
main.py:46-48
       │
       │ 3. Fetches existing user from DB
       ▼
main.py:50-52
       │
       │ 4. Updates only provided fields
       │    for key, value in update_data.items():
       │        setattr(db_user, key, value)
       ▼
main.py:54-56
       │
       │ 5. Commits changes
       │    db.commit()
       │    db.refresh(db_user)
       ▼
PostgreSQL: UPDATE users SET name=?, email=?, phone=? WHERE id=?
       │
       │ Returns updated row
       ▼
app.js:177-180
       │
       │ Shows success message
       │ Refreshes user list
       ▼
User sees updated data
```

---

### 6️⃣ **DELETE Operation Flow (Example: Deleting a User)**

```
User clicks "Delete" button
       │
       ▼
app.js:191-212 (deleteUser function)
       │
       │ 1. Shows confirmation dialog
       │    confirm('Are you sure...')
       │
       │ User confirms
       ▼
fetch('/api/users/{id}', {
    method: 'DELETE'
})

       │
       ▼
main.py:58-66 (@app.delete("/api/users/{user_id}"))
       │
       │ 1. Fetches user from DB
       ▼
main.py:60-62
       │
       │ 2. Checks if user exists
       ▼
main.py:64-65
       │
       │ 3. Deletes user
       │    db.delete(db_user)
       │    db.commit()
       ▼
models.py:16 (cascade="all, delete-orphan")
       │
       │ 4. CASCADE DELETE: Also deletes related orders
       ▼
PostgreSQL:
    DELETE FROM orders WHERE user_id = ?
    DELETE FROM users WHERE id = ?
       │
       ▼
app.js:202-204
       │
       │ Shows success message
       │ Refreshes user list AND orders list
       ▼
User sees user removed from table
```

---

### 7️⃣ **Complex Flow: Creating an Order (Multi-table Operation)**

```
User clicks "Create Order"
       │
       ▼
app.js:391-410 (showOrderModal)
       │
       │ 1. Loads users from /api/users/
       │ 2. Populates user dropdown
       │ 3. Product dropdown already populated from loadProducts()
       │
       │ User selects user, product, quantity and submits
       ▼
app.js:440-488 (submitOrder)
       │
       │ Collects: user_id, product_id, quantity
       │
       │ POST /api/orders/
       ▼
main.py:112-142 (@app.post("/api/orders/"))
       │
       │ 1. Validates with schemas.OrderCreate
       ▼
schemas.py:57-58 (OrderCreate)
       │
       ▼
main.py:114-116
       │
       │ 2. Validates user exists
       │    user = db.query(models.User).filter(...)
       ▼
main.py:118-120
       │
       │ 3. Validates product exists
       │    product = db.query(models.Product).filter(...)
       ▼
main.py:122-123
       │
       │ 4. Checks product stock
       │    if product.stock < order.quantity: raise error
       ▼
main.py:125-126
       │
       │ 5. Calculates total_price
       │    total_price = product.price * order.quantity
       ▼
main.py:129-134
       │
       │ 6. Creates order
       │    db_order = models.Order(...)
       ▼
main.py:137
       │
       │ 7. Updates product stock
       │    product.stock -= order.quantity
       ▼
main.py:139-141
       │
       │ 8. Commits both changes (order + product)
       │    db.add(db_order)
       │    db.commit()
       ▼
PostgreSQL (Transaction):
    INSERT INTO orders (...) VALUES (...)
    UPDATE products SET stock = stock - ? WHERE id = ?
       │
       ▼
main.py:142
       │
       │ Returns order with user and product details
       ▼
schemas.py:73-78 (OrderDetail)
       │
       │ Includes nested User and Product schemas
       ▼
app.js:476-479
       │
       │ Shows success message
       │ Refreshes orders AND products (to show updated stock)
       ▼
User sees new order and updated product stock
```

---

## 📁 File Responsibilities Summary

### **Backend Files**

| File | Purpose | Data Flow Role |
|------|---------|----------------|
| **main.py** | API routes & business logic | Orchestrates all operations, handles HTTP requests/responses |
| **models.py** | Database table definitions | Defines structure, relationships, and constraints |
| **schemas.py** | Data validation & serialization | Validates incoming data, formats outgoing data |
| **database.py** | Database connection | Provides DB sessions, manages connections |
| **.env** | Configuration | Stores database credentials |

### **Frontend Files**

| File | Purpose | Data Flow Role |
|------|---------|----------------|
| **index.html** | UI structure | Displays data, captures user input |
| **app.js** | Frontend logic | Makes API calls, updates DOM, handles events |
| **styles.css** | Styling | Visual presentation (no data flow) |

---

## 🔗 Database Relationships

```
┌──────────────┐
│    User      │
│  (models.py) │
│   Line 6-16  │
└──────┬───────┘
       │
       │ One-to-Many
       │ (orders relationship)
       │
       ▼
┌──────────────┐       ┌──────────────┐
│    Order     │◀──────│   Product    │
│  (models.py) │       │  (models.py) │
│  Line 32-45  │       │  Line 18-30  │
└──────────────┘       └──────────────┘
       │                      │
       │ Many-to-One          │ One-to-Many
       │                      │
       └──────────────────────┘
```

**Cascade Effects:**
- Deleting a **User** → Deletes all their **Orders** (Line 16 in models.py)
- Deleting a **Product** → Deletes all **Orders** for that product (Line 30 in models.py)

---

## 🎯 Key Data Transformations

### Request Flow (Frontend → Backend → Database)

```
JavaScript Object (app.js)
       │
       │ JSON.stringify()
       ▼
JSON String (HTTP Body)
       │
       │ FastAPI automatic parsing
       ▼
Pydantic Model (schemas.py)
       │
       │ .dict() method
       ▼
Python Dictionary
       │
       │ models.User(**dict)
       ▼
SQLAlchemy Model (models.py)
       │
       │ SQLAlchemy ORM
       ▼
SQL Query
       │
       ▼
PostgreSQL Database
```

### Response Flow (Database → Backend → Frontend)

```
PostgreSQL Row
       │
       │ SQLAlchemy ORM
       ▼
SQLAlchemy Model Instance (models.py)
       │
       │ Pydantic response_model
       ▼
Pydantic Model (schemas.py)
       │
       │ FastAPI automatic serialization
       ▼
JSON String (HTTP Response)
       │
       │ fetch().then(res => res.json())
       ▼
JavaScript Object (app.js)
       │
       │ Template literals
       ▼
HTML String
       │
       │ innerHTML
       ▼
DOM Elements (index.html)
```

---

## 🔍 Important Line References

### Critical Data Flow Points

**main.py:**
- Line 10: `models.Base.metadata.create_all(bind=engine)` - Creates tables
- Line 8: `from database import engine, get_db` - DB connection
- Line 22-24: Email uniqueness check
- Line 122-123: Stock validation
- Line 137: Stock update on order creation
- Line 188-190: Stock restoration on order deletion

**models.py:**
- Line 4: `from database import Base` - Inherits Base class
- Line 16: `cascade="all, delete-orphan"` - User → Orders cascade
- Line 30: `cascade="all, delete-orphan"` - Product → Orders cascade
- Line 36-37: Foreign keys linking Order to User and Product

**schemas.py:**
- Line 11-12: `UserCreate` - Validation for new users
- Line 14-17: `UserUpdate` - Partial update validation
- Line 73-78: `OrderDetail` - Nested response with user and product

**app.js:**
- Line 10-15: Initial data loading on page load
- Line 92: Fetch users from API
- Line 169-173: POST request to create user
- Line 179-180: Refresh data after operations
- Line 468-472: POST request to create order
- Line 479: Refresh products after order (stock update)

**database.py:**
- Line 7: `load_dotenv()` - Loads .env file
- Line 9: `DATABASE_URL` - Connection string
- Line 11: `create_engine()` - Creates DB engine
- Line 16-21: `get_db()` - Dependency injection for routes

---

## 🚀 Quick Reference: Complete Request Cycle

**Example: User creates a new product**

1. **User Action** → Clicks "Add Product" in `index.html`
2. **Frontend** → `app.js:259` shows modal
3. **User Input** → Fills form and submits
4. **Frontend** → `app.js:287` collects data
5. **HTTP Request** → `app.js:309` POST to `/api/products/`
6. **Backend** → `main.py:68` receives request
7. **Validation** → `schemas.py:34` validates ProductCreate
8. **ORM** → `main.py:70` creates models.Product instance
9. **Database** → `models.py:18-30` defines structure
10. **SQL** → SQLAlchemy generates INSERT statement
11. **PostgreSQL** → Stores data, returns ID
12. **Response** → `schemas.py:44-49` serializes to JSON
13. **Frontend** → `app.js:317` receives success
14. **UI Update** → `app.js:319` refreshes product table
15. **User Sees** → New product appears in `index.html` table

---

## 💡 Tips for Understanding Data Flow

1. **Follow the imports**: Start from `main.py` and see what it imports
2. **Trace a single operation**: Pick one CRUD operation and follow it through all files
3. **Check line numbers**: Use the line references provided above
4. **Understand relationships**: See how User → Order ← Product are connected
5. **Watch for cascades**: Deleting a user also deletes their orders
6. **Stock management**: Creating/updating/deleting orders affects product stock

---

## 🎓 Learning Path

To understand the complete flow:

1. Start with **database.py** - Understand DB connection
2. Read **models.py** - See table structures
3. Check **schemas.py** - Understand validation
4. Study **main.py** - See how everything connects
5. Explore **app.js** - See frontend API calls
6. Look at **index.html** - See UI structure

---

**Created for better understanding of the FastAPI CRUD application architecture.**
