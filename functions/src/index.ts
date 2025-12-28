import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as express from "express";
import * as cors from "cors";

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// --- CONFIGURATION ---
// IMPORTANT: Replace this with the SECRET KEY you set in your EA's input.
const EA_API_SECRET = "z#Hg587GHJ79y8BBJg77tghbf77GHBMkkb";

// --- SETUP EXPRESS APP FOR HTTP REQUESTS (for the EA) ---
// This wrapper combines multiple HTTP routes into one deployed function named 'api'.
const app = express();
app.use(cors({ origin: true }));
app.use(express.json()); // Middleware to parse JSON body

// =========================================================
// 1. ENDPOINT TO RECEIVE EA PERFORMANCE DATA (HTTP POST)
//    Route: /api/report
// =========================================================
app.post("/report", async (req, res) => {
    try {
        const { secret, account_number, investor_password, account_name, metrics, timestamp } = req.body;

        // 1. AUTHENTICATION CHECK: Must match EA's hardcoded secret key
        if (secret !== EA_API_SECRET) {
            functions.logger.warn("Unauthorized attempt to push report.", { accountNumber: account_number });
            return res.status(403).send({ status: "error", message: "Invalid API Secret Key." });
        }

        if (!account_number || !metrics) {
            return res.status(400).send({ status: "error", message: "Missing required data (account_number or metrics)." });
        }

        // 2. DATA STORAGE: Update the Account Performance Document
        const accountRef = db.collection("accounts").doc(account_number);

        // Parse timestamp from MQL5 (MQL5 sends seconds since epoch)
        const last_update_timestamp = admin.firestore.Timestamp.fromMillis(parseInt(timestamp) * 1000);

        const updateData = {
            // Credentials (updated by EA every push, or by Admin via callable function)
            mt5_username: account_name,
            investor_password: investor_password,
            // Performance Metrics
            performance: {
                ...metrics,
                last_update: last_update_timestamp,
            },
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        await accountRef.set(updateData, { merge: true });

        functions.logger.info(`Report received and updated for Account: ${account_number}`);
        return res.status(200).send({ status: "success", message: "Performance data stored." });

    } catch (error) {
        functions.logger.error("Error processing report:", error);
        return res.status(500).send({ status: "error", message: "Server error during processing." });
    }
});

// Export the Express app as a single Cloud Function named 'api'
export const api = functions.https.onRequest(app);


// =========================================================
// 2. ENDPOINT FOR ADMIN TO MANUALLY UPDATE MT5 CREDENTIALS (HTTPS CALLABLE)
//    Accessible from the dashboard.
// =========================================================
export const updateCredentials = functions.https.onCall(async (data, context) => {
    // 1. Authentication Check: Must be logged in
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "You must be logged in.");
    }

    // 2. Permission Check: Must be an Admin
    const adminDoc = await db.collection("users").doc(context.auth.uid).get();
    if (adminDoc.data()?.isAdmin !== true) {
        throw new functions.https.HttpsError("permission-denied", "You must be an admin to update credentials.");
    }

    const { account_number, investor_password, mt5_username } = data;

    if (!account_number || !investor_password || !mt5_username) {
        throw new functions.https.HttpsError("invalid-argument", "Missing account_number, password, or username.");
    }

    // Update the master account document with the new credentials
    await db.collection("accounts").doc(account_number).set({
        mt5_username: mt5_username,
        investor_password: investor_password,
        credentials_updated_by_admin: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    return { success: true, message: "Master credentials updated." };
});


// =========================================================
// 3. CORE USER MANAGEMENT FUNCTIONS (Existing Functions)
// =========================================================

/**
 * Triggered when a new user signs up.
 * Creates a corresponding user document in Firestore.
 */
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
    functions.logger.info(`New user created: ${user.uid}`, { uid: user.uid });

    const userRef = db.collection("users").doc(user.uid);

    return userRef.set({
        email: user.email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        licenseStatus: "none",
        isAdmin: false,
    });
});

/**
 * A callable function for admins to get a list of all users.
 */
export const getAllUsers = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError(
            "unauthenticated",
            "You must be logged in to call this function."
        );
    }

    const userDoc = await db.collection("users").doc(context.auth.uid).get();
    if (userDoc.data()?.isAdmin !== true) {
        throw new functions.https.HttpsError(
            "permission-denied",
            "You must be an admin to call this function."
        );
    }

    const usersSnapshot = await db.collection("users").get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return { users };
});

/**
 * A callable function for admins to update a user's license.
 */
export const updateUserLicense = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "You must be logged in.");
    }
    const adminDoc = await db.collection("users").doc(context.auth.uid).get();
    if (adminDoc.data()?.isAdmin !== true) {
        throw new functions.https.HttpsError("permission-denied", "You must be an admin.");
    }

    const { userId, newLicenseStatus } = data;
    if (!userId || !newLicenseStatus) {
        throw new functions.https.HttpsError("invalid-argument", "Missing userId or newLicenseStatus.");
    }

    await db.collection("users").doc(userId).update({ licenseStatus: newLicenseStatus });

    return { success: true, message: `User ${userId} updated to ${newLicenseStatus}.` };
});