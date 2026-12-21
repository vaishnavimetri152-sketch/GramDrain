
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDtw7oTlF3KaVGYdJ-Es6I8INqxGl98N-Y",
    authDomain: "gramdrain.firebaseapp.com",
    projectId: "gramdrain",
    storageBucket: "gramdrain.firebasestorage.app",
    messagingSenderId: "81854115749",
    appId: "1:81854115749:web:9fe824f085eb3887ec824c",
    measurementId: "G-K4MGDX8QL1"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

console.log("Firebase connected successfully!");
