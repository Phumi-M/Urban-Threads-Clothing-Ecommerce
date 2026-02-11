// Firebase Initialization Script
// Loads Firebase SDKs and initializes the app

// Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyA9Kmi67mSkUWKp8ic3nkR4jGA0wveE1BM",
    authDomain: "urbanthreadsstore-25ddb.firebaseapp.com",
    projectId: "urbanthreadsstore-25ddb",
    storageBucket: "urbanthreadsstore-25ddb.firebasestorage.app",
    messagingSenderId: "16590618294",
    appId: "1:16590618294:web:3b4e6dab450c9d7fa83017",
    measurementId: "G-NR9TZ9RBJC"
};

// Initialize Firebase app
console.log("Initializing Firebase...");
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    console.log("Firebase initialized successfully");
    
    // Enable Analytics if available
    if (typeof firebase.analytics !== 'undefined') {
        firebase.analytics();
    }
    
    // Listen for auth state changes
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            console.log("User logged in:", user.email);
            // Update UI to show user is logged in
            updateAuthUI(true, user);
        } else {
            console.log("User logged out");
            // Update UI to show user is logged out
            updateAuthUI(false);
        }
    });
} else {
    console.error("Firebase SDK not loaded");
}

// Update UI based on auth state - show user email/name in navbar and logout
function updateAuthUI(isLoggedIn, user = null) {
    const navAccount = document.getElementById('navAccount');
    if (!navAccount) return;

    if (isLoggedIn && user) {
        const displayName = user.displayName || user.email || 'Account';
        const label = user.displayName ? user.displayName : user.email;
        navAccount.innerHTML = `
            <span class="account-label">👤 ${escapeHtml(label)}</span>
            <button type="button" class="account-btn logout-btn" id="logoutBtn" aria-label="Log out">Log out</button>
        `;
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (typeof signOut === 'function') {
                    signOut().then(() => {
                        if (typeof showToast === 'function') {
                            showToast('You have been signed out.', 'success');
                        }
                        window.location.reload();
                    });
                }
            });
        }
    } else {
        const isSubFolder = window.location.pathname.split('/').filter(Boolean).length > 1;
        const loginPath = isSubFolder ? '../login.html' : 'login.html';
        navAccount.innerHTML = `
            <a href="${loginPath}" class="account-btn" id="accountBtn">
                <span>👤</span>
                <span id="accountLabel">Login / Sign Up</span>
            </a>
        `;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
