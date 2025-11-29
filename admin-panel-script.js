// Check if owner is logged in
window.addEventListener('load', () => {
    if (localStorage.getItem('ownerLoggedIn') !== 'true') {
        window.location.href = 'admin-login.html';
    }
    
    const ownerEmail = localStorage.getItem('ownerEmail');
    document.getElementById('ownerEmail').textContent = '👤 ' + ownerEmail;
    
    loadProducts();
    loadOrders();
    updateStats();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);
    document.getElementById('editProductForm').addEventListener('submit', handleEditProduct);
    document.getElementById('searchProducts').addEventListener('input', filterProducts);
    document.getElementById('filterCategory').addEventListener('change', filterProducts);
}

// Show/Hide sections
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    // Show selected section
    if (sectionName === 'products') {
        document.getElementById('products-section').classList.add('active');
    } else if (sectionName === 'add') {
        document.getElementById('add-section').classList.add('active');
    } else if (sectionName === 'orders') {
        document.getElementById('orders-section').classList.add('active');
    } else if (sectionName === 'stats') {
        document.getElementById('stats-section').classList.add('active');
    } else if (sectionName === 'settings') {
        document.getElementById('settings-section').classList.add('active');
    }
    
    // Mark nav item as active
    event.target.classList.add('active');
}

// ===== PRODUCTS MANAGEMENT =====

// Handle add product
function handleAddProduct(e) {
    e.preventDefault();

    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value.trim();
    const emoji = document.getElementById('productEmoji').value.trim() || '📦';
    const description = document.getElementById('productDescription').value.trim();

    if (!name || !price) {
        alert('الرجاء إدخال اسم المنتج والسعر');
        return;
    }

    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const newProduct = {
        id: Date.now(),
        name: name,
        price: price,
        category: category || 'عام',
        image: emoji,
        description: description,
        currency: 'دينار'
    };

    // Handle image upload (add form)
    const imageFile = document.getElementById('addProductImage') ? document.getElementById('addProductImage').files[0] : null;
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = (event) => {
            newProduct.imageData = event.target.result;
            products.push(newProduct);
            localStorage.setItem('mouadShopProducts', JSON.stringify(products));

            document.getElementById('addProductForm').reset();
            loadProducts();
            updateStats();

            alert('✓ تمت إضافة المنتج مع الصورة بنجاح!');
            showSection('products');
            document.querySelector('.nav-item').click();
        };
        reader.readAsDataURL(imageFile);
    } else {
        products.push(newProduct);
        localStorage.setItem('mouadShopProducts', JSON.stringify(products));

        document.getElementById('addProductForm').reset();
        loadProducts();
        updateStats();

        alert('✓ تمت إضافة المنتج بنجاح!');
        showSection('products');
        document.querySelector('.nav-item').click();
    }
}

// Load and display products
function loadProducts() {
    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const tableBody = document.getElementById('productsTableBody');
    const emptyState = document.getElementById('emptyState');

    tableBody.innerHTML = '';

    if (products.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    products.forEach(product => {
        const row = document.createElement('tr');
        const imgCell = product.imageData ? `<td><img src="${product.imageData}" alt="${product.name}" style="max-width:48px;max-height:48px;object-fit:contain;"/></td>` : `<td><span style="font-size: 24px;">${product.image}</span></td>`;
        row.innerHTML = `
            ${imgCell}
            <td><strong>${product.name}</strong></td>
            <td>${product.description || '-'}</td>
            <td><strong>${product.price}</strong> ${product.currency}</td>
            <td>${product.category || 'عام'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="openEditModal(${product.id})">تعديل</button>
                    <button class="btn btn-delete" onclick="deleteProduct(${product.id})">حذف</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Filter products
function filterProducts() {
    const searchTerm = document.getElementById('searchProducts').value.toLowerCase();
    const selectedCategory = document.getElementById('filterCategory').value;
    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const tableBody = document.getElementById('productsTableBody');
    const emptyState = document.getElementById('emptyState');

    const filtered = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);
        const matchesCategory = !selectedCategory || product.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    tableBody.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    filtered.forEach(product => {
        const row = document.createElement('tr');
        const imgCell = product.imageData ? `<td><img src="${product.imageData}" alt="${product.name}" style="max-width:48px;max-height:48px;object-fit:contain;"/></td>` : `<td><span style="font-size: 24px;">${product.image}</span></td>`;
        row.innerHTML = `
            ${imgCell}
            <td><strong>${product.name}</strong></td>
            <td>${product.description || '-'}</td>
            <td><strong>${product.price}</strong> ${product.currency}</td>
            <td>${product.category || 'عام'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-edit" onclick="openEditModal(${product.id})">تعديل</button>
                    <button class="btn btn-delete" onclick="deleteProduct(${product.id})">حذف</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Open edit modal
function openEditModal(productId) {
    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const product = products.find(p => p.id === productId);

    if (product) {
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductCategory').value = product.category || '';
        document.getElementById('editProductEmoji').value = product.image;
        document.getElementById('editProductDescription').value = product.description || '';

        document.getElementById('editModal').classList.add('show');
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
}

// Handle edit product
function handleEditProduct(e) {
    e.preventDefault();

    const id = parseInt(document.getElementById('editProductId').value);
    const name = document.getElementById('editProductName').value.trim();
    const price = parseFloat(document.getElementById('editProductPrice').value);
    const category = document.getElementById('editProductCategory').value.trim();
    const emoji = document.getElementById('editProductEmoji').value.trim();
    const description = document.getElementById('editProductDescription').value.trim();

    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const productIndex = products.findIndex(p => p.id === id);

    if (productIndex !== -1) {
        products[productIndex].name = name;
        products[productIndex].price = price;
        products[productIndex].category = category || products[productIndex].category;
        products[productIndex].image = emoji || products[productIndex].image;
        products[productIndex].description = description;
        // Check for new image file in edit modal
        const editImageFile = document.getElementById('editProductImage') ? document.getElementById('editProductImage').files[0] : null;
        if (editImageFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                products[productIndex].imageData = event.target.result;
                localStorage.setItem('mouadShopProducts', JSON.stringify(products));
                closeEditModal();
                loadProducts();
                updateStats();
                alert('✓ تم تعديل المنتج مع الصورة بنجاح!');
            };
            reader.readAsDataURL(editImageFile);
        } else {
            localStorage.setItem('mouadShopProducts', JSON.stringify(products));
            closeEditModal();
            loadProducts();
            updateStats();
            alert('✓ تم تعديل المنتج بنجاح!');
        }
    }
}

// Delete product
function deleteProduct(productId) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
        const filtered = products.filter(p => p.id !== productId);
        localStorage.setItem('mouadShopProducts', JSON.stringify(filtered));
        loadProducts();
        updateStats();
        alert('✓ تم حذف المنتج!');
    }
}

// ===== ORDERS MANAGEMENT =====

// Load and display orders
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('mouadShopOrders') || '[]');
    const tableBody = document.getElementById('ordersTableBody');
    const emptyState = document.getElementById('emptyOrders');

    tableBody.innerHTML = '';

    if (orders.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    orders.forEach(order => {
        const row = document.createElement('tr');
        const orderDate = new Date(order.createdAt).toLocaleDateString('ar-LY');
        row.innerHTML = `
            <td><strong>${order.orderNumber}</strong></td>
            <td>${order.customerName}</td>
            <td>${order.phone}</td>
            <td>${order.payment === 'ccp' ? 'CCP' : order.payment === 'mobi' ? 'بريدي موب' : 'دفع يدوي'}</td>
            <td><strong>${order.total.toFixed(2)} د</strong></td>
            <td>
                <span class="status-badge" style="background: ${order.status === 'pending' ? '#ffa502' : '#2ed573'}; color: white; padding: 4px 8px; border-radius: 3px; font-size: 12px;">
                    ${order.status === 'pending' ? 'قيد الانتظار' : 'مكتمل'}
                </span>
            </td>
            <td>${orderDate}</td>
            <td>
                <button class="btn btn-edit" onclick="showOrderDetails(${orders.indexOf(order)})">عرض</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Show order details
function showOrderDetails(orderIndex) {
    const orders = JSON.parse(localStorage.getItem('mouadShopOrders') || '[]');
    const order = orders[orderIndex];

    if (order) {
        let itemsHtml = '<ul style="list-style: none; padding: 10px 0;">';
        order.items.forEach(item => {
            itemsHtml += `<li style="padding: 8px 0; border-bottom: 1px solid #eee;">
                <strong>${item.name}</strong> x${item.quantity} = ${(item.price * item.quantity).toFixed(2)} د
            </li>`;
        });
        itemsHtml += '</ul>';

        const detailsHtml = `
            <div style="border-bottom: 1px solid #eee; padding: 15px 0;">
                <p><strong>🏷️ رقم الطلب:</strong> ${order.orderNumber}</p>
                <p><strong>👤 اسم المشتري:</strong> ${order.customerName}</p>
                <p><strong>📞 رقم الهاتف:</strong> ${order.phone}</p>
                <p><strong>📧 البريد:</strong> ${order.email || '-'}</p>
                <p><strong>💳 طريقة الدفع:</strong> ${order.payment === 'ccp' ? 'CCP' : order.payment === 'mobi' ? 'بريدي موب' : 'دفع يدوي'}</p>
            </div>
            <div style="border-bottom: 1px solid #eee; padding: 15px 0;">
                <h4 style="margin-bottom: 10px;">📦 العناصر:</h4>
                ${itemsHtml}
            </div>
            <div style="padding: 15px 0;">
                <p><strong>💰 الإجمالي الفرعي:</strong> ${order.subtotal.toFixed(2)} د</p>
                <p><strong>🏛️ الضريبة (5%):</strong> ${order.tax.toFixed(2)} د</p>
                <p style="font-size: 18px; color: #667eea;"><strong>📊 الإجمالي:</strong> ${order.total.toFixed(2)} د</p>
                <p><strong>📅 التاريخ:</strong> ${new Date(order.createdAt).toLocaleString('ar-LY')}</p>
            </div>
        `;

        document.getElementById('orderTitle').textContent = 'تفاصيل الطلب - ' + order.orderNumber;
        document.getElementById('orderDetails').innerHTML = detailsHtml;
        document.getElementById('orderModal').classList.add('show');
    }
}

// Close order modal
function closeOrderModal() {
    document.getElementById('orderModal').classList.remove('show');
}

// ===== STATISTICS =====

// Update stats
function updateStats() {
    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const orders = JSON.parse(localStorage.getItem('mouadShopOrders') || '[]');
    
    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + (p.price || 0), 0);
    const avgPrice = totalProducts > 0 ? (totalValue / totalProducts).toFixed(2) : 0;
    const totalOrders = orders.length;

    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalValue').textContent = totalValue.toFixed(2) + ' د';
    document.getElementById('avgPrice').textContent = avgPrice + ' د';
    document.getElementById('totalOrders').textContent = totalOrders;
}

// ===== SETTINGS =====

// Save settings
function saveSettings() {
    const whatsapp = document.getElementById('whatsappNumber').value;
    const facebook = document.getElementById('facebookLink').value;
    
    localStorage.setItem('shopWhatsapp', whatsapp);
    localStorage.setItem('shopFacebook', facebook);
    
    alert('✓ تم حفظ الإعدادات!');
}

// ===== EXPORT =====

// Export products
function exportProducts() {
    const products = JSON.parse(localStorage.getItem('mouadShopProducts') || '[]');
    const dataStr = JSON.stringify(products, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mouad-shop-products-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    alert('✓ تم تصدير المنتجات!');
}

// Export orders
function exportOrders() {
    const orders = JSON.parse(localStorage.getItem('mouadShopOrders') || '[]');
    const dataStr = JSON.stringify(orders, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mouad-shop-orders-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    alert('✓ تم تصدير الطلبات!');
}

// Clear all products
function clearAllProducts() {
    if (confirm('⚠️ سيتم حذف جميع المنتجات! هل أنت متأكد؟')) {
        localStorage.setItem('mouadShopProducts', JSON.stringify([]));
        loadProducts();
        updateStats();
        alert('✓ تم حذف جميع المنتجات!');
    }
}

// ===== LOGOUT =====

// Logout owner
function logoutOwner() {
    if (confirm('هل تريد تسجيل الخروج؟')) {
        localStorage.removeItem('ownerLoggedIn');
        localStorage.removeItem('ownerEmail');
        window.location.href = 'admin-login.html';
    }
}

// Close modals on outside click
document.addEventListener('click', function(e) {
    const editModal = document.getElementById('editModal');
    const orderModal = document.getElementById('orderModal');
    
    if (e.target === editModal) {
        closeEditModal();
    }
    if (e.target === orderModal) {
        closeOrderModal();
    }
});
