// Firebase Authentication Module
// Handles Email/Password and Google Sign-In for Urban Threads

// Initialize Auth instance (set after Firebase init)
let auth;

// User-friendly messages for Firebase Auth error codes
function getAuthErrorMessage(error) {
    if (!error || !error.code) return error ? String(error.message) : 'An error occurred';
    const code = error.code;
    const messages = {
        'auth/operation-not-allowed': 'Email/Password or Google sign-in is not enabled. In Firebase Console go to Authentication → Sign-in method and enable them.',
        'auth/unauthorized-domain': 'This domain is not allowed. Use a local server (e.g. Live Server) so the URL is http://127.0.0.1 or http://localhost. Then in Firebase Console go to Authentication → Settings → Authorized domains and add 127.0.0.1 or localhost (no port number).',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/user-not-found': 'No account found with this email. Sign up first.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/email-already-in-use': 'This email is already registered. Try logging in instead.',
        'auth/weak-password': 'Password should be at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Check your connection and try again.',
        'auth/popup-closed-by-user': 'Sign-in was cancelled.',
        'auth/cancelled-popup-request': 'Sign-in was cancelled.'
    };
    return messages[code] || error.message;
}

// Set the auth instance
function initAuth(firebaseAuth) {
    auth = firebaseAuth;
}

// Email/Password Sign Up
async function signUpWithEmail(email, password) {
    if (typeof firebase === 'undefined') {
        return { success: false, error: 'Firebase not loaded. Open the site via a local server (e.g. Live Server), not by opening the file directly.' };
    }
    try {
        const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
        console.log("User signed up:", userCredential.user.email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Sign up error:", error);
        return { success: false, error: getAuthErrorMessage(error) };
    }
}

// Email/Password Sign In
async function signInWithEmail(email, password) {
    if (typeof firebase === 'undefined') {
        return { success: false, error: 'Firebase not loaded. Open the site via a local server (e.g. Live Server), not by opening the file directly.' };
    }
    try {
        const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
        console.log("User signed in:", userCredential.user.email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Sign in error:", error);
        return { success: false, error: getAuthErrorMessage(error) };
    }
}

// Google Sign-In
async function signInWithGoogle() {
    if (typeof firebase === 'undefined') {
        return { success: false, error: 'Firebase not loaded. Open the site via a local server (e.g. Live Server), not by opening the file directly.' };
    }
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const userCredential = await firebase.auth().signInWithPopup(provider);
        console.log("User signed in with Google:", userCredential.user.email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("Google sign in error:", error);
        return { success: false, error: getAuthErrorMessage(error) };
    }
}

// Sign Out
async function signOut() {
    try {
        await firebase.auth().signOut();
        console.log("User signed out");
        return { success: true };
    } catch (error) {
        console.error("Sign out error:", error.message);
        return { success: false, error: error.message };
    }
}

// Get Current User
function getCurrentUser() {
    return firebase.auth().currentUser;
}

// Listen for Auth State Changes
function onAuthStateChanged(callback) {
    firebase.auth().onAuthStateChanged(callback);
}

// Verify user is logged in
function isUserLoggedIn() {
    return firebase.auth().currentUser !== null;
}

// Send Password Reset Email
async function sendPasswordResetEmail(email) {
    try {
        await firebase.auth().sendPasswordResetEmail(email);
        console.log("Password reset email sent to:", email);
        return { success: true };
    } catch (error) {
        console.error("Password reset error:", error);
        return { success: false, error: getAuthErrorMessage(error) };
    }
}
