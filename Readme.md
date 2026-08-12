# ChatWeb v3

ChatWeb v3 is a real-time worldwide chat platform built with **HTML, CSS, JavaScript, and Firebase**.

## Features

* Firebase Authentication (Email + Google)
* Real-time public chat rooms
* Private messaging
* User profiles
* Online/offline status
* First-time onboarding
* Firebase security rules
* Admin moderation dashboard
* Responsive dark blue UI

---

## Project structure

```
ChatWeb/
├── index.html
├── login.html
├── signup.html
├── chat.html
├── private.html
├── profile.html
├── admin.html
├── style.css
├── firebase.js
├── auth.js
├── chat.js
├── private-chat.js
├── profile.js
├── admin.js
├── firestore.rules
└── README.md
```

---

## Create a Firebase project

1. Go to **https://console.firebase.google.com**
2. Click **Create Project**
3. Create a new web app
4. Enable **Authentication**
5. Enable:

   * Email/Password
   * Google
6. Create a **Cloud Firestore** database
7. Copy your Firebase configuration

---

## Configure Firebase

Open `firebase.js`.

Replace:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

with your actual Firebase values.

---

## Firestore structure

### users

```
users
 └── uid
      ├── username
      ├── email
      ├── online
      ├── bio
      ├── country
      ├── interests
      └── lastSeen
```

### public rooms

```
rooms
 └── global
      └── messages
```

### private conversations

```
conversations
 └── conversationId
      ├── participants
      ├── lastMessage
      └── messages
```

### reports

```
reports
 └── reportId
```

---

## Apply security rules

In Firebase Console:

Firestore → Rules

Paste the contents of:

```
firestore.rules
```

Publish the rules.

---

## Create an admin account

Create a normal account first.

Then use the Firebase Admin SDK to assign the admin claim:

```javascript
admin.auth().setCustomUserClaims(uid, {
  admin: true
});
```

This securely enables admin dashboard access.

---

## Run locally

Install a local web server.

Using VS Code:

Install the **Live Server** extension.

Open the project folder.

Right-click `index.html`.

Click **Open with Live Server**.

Or use Python:

```bash
python -m http.server 5500
```

Open:

```
http://localhost:5500
```

---

## Deploy to Firebase Hosting

Install Firebase CLI:

```bash
npm install -g firebase-tools
```

Login:

```bash
firebase login
```

Initialize:

```bash
firebase init hosting
```

Deploy:

```bash
firebase deploy
```

Your website will be available globally through Firebase Hosting.

---

## AI translation

Create a Cloud Function or API endpoint.

Translate messages before displaying them.

Store:

```
originalText
translatedText
language
```

---

## Moderation

Users can report public messages.

Admins can:

* view reports
* remove public messages
* suspend users
* manage public rooms
* view analytics

Private conversations remain accessible only to their participants.

---

## Security notes

Never store admin passwords in HTML or JavaScript.

Use Firebase Authentication and custom admin claims.

Always keep Firestore rules restrictive.

Validate message length before writing to Firestore.

---

## Future improvements

* Voice messages
* Image sharing
* Push notifications
* AI-powered matching
* Message reactions
* Group voice chat
* Video calling
* End-to-end encryption for private messages
* Progressive Web App support

---

## Tech stack

Frontend:

* HTML
* CSS
* JavaScript

Backend:

* Firebase Authentication
* Cloud Firestore
* Firebase Hosting

This project is designed as a real deployable chat application that can be hosted worldwide with Firebase.
