import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,

} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js"
const firebaseConfig = {
  apiKey: "AIzaSyANZGxKuZnyiRXVK4ofC5fYSpNO2T462no",
  authDomain: "library-3d86a.firebaseapp.com",
  projectId: "library-3d86a",
  storageBucket: "library-3d86a.firebasestorage.app",
  messagingSenderId: "938569276035",
  appId: "1:938569276035:web:73fd8fb8b89bedd8e519b6",
  measurementId: "G-LSLGLKZ0HN"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth =getAuth(app)
const logOutbtn = document.getElementById("log");
if (logOutbtn) {
  logOutbtn.addEventListener('click', logOut)
}


const USER_ID = "qXCkTJXr3XQnF35HxsE8Wz53K7b2";

const tableBody = document.querySelector("#table tbody");


async function loadBorrowedBooks() {
  try {
    const userRef = doc(db, "users", USER_ID);
    const borrowedBooksRef = collection(userRef, "borrowedBooks");
    const snapshot = await getDocs(borrowedBooksRef);

    
    tableBody.innerHTML = "";

    if (snapshot.empty) {
      tableBody.innerHTML = `<tr><td colspan="4">No borrowed books yet.</td></tr>`;
      return;
    }

    snapshot.forEach((bookDoc) => {
      const book = bookDoc.data();

     
      const issuedDate = new Date().toISOString().split("T")[0];
      const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

      const row = document.createElement("tr");
      row.innerHTML = `
          <td>${book.title}</td>
          <td>${issuedDate}</td>
          <td>${dueDate}</td>
          <td>Issued</td>
        `;

      tableBody.appendChild(row);
    });

  } catch (error) {
    console.error("Error loading borrowed books:", error);
    tableBody.innerHTML = `<tr><td colspan="4">Error loading books.</td></tr>`;
  }
}

async function logOut(){
    await signOut(auth);
    window.location.href = 'login.html'
}

loadBorrowedBooks();
