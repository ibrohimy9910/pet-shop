// Data is now loaded from db.js

// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let products = JSON.parse(localStorage.getItem('admin_products')) || [...PRODUCTS_DATA];

// Clean up product names from sequential numbers if any exist
products = products.map(p => ({
    ...p,
    name: p.name.replace(/ №\d+/g, '').replace(/ - Mahsulot \d+/g, '')
}));
let orders = JSON.parse(localStorage.getItem('admin_orders')) || [];
let allMessages = JSON.parse(localStorage.getItem('admin_messages')) || [
    { id: 1, user: "+998 90 123 45 67", text: "Assalomu alaykum, yetkazib berish qancha vaqt oladi?", time: "10:20", sender: "user", image: null },
    { id: 2, user: "+998 90 123 45 67", text: "Va alaykum assalom! 24 soat ichida yetkazamiz.", time: "10:25", sender: "admin", image: null }
];
let activeChatUser = null;
let editingProductId = null;

// ===== DOM ELEMENTS =====
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products); // Render Grid
    updateCartIcon();
    checkAuth();
    setupEventListeners();
});

// ===== CORE FUNCTIONS =====
// ===== CORE FUNCTIONS =====
function checkAuth() {
    const btn = $('#adminBtn');
    const span = btn.querySelector('span');

    if (currentUser) {
        span.textContent = 'Kabinet';
        btn.classList.add('logged-in');
    } else {
        span.textContent = 'Kirish';
        btn.classList.remove('logged-in');
    }
}

window.filterCatalog = (catId) => {
    showHome();
    closeCatalog();

    // UI Elements
    const hero = $('#mainHeroSlider');
    const categoriesSection = $('#mainCategoriesSection');
    const homeHeader = $('#homeSectionHeader');
    const catHeader = $('#categoryPageHeader');

    const catMappings = {
        'all': 'Barcha mahsulotlar',
        'food': "Oziq-ovqat va shirinliklar",
        'hygiene': "Gigiena va parvarish",
        'toys': "O'yinchoqlar",
        'toilet': "Tualet va to'ldiruvchilar",
        'grooming': "Gruming",
        'bags': "Tashuvchi sumkalar",
        'beds': "Yumshoq joylar va uychalar",
        'bowls': "Idishlar va oziqlantirgichlar",
        'collar': "Amunitsiya",
        'scratch': "Tirnalgichlar",
        'vet': "Vet-dorixona",
        'other': "Boshqalar"
    };

    let filtered = [];

    // FILTER LOGIC - Always filter from the full products array
    if (catId === 'all') {
        filtered = [...products];

        // Switch to HOME View
        if (hero) hero.style.display = 'block';
        if (categoriesSection) categoriesSection.style.display = 'block';
        if (homeHeader) homeHeader.style.display = 'block';
        if (catHeader) catHeader.style.display = 'none';

    } else {
        filtered = products.filter(p => p.category === catId);

        // If empty, generate
        if (filtered.length === 0) {
            const emojis = {
                food: '🍖', hygiene: '🚿', toys: '🧸', toilet: '🚽', grooming: '✂️',
                bags: '👜', beds: '🛏️', bowls: '🥣', collar: '📿', scratch: '🐾', vet: '💊', other: '📦',
                cats: '🐱', dogs: '🐕', birds: '🦜', fish: '🐠', rodents: '🐹' // fallback
            };

            for (let i = 0; i < 6; i++) {
                const newProd = {
                    id: Date.now() + i,
                    name: `${catMappings[catId] || catId}`,
                    category: catId,
                    price: Math.floor(Math.random() * 200000) + 15000,
                    oldPrice: null,
                    rating: "5.0",
                    image: emojis[catId] || '📦'
                };
                products.push(newProd);
                filtered.push(newProd);
            }
        }

        // Switch to CATEGORY View
        if (hero) hero.style.display = 'none';
        if (categoriesSection) categoriesSection.style.display = 'none';
        if (homeHeader) homeHeader.style.display = 'none';

        if (catHeader) {
            catHeader.style.display = 'block';
            $('#catPageTitle').textContent = catMappings[catId] || 'Mahsulotlar';
            $('#catPageCount').textContent = `${filtered.length} ta tovar`;
        }
    }

    // Render the filtered products (don't reassign products variable)
    renderProducts(filtered);

    // Scroll to top
    const container = $('#productsContainer');
    if (container) {
        // If on category page, scroll to absolute top of main, else to container
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function createProductCardHTML(p) {
    const monthly = Math.round(p.price / 12);
    const isFav = favorites.includes(p.id);
    const heartClass = isFav ? 'ph-fill ph-heart' : 'ph ph-heart';
    const activeClass = isFav ? 'active' : '';
    const discount = p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

    const productImage = p.image.length > 5 ? `<img src="${p.image}" alt="${p.name}">` : `<span>${p.image}</span>`;

    return `
        <div class="product-card" data-id="${p.id}">
            <div class="product-image">
                ${productImage}
                ${discount > 0 ? `<div class="discount-badge">-${discount}%</div>` : ''}
                <button class="wishlist-btn ${activeClass}" onclick="toggleFavorite(${p.id}, event)">
                    <i class="${heartClass}"></i>
                </button>
            </div>
            <div class="product-info">
                <div class="product-title">${p.name}</div>
                <div class="product-rating">
                    <i class="ph-fill ph-star"></i> <span>${p.rating} (52 baho)</span>
                </div>
                <div class="monthly-price">${monthly.toLocaleString()} so'm/oy</div>
                <div class="price-wrapper">
                    <div class="prices">
                        ${p.oldPrice ? `<span class="old-price">${p.oldPrice.toLocaleString()} so'm</span>` : ''}
                        <span class="current-price">${p.price.toLocaleString()} so'm</span>
                    </div>
                </div>
                <button class="add-to-cart-btn-large" onclick="addToCart(${p.id}, event)">
                    <i class="ph ph-shopping-cart"></i>
                    Savatga
                </button>
            </div>
        </div>
    `;
}

function renderProducts(data) {
    const container = $('#productsContainer');
    container.innerHTML = '';

    if (data.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px;">Mahsulotlar topilmadi 😔</div>';
        return;
    }

    data.forEach(p => {
        const temp = document.createElement('div');
        temp.innerHTML = createProductCardHTML(p).trim();
        container.appendChild(temp.firstChild);
    });
}

// ===== CART LOGIC =====
window.addToCart = (id, event) => {
    if (event) event.stopPropagation();
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(c => c.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1, checked: true });
    }

    saveCart();
    updateCartIcon();
    showToast("Mahsulot savatga qo'shildi");
}

function updateCartIcon() {
    const count = cart.reduce((acc, item) => acc + item.qty, 0);
    $('.cart-count').textContent = count;
    $('.cart-count-badge').textContent = count;

    if (count > 0) {
        $('.cart-count').style.display = 'block';
    } else {
        $('.cart-count').style.display = 'none';
    }
}

// Full Page Cart Logic
function renderCartPage() {
    const container = $('#cartPageItems');
    const emptyState = $('#emptyCartPage');
    const cartLayout = $('.cart-layout');
    const header = $('.cart-page-header');
    const deliveryWidget = $('#deliveryWidget');

    if (cart.length === 0) {
        cartLayout.style.display = 'none';
        header.style.display = 'none';
        emptyState.style.display = 'block';
        deliveryWidget.style.display = 'none'; // Hide widget
        return;
    }

    cartLayout.style.display = 'flex';
    header.style.display = 'block';
    emptyState.style.display = 'none';
    deliveryWidget.style.display = 'block'; // Show widget
    container.innerHTML = '';

    let total = 0;
    let totalItems = 0;
    let oldTotal = 0;

    // Delivery Progress Widget Logic
    const deliveryWidgetIcon = document.querySelector('.dpw-header .ph-question');
    if (deliveryWidgetIcon) {
        deliveryWidgetIcon.onclick = () => {
            $('#deliveryInfoModal').classList.add('active');
        };
    }

    // Check if all checked
    const allChecked = cart.every(item => item.checked);
    $('#selectAllCheckbox').checked = allChecked;
    $('#selectAllCheckbox').onclick = (e) => toggleAllCartItems(e.target.checked);

    cart.forEach(item => {
        // Ensure checked property exists (migration)
        if (typeof item.checked === 'undefined') item.checked = true;

        if (item.checked) {
            total += item.price * item.qty;
            oldTotal += (item.oldPrice || item.price) * item.qty;
        }
        totalItems += item.qty;

        const row = document.createElement('div');
        row.className = 'cart-item-row-page';
        row.innerHTML = `
            <div class="row-check">
                <label class="custom-checkbox">
                    <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleCartItem(${item.id})">
                    <span class="checkmark"></span>
                </label>
            </div>
            <div class="row-img">
                ${item.image.length > 5 ? `<img src="${item.image}" alt="${item.name}">` : `<span>${item.image}</span>`}
            </div>
            <div class="row-info">
                <div class="row-top">
                    <div class="row-title">
                        <a href="#">${item.name}</a>
                        <span class="row-seller">Sotuvchi: PetMarket</span>
                    </div>
                    <button class="row-delete-btn" onclick="removeFromCart(${item.id})">
                        <i class="ph ph-trash"></i> Yo'q qilish
                    </button>
                </div>
                <div class="row-bottom">
                    <div class="qty-control">
                        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                        <span>${item.qty}</span>
                        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                    </div>
                    <div class="row-price-block">
                        <div class="row-price-current">${(item.price * item.qty).toLocaleString()} so'm</div>
                        ${item.oldPrice ? `<div class="row-price-old">${(item.oldPrice * item.qty).toLocaleString()} so'm</div>` : ''}
                    </div>
                </div>
            </div>
        `;
        container.appendChild(row);
    });

    // Count checked items for summary
    const checkedCount = cart.filter(c => c.checked).reduce((a, b) => a + b.qty, 0);

    // Delivery Logic
    let deliveryPrice = 0;
    let deliveryText = "Bepul";
    let progressPercent = 0;
    let progressMsg = "";

    // Tiers: <20k: 7000, <70k: 5000, <100k: 3000, >=100k: 0
    // Max scale for progress visual: 100,000
    const maxThreshold = 100000;

    if (total >= 100000) {
        deliveryPrice = 0;
        deliveryText = "Bepul";
        progressPercent = 100;
        progressMsg = "Siz uchun yetkazib berish bepul! 🎉";
    } else if (total >= 70000) {
        deliveryPrice = 3000;
        deliveryText = "3 000 so'm";
        progressPercent = (total / maxThreshold) * 100;
        progressMsg = `Yana ${(100000 - total).toLocaleString()} so'm va bepul bo'ladi`;
    } else if (total >= 20000) {
        deliveryPrice = 5000;
        deliveryText = "5 000 so'm";
        progressPercent = (total / maxThreshold) * 100;
        progressMsg = `Yana ${(100000 - total).toLocaleString()} so'm va bepul bo'ladi`;
    } else {
        // < 20000 or 0
        deliveryPrice = (total > 0) ? 7000 : 0; // If 0 (nothing selected), delivery 0 technically or just show standard
        if (total === 0) deliveryPrice = 0; // No delivery if no items

        deliveryText = (total > 0) ? "7 000 so'm" : "0 so'm";
        progressPercent = (total / maxThreshold) * 100;
        progressMsg = `Yana ${(100000 - total).toLocaleString()} so'm va bepul bo'ladi`;
    }

    const finalTotal = total + deliveryPrice;

    // Updates
    $('#cartPageCount').textContent = cart.reduce((a, b) => a + b.qty, 0); // Total items in cart
    $('#summaryCount').textContent = `Mahsulotlar (${checkedCount}):`;
    $('#summaryTotal').textContent = oldTotal.toLocaleString() + " so'm";
    $('#deliverySummaryText').textContent = deliveryText;
    if (deliveryPrice === 0 && total > 0) {
        $('#deliverySummaryText').className = 'text-green';
    } else {
        $('#deliverySummaryText').className = '';
    }

    $('#finalPrice').textContent = finalTotal.toLocaleString() + " so'm";

    // Savings
    const savings = oldTotal - total;
    if (savings > 0) {
        $('#savedAmount').style.display = 'block';
        $('#savedAmount').textContent = `Tejovingiz: ${savings.toLocaleString()} so'm`;
    } else {
        $('#savedAmount').style.display = 'none';
    }

    // Update Widget
    $('#deliveryPriceText').textContent = deliveryText;
    $('#deliveryMessage').textContent = progressMsg;
    $('#deliveryProgressBar').style.width = `${progressPercent}%`;
}

window.toggleCartItem = (id) => {
    const item = cart.find(c => c.id === id);
    if (item) {
        item.checked = !item.checked;
        saveCart();
        renderCartPage();
    }
}

window.toggleAllCartItems = (isChecked) => {
    cart.forEach(item => item.checked = isChecked);
    saveCart();
    renderCartPage();
}

window.changeQty = (id, delta) => {
    const item = cart.find(c => c.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        if (confirm("Mahsulotni savatdan o'chirmoqchimisiz?")) {
            cart = cart.filter(c => c.id !== id);
        } else {
            item.qty = 1; // Revert
        }
    }
    saveCart();
    renderCartPage();
    updateCartIcon();
}

window.removeFromCart = (id) => {
    if (confirm("Mahsulotni savatdan o'chirmoqchimisiz?")) {
        cart = cart.filter(c => c.id !== id);
        saveCart();
        renderCartPage();
        updateCartIcon();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// ===== FAVORITES LOGIC =====
window.toggleFavorite = (id, event) => {
    if (event) event.stopPropagation();
    if (favorites.includes(id)) {
        favorites = favorites.filter(fid => fid !== id);
        showToast("Saralanganlardan o'chirildi");
    } else {
        favorites.push(id);
        showToast("Saralanganlarga qo'shildi ❤️");
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));

    // Update UI without full re-render
    const buttons = document.querySelectorAll(`.product-card[data-id="${id}"] .wishlist-btn`);
    buttons.forEach(btn => {
        const isFavNow = favorites.includes(id);
        btn.classList.toggle('active', isFavNow);
        const icon = btn.querySelector('i');
        if (isFavNow) {
            icon.className = 'ph-fill ph-heart';
        } else {
            icon.className = 'ph ph-heart';
        }
    });

    // If we are specifically in the favorites view, we should refresh it
    if ($('#favoritesView').style.display !== 'none') {
        renderFavorites();
    }
}

function renderFavorites() {
    const container = $('#favoritesContainer');
    const emptyDiv = $('#emptyFavorites');

    const favProducts = products.filter(p => favorites.includes(p.id));

    if (favProducts.length === 0) {
        container.style.display = 'none';
        emptyDiv.style.display = 'block';
        return;
    }

    container.style.display = 'grid';
    emptyDiv.style.display = 'none';
    container.innerHTML = '';

    favProducts.forEach(p => {
        const temp = document.createElement('div');
        temp.innerHTML = createProductCardHTML(p).trim();
        container.appendChild(temp.firstChild);
    });
}

window.showFavorites = () => {
    $('#homeView').style.display = 'none';
    $('#cartView').style.display = 'none';
    $('#favoritesView').style.display = 'block';
    renderFavorites();
    window.scrollTo(0, 0);
}

window.showHome = () => {
    $('#favoritesView').style.display = 'none';
    $('#cartView').style.display = 'none';
    $('#homeView').style.display = 'block';
    renderProducts(products);
    window.scrollTo(0, 0);
}

window.showCartPage = () => {
    $('#homeView').style.display = 'none';
    $('#favoritesView').style.display = 'none';
    $('#cartView').style.display = 'block';
    renderCartPage();
    window.scrollTo(0, 0);
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Favorites
    $('#favoritesBtn').addEventListener('click', () => {
        showFavorites();
    });

    $('.logo').addEventListener('click', (e) => {
        e.preventDefault();
        showHome();
        closeCatalog();
    });

    // Premium Sidebar Catalog Logic
    const sidebarCatalog = $('#sidebarCatalog');
    const catalogOverlay = $('#catalogOverlay');
    const catalogBtn = $('#catalogBtn');
    const closeSidebarBtn = $('#closeSidebarBtn');

    function toggleCatalog() {
        sidebarCatalog.classList.toggle('active');
        catalogOverlay.classList.toggle('active');
    }

    function closeCatalog() {
        sidebarCatalog.classList.remove('active');
        catalogOverlay.classList.remove('active');
    }

    catalogBtn.addEventListener('click', toggleCatalog);
    catalogOverlay.addEventListener('click', closeCatalog);
    closeSidebarBtn.addEventListener('click', closeCatalog);

    // Top Categories
    $$('.category-item').forEach(item => {
        item.addEventListener('click', () => {
            const cat = item.dataset.category;
            const filtered = products.filter(p => p.category === cat);
            renderProducts(filtered);
            // Scroll to products
            $('#productsContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // Search
    $('#searchInput').addEventListener('input', (e) => {
        const val = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(val));
        renderProducts(filtered);
    });

    // Cart Sidebar (Now redirects to Full Cart Page)
    $('#openCartBtn').addEventListener('click', () => {
        showCartPage();
    });

    // Old Sidebar helpers (keeping just in case or we can remove if we fully killed sidebar)
    window.closeCart = () => {
        $('#cartSidebar').classList.remove('active');
        $('#overlay').style.display = 'none';
    };
    $('#closeCartBtn').addEventListener('click', closeCart);
    $('#overlay').addEventListener('click', closeCart);

    // Login & Admin
    const authModal = $('#authModal');
    const adminAuthModal = $('#adminAuthModal');
    const adminPanel = $('#adminPanel');
    const loginForm = $('#loginForm');
    const adminLoginForm = $('#adminLoginForm');

    $('#openAdminLogin').addEventListener('click', (e) => {
        e.preventDefault();
        authModal.classList.remove('active');
        adminAuthModal.classList.add('active');
    });

    // Admin Password Toggle
    const adminTogglePass = $('#adminTogglePass');
    if (adminTogglePass) {
        adminTogglePass.addEventListener('click', () => {
            const passInput = $('#adminPasswordInput');
            if (passInput.type === 'password') {
                passInput.type = 'text';
                adminTogglePass.className = 'ph ph-eye-slash uz-eye-icon';
            } else {
                passInput.type = 'password';
                adminTogglePass.className = 'ph ph-eye uz-eye-icon';
            }
        });
    }

    // User Login Form (Simple)
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = $('#phoneInput').value;
        if (phone.length < 5) {
            alert("Raqamni to'liq kiriting");
            return;
        }
        currentUser = { phone: phone, name: "Foydalanuvchi" };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        checkAuth();
        authModal.classList.remove('active');
        showToast("Tizimga muvaffaqiyatli kirdingiz");
        loginForm.reset();
    });

    // Admin Login Form (Premium)
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const login = $('#adminLoginInput').value;
        const pass = $('#adminPasswordInput').value;

        if (login === 'admin' && pass === 'admin123') {
            adminAuthModal.classList.remove('active');
            adminPanel.classList.add('active');
            renderDashboard();
            adminLoginForm.reset();
        } else {
            alert("Login yoki parol noto'g'ri!");
        }
    });

    $('#saytgaQaytish').addEventListener('click', () => {
        adminPanel.classList.remove('active');
        $$('.modal').forEach(m => m.classList.remove('active'));
    });

    const adminNavItems = $$('.admin-nav li[data-tab]');
    adminNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;

            // UI Update
            adminNavItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // View switch
            $$('.admin-view').forEach(v => v.classList.remove('active'));
            $(`#view-${tab}`).classList.add('active');

            if (tab === 'dashboard') renderDashboard();
            if (tab === 'products') renderAdminProducts();
            if (tab === 'orders') renderAdminOrders();
        });
    });

    $('#adminLogout').addEventListener('click', () => {
        adminPanel.classList.remove('active');
        $$('.modal').forEach(m => m.classList.remove('active'));
    });
    $('#adminBtn').addEventListener('click', () => {
        if (currentUser) {
            if (confirm("Tizimdan chiqmoqchimisiz?")) {
                currentUser = null;
                localStorage.removeItem('currentUser');
                checkAuth();
                showToast("Tizimdan chiqildi");
            }
        } else {
            $('#authModal').classList.add('active');
        }
    });
    // Open Modals
    $('#addNewProductBtn').addEventListener('click', () => {
        editingProductId = null;
        $('#productModalTitle').textContent = "Mahsulot qo'shish";
        $('#productModalSubmitBtn').textContent = "Saqlash";
        $('#addProductForm').reset();
        $('#addProductModal').classList.add('active');
    });
    $('#openUserChatBtn').addEventListener('click', () => {
        $('#userChatModal').classList.add('active');
        renderUserChat();
    });

    $('#addNewProductBtn').addEventListener('click', () => $('#addProductModal').classList.add('active'));
    $('#openUserChatBtm').addEventListener('click', () => {
        $('#userChatModal').classList.add('active');
        renderUserChat();
    });

    // Add/Edit Product Logic
    $('#addProductForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const productData = {
            name: $('#apName').value,
            price: Number($('#apPrice').value),
            category: $('#apCategory').value,
            image: $('#apImage').value,
            desc: $('#apDesc').value,
            stock: $('#apStock').value,
            rating: Number($('#apRating').value) || 5.0
        };

        if (editingProductId) {
            // Update existing
            const index = products.findIndex(p => p.id === editingProductId);
            if (index !== -1) {
                products[index] = { ...products[index], ...productData };
                showToast("Mahsulot muvaffaqiyatli yangilandi!");
            }
        } else {
            // Add new
            const newP = {
                id: Date.now(),
                ...productData
            };
            products.unshift(newP);
            showToast("Yangi mahsulot qo'shildi!");
        }

        localStorage.setItem('admin_products', JSON.stringify(products));
        renderAdminProducts();
        renderProducts(products);
        $('#addProductModal').classList.remove('active');
        $('#addProductForm').reset();
        editingProductId = null;
    });

    // User Chat Logic
    $('#sendUserMsg').addEventListener('click', () => {
        const input = $('#userChatMessage');
        const text = input.value.trim();
        if (!text && !$('#userChatFile').files[0]) return;

        const msg = {
            id: Date.now(),
            user: currentUser ? currentUser.phone : "Mehmon",
            text: text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sender: "user",
            image: null
        };

        // Handle Image
        const file = $('#userChatFile').files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                msg.image = e.target.result;
                pushAndRender(msg);
            };
            reader.readAsDataURL(file);
        } else {
            pushAndRender(msg);
        }

        function pushAndRender(m) {
            allMessages.push(m);
            localStorage.setItem('admin_messages', JSON.stringify(allMessages));
            input.value = '';
            $('#userChatFile').value = '';
            renderUserChat();
        }
    });

    // Admin Chat Logic
    $('#adminSendReply').addEventListener('click', () => {
        const input = $('#adminReplyInput');
        const text = input.value.trim();
        if (!text || !activeChatUser) return;

        const msg = {
            id: Date.now(),
            user: activeChatUser,
            text: text,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            sender: "admin",
            image: null
        };

        allMessages.push(msg);
        localStorage.setItem('admin_messages', JSON.stringify(allMessages));
        input.value = '';
        renderAdminMessages();
    });

    $$('.close-modal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').classList.remove('active');
        });
    });

    // Checkout
    // Checkout
    function openCheckout() {
        const modal = $('#checkoutModal');
        modal.classList.add('active');

        // Logic specifically for Checked items
        // Ensure checked property exists (migration)
        const checkedItems = cart.filter(c => {
            if (typeof c.checked === 'undefined') c.checked = true;
            return c.checked;
        });

        let total = 0;
        checkedItems.forEach(item => {
            total += item.price * item.qty;
        });

        // Delivery Logic (Duplicate of renderCartPage logic for safety)
        let deliveryPrice = 0;
        let deliveryText = "Bepul";

        if (total >= 100000) {
            deliveryPrice = 0;
            deliveryText = "Bepul";
        } else if (total >= 70000) {
            deliveryPrice = 3000;
            deliveryText = "3 000 so'm";
        } else if (total >= 20000) {
            deliveryPrice = 5000;
            deliveryText = "5 000 so'm";
        } else {
            deliveryPrice = (total > 0) ? 7000 : 0;
            deliveryText = (total > 0) ? "7 000 so'm" : "0 so'm";
        }

        const finalTotal = total + deliveryPrice;

        // Update Modal DOM
        $('#checkoutItemsCount').textContent = `Mahsulotlar (${checkedItems.reduce((a, b) => a + b.qty, 0)}):`;
        $('#checkoutItemsTotal').textContent = total.toLocaleString() + " so'm";
        $('#checkoutDeliveryPrice').textContent = deliveryText;

        const delEl = $('#checkoutDeliveryPrice');
        if (deliveryPrice === 0) delEl.className = 'text-green';
        else delEl.className = '';

        $('#checkoutFinalTotal').textContent = finalTotal.toLocaleString() + " so'm";
    }

    // Old button (sidebar)
    const oldCheckoutBtn = $('#checkoutBtn');
    if (oldCheckoutBtn) oldCheckoutBtn.addEventListener('click', () => { closeCart(); openCheckout(); });

    // New button (full page)
    const newCheckoutBtn = $('#checkoutPageBtn');
    if (newCheckoutBtn) newCheckoutBtn.addEventListener('click', openCheckout);

    $('#checkoutForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const order = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            items: [...cart],
            total: cart.reduce((a, b) => a + (b.price * b.qty), 0),
            status: 'Yangi'
        };
        orders.unshift(order);
        cart = [];
        saveCart();
        updateCartIcon();
        $('#checkoutModal').classList.remove('active');
        showToast("Buyurtmangiz qabul qilindi! 🎉");
    });

    // Admin Tabs
    $$('.admin-nav li[data-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            $$('.admin-nav li').forEach(l => l.classList.remove('active'));
            tab.classList.add('active');

            $$('.admin-view').forEach(v => v.classList.remove('active'));
            $(`#view-${tabName}`).classList.add('active');

            if (tabName === 'dashboard') renderDashboard();
            if (tabName === 'products') renderAdminProducts();
            if (tabName === 'orders') renderAdminOrders();
            if (tabName === 'customers') renderAdminCustomers();
            if (tabName === 'messages') renderAdminMessages();
        });
    });

    // Region Selection Logic
    const regionModal = $('#regionModal');
    const locationBtn = $('#locationBtn');
    const closeRegionBtn = $('#closeRegionBtn');
    const regionSearchInput = $('#regionSearchInput');
    const regionItems = $$('.region-item');

    if (locationBtn) {
        locationBtn.addEventListener('click', () => {
            regionModal.classList.add('active');
        });
    }

    if (closeRegionBtn) {
        closeRegionBtn.addEventListener('click', () => {
            regionModal.classList.remove('active');
        });
    }

    regionItems.forEach(item => {
        item.addEventListener('click', () => {
            const selectedRegion = item.dataset.region;

            // Update UI
            $$('.city-name').forEach(el => el.textContent = selectedRegion);

            // Update Active State
            regionItems.forEach(ri => ri.classList.remove('active'));
            item.classList.add('active');

            // Save to LocalStorage
            localStorage.setItem('selectedRegion', selectedRegion);

            // Close Modal
            regionModal.classList.remove('active');
            showToast(`Shahar o'zgartirildi: ${selectedRegion}`);
        });
    });

    if (regionSearchInput) {
        regionSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            regionItems.forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(query)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // Initialize saved region
    const savedRegion = localStorage.getItem('selectedRegion');
    if (savedRegion) {
        $$('.city-name').forEach(el => el.textContent = savedRegion);
        regionItems.forEach(item => {
            if (item.dataset.region === savedRegion) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
}

// ===== ADMIN LOGIC =====
function renderDashboard() {
    const tbody = $('#dashboardRecentOrders');
    const recentOrders = orders.slice(-5).reverse();

    // Update Stats
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const uniqueCustomers = new Set(orders.map(o => o.user || "Mehmon")).size;

    $$('.stat-card').forEach(card => {
        const label = card.querySelector('.stat-label').textContent;
        const valEl = card.querySelector('.stat-value');
        if (label.includes("Buyurtmalar")) valEl.textContent = orders.length;
        if (label.includes("Tushum")) valEl.textContent = totalRevenue.toLocaleString() + " so'm";
        if (label.includes("Mijozlar")) valEl.textContent = uniqueCustomers;
        if (label.includes("mahsulotlar") || label.includes("Hayvonlar")) valEl.textContent = products.length;
    });

    if (recentOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Buyurtmalar yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = recentOrders.map(o => `
        <tr>
            <td>#ORD-${o.id}</td>
            <td>Mijoz - ${o.user || "Mehmon"}</td>
            <td>Pet Market Product</td>
            <td>${o.total.toLocaleString()} so'm</td>
            <td><span class="status-badge ${o.status === 'Yetkazildi' ? 'completed' : 'pending'}">${o.status}</span></td>
        </tr>
    `).join('');
}

function renderAdminProducts() {
    const tbody = $('#adminProductsBody');
    tbody.innerHTML = products.map(p => `
        <tr>
            <td>${p.id}</td>
            <td style="font-size: 24px;">${p.image.length > 5 ? `<img src="${p.image}" width="30" style="border-radius:4px;">` : p.image}</td>
            <td style="font-weight: 600;">${p.name}</td>
            <td style="color: var(--primary); font-weight: 700;">${p.price.toLocaleString()} so'm</td>
            <td><span class="status-badge" style="background: #f0f0f0; color: #666;">${p.category}</span></td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button onclick="editProduct(${p.id})" class="admin-logout-btn" style="background: #f0f0ff; color: #7000FF;"><i class="ph ph-pencil-simple"></i></button>
                    <button onclick="deleteProduct(${p.id})" class="admin-logout-btn"><i class="ph ph-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

window.editProduct = (id) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    editingProductId = id;

    // Populate form
    $('#apName').value = product.name;
    $('#apPrice').value = product.price;
    $('#apCategory').value = product.category;
    $('#apImage').value = product.image;
    $('#apDesc').value = product.desc || '';
    $('#apStock').value = product.stock || 50;
    $('#apRating').value = product.rating || 5.0;

    // Update modal UI
    $('#productModalTitle').textContent = "Mahsulotni tahrirlash";
    $('#productModalSubmitBtn').textContent = "Saqlash";

    $('#addProductModal').classList.add('active');
};

window.deleteProduct = (id) => {
    if (confirm("Rostdan ham o'chirmoqchimisiz?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('admin_products', JSON.stringify(products));
        renderAdminProducts();
        renderProducts(products); // Refresh main view too
    }
};

function renderAdminOrders() {
    const tbody = $('#adminOrdersBody');
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Buyurtmalar yo\'q</td></tr>';
        return;
    }
    tbody.innerHTML = orders.map(o => `
        <tr>
            <td>#ORD-${o.id}</td>
            <td style="font-weight: 600;">${o.user || "Mehmon"}</td>
            <td>${o.date}</td>
            <td><span class="status-badge ${o.status === 'Yetkazildi' ? 'completed' : 'pending'}">${o.status}</span></td>
            <td style="font-weight: 700;">${o.total.toLocaleString()} so'm</td>
            <td>
                <button class="view-all-btn" style="padding: 4px 8px;"><i class="ph ph-dots-three-outline-vertical"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderAdminCustomers() {
    const tbody = $('#adminCustomersBody');
    const customers = {};
    orders.forEach(o => {
        const u = o.user || "Mehmon";
        if (!customers[u]) customers[u] = { orders: 0, total: 0 };
        customers[u].orders++;
        customers[u].total += o.total;
    });

    const entries = Object.entries(customers);
    if (entries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Hozircha mijozlar ma\'lumotlari yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = entries.map(([name, data], idx) => `
        <tr>
            <td>CUST-${idx + 1}</td>
            <td style="font-weight: 600;">${name}</td>
            <td><span class="status-badge completed">VIP / Faol</span></td>
            <td style="font-weight: 700;">${data.total.toLocaleString()} so'm (${data.orders} ta)</td>
            <td>
                <button class="view-all-btn" style="padding: 4px 8px;">Profil</button>
            </td>
        </tr>
    `).join('');
}

function renderAdminMessages() {
    const list = $('#adminChatList');
    const msgBody = $('#adminChatMessages');
    const users = [...new Set(allMessages.map(m => m.user))];

    list.innerHTML = users.map(u => {
        const lastMsg = allMessages.filter(m => m.user === u).pop();
        return `
            <div class="chat-item ${activeChatUser === u ? 'active' : ''}" onclick="selectChat('${u}')" style="padding: 15px; border-bottom: 1px solid #eee; cursor: pointer; transition: 0.2s; ${activeChatUser === u ? 'background:#f0f0ff; border-left:4px solid var(--primary);' : ''}">
                <div style="font-weight: 700; font-size: 14px; margin-bottom: 4px;">${u}</div>
                <div style="font-size: 12px; color: #7e8299; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${lastMsg ? lastMsg.text : "Xabar yo'q"}</div>
            </div>
            `;
    }).join('');

    if (activeChatUser) {
        $('#activeChatUser').textContent = activeChatUser;
        const userMsgs = allMessages.filter(m => m.user === activeChatUser);
        msgBody.innerHTML = userMsgs.map(m => `
            <div style="display: flex; flex-direction: column; align-items: ${m.sender === 'admin' ? 'flex-end' : 'flex-start'}; margin-bottom: 15px;">
                <div style="background: ${m.sender === 'admin' ? 'var(--primary)' : '#fff'}; color: ${m.sender === 'admin' ? '#fff' : '#1e1e2d'}; padding: 10px 15px; border-radius: 12px; max-width: 80%; box-shadow: 0 2px 5px rgba(0,0,0,0.05); border: ${m.sender === 'admin' ? 'none' : '1px solid #efefef'};">
                    ${m.image ? `<img src="${m.image}" style="width: 100%; border-radius: 8px; margin-bottom: 5px;">` : ''}
                    <div>${m.text}</div>
                    <div style="font-size: 10px; opacity: 0.7; margin-top: 5px; text-align: right;">${m.time}</div>
                </div>
            </div>
            `).join('');
        msgBody.scrollTop = msgBody.scrollHeight;
    }
}

window.selectChat = (user) => {
    activeChatUser = user;
    renderAdminMessages();
};

function renderUserChat() {
    const chatBody = $('#userChatBody');
    const u = currentUser ? currentUser.phone : "Mehmon";
    const userMsgs = allMessages.filter(m => m.user === u);

    chatBody.innerHTML = userMsgs.map(m => `
            <div style="display: flex; flex-direction: column; align-items: ${m.sender === 'user' ? 'flex-end' : 'flex-start'}; margin-bottom: 15px;">
                <div style="background: ${m.sender === 'user' ? 'var(--primary)' : '#fff'}; color: ${m.sender === 'user' ? '#fff' : '#1e1e2d'}; padding: 10px 15px; border-radius: 12px; max-width: 80%; box-shadow: 0 2px 5px rgba(0,0,0,0.05); border: ${m.sender === 'user' ? 'none' : '1px solid #efefef'};">
                    ${m.image ? `<img src="${m.image}" style="width: 100%; border-radius: 8px; margin-bottom: 5px;">` : ''}
                    <div>${m.text}</div>
                    <div style="font-size: 10px; opacity: 0.7; margin-top: 5px; text-align: right;">${m.time}</div>
                </div>
            </div>
            `).join('');
    chatBody.scrollTop = chatBody.scrollHeight;
}

// ===== UTILS =====
function showToast(msg) {
    const div = document.createElement('div');
    div.textContent = msg;
    div.style.cssText = `
        position: fixed; top: 100px; right: 20px;
        background: #000; color: #fff;
        padding: 12px 24px; border-radius: 8px;
        z-index: 9999; animation: fadeIn 0.3s;
    `;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 2500);
}

// ===== SEARCH LOGIC =====
const searchMockData = [
    "Mushuklar uchun ovqat",
    "Mushuklar uchun o'yinchoq",
    "Itlar uchun ovqat",
    "Royal Canin",
    "Whiskas",
    "Pedigree",
    "Tualet qumi",
    "Qarmoq",
    "Akvarium",
    "Parrot food",
    "Tashuvchi sumka",
    "Yotoq"
];

const categoryMockData = [
    { name: "Oziq-ovqat", parent: "Mushuklar" },
    { name: "O'yinchoqlar", parent: "Itlar" },
    { name: "Tualet va to'ldiruvchilar", parent: "Mushuklar" },
    { name: "Gruming", parent: "Umumiy" }
];

const searchInput = $('#searchInput');
const searchDropdown = $('#searchDropdown');

searchInput.addEventListener('input', (e) => {
    const val = e.target.value.trim().toLowerCase();
    if (val.length === 0) {
        searchDropdown.classList.remove('active');
        return;
    }

    // Filter products
    const productHits = searchMockData.filter(item => item.toLowerCase().includes(val)).slice(0, 5);

    // Filter categories
    const categoryHits = categoryMockData.filter(c => c.name.toLowerCase().includes(val) || c.parent.toLowerCase().includes(val)).slice(0, 3);

    if (productHits.length === 0 && categoryHits.length === 0) {
        searchDropdown.classList.remove('active');
        return;
    }

    let html = '';

    productHits.forEach(res => {
        // Bold matching part
        const regex = new RegExp(`(${val})`, 'gi');
        const highlighted = res.replace(regex, '<strong>$1</strong>');

        html += `
            <div class="search-item">
                <i class="ph ph-magnifying-glass"></i>
                <span>${highlighted}</span>
            </div>
            `;
    });



    searchDropdown.innerHTML = html;
    searchDropdown.classList.add('active');
});

// Close search on outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
        searchDropdown.classList.remove('active');
    }
});
