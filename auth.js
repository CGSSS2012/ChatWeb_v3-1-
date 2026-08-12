// auth.js

import { auth, googleProvider, ensureUserProfile } from './firebase.js';

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js';

// ---------- Helpers ----------

function showError(message) {
  const errorBox = document.getElementById('authError');
  if (errorBox) errorBox.textContent = message;
}

function clearError() {
  const errorBox = document.getElementById('authError');
  if (errorBox) errorBox.textContent = '';
}

function redirectToChat() {
  window.location.href = 'chat.html';
}

// ---------- Auto redirect ----------

const publicPages = ['index.html', 'login.html', 'signup.html', ''];

onAuthStateChanged(auth, async (user) => {
  const current = window.location.pathname.split('/').pop();

  if (user) {
    await ensureUserProfile(user);

    if (publicPages.includes(current)) {
      redirectToChat();
    }
  } else {
    if (!publicPages.includes(current)) {
      window.location.href = 'login.html';
    }
  }
});

// ---------- Login ----------

const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      redirectToChat();
    } catch (error) {
      switch (error.code) {
        case 'auth/invalid-email':
          showError('Invalid email address.');
          break;
        case 'auth/user-not-found':
          showError('No account found with this email.');
          break;
        case 'auth/wrong-password':
          showError('Incorrect password.');
          break;
        case 'auth/invalid-credential':
          showError('Invalid email or password.');
          break;
        default:
          showError('Unable to sign in. Please try again.');
      }
    }
  });
}

// ---------- Signup ----------

const signupForm = document.getElementById('signupForm');

if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (password !== confirm) {
      showError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters.');
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(result.user, {
        displayName: username
      });

      await ensureUserProfile(result.user);

      redirectToChat();

    } catch (error) {
      switch (error.code) {
        case 'auth/email-already-in-use':
          showError('An account with this email already exists.');
          break;
        case 'auth/invalid-email':
          showError('Invalid email address.');
          break;
        case 'auth/weak-password':
          showError('Password is too weak.');
          break;
        default:
          showError('Unable to create account.');
      }
    }
  });
}

// ---------- Google Sign In ----------

const googleButton = document.getElementById('googleLogin');

if (googleButton) {
  googleButton.addEventListener('click', async () => {
    clearError();

    try {
      const result = await signInWithPopup(auth, googleProvider);

      await ensureUserProfile(result.user);

      redirectToChat();

    } catch (error) {
      showError('Google sign-in was cancelled or failed.');
    }
  });
}

// ---------- Password Reset ----------

const resetButton = document.getElementById('forgotPassword');

if (resetButton) {
  resetButton.addEventListener('click', async () => {
    clearError();

    const email = document.getElementById('email').value.trim();

    if (!email) {
      showError('Enter your email first.');
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      alert('Password reset email sent.');
    } catch (error) {
      showError('Unable to send reset email.');
    }
  });
}