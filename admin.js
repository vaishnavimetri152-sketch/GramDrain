
import { db, auth } from "./firebase.js";

import {
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Load complaints
async function loadComplaints() {
    const table = document.getElementById("complaintTable");
    if (!table) return;

    table.innerHTML = "";

    let pending = 0;
    let progress = 0;
    let resolved = 0;

    try {
        const snapshot = await getDocs(
            collection(db, "complaints")
        );

        snapshot.forEach((documentSnapshot) => {
            const complaint = documentSnapshot.data();
            const documentId = documentSnapshot.id;

            if (complaint.status === "Pending") pending++;
            if (complaint.status === "In Progress") progress++;
            if (complaint.status === "Resolved") resolved++;

            const row = document.createElement("tr");

            const values = [
                complaint.id,
                complaint.name,
                complaint.location,
                complaint.problem,
                complaint.description
            ];

            values.forEach((value) => {
                const cell = document.createElement("td");
                cell.textContent = value || "";
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const select = document.createElement("select");

            select.className = "status-select";

            ["Pending", "In Progress", "Resolved"].forEach((status) => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;

                if (complaint.status === status) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

            select.addEventListener("change", async () => {
                try {
                    await updateDoc(
                        doc(db, "complaints", documentId),
                        { status: select.value }
                    );

                    alert("Complaint status updated!");
                    await loadComplaints();

                } catch (error) {
                    console.error(error);
                    alert("Failed to update complaint status.");
                }
            });

            statusCell.appendChild(select);
            row.appendChild(statusCell);
            table.appendChild(row);
        });

        document.getElementById("totalCount").textContent =
            snapshot.size;

        document.getElementById("pendingCount").textContent =
            pending;

        document.getElementById("progressCount").textContent =
            progress;

        document.getElementById("resolvedCount").textContent =
            resolved;

        document.getElementById("emptyMessage").textContent =
            snapshot.size === 0
                ? "No complaints received yet."
                : "";

    } catch (error) {
        console.error("Error loading complaints:", error);

        document.getElementById("emptyMessage").textContent =
            "Unable to load complaints. Check Firebase permissions.";
    }
}

window.loadComplaints = loadComplaints;

// Verify admin before opening dashboard
onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "admin-login.html";
        return;
    }

    try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (
            !adminSnapshot.exists() ||
            adminSnapshot.data().role !== "admin"
        ) {
            await signOut(auth);
            window.location.href = "admin-login.html";
            return;
        }

        await loadComplaints();

    } catch (error) {
        console.error("Admin verification failed:", error);
        alert("Unable to verify admin access.");
        await signOut(auth);
        window.location.href = "admin-login.html";
    }
});

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            await signOut(auth);
            window.location.href = "admin-login.html";
        } catch (error) {
            console.error("Logout error:", error);
            alert("Logout failed. Please try again.");
        }
    });
}
