// private-chat.js

import {
  auth,
  db,
  requireAuth,
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from './firebase.js';

let currentUser = null;
let currentConversation = null;
let unsubscribeMessages = null;

// ---------- Elements ----------

const conversationList = document.getElementById('conversationList');
const privateMessages = document.getElementById('privateMessages');
const messageInput = document.getElementById('privateMessageInput');
const sendBtn = document.getElementById('privateSendBtn');
const userSearch = document.getElementById('userSearch');
const searchResults = document.getElementById('searchResults');
const chatTitle = document.getElementById('privateChatTitle');

// ---------- Init ----------

async function init() {
  currentUser = await requireAuth();
  loadConversations();
  setupSearch();
  setupComposer();
}

init();

// ---------- Conversation ID ----------

function conversationId(uid1, uid2) {
  return [uid1, uid2].sort().join('_');
}

// ---------- Load Conversations ----------

function loadConversations() {
  const q = query(
    collection(db, 'conversations'),
    where('participants', 'array-contains', currentUser.uid)
  );

  onSnapshot(q, async snapshot => {
    conversationList.innerHTML = '';

    for (const docSnap of snapshot.docs) {
      const convo = docSnap.data();
      const otherUid = convo.participants.find(id => id !== currentUser.uid);

      const userDoc = await getDoc(doc(db, 'users', otherUid));
      const user = userDoc.exists() ? userDoc.data() : {};

      const item = document.createElement('div');
      item.className = 'conversation-item';

      item.innerHTML = `
        <div class="conversation-name">${escapeHtml(user.username || 'User')}</div>
        <div class="conversation-preview">${escapeHtml(convo.lastMessage || '')}</div>
      `;

      item.onclick = () => openConversation(docSnap.id, otherUid, user.username || 'User');

      conversationList.appendChild(item);
    }
  });
}

// ---------- Open Conversation ----------

function openConversation(id, otherUid, username) {
  currentConversation = id;
  chatTitle.textContent = username;

  if (unsubscribeMessages) unsubscribeMessages();

  const q = query(
    collection(db, 'conversations', id, 'messages'),
    orderBy('createdAt', 'asc')
  );

  unsubscribeMessages = onSnapshot(q, snapshot => {
    privateMessages.innerHTML = '';

    snapshot.forEach(docSnap => {
      const msg = docSnap.data();
      renderMessage(msg);
    });

    privateMessages.scrollTop = privateMessages.scrollHeight;
  });
}

// ---------- Render Message ----------

function renderMessage(message) {
  const div = document.createElement('div');
  div.className =
    message.senderId === currentUser.uid
      ? 'message message-me'
      : 'message message-other';

  const time =
    message.createdAt?.toDate?.().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    }) || '';

  div.innerHTML = `
    <div class="message-header">
      <strong>${escapeHtml(message.senderName || 'User')}</strong>
      <span>${time}</span>
    </div>
    <div class="message-body">${escapeHtml(message.text)}</div>
  `;

  privateMessages.appendChild(div);
}

// ---------- Send Message ----------

async function sendMessage() {
  if (!currentConversation) return;

  const text = messageInput.value.trim();
  if (!text) return;

  await addDoc(
    collection(db, 'conversations', currentConversation, 'messages'),
    {
      senderId: currentUser.uid,
      senderName: currentUser.displayName || currentUser.email.split('@')[0],
      text,
      createdAt: serverTimestamp()
    }
  );

  await setDoc(
    doc(db, 'conversations', currentConversation),
    {
      lastMessage: text,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  messageInput.value = '';
}

// ---------- Composer ----------

function setupComposer() {
  sendBtn.onclick = sendMessage;

  messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
}

// ---------- Search Users ----------

function setupSearch() {
  userSearch.addEventListener('input', async () => {
    const value = userSearch.value.trim().toLowerCase();

    if (value.length < 2) {
      searchResults.innerHTML = '';
      return;
    }

    const snapshot = await getDocs(collection(db, 'users'));

    searchResults.innerHTML = '';

    snapshot.forEach(docSnap => {
      const user = docSnap.data();

      if (
        user.uid !== currentUser.uid &&
        user.username &&
        user.username.toLowerCase().includes(value)
      ) {
        const row = document.createElement('div');
        row.className = 'search-user';

        row.innerHTML = `
          <span>${escapeHtml(user.username)}</span>
          <button>Message</button>
        `;

        row.querySelector('button').onclick = () =>
          createConversation(user);

        searchResults.appendChild(row);
      }
    });
  });
}

// ---------- Create Conversation ----------

async function createConversation(user) {
  const id = conversationId(currentUser.uid, user.uid);

  await setDoc(
    doc(db, 'conversations', id),
    {
      participants: [currentUser.uid, user.uid],
      lastMessage: '',
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  openConversation(id, user.uid, user.username);

  searchResults.innerHTML = '';
  userSearch.value = '';
}

// ---------- Escape ----------

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}