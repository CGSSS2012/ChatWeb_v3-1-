// chat.js

import {
  auth,
  db,
  requireAuth,
  logout,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  doc,
  getDoc,
  where
} from './firebase.js';

let currentRoom = 'global';
let currentUser = null;
let unsubscribeMessages = null;
let unsubscribeUsers = null;

// ---------- Elements ----------

const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const roomTitle = document.getElementById('roomTitle');
const roomStatus = document.getElementById('roomStatus');
const onlineUsers = document.getElementById('onlineUsers');
const logoutBtn = document.getElementById('logoutBtn');

const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const profilePhoto = document.getElementById('profilePhoto');

const onboardingModal = document.getElementById('onboardingModal');
const finishOnboarding = document.getElementById('finishOnboarding');

// ---------- Initialization ----------

async function init() {
  try {
    currentUser = await requireAuth();
    await loadProfile();
    loadRoom(currentRoom);
    loadOnlineUsers();
    setupRoomButtons();
    setupComposer();
    setupOnboarding();
  } catch (e) {
    window.location.href = 'login.html';
  }
}

init();

// ---------- Profile ----------

async function loadProfile() {
  const ref = doc(db, 'users', currentUser.uid);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) return;

  const data = snapshot.data();

  profileName.textContent = data.username || 'User';
  profileEmail.textContent = data.email || '';

  if (data.photoURL) {
    profilePhoto.src = data.photoURL;
  } else {
    profilePhoto.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      data.username || 'User'
    )}&background=2563eb&color=ffffff`;
  }
}

// ---------- Rooms ----------

function setupRoomButtons() {
  document.querySelectorAll('.room-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.room-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentRoom = btn.dataset.room;

      roomTitle.textContent =
        btn.textContent.replace(/^[^a-zA-Z]+/, '').trim() + ' Room';

      roomStatus.textContent = 'Real-time public conversation';

      loadRoom(currentRoom);
    });
  });
}

// ---------- Load Messages ----------

function loadRoom(room) {
  if (unsubscribeMessages) unsubscribeMessages();

  messagesContainer.innerHTML = '';

  const q = query(
    collection(db, 'rooms', room, 'messages'),
    orderBy('createdAt', 'asc')
  );

  unsubscribeMessages = onSnapshot(q, snapshot => {
    messagesContainer.innerHTML = '';

    snapshot.forEach(docSnap => {
      renderMessage(docSnap.data());
    });

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  });
}

// ---------- Render Message ----------

function renderMessage(message) {
  const messageEl = document.createElement('div');

  const isMe = message.uid === currentUser.uid;

  messageEl.className = `message ${isMe ? 'message-me' : 'message-other'}`;

  const time =
    message.createdAt?.toDate?.().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    }) || '';

  messageEl.innerHTML = `
    <div class="message-header">
      <strong>${escapeHtml(message.username || 'User')}</strong>
      <span>${time}</span>
    </div>

    <div class="message-body">
      ${escapeHtml(message.text)}
    </div>
  `;

  messagesContainer.appendChild(messageEl);
}

// ---------- Send Message ----------

async function sendMessage() {
  const text = messageInput.value.trim();

  if (!text) return;

  try {
    await addDoc(
      collection(db, 'rooms', currentRoom, 'messages'),
      {
        uid: currentUser.uid,
        username: currentUser.displayName || currentUser.email.split('@')[0],
        text,
        createdAt: serverTimestamp()
      }
    );

    messageInput.value = '';

  } catch (e) {
    alert('Unable to send message.');
  }
}

// ---------- Composer ----------

function setupComposer() {
  sendBtn.addEventListener('click', sendMessage);

  messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
}

// ---------- Online Users ----------

function loadOnlineUsers() {
  if (unsubscribeUsers) unsubscribeUsers();

  const q = query(
    collection(db, 'users'),
    where('online', '==', true)
  );

  unsubscribeUsers = onSnapshot(q, snapshot => {
    onlineUsers.innerHTML = '';

    snapshot.forEach(docSnap => {
      const user = docSnap.data();

      const item = document.createElement('div');
      item.className = 'online-user';

      item.innerHTML = `
        <div class="online-dot"></div>
        <span>${escapeHtml(user.username || 'User')}</span>
      `;

      onlineUsers.appendChild(item);
    });
  });
}

// ---------- Onboarding ----------

function setupOnboarding() {
  const completed = localStorage.getItem('chatweb_onboarding');

  if (!completed) {
    onboardingModal.classList.remove('hidden');
  }

  finishOnboarding.addEventListener('click', () => {
    localStorage.setItem('chatweb_onboarding', 'true');
    onboardingModal.classList.add('hidden');
  });
}

// ---------- Logout ----------

logoutBtn.addEventListener('click', async () => {
  await logout();
});

// ---------- Escape ----------

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, ''');
}