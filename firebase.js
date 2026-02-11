// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9Kmi67mSkUWKp8ic3nkR4jGA0wveE1BM",
  authDomain: "urbanthreadsstore-25ddb.firebaseapp.com",
  projectId: "urbanthreadsstore-25ddb",
  storageBucket: "urbanthreadsstore-25ddb.firebasestorage.app",
  messagingSenderId: "16590618294",
  appId: "1:16590618294:web:3b4e6dab450c9d7fa83017",
  measurementId: "G-NR9TZ9RBJC"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
