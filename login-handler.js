// Firebase Authentication Handler for Login Page
// Handles email/password and Google sign-in forms

document.addEventListener('DOMContentLoaded', () => {
    showFileProtocolWarning();
    setupLoginHandlers();
});

function showFileProtocolWarning() {
    if (window.location.protocol === 'file:') {
        const banner = document.getElementById('authProtocolWarning');
        const authSection = document.querySelector('.auth-section .container');
        if (authSection && !document.getElementById('authProtocolWarning')) {
            const div = document.createElement('div');
            div.id = 'authProtocolWarning';
            div.className = 'auth-warning';
            div.innerHTML = '⚠️ Login will not work when the page is opened as a file. <strong>Use a local server</strong> (e.g. VS Code Live Server: open folder → Right-click index.html → "Open with Live Server"). Your URL should start with <code>http://127.0.0.1</code> or <code>http://localhost</code>.';
            authSection.insertBefore(div, authSection.firstChild);
        }
    }
}

function setupLoginHandlers() {
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordLink = document.querySelector('.forgot-password');
    
    // Get redirect parameter from URL
    const urlParams = new URLSearchParams(window.location.search);
    const redirectPage = urlParams.get('redirect') || 'index.html';

    // Handle login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const rememberMe = document.querySelector('input[name="remember"]').checked;

            // Show loading state
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Signing in...';
            submitBtn.disabled = true;

            // Call Firebase sign-in
            const result = await signInWithEmail(email, password);

            if (result.success) {
                // Save remember me preference
                if (rememberMe) {
                    localStorage.setItem('rememberEmail', email);
                }
                
                if (typeof showToast === 'function') {
                    showToast('Login successful! Redirecting...', 'success');
                } else {
                    alert('Login successful!');
                }

                // Redirect after 1.5 seconds
                setTimeout(() => {
                    window.location.href = redirectPage;
                }, 1500);
            } else {
                if (typeof showToast === 'function') {
                    showToast('Login failed: ' + result.error, 'error');
                } else {
                    alert('Login failed: ' + result.error);
                }
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Handle forgot password
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', async (e) => {
            e.preventDefault();
            
            const email = prompt('Enter your email address:');
            if (!email) return;

            const result = await sendPasswordResetEmail(email);
            
            if (result.success) {
                if (typeof showToast === 'function') {
                    showToast('Password reset email sent! Check your inbox.', 'success');
                } else {
                    alert('Password reset email sent!');
                }
            } else {
                if (typeof showToast === 'function') {
                    showToast('Error: ' + result.error, 'error');
                } else {
                    alert('Error: ' + result.error);
                }
            }
        });
    }

    // Google Sign-In button
    const googleSignInBtn = document.getElementById('googleSignInBtn');
    if (googleSignInBtn) {
        googleSignInBtn.addEventListener('click', async () => {
            const result = await signInWithGoogle();
            if (result.success) {
                if (typeof showToast === 'function') {
                    showToast('Signed in with Google! Redirecting...', 'success');
                } else {
                    alert('Signed in successfully!');
                }
                setTimeout(() => {
                    window.location.href = redirectPage;
                }, 1000);
            } else {
                if (typeof showToast === 'function') {
                    showToast('Google sign-in failed: ' + result.error, 'error');
                } else {
                    alert('Google sign-in failed: ' + result.error);
                }
            }
        });
    }

    // Load remembered email
    const savedEmail = localStorage.getItem('rememberEmail');
    if (savedEmail) {
        const emailInput = document.getElementById('loginEmail');
        if (emailInput) {
            emailInput.value = savedEmail;
            const rememberCheckbox = document.querySelector('input[name="remember"]');
            if (rememberCheckbox) {
                rememberCheckbox.checked = true;
            }
        }
    }
}
