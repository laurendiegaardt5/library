import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import {
  getFirestore,
  getDocs,
  collection,
  doc,
  getDoc,
  updateDoc,
  increment,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";

// Firebase config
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

// HTML elements
const tableBody = document.getElementById("table");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

let booksList = [];

// Fetch and store all books
async function getBooks() {
  try {
    const snapshot = await getDocs(collection(db, "books"));
    booksList = [];

    snapshot.forEach(docSnap => {
      booksList.push({ id: docSnap.id, ...docSnap.data() });
    });

    displayBooks(booksList);
  } catch (error) {
    console.error("Error fetching books:", error);
  }
}

// Display books in the table
function displayBooks(books) {
  tableBody.innerHTML = ""; // Clear previous rows

  books.forEach(book => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${book.title || ''}</td>
      <td>${book.author || ''}</td>
      <td>${book.number || ''}</td>
      <td>${book.genre || ''}</td>
      <td>${book.totalcopies || 0}</td>
      <td>${book.availablecopies || 0}</td>
      <td>
        <button class="borrow-btn" data-id="${book.id}">Borrow</button>
        <button class="return-btn" data-id="${book.id}">Return</button>
      </td>
    `;

    tableBody.appendChild(row);
  });

  attachEventListeners();
}

// Attach events to borrow and return buttons
function attachEventListeners() {
  document.querySelectorAll(".borrow-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const bookId = e.target.getAttribute("data-id");
      await borrow(bookId);
      getBooks();
    });
  });

  document.querySelectorAll(".return-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const bookId = e.target.getAttribute("data-id");
      await returnBook(bookId);
      getBooks();
    });
  });
}

// Borrow a book
async function borrow(bookId) {
  const bookRef = doc(db, "books", bookId);
  const bookSnap = await getDoc(bookRef);
  const book = bookSnap.data();

  if (book.availablecopies > 0) {
    await updateDoc(bookRef, {
      availablecopies: increment(-1)
    });

    if (book.availablecopies - 1 === 0) {
      await updateDoc(bookRef, { status: "Unavailable" });
    }

    saveBookDetails(book, bookId);
  } else {
    alert("No copies available");
  }
}

// Return a book
async function returnBook(bookId) {
  const bookRef = doc(db, "books", bookId);
  const bookSnap = await getDoc(bookRef);
  const book = bookSnap.data();

  await updateDoc(bookRef, {
    availablecopies: increment(1),
    status: "Available"
  });

  deleteBookDetails(bookId);
}

// Save borrowed book to user
function saveBookDetails(book, bookId) {
  const userRef = doc(db, "users", "qXCkTJXr3XQnF35HxsE8Wz53K7b2");
  const bookBorrowedRef = doc(userRef, "borrowedBooks", bookId);

  setDoc(bookBorrowedRef, {
    title: book.title,
    author: book.author,
    number: book.number,
    genre: book.genre
  });
}

// Delete from borrowedBooks
function deleteBookDetails(bookId) {
  const userRef = doc(db, "users", "qXCkTJXr3XQnF35HxsE8Wz53K7b2");
  deleteDoc(doc(userRef, "borrowedBooks", bookId));
}

// Search function
function searchBooks() {
  const query = searchInput.value.toLowerCase();

  const filteredBooks = booksList.filter(book =>
    book.title?.toLowerCase().includes(query) ||
    book.author?.toLowerCase().includes(query) ||
    book.number?.toLowerCase().includes(query)
  );

  displayBooks(filteredBooks);
}

// Event listeners
searchBtn?.addEventListener("click", searchBooks);
searchInput?.addEventListener("input", searchBooks);

// Load books on page load
getBooks();
