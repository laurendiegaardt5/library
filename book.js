import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import {
  getFirestore,
  getDocs,
  collection,
  updateDoc,
  increment,
  getDoc,
  doc,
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

// DOM elements
const tableBody = document.getElementById("table");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

let booksList = [];

// Fetch books from Firestore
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
  tableBody.innerHTML = "";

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
       
        <button class="edit-btn" data-id="${book.id}">Edit</button>
        <button class="delete-btn" data-id="${book.id}">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });

  attachEventListeners();
}

// Attach all button event listeners
function attachEventListeners() {
  document.querySelectorAll(".borrow-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const bookId = e.target.getAttribute("data-id");
      await borrowBook(bookId);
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

  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const bookId = e.target.getAttribute("data-id");
      await editBook(bookId);
      getBooks();
    });
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const bookId = e.target.getAttribute("data-id");
      const confirmDelete = confirm("Are you sure you want to delete this book?");
      if (confirmDelete) {
        await deleteBook(bookId);
        getBooks();
      }
    });
  });
}

// Borrow book
async function borrowBook(bookId) {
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

    saveBookToUser(book, bookId);
  } else {
    alert("No copies available.");
  }
}

// Return book
async function returnBook(bookId) {
  const bookRef = doc(db, "books", bookId);
  const bookSnap = await getDoc(bookRef);
  const book = bookSnap.data();

  await updateDoc(bookRef, {
    availablecopies: increment(1),
    status: "Available"
  });

  deleteBookFromUser(bookId);
}

// Save borrowed book to user
function saveBookToUser(book, bookId) {
  const userRef = doc(db, "users", "qXCkTJXr3XQnF35HxsE8Wz53K7b2");
  const borrowedBookRef = doc(userRef, "borrowedBooks", bookId);

  setDoc(borrowedBookRef, {
    title: book.title,
    author: book.author,
    number: book.number,
    genre: book.genre
  });
}

// Delete borrowed book from user
function deleteBookFromUser(bookId) {
  const userRef = doc(db, "users", "qXCkTJXr3XQnF35HxsE8Wz53K7b2");
  deleteDoc(doc(userRef, "borrowedBooks", bookId));
}

// Edit book details
async function editBook(bookId) {
  const bookRef = doc(db, "books", bookId);
  const bookSnap = await getDoc(bookRef);
  const book = bookSnap.data();

  const newTitle = prompt("Enter new title:", book.title);
  const newAuthor = prompt("Enter new author:", book.author);
  const newISBN = prompt("Enter new ISBN:", book.number);
  const newGenre = prompt("Enter new genre:", book.genre);
  const newTotal = parseInt(prompt("Enter total copies:", book.totalcopies));
  const newAvailable = parseInt(prompt("Enter available copies:", book.availablecopies));

  if (newTitle && newAuthor && newISBN && newGenre && !isNaN(newTotal) && !isNaN(newAvailable)) {
    await updateDoc(bookRef, {
      title: newTitle,
      author: newAuthor,
      number: newISBN,
      genre: newGenre,
      totalcopies: newTotal,
      availablecopies: newAvailable
    });
    alert("Book updated successfully.");
  } else {
    alert("Invalid input. Update cancelled.");
  }
}

// Delete book from Firestore
async function deleteBook(bookId) {
  await deleteDoc(doc(db, "books", bookId));
  alert("Book deleted successfully.");
}

// Search books
function searchBooks() {
  const query = searchInput.value.toLowerCase();

  const filtered = booksList.filter(book =>
    book.title?.toLowerCase().includes(query) ||
    book.author?.toLowerCase().includes(query) ||
    book.number?.toLowerCase().includes(query)
  );

  displayBooks(filtered);
}

// Event listeners
searchBtn?.addEventListener("click", searchBooks);
searchInput?.addEventListener("input", searchBooks);

// Load books on page load
getBooks();
