import { getFunctions, httpsCallable } from "firebase/functions";
import { getFirestore, doc, onSnapshot } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// --- INITIALIZE FIREBASE CLIENTS ---
// Assumes firebase has been initialized globally (via script tags in index.html)
const db = getFirestore(firebase.app());
const functions = getFunctions(firebase.app());
const auth = getAuth(firebase.app());


// --- FILE UPLOAD LOGIC (EXISTING) ---
const fileInput = document.getElementById('ea-file-input') as HTMLInputElement;
const uploadBtn = document.getElementById('upload-btn') as HTMLButtonElement;
const uploadStatus = document.getElementById('upload-status') as HTMLParagraphElement;

// --- CREDENTIAL ELEMENTS (Requires corresponding HTML IDs) ---
const updateCredsBtn = document.getElementById('update-creds-btn') as HTMLButtonElement;
const accountIdInput = document.getElementById('account-id-input') as HTMLInputElement;
const usernameInput = document.getElementById('mt5-username-input') as HTMLInputElement;
const passwordInput = document.getElementById('investor-password-input') as HTMLInputElement;
const credsStatus = document.getElementById('creds-status') as HTMLParagraphElement;

// --- PERFORMANCE DISPLAY ELEMENTS (Requires corresponding HTML IDs) ---
const lastUpdatedEl = document.getElementById('last-updated-el') as HTMLSpanElement;
const currentUsernameEl = document.getElementById('current-username-el') as HTMLSpanElement;
const currentPasswordEl = document.getElementById('current-password-el') as HTMLSpanElement;
const totalProfitEl = document.getElementById('total-profit-el') as HTMLSpanElement;
const syntheticsPlEl = document.getElementById('synthetics-pl-el') as HTMLSpanElement;
const metalsPlEl = document.getElementById('metals-pl-el') as HTMLSpanElement;
const cryptoPlEl = document.getElementById('crypto-pl-el') as HTMLSpanElement;

// --- GLOBAL: Set the master account ID here, or get it from a separate config ---
// IMPORTANT: This must be the MT5 Account Number the EA is running on.
const MASTER_ACCOUNT_ID = '5919409';

// =========================================================
// 1. ADMIN CREDENTIAL UPDATE HANDLER
// =========================================================

if (updateCredsBtn) {
    updateCredsBtn.addEventListener('click', async () => {
        const accountNumber = accountIdInput.value || MASTER_ACCOUNT_ID;
        const newUsername = usernameInput.value;
        const newPassword = passwordInput.value;

        if (!newUsername || !newPassword || !accountNumber) {
            credsStatus.textContent = "Error: All fields are required.";
            credsStatus.style.color = "var(--accent-red)";
            return;
        }

        credsStatus.textContent = "Updating credentials...";
        credsStatus.style.color = "var(--accent-gold)";
        updateCredsBtn.disabled = true;

        try {
            const updateFunction = httpsCallable(functions, 'updateCredentials');

            // Call the Cloud Function
            await updateFunction({
                account_number: accountNumber,
                investor_password: newPassword,
                mt5_username: newUsername,
            });

            credsStatus.textContent = `SUCCESS: Credentials for ${accountNumber} updated!`;
            credsStatus.style.color = "var(--accent-green)";

            // Reset form fields after successful update
            usernameInput.value = '';
            passwordInput.value = '';
        } catch (error: any) {
            console.error("Credential Update Error:", error);
            credsStatus.textContent = `Update Error: ${error.message}`;
            credsStatus.style.color = "var(--accent-red)";
        } finally {
            updateCredsBtn.disabled = false;
        }
    });
}

// =========================================================
// 2. FIRESTORE DATA LISTENER (Live Performance & Credentials)
// =========================================================

function formatCurrency(amount: number): string {
    return `$${amount.toFixed(2)}`;
}

function setupPerformanceListener() {
    const accountDocRef = doc(db, 'accounts', MASTER_ACCOUNT_ID);

    onSnapshot(accountDocRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();

            // --- CREDENTIALS DISPLAY ---
            currentUsernameEl.textContent = data.mt5_username || 'N/A';
            currentPasswordEl.textContent = data.investor_password || 'N/A';

            // --- PERFORMANCE DISPLAY ---
            const perf = data.performance;
            if (perf) {
                const lastUpdateDate = perf.last_update?.toDate ? perf.last_update.toDate() : new Date();
                lastUpdatedEl.textContent = lastUpdateDate.toLocaleString();

                totalProfitEl.textContent = formatCurrency(perf.total_profit || 0);
                syntheticsPlEl.textContent = formatCurrency(perf.synthetics_pl || 0);
                metalsPlEl.textContent = formatCurrency(perf.metals_pl || 0);
                cryptoPlEl.textContent = formatCurrency(perf.crypto_pl || 0);

                // Color coding for P/L
                totalProfitEl.style.color = (perf.total_profit >= 0) ? 'var(--accent-green)' : 'var(--accent-red)';
            }
        } else {
            console.warn("No data found for master account in Firestore.");
        }
    });
}

// =========================================================
// 3. INITIALIZATION & FILE UPLOAD (EXISTING LOGIC WRAPPED)
// =========================================================

// Ensure the page only runs if an admin is logged in
firebase.auth().onAuthStateChanged(user => {
    if (user) {
        // Simple check to ensure basic user flow works before full admin check
        setupPerformanceListener();
    } else {
        // Redirect if not logged in (assuming ProtectedRoute handles actual admin security)
        window.location.replace("login.html");
    }
});


uploadBtn.addEventListener('click', async () => {
    const file = fileInput.files?.[0];
    if (!file) {
        uploadStatus.textContent = "Please select a file to upload.";
        uploadStatus.style.color = "var(--accent-red)";
        return;
    }

    uploadStatus.textContent = `Uploading ${file.name}...`;
    uploadStatus.style.color = "var(--accent-gold)";
    uploadBtn.disabled = true;

    try {
        const storageRef = firebase.storage().ref();
        const fileRef = storageRef.child('ea/latest_khenzho_ea.zip');

        await fileRef.put(file);

        uploadStatus.textContent = `SUCCESS: File uploaded! ${file.name} is now the latest version.`;
        uploadStatus.style.color = "var(--accent-green)";

    } catch (error: any) {
        uploadStatus.textContent = `Upload Error: ${error.message}`;
        uploadStatus.style.color = "var(--accent-red)";
    } finally {
        uploadBtn.disabled = false;
    }
});