// База даних товарів проекту
const ALL_PRODUCTS = [
    {
        id: 1,
        name: 'MacBook Pro 16" M3 Max',
        category: 'electronics',
        price: 145000,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 2,
        name: 'iPhone 15 Pro Max 256GB',
        category: 'electronics',
        price: 49999,
        image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 3,
        name: 'Робот-пилосос RoboClean X1',
        category: 'appliances',
        price: 12500,
        image: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 4,
        name: 'Кавомашина Espresso Pro',
        category: 'kitchen',
        price: 24300,
        image: 'https://images.unsplash.com/photo-1517914102430-f1531afaf532?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 5,
        name: 'iPad Air M2 11"',
        category: 'electronics',
        price: 29999,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 6,
        name: 'Мультиварка CookMaster 5L',
        category: 'kitchen',
        price: 4200,
        image: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=600&q=80'
    }
];

// Стан додатку (Кошик)
let cart = [];

// DOM Елементи
const productsGrid = document.getElementById('productsGrid');
const productsCountEl = document.getElementById('productsCount');
const categoriesContainer = document.getElementById('categoriesContainer');
const pageTitle = document.getElementById('pageTitle');
const searchInput = document.getElementById('searchInput');

// Складові Кошика в DOM
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const cartSidebar = document.getElementById('cartSidebar');
const backdrop = document.getElementById('backdrop');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalSumEl = document.getElementById('cartTotalSum');
const cartBadge = document.getElementById('cartBadge');
const checkoutBtn = document.getElementById('checkoutBtn');

// 1. РЕНДЕР ТОВАРІВ НА СТОРІНЦІ
function renderProducts(productsToRender) {
    productsGrid.innerHTML = '';
    productsCountEl.textContent = productsToRender.length;

    if (productsToRender.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #6b7280;">Нічого не знайдено</p>`;
        return;
    }

    productsToRender.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img-wrapper">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category === 'electronics' ? 'Електроніка' : product.category === 'appliances' ? 'Побутова техніка' : 'Для кухні'}</span>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-meta">
                    <span class="product-price">${product.price.toLocaleString()} грн</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">У кошик</button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// 2. ФІЛЬТРАЦІЯ ЗА КАТЕГОРІЯМИ ТА ПОШУКОМ
let currentCategory = 'all';

categoriesContainer.addEventListener('click', (e) => {
    if (!e.target.classList.contains('tag')) return;

    // Зміна активного класу кнопок
    document.querySelectorAll('.tag').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    currentCategory = e.target.dataset.category;
    pageTitle.textContent = e.target.textContent;
    filterAndSearchProducts();
});

searchInput.addEventListener('input', () => {
    filterAndSearchProducts();
});

function filterAndSearchProducts() {
    const searchValue = searchInput.value.toLowerCase().trim();
    
    const filtered = ALL_PRODUCTS.filter(product => {
        const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchValue);
        return matchesCategory && matchesSearch;
    });

    renderProducts(filtered);
}

// 3. ЛОГІКА РОБОТИ КОШИКА
function toggleCart() {
    cartSidebar.classList.toggle('open');
    backdrop.classList.toggle('open');
}

cartBtn.addEventListener('click', toggleCart);
closeCart.addEventListener('click', toggleCart);
backdrop.addEventListener('click', toggleCart);

// Додавання у кошик
window.addToCart = function(productId) {
    const product = ALL_PRODUCTS.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    
    // Ефект легкого відкриття або сповіщення
    cartSidebar.classList.add('open');
    backdrop.classList.add('open');
};

// Зміна кількості або видалення
window.changeQuantity = function(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }
    updateCartUI();
};

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

// Оновлення кошика на екрані
function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    
    let totalSum = 0;
    let totalCount = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p class="empty-cart-msg">Кошик порожній</p>`;
    } else {
        cart.forEach(item => {
            totalSum += item.price * item.quantity;
            totalCount += item.quantity;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <div class="cart-item-price">${item.price.toLocaleString()} грн</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    cartTotalSumEl.textContent = `${totalSum.toLocaleString()} грн`;
    cartBadge.textContent = totalCount;
}

checkoutBtn.addEventListener('click', () => {
    if(cart.length === 0) {
        alert('Ваш кошик порожній!');
        return;
    }
    alert('Замовлення успішно оформлено! Дякуємо за покупку.');
    cart = [];
    updateCartUI();
    toggleCart();
});

// ПЕРШОПОЧАТКОВИЙ ЗАПУСК
renderProducts(ALL_PRODUCTS);