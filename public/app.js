// C:\Users\Khenzho\Showball's Edge FX Website 1.0.0\Showball's Edge EA\firebase-backend\public\app.js    
// --- Step 1: PASTE YOUR FIREBASE CONFIG OBJECT HERE ---
const firebaseConfig = {
    apiKey: "AIzaSyAqbdO2dpk-Xt4AwCu5ZH--nFH4dbos2gE",
    authDomain: "showball-s-edege-ea.firebaseapp.com",
    projectId: "showball-s-edege-ea",
    storageBucket: "showball-s-edege-ea.appspot.com",
    messagingSenderId: "154037892199",
    appId: "1:154037892199:web:0a7c8b8121ccef8f6e90c2"
};

// --- Step 2: Initialize Firebase (Can run immediately) ---
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// --- Step 3: Initialize FirebaseUI Widget (Can run immediately) ---
const ui = new firebaseui.auth.AuthUI(auth);

// --- Wait for the DOM to be fully loaded before accessing elements ---
document.addEventListener('DOMContentLoaded', function () {

    // --- Step 4: Get All HTML Elements ---
    const accountSection = document.getElementById('account-section');
    const dashboard = document.getElementById('dashboard');
    const userEmailSpan = document.getElementById('user-email');
    const firebaseUIContainer = document.getElementById('firebaseui-auth-container');

    // CRITICAL CHECK: Ensure all required elements exist in index.html
    if (!accountSection || !dashboard || !userEmailSpan || !firebaseUIContainer) {
        console.error("CRITICAL ERROR: One or more required HTML elements (e.g., account-section, dashboard, firebaseui-auth-container) are missing from public/index.html. Check your IDs.");
        return; // Stop execution if critical elements are missing
    }

    // --- Helper functions to control UI visibility ---
    function showDashboard(user) {
        if (user) {
            accountSection.style.display = 'none';
            dashboard.style.display = 'flex';
            // Fallback for user.displayName if it's null (e.g., email/password sign-in without display name)
            userEmailSpan.textContent = user.displayName || user.email;
        }
    }

    function showLoginUI() {
        accountSection.style.display = 'block';
        dashboard.style.display = 'none';
        startFirebaseUI();
    }

    // --- Auth State Listener ---
    // This is the single source of truth for the user's state.
    auth.onAuthStateChanged(user => {
        if (user) {
            showDashboard(user);
        } else {
            showLoginUI();
        }
    });

    // --- Function to start the FirebaseUI widget ---
    function startFirebaseUI() {
        ui.start('#firebaseui-auth-container', {
            callbacks: {
                signInSuccessWithAuthResult: function (authResult, redirectUrl) {
                    // This function runs IMMEDIATELY after a successful sign-in.
                    showDashboard(authResult.user);
                    // Return false to prevent the page from reloading.
                    return false;
                }
            },
            signInOptions: [
                firebase.auth.GoogleAuthProvider.PROVIDER_ID,
                firebase.auth.EmailAuthProvider.PROVIDER_ID
            ],
        });
    }

    // --- Dashboard Actions ---
    document.getElementById('logout-button').addEventListener('click', () => { auth.signOut(); });

    document.getElementById('download-button').addEventListener('click', () => {
        alert("Download functionality requires a verified payment. This will be enabled soon!");
    });

    // --- Tutorial Modal Logic ---
    const modal = document.getElementById('tutorial-modal');
    const learnMoreButton = document.getElementById('learn-more-button');
    const closeButton = document.querySelector('.close-button');

    if (modal && learnMoreButton && closeButton) {
        learnMoreButton.onclick = function () { modal.style.display = "block"; }
        closeButton.onclick = function () { modal.style.display = "none"; }
        window.onclick = function (event) { if (event.target == modal) { modal.style.display = "none"; } }
    }
}); // End of DOMContentLoaded listener