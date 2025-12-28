"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserLicense = exports.getAllUsers = exports.onUserCreate = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
const db = admin.firestore();
/**
 * Triggered when a new user signs up.
 * Creates a corresponding user document in Firestore.
 */
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
    functions.logger.info(`New user created: ${user.uid}`, { uid: user.uid });
    const userRef = db.collection("users").doc(user.uid);
    return userRef.set({
        email: user.email,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        licenseStatus: "none",
        isAdmin: false, // New users are never admins
    });
});
/**
 * A callable function for admins to get a list of all users.
 * This is secure because we check for admin privileges on the server.
 */
exports.getAllUsers = functions.https.onCall(async (data, context) => {
    var _a;
    // Check if the user calling the function is authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "You must be logged in to call this function.");
    }
    // Check if the user has the 'isAdmin' custom claim or flag in Firestore
    const userDoc = await db.collection("users").doc(context.auth.uid).get();
    if (((_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.isAdmin) !== true) {
        throw new functions.https.HttpsError("permission-denied", "You must be an admin to call this function.");
    }
    // If they are an admin, fetch all users
    const usersSnapshot = await db.collection("users").get();
    const users = usersSnapshot.docs.map(doc => (Object.assign({ id: doc.id }, doc.data())));
    return { users };
});
/**
 * A callable function for admins to update a user's license.
 */
/**
 * A callable function for admins to update a user's license.
 */
exports.updateUserLicense = functions.https.onCall(async (data, context) => {
    var _a;
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "You must be logged in.");
    }
    const adminDoc = await db.collection("users").doc(context.auth.uid).get();
    if (((_a = adminDoc.data()) === null || _a === void 0 ? void 0 : _a.isAdmin) !== true) {
        throw new functions.https.HttpsError("permission-denied", "You must be an admin.");
    }
    const { userId, newLicenseStatus } = data;
    if (!userId || !newLicenseStatus) {
        throw new functions.https.HttpsError("invalid-argument", "Missing userId or newLicenseStatus.");
    }
    await db.collection("users").doc(userId).update({ licenseStatus: newLicenseStatus });
    // THE CORRECTED LINE IS BELOW
    return { success: true, message: `User ${userId} updated to ${newLicenseStatus}.` };
});
//# sourceMappingURL=index.js.map