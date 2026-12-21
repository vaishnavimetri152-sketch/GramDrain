
import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        const credential = await signInWithEmailAndPassword(
            auth, email, password
        );

        const adminRef = doc(db, "admins", credential.user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (
            !adminSnapshot.exists() ||
            adminSnapshot.data().role !== "admin"
        ) {
            await signOut(auth);
            message.textContent = "Access denied. Admin only.";
            return;
        }

        message.textContent = "Admin login successful!";
        window.location.href = "admin.html";

    } catch (error) {
        console.error("Login error:", error);
        message.textContent = "Login failed. Please try again.";
    }
});
