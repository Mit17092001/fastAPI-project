// API Base URL
const API_BASE = '/api';

// Current editing IDs
let currentUserId = null;
let currentProductId = null;
let currentOrderId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    loadUsers();
    loadProducts();
    loadOrders();
});

// Tab Management
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.dataset.tab;
            
            // Remove active class from all tabs and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });
}

// Modal Management
function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    
    // Reset forms
    if (modalId === 'user-modal') {
        document.getElementById('user-form').reset();
        currentUserId = null;
    } else if (modalId === 'product-modal') {
        document.getElementById('product-form').reset();
        currentProductId = null;
    } else if (modalId === 'order-modal') {
        document.getElementById('order-form').reset();
        currentOrderId = null;
        document.getElementById('order-status-group').style.display = 'none';
    }
}

// Close modal on outside click
window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}


async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE}/users/`);
        const users = await response.json();
        
        const tbody = document.getElementById('users-table-body');
        
        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No users found. Add your first user!</td></tr>';
            return;
        }
        
        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.phone || '-'}</td>
                <td>${formatDate(user.created_at)}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-edit" onclick="editUser(${user.id})">Edit</button>
                        <button class="btn btn-delete" onclick="deleteUser(${user.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
        showToast('Failed to load users', 'error');
    }
}

function showUserModal() {
    document.getElementById('user-modal-title').textContent = 'Add User';
    document.getElementById('user-form').reset();
    currentUserId = null;
    showModal('user-modal');
}

async function editUser(id) {
    try {
        const response = await fetch(`${API_BASE}/users/${id}`);
        const user = await response.json();
        
        document.getElementById('user-modal-title').textContent = 'Edit User';
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-phone').value = user.phone || '';
        
        currentUserId = id;
        showModal('user-modal');
    } catch (error) {
        console.error('Error loading user:', error);
        showToast('Failed to load user details', 'error');
    }
}

async function submitUser(event) {
    event.preventDefault();
    
    const userData = {
        name: document.getElementById('user-name').value,
        email: document.getElementById('user-email').value,
        phone: document.getElementById('user-phone').value || null
    };
    
    try {
        let response;
        if (currentUserId) {
            // Update existing user
            response = await fetch(`${API_BASE}/users/${currentUserId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
        } else {
            // Create new user
            response = await fetch(`${API_BASE}/users/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
        }
        
        if (response.ok) {
            showToast(currentUserId ? 'User updated successfully' : 'User created successfully');
            closeModal('user-modal');
            loadUsers();
            loadOrders(); // Refresh orders in case user was updated
        } else {
            const error = await response.json();
            showToast(error.detail || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving user:', error);
        showToast('Failed to save user', 'error');
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their orders.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('User deleted successfully');
            loadUsers();
            loadOrders(); // Refresh orders
        } else {
            showToast('Failed to delete user', 'error');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        showToast('Failed to delete user', 'error');
    }
}

// ==================== PRODUCT OPERATIONS ====================

async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE}/products/`);
        const products = await response.json();
        
        const tbody = document.getElementById('products-table-body');
        
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="loading">No products found. Add your first product!</td></tr>';
            return;
        }
        
        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category || '-'}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>${product.stock}</td>
                <td>${formatDate(product.created_at)}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-edit" onclick="editProduct(${product.id})">Edit</button>
                        <button class="btn btn-delete" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        // Update order form dropdown
        updateProductDropdown(products);
    } catch (error) {
        console.error('Error loading products:', error);
        showToast('Failed to load products', 'error');
    }
}

function updateProductDropdown(products) {
    const select = document.getElementById('order-product');
    select.innerHTML = '<option value="">Select a product</option>' +
        products.map(p => `<option value="${p.id}">${p.name} - $${p.price.toFixed(2)} (Stock: ${p.stock})</option>`).join('');
}

function showProductModal() {
    document.getElementById('product-modal-title').textContent = 'Add Product';
    document.getElementById('product-form').reset();
    currentProductId = null;
    showModal('product-modal');
}

async function editProduct(id) {
    try {
        const response = await fetch(`${API_BASE}/products/${id}`);
        const product = await response.json();
        
        document.getElementById('product-modal-title').textContent = 'Edit Product';
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-description').value = product.description || '';
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-stock').value = product.stock;
        document.getElementById('product-category').value = product.category || '';
        
        currentProductId = id;
        showModal('product-modal');
    } catch (error) {
        console.error('Error loading product:', error);
        showToast('Failed to load product details', 'error');
    }
}

async function submitProduct(event) {
    event.preventDefault();
    
    const productData = {
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value || null,
        price: parseFloat(document.getElementById('product-price').value),
        stock: parseInt(document.getElementById('product-stock').value),
        category: document.getElementById('product-category').value || null
    };
    
    try {
        let response;
        if (currentProductId) {
            // Update existing product
            response = await fetch(`${API_BASE}/products/${currentProductId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
        } else {
            // Create new product
            response = await fetch(`${API_BASE}/products/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });
        }
        
        if (response.ok) {
            showToast(currentProductId ? 'Product updated successfully' : 'Product created successfully');
            closeModal('product-modal');
            loadProducts();
            loadOrders(); // Refresh orders in case product was updated
        } else {
            const error = await response.json();
            showToast(error.detail || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving product:', error);
        showToast('Failed to save product', 'error');
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product? This will also delete all orders for this product.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/products/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Product deleted successfully');
            loadProducts();
            loadOrders(); // Refresh orders
        } else {
            showToast('Failed to delete product', 'error');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showToast('Failed to delete product', 'error');
    }
}

// ==================== ORDER OPERATIONS ====================

async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders/`);
        const orders = await response.json();
        
        const tbody = document.getElementById('orders-table-body');
        
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="loading">No orders found. Create your first order!</td></tr>';
            return;
        }
        
        tbody.innerHTML = orders.map(order => `
            <tr>
                <td>${order.id}</td>
                <td>${order.user.name}</td>
                <td>${order.product.name}</td>
                <td>${order.quantity}</td>
                <td>$${order.total_price.toFixed(2)}</td>
                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                <td>${formatDate(order.created_at)}</td>
                <td>
                    <div class="actions">
                        <button class="btn btn-edit" onclick="editOrder(${order.id})">Edit</button>
                        <button class="btn btn-delete" onclick="deleteOrder(${order.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
        showToast('Failed to load orders', 'error');
    }
}

async function showOrderModal() {
    document.getElementById('order-modal-title').textContent = 'Create Order';
    document.getElementById('order-form').reset();
    document.getElementById('order-status-group').style.display = 'none';
    currentOrderId = null;
    
    // Load users for dropdown
    try {
        const response = await fetch(`${API_BASE}/users/`);
        const users = await response.json();
        
        const select = document.getElementById('order-user');
        select.innerHTML = '<option value="">Select a user</option>' +
            users.map(u => `<option value="${u.id}">${u.name} (${u.email})</option>`).join('');
    } catch (error) {
        console.error('Error loading users:', error);
    }
    
    showModal('order-modal');
}

async function editOrder(id) {
    try {
        const response = await fetch(`${API_BASE}/orders/${id}`);
        const order = await response.json();
        
        // Load users for dropdown
        const usersResponse = await fetch(`${API_BASE}/users/`);
        const users = await usersResponse.json();
        
        const userSelect = document.getElementById('order-user');
        userSelect.innerHTML = '<option value="">Select a user</option>' +
            users.map(u => `<option value="${u.id}" ${u.id === order.user_id ? 'selected' : ''}>${u.name} (${u.email})</option>`).join('');
        
        document.getElementById('order-modal-title').textContent = 'Edit Order';
        document.getElementById('order-id').value = order.id;
        document.getElementById('order-product').value = order.product_id;
        document.getElementById('order-quantity').value = order.quantity;
        document.getElementById('order-status').value = order.status;
        document.getElementById('order-status-group').style.display = 'block';
        
        currentOrderId = id;
        showModal('order-modal');
    } catch (error) {
        console.error('Error loading order:', error);
        showToast('Failed to load order details', 'error');
    }
}

async function submitOrder(event) {
    event.preventDefault();
    
    const orderData = {
        user_id: parseInt(document.getElementById('order-user').value),
        product_id: parseInt(document.getElementById('order-product').value),
        quantity: parseInt(document.getElementById('order-quantity').value)
    };
    
    if (currentOrderId) {
        orderData.status = document.getElementById('order-status').value;
    }
    
    try {
        let response;
        if (currentOrderId) {
            // Update existing order
            const updateData = {
                quantity: orderData.quantity,
                status: orderData.status
            };
            response = await fetch(`${API_BASE}/orders/${currentOrderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updateData)
            });
        } else {
            // Create new order
            response = await fetch(`${API_BASE}/orders/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
        }
        
        if (response.ok) {
            showToast(currentOrderId ? 'Order updated successfully' : 'Order created successfully');
            closeModal('order-modal');
            loadOrders();
            loadProducts(); // Refresh products to update stock
        } else {
            const error = await response.json();
            showToast(error.detail || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving order:', error);
        showToast('Failed to save order', 'error');
    }
}

async function deleteOrder(id) {
    if (!confirm('Are you sure you want to delete this order? Product stock will be restored.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/orders/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showToast('Order deleted successfully');
            loadOrders();
            loadProducts(); // Refresh products to update stock
        } else {
            showToast('Failed to delete order', 'error');
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        showToast('Failed to delete order', 'error');
    }
}
