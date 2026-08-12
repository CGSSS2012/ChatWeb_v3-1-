import { auth, db, requireAuth, doc, getDoc, updateDoc } from './firebase.js';

let currentUser = null;

const avatar = document.getElementById('avatar');
const username = document.getElementById('username');
const bio = document.getElementById('bio');
const country = document.getElementById('country');
const interests = document.getElementById('interests');
const saveBtn = document.getElementById('saveProfile');
const status = document.getElementById('saveStatus');

async function init() {
  currentUser = await requireAuth();

  const ref = doc(db, 'users', currentUser.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data();
    username.value = data.username || '';
    bio.value = data.bio || '';
    country.value = data.country || '';
    interests.value = (data.interests || []).join(', ');

    avatar.src = data.photoURL ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(data.username || 'User')}&background=2563eb&color=ffffff`;
  }
}

saveBtn.onclick = async () => {
  await updateDoc(doc(db, 'users', currentUser.uid), {
    username: username.value.trim(),
    bio: bio.value.trim(),
    country: country.value.trim(),
    interests: interests.value
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
  });

  status.textContent = 'Profile saved successfully.';
  setTimeout(() => status.textContent = '', 3000);
};

init();