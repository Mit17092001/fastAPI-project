"""
Seed script to populate the database with sample data
Run this after setting up the database to get started quickly
"""

import requests
import json

BASE_URL = "http://localhost:8000/api"

# Sample Users
users = [
    {"name": "John Doe", "email": "john@example.com", "phone": "+1234567890"},
    {"name": "Jane Smith", "email": "jane@example.com", "phone": "+1987654321"},
    {"name": "Bob Johnson", "email": "bob@example.com", "phone": "+1122334455"},
    {"name": "Alice Williams", "email": "alice@example.com", "phone": "+1555666777"},
]

# Sample Products
products = [
    {
        "name": "Laptop Pro 15",
        "description": "High-performance laptop with 16GB RAM and 512GB SSD",
        "price": 1299.99,
        "stock": 15,
        "category": "Electronics"
    },
    {
        "name": "Wireless Mouse",
        "description": "Ergonomic wireless mouse with precision tracking",
        "price": 29.99,
        "stock": 50,
        "category": "Accessories"
    },
    {
        "name": "Mechanical Keyboard",
        "description": "RGB mechanical keyboard with blue switches",
        "price": 89.99,
        "stock": 30,
        "category": "Accessories"
    },
    {
        "name": "4K Monitor",
        "description": "27-inch 4K UHD monitor with HDR support",
        "price": 449.99,
        "stock": 20,
        "category": "Electronics"
    },
    {
        "name": "USB-C Hub",
        "description": "7-in-1 USB-C hub with HDMI and SD card reader",
        "price": 39.99,
        "stock": 40,
        "category": "Accessories"
    },
    {
        "name": "Noise Cancelling Headphones",
        "description": "Premium wireless headphones with active noise cancellation",
        "price": 299.99,
        "stock": 25,
        "category": "Audio"
    },
]

# Sample Orders (will be created after users and products)
orders_template = [
    {"user_index": 0, "product_index": 0, "quantity": 1},
    {"user_index": 1, "product_index": 1, "quantity": 2},
    {"user_index": 0, "product_index": 2, "quantity": 1},
    {"user_index": 2, "product_index": 3, "quantity": 1},
    {"user_index": 3, "product_index": 4, "quantity": 3},
    {"user_index": 1, "product_index": 5, "quantity": 1},
]

def create_users():
    print("Creating users...")
    created_users = []
    for user in users:
        try:
            response = requests.post(f"{BASE_URL}/users/", json=user)
            if response.status_code == 201:
                created_user = response.json()
                created_users.append(created_user)
                print(f"✓ Created user: {created_user['name']}")
            else:
                print(f"✗ Failed to create user: {user['name']} - {response.text}")
        except Exception as e:
            print(f"✗ Error creating user: {e}")
    return created_users

def create_products():
    print("\nCreating products...")
    created_products = []
    for product in products:
        try:
            response = requests.post(f"{BASE_URL}/products/", json=product)
            if response.status_code == 201:
                created_product = response.json()
                created_products.append(created_product)
                print(f"✓ Created product: {created_product['name']}")
            else:
                print(f"✗ Failed to create product: {product['name']} - {response.text}")
        except Exception as e:
            print(f"✗ Error creating product: {e}")
    return created_products

def create_orders(created_users, created_products):
    print("\nCreating orders...")
    created_orders = []
    for order_template in orders_template:
        try:
            user = created_users[order_template["user_index"]]
            product = created_products[order_template["product_index"]]
            
            order = {
                "user_id": user["id"],
                "product_id": product["id"],
                "quantity": order_template["quantity"]
            }
            
            response = requests.post(f"{BASE_URL}/orders/", json=order)
            if response.status_code == 201:
                created_order = response.json()
                created_orders.append(created_order)
                print(f"✓ Created order: {user['name']} ordered {order_template['quantity']}x {product['name']}")
            else:
                print(f"✗ Failed to create order - {response.text}")
        except Exception as e:
            print(f"✗ Error creating order: {e}")
    return created_orders

def main():
    print("=" * 60)
    print("FastAPI CRUD - Database Seeding Script")
    print("=" * 60)
    print("\nMake sure the FastAPI server is running on http://localhost:8000")
    print()
    
    try:
        # Test connection
        response = requests.get(f"{BASE_URL}/users/")
        if response.status_code != 200:
            print("✗ Cannot connect to API. Make sure the server is running.")
            return
    except Exception as e:
        print(f"✗ Cannot connect to API: {e}")
        print("\nPlease start the server with: uvicorn main:app --reload")
        return
    
    # Create data
    created_users = create_users()
    created_products = create_products()
    created_orders = create_orders(created_users, created_products)
    
    print("\n" + "=" * 60)
    print("Summary:")
    print(f"✓ Created {len(created_users)} users")
    print(f"✓ Created {len(created_products)} products")
    print(f"✓ Created {len(created_orders)} orders")
    print("=" * 60)
    print("\n🎉 Database seeding complete!")
    print("Visit http://localhost:8000 to see the data\n")

if __name__ == "__main__":
    main()
