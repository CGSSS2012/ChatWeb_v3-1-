// firebase.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  where,
  getDocs,
  limit
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

// Replace these values with your Firebase project configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

export async function ensureUserProfile(user) {
  if (!user) return;

  const ref = doc(db, "users", user.uid);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      username: user.displayName || user.email.split("@")[0],
      email: user.email,
      photoURL: user.photoURL || "",
      createdAt: serverTimestamp(),
      lastSeen: serverTimestamp(),
      online: true,
      bio: "",
      country: "",
      interests: []
    });
  } else {
    await updateDoc(ref, {
      lastSeen: serverTimestamp(),
      online: true
    });
  }
}

export function requireAuth() {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        await ensureUserProfile(user);
        resolve(user);
      } else {
        reject(new Error("Authentication required"));
      }
    });
  });
}

export async function updateOnlineStatus(user, online) {
  if (!user) return;

  const ref = doc(db, "users", user.uid);

  await updateDoc(ref, {
    online,
    lastSeen: serverTimestamp()
  });
}

window.addEventListener("beforeunload", async () => {
  if (auth.currentUser) {
    try {
      await updateOnlineStatus(auth.currentUser, false);
    } catch (e) {}
  }
});

export async function logout() {
  if (auth.currentUser) {
    try {
      await updateOnlineStatus(auth.currentUser, false);
    } catch (e) {}
  }

  await signOut(auth);
  window.location.href = "login.html";
}

export {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  where,
  getDocs,
  limit,
  onAuthStateChanged
};