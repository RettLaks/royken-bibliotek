// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// =====================================================================
// TODO: Replace this config with your own Firebase project settings.
// Create a project at https://console.firebase.google.com, enable
// Authentication (Email/Password) and Firestore, then paste your config.
// =====================================================================
const firebaseConfig = {
  apiKey: "AIzaSyBvzTQWGd8hRJk2qISfEVF5fB-6j1JDEeQ",
  authDomain: "forbredelse2-153c0.firebaseapp.com",
  projectId: "forbredelse2-153c0",
  storageBucket: "forbredelse2-153c0.firebasestorage.app",
  messagingSenderId: "547352923866",
  appId: "1:547352923866:web:1ab01a274b0b22b8635fe3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
