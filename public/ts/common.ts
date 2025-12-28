// --- public/ts/common.ts ---

// Firebase Configuration (Replace with your actual key)
const firebaseConfig = {
    apiKey: "AIzaSyAqbdO2dpk-Xt4AwCu5ZH--nFH4dbos2gE",
    authDomain: "showball-s-edege-ea.firebaseapp.com",
    projectId: "showball-s-edege-ea",
    storageBucket: "showball-s-edege-ea.appspot.com",
    messagingSenderId: "154037892199",
    appId: "1:154037892199:web:0a7c8b8121ccef8f6e90c2"
};

// --- Initialize Firebase App and Services ---
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// --- CRITICAL FIX: Set Auth Persistence ---
// We use 'local' to ensure the session is saved in the browser's local storage
// for permanent login (until manually logged out).
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)
    .then(() => {
        console.log("Firebase Auth Persistence set to LOCAL.");
    })
    .catch((error: any) => {
        console.error("Error setting Auth Persistence:", error);
    });