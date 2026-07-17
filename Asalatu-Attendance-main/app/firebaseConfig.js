import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAXZc8mlioLdYy5CtJcBv5APGHg-Bw3WDU",
  authDomain: "asalatu-a15d2.firebaseapp.com",
  projectId: "asalatu-a15d2",
  storageBucket: "asalatu-a15d2.firebasestorage.app",
  messagingSenderId: "621456244366",
  appId: "1:621456244366:web:095baec0fab34982cd13df",
};

const app = initializeApp(firebaseConfig);

// THESE ARE THE CRITICAL EXPORTS
export const auth = getAuth(app);
export const db = getFirestore(app);
