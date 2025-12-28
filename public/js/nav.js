"use strict";
// This runs on public pages (index.html, learn.html) to manage the navbar buttons.
firebase.auth().onAuthStateChanged((user) => {
    var _a;
    const navLinksContainer = document.getElementById('nav-links-container');
    if (!navLinksContainer)
        return; // Exit if the container doesn't exist
    navLinksContainer.innerHTML = ''; // Clear existing links
    // Always add Home and Learn More
    navLinksContainer.innerHTML += `<a href="index.html" ${window.location.pathname.endsWith('index.html') ? 'class="active"' : ''}>Home</a>`;
    navLinksContainer.innerHTML += `<a href="learn.html" ${window.location.pathname.endsWith('learn.html') ? 'class="active"' : ''}>Learn More</a>`;
    if (user) {
        // User is logged in: Show Dashboard and Logout
        navLinksContainer.innerHTML += `<a href="dashboard.html" ${window.location.pathname.endsWith('dashboard.html') ? 'class="active"' : ''}>Dashboard</a>`;
        navLinksContainer.innerHTML += `<a href="#" id="logout-btn">Logout</a>`;
        // Add Logout Handler
        (_a = document.getElementById('logout-btn')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', () => {
            firebase.auth().signOut().then(() => {
                window.location.replace("index.html");
            }).catch((error) => {
                console.error("Logout Error:", error);
            });
        });
    }
    else {
        // User is logged out: Show Login / Sign Up
        navLinksContainer.innerHTML += `<a href="login.html" ${window.location.pathname.endsWith('login.html') ? 'class="active"' : ''}>Login / Sign Up</a>`;
    }
});
