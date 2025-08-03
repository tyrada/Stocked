import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBg6JXECd1PKJbAkJq3Jj4OdD2Y_BNDN6U",
  authDomain: "stocked-7bdb4.firebaseapp.com",
  projectId: "stocked-7bdb4",
  storageBucket: "stocked-7bdb4.appspot.com",
  messagingSenderId: "203824618159",
  appId: "1:203824618159:web:982105d4e474c64ad2925a",
  measurementId: "G-ZJHBRP6H3Y",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
