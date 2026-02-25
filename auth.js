
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js"
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js"
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js"

const firebaseConfig = {
  apiKey: "AIzaSyANZGxKuZnyiRXVK4ofC5fYSpNO2T462no",
  authDomain: "library-3d86a.firebaseapp.com",
  projectId: "library-3d86a",
  storageBucket: "library-3d86a.firebasestorage.app",
  messagingSenderId: "938569276035",
  appId: "1:938569276035:web:73fd8fb8b89bedd8e519b6",
  measurementId: "G-LSLGLKZ0HN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const db = getFirestore(app)



const signUpButton = document.getElementById('signUp') ;
const signinButton = document.getElementById('signin') ;

if (signUpButton){
signUpButton.addEventListener('click' , signUp)
}


if ( signinButton){
    signinButton.addEventListener('click', signin)
}

function signUp() {
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const confirmpassword = document.getElementById('confirmpassword').value
    const fullname = document.getElementById('name').value

    if (password !== confirmpassword) {
        alert("Password does not match");
        return;
    }
    createUserWithEmailAndPassword(auth, email, password).then(async (userCredentials) => {
        const user = userCredentials.user
        await setDoc(doc(db, "users", user.uid), {
            fullname: fullname,
            email: email
        })

        alert("SignUp Successful")
        window.location.href = "index.html"

    }).catch(() => {

    })
}

function signin() {

    const email = document.getElementById('login-email').value
    const password = document.getElementById('login-password').value

    signInWithEmailAndPassword(auth, email, password).then(() => {
        if (email === "admin@gmail.com") {
            window.location.href = "dashboard.html"
        } else {
            window.location.href = "userdash.html"
        }

    }).catch((error) => {
        alert(error.message)
    });

}




