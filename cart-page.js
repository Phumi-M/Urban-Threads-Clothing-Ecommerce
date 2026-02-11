// Cart summary page: render cart, require auth, update/remove

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof firebase === 'undefined' || !firebase.auth().currentUser) {
        var toast = window.showToast || (typeof showToast === 'function' ? showToast : null);
        if (toast) toast('Please log in to view your cart.', 'error');
        window.location.href = 'login.html?redirect=cart.html';
        return;
    }
    var loadCartFn = window.loadCart || (typeof loadCart === 'function' ? loadCart : null);
    if (loadCartFn) await Promise.resolve(loadCartFn());
    renderCartSummary();
    setupCartSummaryListeners();
});

function renderCartSummary() {
    const content = document.getElementById('cartSummaryContent');
    const footer = document.getElementById('cartSummaryFooter');
    const totalEl = document.getElementById('cartSummaryTotal');
    if (!content) return;

    var cart = window.cart || (typeof cart !== 'undefined' ? cart : []);
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
        content.innerHTML = '<p class="empty-cart">Your cart is empty. <a href="index.html#shop">Continue shopping</a>.</p>';
        if (footer) footer.style.display = 'none';
        return;
    }

    const total = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);
    content.innerHTML = `
        <table class="cart-summary-table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Unit price</th>
                    <th>Line total</th>
                    <th></th>
                </tr>
            </thead>
            <tbody>
                ${cart.map(function(item) {
                    const raw = item.imageURL || item.image || '';
                    const imgSrc = (typeof raw === 'string' && (raw.startsWith('http://') || raw.startsWith('https://'))) ? ('https://proxy.duckduckgo.com/iu/?u=' + encodeURIComponent(raw)) : raw;
                    const lineTotal = ((Number(item.price) || 0) * (item.quantity || 1)).toFixed(2);
                    return `
                    <tr class="cart-summary-row" data-id="${String(item.id)}">
                        <td>
                            <div class="cart-summary-product">
                                ${imgSrc ? `<img src="${imgSrc}" alt="${escapeHtml(item.name)}">` : ''}
                                <span>${escapeHtml(item.name)}</span>
                            </div>
                        </td>
                        <td>
                            <div class="cart-summary-qty">
                                <button type="button" class="qty-btn cart-qty-minus" data-id="${String(item.id)}">−</button>
                                <span class="qty-value">${item.quantity}</span>
                                <button type="button" class="qty-btn cart-qty-plus" data-id="${String(item.id)}">+</button>
                            </div>
                        </td>
                        <td>R${Number(item.price).toFixed(2)}</td>
                        <td class="cart-summary-line-total">R${lineTotal}</td>
                        <td>
                            <button type="button" class="remove-item-btn cart-remove" data-id="${String(item.id)}" aria-label="Remove">×</button>
                        </td>
                    </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    if (totalEl) totalEl.textContent = total.toFixed(2);
    if (footer) footer.style.display = 'block';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setupCartSummaryListeners() {
    const content = document.getElementById('cartSummaryContent');
    if (!content) return;

    content.addEventListener('click', (e) => {
        const minus = e.target.closest('.cart-qty-minus');
        const plus = e.target.closest('.cart-qty-plus');
        const remove = e.target.closest('.cart-remove');
        var updateQty = window.updateCartQuantity || (typeof updateCartQuantity === 'function' ? updateCartQuantity : null);
        var removeFn = window.removeFromCart || (typeof removeFromCart === 'function' ? removeFromCart : null);
        if (minus && minus.dataset.id && updateQty) {
            updateQty(minus.dataset.id, -1);
            renderCartSummary();
        } else if (plus && plus.dataset.id && updateQty) {
            updateQty(plus.dataset.id, 1);
            renderCartSummary();
        } else if (remove && remove.dataset.id && removeFn) {
            removeFn(remove.dataset.id);
            renderCartSummary();
        }
    });

    const checkoutBtn = document.getElementById('checkoutBtnSummary');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            var toast = window.showToast || (typeof showToast === 'function' ? showToast : null);
            if (toast) toast('Thank you for your purchase! This is a demo site.', 'success');
            var cartRef = window.cart;
            if (cartRef && Array.isArray(cartRef)) {
                cartRef.length = 0;
                var saveFn = window.saveCart || (typeof saveCart === 'function' ? saveCart : null);
                if (saveFn) saveFn();
            }
            renderCartSummary();
            var updateUI = window.updateCartUI || (typeof updateCartUI === 'function' ? updateCartUI : null);
            if (updateUI) updateUI();
        });
    }

    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }
}
