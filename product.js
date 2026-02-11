let selectedSize = '';
let selectedColor = '';
let currentProduct = null;
let products = [];

// formatCategoryName for use when script.js (module) doesn't expose it
function formatCategoryName(cat) {
    if (typeof window.formatCategoryName === 'function') return window.formatCategoryName(cat);
    const map = { hoodies: 'Hoodies', 't-shirts': 'T-shirts', tshirts: 'T-shirts', sneakers: 'Sneakers', accessories: 'Accessories' };
    return map[(cat || '').toLowerCase()] || (cat || '');
}

const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23eee%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%22200%22 y=%22200%22 fill=%22%23999%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2220%22%3ENo image%3C/text%3E%3C/svg%3E';
if (typeof window !== 'undefined') window.__productPlaceholderImg = PLACEHOLDER_IMG;

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof getProductsFromFirestore === 'function') {
        products = await getProductsFromFirestore();
        products.forEach(p => { p.imageURL = p.imageURL || p.image; });
    }
    if (products.length === 0 && typeof loadProducts === 'function') {
        await loadProducts();
        if (typeof window.products !== 'undefined') products = window.products;
    }
    loadProduct();
    await (typeof loadCart === 'function' ? loadCart() : Promise.resolve());
    if (typeof loadWishlist === 'function') loadWishlist();
    setupEventListeners();
    loadRelatedProducts();
});

function loadProduct() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    if (!productId) {
        window.location.href = '../index.html';
        return;
    }
    currentProduct = products.find(p => String(p.id) === String(productId));
    if (!currentProduct) {
        window.location.href = '../index.html';
        return;
    }
    const rawImg = String(currentProduct.imageURL || currentProduct.imageUrl || currentProduct.image_url || currentProduct.image || '').trim();
    const isAbsoluteUrl = rawImg && (rawImg.startsWith('http://') || rawImg.startsWith('https://') || rawImg.startsWith('//'));
    let imgSrc = isAbsoluteUrl ? rawImg : (rawImg ? (rawImg.startsWith('/') ? '..' + rawImg : '../' + rawImg) : '');
    if (imgSrc && (imgSrc.startsWith('http://') || imgSrc.startsWith('https://'))) {
        imgSrc = 'https://proxy.duckduckgo.com/iu/?u=' + encodeURIComponent(imgSrc);
    }
    const imgEl = document.getElementById('productImage');
    if (imgEl) {
        imgEl.alt = currentProduct.name;
        imgEl.src = imgSrc || PLACEHOLDER_IMG;
        imgEl.onerror = function() {
            this.onerror = null;
            this.src = PLACEHOLDER_IMG;
        };
    }
    document.getElementById('productName').textContent = currentProduct.name;
    document.getElementById('productNameBreadcrumb').textContent = currentProduct.name;
    document.getElementById('productCategory').textContent = formatCategoryName(currentProduct.category);
    document.getElementById('productPrice').textContent = `R${currentProduct.price.toFixed(2)}`;
    document.getElementById('productDescription').textContent = currentProduct.description || 'Premium quality product from Urban Threads.';

    // Populate sizes
    const sizeSelector = document.getElementById('sizeSelector');
    if (currentProduct.sizes) {
        sizeSelector.innerHTML = currentProduct.sizes.map(size => 
            `<button class="size-option" data-size="${size}">${size}</button>`
        ).join('');
        
        // Select first size by default
        if (currentProduct.sizes.length > 0) {
            selectedSize = currentProduct.sizes[0];
            sizeSelector.querySelector('.size-option').classList.add('selected');
        }
    }

    // Populate colors
    const colorSelector = document.getElementById('colorSelector');
    if (currentProduct.colors) {
        colorSelector.innerHTML = currentProduct.colors.map(color => 
            `<button class="color-option" data-color="${color}" style="background-color: ${getColorValue(color)}" title="${color}"></button>`
        ).join('');
        
        // Select first color by default
        if (currentProduct.colors.length > 0) {
            selectedColor = currentProduct.colors[0];
            colorSelector.querySelector('.color-option').classList.add('selected');
        }
    }

    // Size selector event
    sizeSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('size-option')) {
            sizeSelector.querySelectorAll('.size-option').forEach(btn => btn.classList.remove('selected'));
            e.target.classList.add('selected');
            selectedSize = e.target.dataset.size;
        }
    });

    // Color selector event
    colorSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('color-option')) {
            colorSelector.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('selected'));
            e.target.classList.add('selected');
            selectedColor = e.target.dataset.color;
        }
    });
}

function getColorValue(color) {
    const colorMap = {
        'Black': '#000000',
        'White': '#ffffff',
        'Grey': '#808080',
        'Navy': '#000080',
        'Navy Blue': '#000080',
        'Brown': '#8B4513',
        'Khaki': '#C3B091'
    };
    return colorMap[color] || '#cccccc';
}

function loadRelatedProducts() {
    if (!currentProduct) return;
    
    const related = products
        .filter(p => p.category === currentProduct.category && p.id !== currentProduct.id)
        .slice(0, 4);
    
    const relatedGrid = document.getElementById('relatedProducts');
    if (related.length === 0) {
        relatedGrid.innerHTML = '<p style="text-align: center; padding: 2rem; color: #666;">No related products found.</p>';
        return;
    }

    const getProductImgSrc = (p) => {
        const raw = (p && (p.imageURL || p.image || '')).trim();
        if (!raw) return PLACEHOLDER_IMG;
        if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('//')) return raw;
        return raw.startsWith('/') ? '..' + raw : '../' + raw;
    };
    relatedGrid.innerHTML = related.map(product => `
        <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
            <div class="product-image">
                <img src="${getProductImgSrc(product)}" alt="${product.name}" referrerpolicy="no-referrer" onerror="this.onerror=null; this.src=(window.__productPlaceholderImg||'');">
            </div>
            <div class="product-info">
                <div class="product-category">${formatCategoryName(product.category)}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">R${product.price.toFixed(2)}</div>
                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function setupEventListeners() {
    const addToCartBtn = document.getElementById('addToCartBtn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            if (currentProduct) {
                addToCart(currentProduct.id);
            }
        });
    }

    const wishlistBtn = document.getElementById('wishlistBtn');
    if (wishlistBtn && currentProduct) {
        // Check if product is already in wishlist
        const isInWishlist = wishlist.find(item => item.id === currentProduct.id);
        const wishlistIcon = wishlistBtn.querySelector('span');
        if (isInWishlist && wishlistIcon) {
            wishlistIcon.textContent = '♥';
        }
        
        wishlistBtn.addEventListener('click', () => {
            if (currentProduct) {
                addToWishlist(currentProduct.id);
                const isInWishlist = wishlist.find(item => item.id === currentProduct.id);
                const wishlistIcon = wishlistBtn.querySelector('span');
                if (isInWishlist && wishlistIcon) {
                    wishlistIcon.textContent = '♥';
                } else if (wishlistIcon) {
                    wishlistIcon.textContent = '♡';
                }
            }
        });
    }

    // Mobile menu
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', () => {
            const query = searchInput.value.trim();
            if (query) {
                window.location.href = `../index.html?search=${encodeURIComponent(query)}`;
            }
        });
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    window.location.href = `../index.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }

    // Cart functionality
    const cartBtn = document.getElementById('cartBtn');
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = document.getElementById('closeCart');
    
    if (cartBtn) {
        cartBtn.addEventListener('click', () => {
            if (typeof firebase === 'undefined' || !firebase.auth().currentUser) {
                if (typeof showToast === 'function') {
                    showToast('Please log in to access your cart.', 'error');
                } else {
                    alert('Please log in to access your cart.');
                }
                window.location.href = '../login.html';
                return;
            }
            cartModal.classList.add('active');
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            cartModal.classList.remove('active');
        });
    }

    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                cartModal.classList.remove('active');
            }
        });
    }

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (typeof firebase === 'undefined' || !firebase.auth().currentUser) {
                if (typeof showToast === 'function') {
                    showToast('Please log in to checkout.', 'error');
                }
                window.location.href = '../login.html';
                return;
            }
            if (cart.length > 0) {
                showToast('Thank you for your purchase! This is a demo site.', 'success');
                cart = [];
                saveCart();
                updateCartUI();
                cartModal.classList.remove('active');
            }
        });
    }

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Thank you for subscribing to our newsletter!', 'success');
            newsletterForm.reset();
        });
    }
}
