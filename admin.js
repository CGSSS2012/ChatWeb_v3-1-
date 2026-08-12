import {
  auth,
  db,
  requireAuth,
  collection,
  query,
  where,
  getDocs,
  onSnapshot
} from './firebase.js';

const ADMIN_EMAILS = [
  'admin@example.com'
];

const totalUsers = document.getElementById('totalUsers');
const onlineCount = document.getElementById('onlineCount');
const reportCount = document.getElementById('reportCount');
const onlineUsersList = document.getElementById('onlineUsersList');
const reportsList = document.getElementById('reportsList');
const roomActivity = document.getElementById('roomActivity');

async function init() {
  const user = await requireAuth();

  if (!ADMIN_EMAILS.includes(user.email)) {
    alert('Access denied.');
    window.location.href = 'chat.html';
    return;
  }

  loadUserStats();
  loadOnlineUsers();
  loadReports();
  loadRoomActivity();
}

init();

async function loadUserStats() {
  const usersSnapshot = await getDocs(collection(db, 'users'));
  totalUsers.textContent = usersSnapshot.size;
}

function loadOnlineUsers() {
  const q = query(
    collection(db, 'users'),
    where('online', '==', true)
  );

  onSnapshot(q, snapshot => {
    onlineCount.textContent = snapshot.size;
    onlineUsersList.innerHTML = '';

    snapshot.forEach(docSnap => {
      const user = docSnap.data();

      const item = document.createElement('div');
      item.className = 'admin-item';

      item.innerHTML = `
        <strong>${escapeHtml(user.username || 'User')}</strong>
        <span>${escapeHtml(user.email || '')}</span>
      `;

      onlineUsersList.appendChild(item);
    });
  });
}

function loadReports() {
  const q = collection(db, 'reports');

  onSnapshot(q, snapshot => {
    reportCount.textContent = snapshot.size;
    reportsList.innerHTML = '';

    snapshot.forEach(docSnap => {
      const report = docSnap.data();

      const item = document.createElement('div');
      item.className = 'admin-item';

      item.innerHTML = `
        <strong>Room: ${escapeHtml(report.room || 'Unknown')}</strong>
        <p>${escapeHtml(report.message || '')}</p>
        <span>Reported by: ${escapeHtml(report.reportedBy || 'Unknown')}</span>
      `;

      reportsList.appendChild(item);
    });
  });
}

async function loadRoomActivity() {
  const rooms = [
    'global',
    'technology',
    'ai',
    'gaming',
    'music',
    'languages'
  ];

  roomActivity.innerHTML = '';

  for (const room of rooms) {
    const snapshot = await getDocs(collection(db, 'rooms', room, 'messages'));

    const item = document.createElement('div');
    item.className = 'admin-item';

    item.innerHTML = `
      <strong>${room}</strong>
      <span>${snapshot.size} messages</span>
    `;

    roomActivity.appendChild(item);
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}