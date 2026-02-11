// Firebase Sign Up Handler for Urban Threads
// Handles email/password signup and Google sign-in

document.addEventListener('DOMContentLoaded', () => {
    showFileProtocolWarning();
    setupSignupHandlers();
    setupMobileMenu();
    setupNewsletter();
    if (typeof loadCart === 'function') loadCart();
});

function showFileProtocolWarning() {
    if (window.location.protocol === 'file:') {
        const authSection = document.querySelector('.auth-section .container');
        if (authSection && !document.getElementById('authProtocolWarning')) {
            const div = document.createElement('div');
            div.id = 'authProtocolWarning';
            div.className = 'auth-warning';
            div.innerHTML = '⚠️ Sign up will not work when the page is opened as a file. <strong>Use a local server</strong> (e.g. VS Code Live Server: open folder → Right-click index.html → "Open with Live Server"). Your URL should start with <code>http://127.0.0.1</code> or <code>http://localhost</code>.';
            authSection.insertBefore(div, authSection.firstChild);
        }
    }
}

function setupSignupHandlers() {
    const signupForm = document.getElementById('signupForm');
    const googleSignUpBtn = document.getElementById('googleSignUpBtn');
    
    // Get redirect parameter from URL
    const urlParams = new URLSearchParams(window.location.search);
    const redirectPage = urlParams.get('redirect') || 'index.html';

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            const terms = document.querySelector('input[name="terms"]').checked;

            if (!name || !email || !password || !confirmPassword) {
                showMsg('Please fill in all fields', 'error');
                return;
            }
            if (password.length < 6) {
                showMsg('Password must be at least 6 characters', 'error');
                return;
            }
            if (password !== confirmPassword) {
                showMsg('Passwords do not match', 'error');
                return;
            }
            if (!terms) {
                showMsg('Please agree to the terms and conditions', 'error');
                return;
            }

            const submitBtn = signupForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Creating account...';
            submitBtn.disabled = true;

            const result = await signUpWithEmail(email, password);

            if (result.success && result.user) {
                if (name) {
                    try {
                        await result.user.updateProfile({ displayName: name });
                    } catch (err) {
                        console.warn('Could not set display name:', err);
                    }
                }
                showMsg('Account created! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = redirectPage;
                }, 1500);
            } else {
                showMsg(result.error || 'Sign up failed', 'error');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    if (googleSignUpBtn) {
        googleSignUpBtn.addEventListener('click', async () => {
            const result = await signInWithGoogle();
            if (result.success) {
                showMsg('Signed in with Google! Redirecting...', 'success');
                setTimeout(() => { window.location.href = redirectPage; }, 1000);
            } else {
                showMsg(result.error || 'Google sign-in failed', 'error');
            }
        });
    }
}

function showMsg(message, type) {
    if (typeof showToast === 'function') {
        showToast(message, type);
    } else {
        alert(message);
    }
}

function setupMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            mobileMenuToggle.classList.toggle('active');
        });
    }
}

function setupNewsletter() {
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showMsg('Thank you for subscribing!', 'success');
            newsletterForm.reset();
        });
    }
}
