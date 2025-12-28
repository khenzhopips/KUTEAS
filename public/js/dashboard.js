"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
console.log("DEBUG: dashboard.js script has started executing.");
const storage = firebase.storage(); // Must be declared at the top for use below
const userEmailEl = document.getElementById('user-email');
const licenseStatusEl = document.getElementById('license-status');
const downloadBtn = document.getElementById('download-btn');
const resetPasswordBtn = document.getElementById('reset-password-btn');
const logoutBtn = document.getElementById('logout-btn');
const navLinks = document.getElementById('nav-links');
console.log("DEBUG: Page elements have been selected.");
console.log("DEBUG: Setting up Firebase auth state listener...");
// Page Guard and Data Fetcher
firebase.auth().onAuthStateChanged((user) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("DEBUG: onAuthStateChanged listener has FIRED.");
    if (user) {
        // --- THIS IS THE SUCCESS CASE ---
        console.log("DEBUG: SUCCESS! User object was found.", user);
        userEmailEl.textContent = user.email;
        // Fetch user data from Firestore
        console.log(`DEBUG: Attempting to fetch Firestore document for UID: ${user.uid}`);
        const userDocRef = firebase.firestore().collection('users').doc(user.uid);
        try {
            const doc = yield userDocRef.get();
            if (doc.exists) {
                console.log("DEBUG: SUCCESS! Firestore document found.", doc.data());
                const userData = doc.data();
                // Display License Status
                const status = userData.licenseStatus || 'none';
                licenseStatusEl.textContent = status.charAt(0).toUpperCase() + status.slice(1);
                let isLicensed = status === 'lifetime' || status === 'subscription';
                if (isLicensed) {
                    licenseStatusEl.style.color = 'var(--accent-green)';
                    downloadBtn.disabled = false;
                    downloadBtn.textContent = 'Download EA (v3.1)';
                }
                else {
                    licenseStatusEl.style.color = 'var(--accent-red)';
                    downloadBtn.textContent = 'A Paid License is Required';
                    downloadBtn.disabled = true;
                }
                // Check for admin
                if (userData.isAdmin) {
                    console.log("DEBUG: User is an admin.");
                    const adminLink = document.createElement('a');
                    adminLink.href = 'admin.html';
                    adminLink.textContent = 'Admin Panel';
                    navLinks.appendChild(adminLink);
                }
            }
            else {
                console.error("DEBUG: ERROR! No Firestore document found for this user!");
                licenseStatusEl.textContent = "Data not found";
            }
        }
        catch (error) {
            console.error("DEBUG: CATCH ERROR! There was an error fetching from Firestore:", error);
            // This happens if security rules fail, but we'll proceed
        }
    }
    else {
        // --- THIS IS THE FAILURE CASE ---
        console.error("DEBUG: FAILURE! User object is null or undefined.");
        console.log("DEBUG: User is NOT logged in. Redirecting now.");
        // --- Re-enable the redirect once debugging is complete ---
        window.location.replace("login.html");
    }
}));
// --- Separate logic for the Download Button ---
// It must be wrapped in an IIFE to allow the use of 'await'
(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const fileRef = storage.ref('ea/latest_khenzho_ea.zip');
        const downloadURL = yield fileRef.getDownloadURL();
        // This is safe to assign even if the user isn't logged in yet.
        downloadBtn.onclick = () => {
            // Check if the button is enabled before opening the link
            if (!downloadBtn.disabled) {
                window.open(downloadURL, '_blank');
            }
        };
    }
    catch (error) {
        console.warn("Could not retrieve download URL. Storage file may not exist.", error);
        // If the URL can't be fetched, the button remains disabled (default state)
    }
}))();
console.log("DEBUG: Auth listener has been set. The script is now waiting for the listener to fire.");
// --- Event Listeners (Logout & Reset Password) ---
logoutBtn.addEventListener('click', () => {
    firebase.auth().signOut();
});
resetPasswordBtn.addEventListener('click', () => {
    const user = firebase.auth().currentUser;
    if (user && user.email) {
        firebase.auth().sendPasswordResetEmail(user.email)
            .then(() => alert(`Password reset email sent to ${user.email}`))
            .catch((error) => console.error("Error sending reset email:", error));
    }
});
