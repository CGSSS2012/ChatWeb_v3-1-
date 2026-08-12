rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // -----------------------------
    // User profiles
    // -----------------------------
    match /users/{userId} {

      allow read: if request.auth != null;

      allow create: if request.auth != null
                    && request.auth.uid == userId;

      allow update: if request.auth != null
                    && request.auth.uid == userId;

      allow delete: if false;
    }

    // -----------------------------
    // Public chat rooms
    // -----------------------------
    match /rooms/{roomId}/messages/{messageId} {

      allow read: if request.auth != null;

      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid
                    && request.resource.data.text is string
                    && request.resource.data.text.size() > 0
                    && request.resource.data.text.size() <= 1000;

      allow update, delete: if false;
    }

    // -----------------------------
    // Private conversations
    // -----------------------------
    match /conversations/{conversationId} {

      allow read, write: if request.auth != null
                         && request.auth.uid in resource.data.participants;

      match /messages/{messageId} {

        allow read: if request.auth != null
                    && request.auth.uid in
                        get(/databases/$(database)/documents/conversations/$(conversationId))
                        .data.participants;

        allow create: if request.auth != null
                      && request.resource.data.senderId == request.auth.uid
                      && request.auth.uid in
                          get(/databases/$(database)/documents/conversations/$(conversationId))
                          .data.participants;

        allow update, delete: if false;
      }
    }

    // -----------------------------
    // Reports
    // -----------------------------
    match /reports/{reportId} {

      allow create: if request.auth != null;

      allow read: if request.auth != null
                  && request.auth.token.admin == true;

      allow update, delete: if false;
    }

    // -----------------------------
    // Admin analytics
    // -----------------------------
    match /admin/{document=**} {

      allow read, write: if request.auth != null
                         && request.auth.token.admin == true;
    }

    // -----------------------------
    // Default deny
    // -----------------------------
    match /{document=**} {
      allow read, write: if false;
    }
  }
}