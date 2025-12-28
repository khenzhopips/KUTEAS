// --- Firebase Config (use the same one) ---
const firebaseConfig = {
    apiKey: "AIzaSyAqbdO2dpk-Xt4AwCu5ZH--nFH4dbos2gE",
    authDomain: "showball-s-edege-ea.firebaseapp.com",
    projectId: "showball-s-edege-ea",
    storageBucket: "showball-s-edege-ea.appspot.com",
    messagingSenderId: "154037892199",
    appId: "1:154037892199:web:0a7c8b8121ccef8f6e90c2"
};

// --- Initialize Firebase ---
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();

// --- Auth State Listener ---
// If a user is already logged in and somehow lands on this page,
// send them directly to the dashboard.
auth.onAuthStateChanged(user => {
    if (user) {
        console.log("User is already signed in. Redirecting to dashboard.");
        window.location.replace("dashboard.html");
    }
});


// --- FirebaseUI Configuration ---
const ui = new firebaseui.auth.AuthUI(auth);

ui.start('#firebaseui-auth-container', {
    // This is the key change. We tell FirebaseUI where to redirect on success.
    // This is a simpler and more reliable method.
    signInSuccessUrl: 'dashboard.html',

    signInOptions: [
        // The providers you enabled in the Firebase console
        firebase.auth.GoogleAuthProvider.PROVIDER_ID,
        firebase.auth.EmailAuthProvider.PROVIDER_ID
    ],
});