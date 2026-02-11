// Firestore reference 
import { db } from './firebase.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Cart State
let products = [];
let cart = [];
let wishlist = [];
let currentCategory = 'all';
let searchQuery = '';

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartModal = document.getElementById('cartModal');
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const filterBtns = document.querySelectorAll('.filter-btn');
const checkoutBtn = document.getElementById('checkoutBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navMenu = document.getElementById('navMenu');
const toastContainer = document.getElementById('toastContainer');
const wishlistBtn = document.getElementById('wishlistBtn');
const wishlistCount = document.getElementById('wishlistCount');

// Load products from Firestore
async function loadProducts() {
    try {
        const querySnapshot = await getDocs(collection(db, "products"));
        products = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const imageUrl = String(data.imageURL || data.imageUrl || data.image_url || data.image || '').trim();
            products.push({
                id: doc.id,
                ...data,
                imageURL: imageUrl,
                image: imageUrl
            });
        });
        // Expose for product detail page when script is loaded as module
        if (typeof window !== 'undefined') window.products = products;
    } catch (error) {
        console.error("Error loading products:", error);
        showToast("Failed to load products.", "error");
    }
}

// Use proxy for external images so they load (Imgur blocks direct embedding from other sites)
function getDisplayImageUrl(url) {
    const u = typeof url === 'string' ? url.trim() : '';
    if (!u || u.startsWith('data:')) return u;
    if (u.startsWith('http://') || u.startsWith('https://')) {
        return 'https://proxy.duckduckgo.com/iu/?u=' + encodeURIComponent(u);
    }
    return u;
}

// Render Products
function renderProducts() {
    if (!productsGrid) return;

    const slugFor = (p) => normalizeCategorySlug(p.category);
    let filteredProducts = currentCategory === 'all' 
        ? products 
        : products.filter(p => slugFor(p) === currentCategory);

    if (searchQuery) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchQuery) ||
            p.category.toLowerCase().includes(searchQuery) ||
            (p.description && p.description.toLowerCase().includes(searchQuery))
        );
    }

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:2rem; color:#666;">
        No products found${searchQuery ? ` for "${searchQuery}"` : ''}.</p>`;
        return;
    }

    const getImgUrl = (p) => {
        if (!p) return '';
        const url = p.imageURL || p.imageUrl || p.image_url || p.image || '';
        return typeof url === 'string' ? url.trim() : '';
    };
    const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23eee%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2250%22 fill=%22%23999%22 text-anchor=%22middle%22 dy=%22.3em%22%3ENo image%3C/text%3E%3C/svg%3E';

    productsGrid.innerHTML = filteredProducts.map(product => {
        const url = getImgUrl(product);
        const displaySrc = url ? getDisplayImageUrl(url) : placeholderSvg;
        const rawUrl = url ? url.replace(/"/g, '&quot;') : '';
        return `
        <div class="product-card" data-product-id="${(product.id || '').replace(/"/g, '&quot;')}" onclick="window.location.href='product.html?id=${product.id}'">
            <div class="product-image">
                <img src="${displaySrc}" ${rawUrl ? 'data-raw-url="' + rawUrl + '"' : ''} alt="${(product.name || '').replace(/"/g, '&quot;')}" referrerpolicy="no-referrer" loading="lazy" onerror="this.onerror=null;this.src='${placeholderSvg}'">
            </div>
            <div class="product-info">
                <div class="product-category">${formatCategoryName(product.category)}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">R${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" type="button">Add to Cart</button>
            </div>
        </div>
    `;
    }).join('');

    
    productsGrid.querySelectorAll('.product-image img[data-raw-url]').forEach(function (img) {
        var rawUrl = img.getAttribute('data-raw-url');
        if (!rawUrl) return;
        var testImg = new Image();
        testImg.referrerPolicy = 'no-referrer';
        testImg.onload = function () { img.src = rawUrl; img.removeAttribute('data-raw-url'); };
        testImg.onerror = function () {};
        testImg.src = rawUrl;
    });
}

// New Arrivals Carousel 
function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function renderNewArrivals() {
    const carouselTrack = document.getElementById('carouselTrack');
    if (!carouselTrack) return;

    const getImgUrl = (p) => {
        if (!p) return '';
        const url = p.imageURL || p.imageUrl || p.image_url || p.image || '';
        return typeof url === 'string' ? url.trim() : '';
    };
    const placeholderSvg = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23eee%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2250%22 fill=%22%23999%22 text-anchor=%22middle%22 dy=%22.3em%22%3ENo image%3C/text%3E%3C/svg%3E';
    const newArrivals = shuffleArray(products).slice(0, 8);

    if (newArrivals.length === 0) {
        carouselTrack.innerHTML = '<p style="padding:1rem;color:#666;">No new arrivals yet.</p>';
        return;
    }

    carouselTrack.innerHTML = newArrivals.map(product => {
        const url = getImgUrl(product);
        const displaySrc = url ? getDisplayImageUrl(url) : placeholderSvg;
        const rawUrl = url ? url.replace(/"/g, '&quot;') : '';
        return `
        <div class="carousel-item">
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${displaySrc}" ${rawUrl ? 'data-raw-url="' + rawUrl + '"' : ''} alt="${(product.name || '').replace(/"/g, '&quot;')}" referrerpolicy="no-referrer" loading="lazy" onerror="this.onerror=null;this.src='${placeholderSvg}'">
                </div>
                <div class="product-info">
                    <div class="product-category">${formatCategoryName(product.category)}</div>
                    <div class="product-name">${product.name}</div>
                    <div class="product-price">R${product.price.toFixed(2)}</div>
                    <button class="add-to-cart-btn" type="button">Add to Cart</button>
                </div>
            </div>
        </div>
    `;
    }).join('');

    carouselTrack.querySelectorAll('.product-card').forEach((card, index) => {
        const product = newArrivals[index];
        if (!product) return;
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.add-to-cart-btn')) {
                window.location.href = 'product.html?id=' + product.id;
            }
        });
    });

    carouselTrack.querySelectorAll('.product-image img[data-raw-url]').forEach(function (img) {
        var rawUrl = img.getAttribute('data-raw-url');
        if (!rawUrl) return;
        var testImg = new Image();
        testImg.referrerPolicy = 'no-referrer';
        testImg.onload = function () { img.src = rawUrl; img.removeAttribute('data-raw-url'); };
        testImg.onerror = function () {};
        testImg.src = rawUrl;
    });
}

function setupCarousel() {
    const carouselTrack = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    if (!carouselTrack || !prevBtn || !nextBtn) return;

    const scrollAmount = 220;
    nextBtn.addEventListener('click', () => {
        carouselTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
    prevBtn.addEventListener('click', () => {
        carouselTrack.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
}

// Filter buttons use: all | hoodies | tshirts | sneakers | accessories
// Firestore store: "t-shirts", "T-shirts", "hoodies", "Hoodies", etc.
function normalizeCategorySlug(cat) {
    if (!cat || typeof cat !== 'string') return '';
    const c = cat.toLowerCase().trim().replace(/\s+/g, '');
    if (c === 't-shirts' || c === 'tshirts' || c === 't_shirts') return 'tshirts';
    if (c === 'hoodies' || c === 'hoodie') return 'hoodies';
    if (c === 'sneakers' || c === 'sneaker') return 'sneakers';
    if (c === 'accessories' || c === 'accessory') return 'accessories';
    return c;
}

function formatCategoryName(category) {
    const slug = normalizeCategorySlug(category);
    const map = { hoodies: 'Hoodies', tshirts: 'T-shirts', sneakers: 'Sneakers', accessories: 'Accessories' };
    return map[slug] || (category || '').trim() || category;
}
if (typeof window !== 'undefined') {
    window.normalizeCategorySlug = normalizeCategorySlug;
    window.formatCategoryName = formatCategoryName;
}


// Auth: require login for cart and protected sections
function isLoggedIn() {
    return typeof firebase !== 'undefined' && firebase.auth() && firebase.auth().currentUser;
}

function requireAuthForCart(message) {
    if (isLoggedIn()) return true;
    const msg = message || 'Please log in to access your cart.';
    if (typeof showToast === 'function') showToast(msg, 'error');
    const path = (window.location.pathname || '').replace(/^\//, '') || 'index.html';
    const redirect = encodeURIComponent(path + (window.location.search || '') + (window.location.hash || ''));
    const loginPath = (currentPath.indexOf('product.html') === 0 || currentPath.indexOf('cart.html') === 0) ? 'login.html' : 'login.html';
    window.location.href = loginPath + '?redirect=' + redirect;
    return false;
}

// Cart Functions (guest cart allowed; auth only for checkout / view cart)
function addToCart(productId) {
    // Check if user is logged in
    const isLoggedIn = typeof isUserLoggedIn === 'function' ? isUserLoggedIn() : (typeof firebase !== 'undefined' && firebase.auth().currentUser !== null);
    if (!isLoggedIn) {
        if (typeof showToast === 'function') {
            showToast('Please log in to add items to cart', 'info');
        }
        // Determine the current page for redirect
        const currentPath = window.location.pathname;
        const isProductPage = currentPath.includes('product.html');
        const loginPath = isProductPage ? '../login.html' : 'login.html';
        
        // Build full redirect path relative to root
        let redirectPage = 'index.html';
        if (isProductPage) {
            // Extract path from root: /products/product.html -> products/product.html
            const pathParts = currentPath.split('/').filter(p => p);
            if (pathParts.length >= 2) {
                redirectPage = pathParts.slice(-2).join('/'); // Get last 2 parts: products/product.html
            }
        }
        
        // Append query string if present
        if (window.location.search) {
            redirectPage += window.location.search;
        }
        
        window.location.href = loginPath + '?redirect=' + encodeURIComponent(redirectPage);
        return;
    }

    const id = productId != null ? String(productId) : productId;
    const product = products.find(p => String(p.id) === id);
    if (!product) {
        console.warn('Product not found in cart. ID:', id, 'Total products loaded:', products.length);
        // Try to show a helpful message
        if (typeof showToast === 'function') {
            showToast('Product not available. Please refresh the page.', 'error');
        }
        return;
    }

    const existing = cart.find(item => String(item.id) === id);
    if (existing) {
        existing.quantity = (existing.quantity || 0) + 1;
        if (typeof showToast === 'function') showToast(`${product.name} quantity updated!`, 'success');
    } else {
        cart.push({ ...product, quantity: 1 });
        if (typeof showToast === 'function') showToast(`${product.name} added to cart!`, 'success');
    }
    saveCart();
    updateCartUI();
    // Open cart modal - get element dynamically in case DOM wasn't ready when module loaded
    const modal = document.getElementById('cartModal');
    if (modal) modal.classList.add('active');
}

function removeFromCart(productId) {
    const id = productId != null ? String(productId) : productId;
    const item = cart.find(i => String(i.id) === id);
    cart = cart.filter(i => String(i.id) !== id);
    if (item && typeof showToast === 'function') showToast(`${item.name} removed from cart`, 'info');
    saveCart();
    updateCartUI();
}

function updateCartQuantity(productId, change) {
    const id = productId != null ? String(productId) : productId;
    const item = cart.find(i => String(i.id) === id);
    if (!item) return;
    item.quantity = (item.quantity || 1) + change;
    if (item.quantity <= 0) removeFromCart(id);
    else { saveCart(); updateCartUI(); }
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, i) => sum + (i.quantity || 1), 0);
    if (cartCount) cartCount.textContent = totalItems;

    if (!cartItems && !cartTotal) return;

    if (cart.length === 0) {
        if (cartItems) cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (cartTotal) cartTotal.textContent = '0.00';
        return;
    }

    const getItemImgUrl = (i) => (i && (i.imageURL || i.image)) || '';
    const cartPlaceholder = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22%3E%3Crect fill=%22%23eee%22 width=%22100%22 height=%22100%22/%3E%3C/svg%3E';
    if (cartItems) {
        cartItems.innerHTML = cart.map(item => {
            const u = getItemImgUrl(item);
            const src = u ? getDisplayImageUrl(u) : cartPlaceholder;
            const itemId = typeof item.id === 'string' ? item.id.replace(/"/g, '&quot;') : item.id;
            return `
        <div class="cart-item">
            <div class="cart-item-image"><img src="${src}" alt="${(item.name || '').replace(/"/g, '&quot;')}" onerror="this.onerror=null;this.src='${cartPlaceholder}'"></div>
            <div class="cart-item-info">
                <div class="cart-item-name">${(item.name || '').replace(/</g, '&lt;')}</div>
                <div class="cart-item-details">R${Number(item.price).toFixed(2)} each</div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateCartQuantity('${itemId}', -1)">−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateCartQuantity('${itemId}', 1)">+</button>
                </div>
            </div>
            <div class="cart-item-actions">
                <span class="cart-item-price">R${(Number(item.price) * (item.quantity || 1)).toFixed(2)}</span>
                <button class="remove-item-btn" onclick="removeFromCart('${itemId}')">×</button>
            </div>
        </div>
    `;
        }).join('');
    }

    const total = cart.reduce((sum, i) => sum + (Number(i.price) * (i.quantity || 1)), 0);
    if (cartTotal) cartTotal.textContent = total.toFixed(2);
}

// Cart LocalStorage
function saveCart() { localStorage.setItem('urbanThreadsCart', JSON.stringify(cart)); }
function loadCart() {
    const saved = localStorage.getItem('urbanThreadsCart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
        } catch (e) {
            cart = [];
        }
    } else {
        cart = [];
    }
    if (typeof window !== 'undefined') window.cart = cart;
    updateCartUI();
}

// Search & Filter
function handleSearch() {
    searchQuery = searchInput.value.toLowerCase().trim();
    currentCategory = 'all';
    renderProducts();
}

// Toast Notification
function showToast(message, type='success') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => { toast.classList.remove('show'); setTimeout(()=>toast.remove(),300); }, 3000);
}

// Add to Cart: event delegation - set up immediately so it works for all content
// Use capture phase to ensure we handle the click before inline handlers
(function setupAddToCartDelegation() {
    if (typeof document === 'undefined') return;
    
    // Check if already set up
    if (document._addToCartDelegationSetUp) return;
    document._addToCartDelegationSetUp = true;
    
    document.addEventListener('click', (e) => {
        // Check if click is on or inside an Add to Cart button
        const btn = e.target.closest('.add-to-cart-btn');
        if (!btn) return;
        
        // Stop event immediately to prevent card navigation
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        
        const card = btn.closest('.product-card');
        if (!card) return;
        
        const id = card.getAttribute('data-product-id');
        if (!id) return;
        
        // Use window.addToCart (exposed globally) or module scope addToCart
        const addToCartFn = (typeof window !== 'undefined' && window.addToCart) || addToCart;
        if (typeof addToCartFn === 'function') {
            addToCartFn(id);
        }
    }, true); // Use capture phase
})();

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {

    // Mobile menu toggle
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                mobileMenuToggle.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
        searchInput.addEventListener('keypress', e => { if(e.key==='Enter') handleSearch(); });
    }

    if (filterBtns) filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            searchQuery = '';
            if(searchInput) searchInput.value='';
            renderProducts();
        });
    });

    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', () => {
            // Allow opening cart without login (guest cart); require login only for checkout
            cartModal.classList.add('active');
        });
    }
    if (closeCartBtn && cartModal) closeCartBtn.addEventListener('click', () => cartModal.classList.remove('active'));

    var viewCartLink = document.getElementById('viewCartPageBtn');
    if (viewCartLink) {
        viewCartLink.addEventListener('click', function(e) {
            e.preventDefault();
            if (!requireAuthForCart()) return;
            window.location.href = 'cart.html';
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (!requireAuthForCart()) return;
            if (cart.length > 0 && typeof showToast === 'function') showToast('Thank you for your purchase! This is a demo site.', 'success');
            if (cart.length > 0) {
                cart.length = 0;
                saveCart();
                updateCartUI();
                if (cartModal) cartModal.classList.remove('active');
            }
        });
    }

    await loadProducts();
    renderProducts();
    renderNewArrivals();
    setupCarousel();
    loadCart();
});

// Expose cart, auth, and helpers for cart.html / product page / cart-page.js
// Set these immediately so they're available for event handlers
if (typeof window !== 'undefined') {
    window.cart = cart;
    window.loadCart = loadCart;
    window.saveCart = saveCart;
    window.updateCartUI = updateCartUI;
    window.updateCartQuantity = updateCartQuantity;
    window.removeFromCart = removeFromCart;
    window.addToCart = addToCart;
    window.showToast = showToast;
    window.isLoggedIn = isLoggedIn;
    window.requireAuthForCart = requireAuthForCart;
    window.products = products; // Expose products array for debugging
}
