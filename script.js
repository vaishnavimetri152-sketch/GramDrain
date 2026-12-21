
import { db, auth } from "./firebase.js";

import {
    collection,
    addDoc,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("complaintForm");
    const message = document.getElementById("message");

    // Wait for Firebase to restore the login session
    let currentUser = null;

    onAuthStateChanged(auth, function (user) {
        currentUser = user;
    });

    // Submit complaint to Firebase
    if (form) {

        form.addEventListener("submit", async function (event) {

            event.preventDefault();

            const user = auth.currentUser;

            if (!user) {
                message.textContent =
                    "Please login before submitting a complaint.";
                return;
            }

            const name = document.getElementById("name").value.trim();
            const location = document.getElementById("location").value.trim();
            const problem = document.getElementById("problem").value;
            const description = document.getElementById("description").value.trim();

            const complaint = {
                id: "GD" + Date.now(),
                userId: user.uid,
                name: name,
                location: location,
                problem: problem,
                description: description,
                status: "Pending",
                createdAt: new Date().toISOString()
            };

            try {

                await addDoc(
                    collection(db, "complaints"),
                    complaint
                );

                message.textContent =
                    "Complaint Submitted Successfully! " +
                    "Your Complaint ID: " + complaint.id +
                    " | Status: Pending";

                form.reset();

            } catch (error) {

                console.error("Firebase Error:", error);

                message.textContent =
                    "Unable to submit complaint. Please try again.";
            }
        });
    }

    // Track complaint from Firebase
    window.trackComplaint = async function () {

        const id = document.getElementById("trackId").value.trim();
        const result = document.getElementById("trackResult");

        const user = auth.currentUser;

        if (!user) {
            result.textContent =
                "Please login to track your complaint.";
            return;
        }

        if (!id) {
            result.textContent =
                "Please enter your Complaint ID.";
            return;
        }

        try {

            const q = query(
                collection(db, "complaints"),
                where("id", "==", id),
                where("userId", "==", user.uid)
            );

            const snapshot = await getDocs(q);

            if (!snapshot.empty) {

                const complaint = snapshot.docs[0].data();

                result.textContent =
                    "Complaint Found!\n" +
                    "Complaint ID: " + complaint.id + "\n" +
                    "Problem: " + complaint.problem + "\n" +
                    "Location: " + complaint.location + "\n" +
                    "Status: " + complaint.status;

            } else {

                result.textContent =
                    "Complaint not found. Please check your ID.";
            }

        } catch (error) {

            console.error("Tracking Error:", error);

            result.textContent =
                "Unable to track complaint. Please try again.";
        }
    };

});
