"use strict";
// Redirect to dashboard if already logged in
firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        window.location.replace("dashboard.html");
    }
});
const ui = new firebaseui.auth.AuthUI(firebase.auth());
ui.start('#firebaseui-auth-container', {
    signInSuccessUrl: 'dashboard.html',
    signInOptions: [
        firebase.auth.GoogleAuthProvider.PROVIDER_ID,
        firebase.auth.EmailAuthProvider.PROVIDER_ID
    ],
});
