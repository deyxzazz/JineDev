import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  get,
  push,
  update,
  remove,
  query,
  orderByChild,
  endAt,
  limitToLast,
  onChildAdded,
  off
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBLgOK-tUwew6_byNCY8i3kMaCCTmb4ZH4",
  authDomain: "public-chat-4a890.firebaseapp.com",
  databaseURL: "https://public-chat-4a890-default-rtdb.firebaseio.com",
  projectId: "public-chat-4a890",
  storageBucket: "public-chat-4a890.firebasestorage.app",
  messagingSenderId: "493077549210",
  appId: "1:493077549210:web:4401479a2bced98f4a4f23",
  measurementId: "G-QMRS5QHHW8"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getDatabase(app);

const root = document.documentElement;
const authGate = document.getElementById("auth-gate");
const appShell = document.getElementById("app-shell");
const googleLoginBtn = document.getElementById("google-login-btn");
const gateErrorEl = document.getElementById("gate-error");

const messagesEl = document.getElementById("messages");
const formEl = document.getElementById("chat-form");
const msgInputEl = document.getElementById("message-input");
const photoInputEl = document.getElementById("photo-input");
const photoBtn = document.getElementById("photo-btn");
const gifBtn = document.getElementById("gif-btn");
const roomTitleEl = document.getElementById("active-room-title");
const authStatusEl = document.getElementById("auth-status");
const chips = Array.from(document.querySelectorAll(".chip"));

const gifModal = document.getElementById("gif-modal");
const closeGifBtn = document.getElementById("close-gif-btn");
const gifForm = document.getElementById("gif-form");
const gifUrlInput = document.getElementById("gif-url-input");

const settingsModal = document.getElementById("settings-modal");
const settingsBtn = document.getElementById("settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const themeBtns = Array.from(document.querySelectorAll("[data-theme-value]"));

const accountModal = document.getElementById("account-modal");
const accountBtn = document.getElementById("account-btn");
const closeAccountBtn = document.getElementById("close-account-btn");
const accountAvatarLabel = document.getElementById("account-avatar-label");
const accountNickLabel = document.getElementById("account-nick-label");
const accountEmailLabel = document.getElementById("account-email-label");
const avatarInputEl = document.getElementById("avatar-input");
const avatarBtn = document.getElementById("avatar-btn");
const removeAvatarBtn = document.getElementById("remove-avatar-btn");
const bioForm = document.getElementById("bio-form");
const bioInput = document.getElementById("bio-input");
const saveBioBtn = document.getElementById("save-bio-btn");
const bioStatusEl = document.getElementById("bio-status");
const openMyProfileBtn = document.getElementById("open-my-profile-btn");
const logoutBtn = document.getElementById("logout-btn");
const authErrorEl = document.getElementById("auth-error");

const profileModal = document.getElementById("profile-modal");
const closeProfileBtn = document.getElementById("close-profile-btn");
const profileAvatarLabel = document.getElementById("profile-avatar-label");
const profileNickLabel = document.getElementById("profile-nick-label");
const profileBioLabel = document.getElementById("profile-bio-label");
const profileJoinedLabel = document.getElementById("profile-joined-label");

const ROOM_MAP = {
  "# general": "general",
  "# summer": "summer",
  "# off-topic": "off-topic"
};

const ROOMS = Object.values(ROOM_MAP);
const COOLDOWN_MS = 2000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_IMAGE_CHARS = 350000;
const MAX_AVATAR_CHARS = 160000;
const ADMIN_UIDS = new Set(["ВАШ_FIREBASE_UID"]);

let currentRoom = "general";
let currentQuery = null;
let isReady = false;
let lockedNick = "";
let lastSentAt = 0;
let lastSentText = "";
let cleanupDoneForUid = "";
const profileCache = new Map();
const avatarListeners = new Map();

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "amoled";
  root.setAttribute("data-theme", next);
  localStorage.setItem("jinedev_theme", next);
  themeBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.themeValue === next);
  });
}

function emailToNick(email) {
  if (!email) return "user";
  const raw = email.split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "");
  return (raw || "user").slice(0, 30);
}

function initialFromNick(nick) {
  const clean = (nick || "U").trim();
  return (clean[0] || "U").toUpperCase();
}

function isSafeAvatar(value) {
  return typeof value === "string" && value.startsWith("data:image/") && value.length <= MAX_AVATAR_CHARS;
}

function setAvatarElement(el, avatarData, nick) {
  el.innerHTML = "";
  if (isSafeAvatar(avatarData)) {
    const img = document.createElement("img");
    img.src = avatarData;
    img.alt = nick || "Аватар";
    el.appendChild(img);
  } else {
    el.textContent = initialFromNick(nick);
  }
}

function registerAvatarElement(uid, nick, el) {
  if (!uid) return;
  let set = avatarListeners.get(uid);
  if (!set) {
    set = new Set();
    avatarListeners.set(uid, set);
  }
  set.add({ el, nick });

  const cached = profileCache.get(uid);
  if (cached) {
    setAvatarElement(el, cached.avatar, cached.nick || nick);
    return;
  }

  get(ref(db, `users/${uid}`))
    .then((snap) => {
      if (!snap.exists()) return;
      const data = snap.val();
      profileCache.set(uid, data);
      refreshAvatarsForUid(uid, data.avatar, data.nick || nick);
    })
    .catch(() => {});
}

function refreshAvatarsForUid(uid, avatarData, nick) {
  const set = avatarListeners.get(uid);
  if (!set) return;
  set.forEach((entry) => {
    setAvatarElement(entry.el, avatarData, nick || entry.nick);
  });
}

function showChatNotice(text) {
  msgInputEl.setCustomValidity(text);
  msgInputEl.reportValidity();
  setTimeout(() => msgInputEl.setCustomValidity(""), 1800);
}

function isSafeMediaUrl(value) {
  if (typeof value !== "string") return false;
  if (value.startsWith("data:image/")) return value.length <= MAX_IMAGE_CHARS;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function openProfile(uid, fallbackNick) {
  if (!uid) return;
  const startNick = fallbackNick || "user";
  setAvatarElement(profileAvatarLabel, "", startNick);
  profileNickLabel.textContent = startNick;
  profileBioLabel.textContent = "Загрузка...";
  profileJoinedLabel.textContent = "";
  profileModal.hidden = false;

  let profile = profileCache.get(uid);
  if (!profile) {
    try {
      const snap = await get(ref(db, `users/${uid}`));
      if (snap.exists()) {
        profile = snap.val();
        profileCache.set(uid, profile);
      }
    } catch (err) {
      console.error("Ошибка загрузки профиля:", err);
    }
  }

  const resolvedNick = (profile && profile.nick) || startNick;
  setAvatarElement(profileAvatarLabel, profile && profile.avatar, resolvedNick);
  profileNickLabel.textContent = resolvedNick;
  profileBioLabel.textContent = (profile && profile.bio && profile.bio.trim()) || "Описание не указано.";
  if (profile && profile.createdAt) {
    profileJoinedLabel.textContent = new Date(profile.createdAt).toLocaleDateString("ru-RU");
  } else {
    profileJoinedLabel.textContent = "—";
  }
}

function renderMessage(data) {
  if (!data) return;
  const hasText = typeof data.text === "string" && data.text.length > 0;
  const hasImage = isSafeMediaUrl(data.image);
  if (!hasText && !hasImage) return;

  const isMine = auth.currentUser && data.uid === auth.currentUser.uid;
  const card = document.createElement("div");
  card.className = "message" + (isMine ? " mine" : "");

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const authorWrap = document.createElement("div");
  authorWrap.className = "message-author";

  const avatar = document.createElement("button");
  avatar.type = "button";
  avatar.className = "message-avatar";
  avatar.textContent = initialFromNick(data.user);
  avatar.title = `Профиль ${data.user || "user"}`;
  avatar.addEventListener("click", () => openProfile(data.uid, data.user));
  registerAvatarElement(data.uid, data.user, avatar);

  const userBtn = document.createElement("button");
  userBtn.type = "button";
  userBtn.className = "message-user-btn";
  userBtn.textContent = data.user || "user";
  userBtn.addEventListener("click", () => openProfile(data.uid, data.user));

  authorWrap.appendChild(avatar);
  authorWrap.appendChild(userBtn);

  const timeSpan = document.createElement("span");
  if (data.time) {
    timeSpan.textContent = new Date(data.time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  meta.appendChild(authorWrap);
  meta.appendChild(timeSpan);
  card.appendChild(meta);

  if (hasText) {
    const textDiv = document.createElement("div");
    textDiv.className = "message-text";
    textDiv.textContent = data.text;
    card.appendChild(textDiv);
  }

  if (hasImage) {
    const img = document.createElement("img");
    img.className = "message-media";
    img.src = data.image;
    img.alt = data.kind === "gif" ? "GIF" : "Фото";
    img.loading = "lazy";
    card.appendChild(img);
  }

  messagesEl.appendChild(card);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function subscribeRoom(room) {
  if (!isReady) return;
  if (currentQuery) {
    off(currentQuery);
  }
  currentRoom = room;
  messagesEl.innerHTML = "";
  avatarListeners.clear();

  const roomRef = ref(db, `messages/${room}`);
  currentQuery = query(roomRef, limitToLast(100));

  onChildAdded(currentQuery, (snapshot) => {
    renderMessage(snapshot.val());
  });
}

async function compressAvatar(file) {
  const bitmap = await createImageBitmap(file);
  const size = 160;
  const side = Math.min(bitmap.width, bitmap.height);
  const sx = Math.round((bitmap.width - side) / 2);
  const sy = Math.round((bitmap.height - side) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
  bitmap.close();

  let quality = 0.78;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > MAX_AVATAR_CHARS && quality > 0.35) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  if (dataUrl.length > MAX_AVATAR_CHARS) {
    throw new Error("Аватар слишком тяжёлый даже после сжатия");
  }
  return dataUrl;
}

async function compressPhoto(file) {
  const bitmap = await createImageBitmap(file);
  const maxSide = 720;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let quality = 0.72;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > MAX_IMAGE_CHARS && quality > 0.35) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  if (dataUrl.length > MAX_IMAGE_CHARS) {
    throw new Error("Фото слишком большое даже после сжатия");
  }
  return dataUrl;
}

async function sendPayload(payload) {
  if (!isReady || !auth.currentUser || !lockedNick) return false;

  const now = Date.now();
  if (now - lastSentAt < COOLDOWN_MS) {
    showChatNotice("Подожди пару секунд перед отправкой");
    return false;
  }

  const dedupeKey = payload.image ? `${payload.kind}:${payload.image.slice(0, 80)}` : payload.text.toLowerCase();
  if (dedupeKey && dedupeKey === lastSentText) {
    showChatNotice("Не отправляй одинаковые сообщения подряд");
    return false;
  }

  lastSentAt = now;
  lastSentText = dedupeKey;

  const roomRef = ref(db, `messages/${currentRoom}`);
  await push(roomRef, {
    uid: auth.currentUser.uid,
    user: lockedNick,
    text: payload.text || "",
    image: payload.image || null,
    kind: payload.kind || "text",
    time: now
  });
  return true;
}

async function cleanupOldMessages(user) {
  if (!user || !ADMIN_UIDS.has(user.uid)) return;
  if (cleanupDoneForUid === user.uid) return;
  cleanupDoneForUid = user.uid;

  const cutoff = Date.now() - MAX_AGE_MS;

  for (const room of ROOMS) {
    try {
      const oldQuery = query(
        ref(db, `messages/${room}`),
        orderByChild("time"),
        endAt(cutoff)
      );
      const snap = await get(oldQuery);
      if (!snap.exists()) continue;

      const tasks = [];
      snap.forEach((child) => {
        tasks.push(remove(ref(db, `messages/${room}/${child.key}`)));
      });
      await Promise.all(tasks);
    } catch (err) {
      console.error(`Ошибка автоочистки ${room}:`, err);
    }
  }
}

applyTheme(localStorage.getItem("jinedev_theme") || "amoled");

googleLoginBtn.addEventListener("click", async () => {
  gateErrorEl.hidden = true;
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    gateErrorEl.textContent = err.message || "Ошибка входа через Google";
    gateErrorEl.hidden = false;
  }
});

photoBtn.addEventListener("click", () => {
  if (!isReady) return;
  photoInputEl.click();
});

photoInputEl.addEventListener("change", async () => {
  const file = photoInputEl.files && photoInputEl.files[0];
  photoInputEl.value = "";
  if (!file) return;

  try {
    const caption = msgInputEl.value.trim().replace(/\s+/g, " ").slice(0, 500);
    const dataUrl = await compressPhoto(file);
    const sent = await sendPayload({
      text: caption,
      image: dataUrl,
      kind: "image"
    });
    if (sent) msgInputEl.value = "";
  } catch (err) {
    showChatNotice(err.message || "Не удалось подготовить фото");
  }
});

gifBtn.addEventListener("click", () => {
  if (!isReady) return;
  gifModal.hidden = false;
  gifUrlInput.focus();
});

closeGifBtn.addEventListener("click", () => {
  gifModal.hidden = true;
});

gifModal.addEventListener("click", (e) => {
  if (e.target === gifModal) gifModal.hidden = true;
});

gifForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = gifUrlInput.value.trim();
  if (!isSafeMediaUrl(url) || url.startsWith("data:")) {
    showChatNotice("Нужна прямая https-ссылка на GIF");
    return;
  }

  try {
    const caption = msgInputEl.value.trim().replace(/\s+/g, " ").slice(0, 500);
    const sent = await sendPayload({
      text: caption,
      image: url,
      kind: "gif"
    });
    if (sent) {
      msgInputEl.value = "";
      gifForm.reset();
      gifModal.hidden = true;
    }
  } catch (err) {
    console.error("Ошибка отправки GIF:", err);
  }
});

settingsBtn.addEventListener("click", () => {
  settingsModal.hidden = false;
});

closeSettingsBtn.addEventListener("click", () => {
  settingsModal.hidden = true;
});

settingsModal.addEventListener("click", (e) => {
  if (e.target === settingsModal) settingsModal.hidden = true;
});

themeBtns.forEach((btn) => {
  btn.addEventListener("click", () => applyTheme(btn.dataset.themeValue));
});

accountBtn.addEventListener("click", async () => {
  authErrorEl.hidden = true;
  bioStatusEl.hidden = true;
  accountModal.hidden = false;

  if (!auth.currentUser) return;
  try {
    const snap = await get(ref(db, `users/${auth.currentUser.uid}`));
    if (snap.exists()) {
      const data = snap.val();
      profileCache.set(auth.currentUser.uid, data);
      bioInput.value = data.bio || "";
      setAvatarElement(accountAvatarLabel, data.avatar, data.nick || lockedNick);
    }
  } catch (err) {
    authErrorEl.textContent = err.message || "Не удалось загрузить профиль";
    authErrorEl.hidden = false;
  }
});

closeAccountBtn.addEventListener("click", () => {
  accountModal.hidden = true;
});

accountModal.addEventListener("click", (e) => {
  if (e.target === accountModal) accountModal.hidden = true;
});

avatarBtn.addEventListener("click", () => {
  if (!auth.currentUser) return;
  avatarInputEl.click();
});

avatarInputEl.addEventListener("change", async () => {
  const file = avatarInputEl.files && avatarInputEl.files[0];
  avatarInputEl.value = "";
  if (!file || !auth.currentUser) return;

  authErrorEl.hidden = true;
  bioStatusEl.hidden = true;

  try {
    const avatar = await compressAvatar(file);
    await update(ref(db, `users/${auth.currentUser.uid}`), {
      avatar,
      lastLogin: Date.now()
    });
    const cached = profileCache.get(auth.currentUser.uid) || {};
    const updated = { ...cached, avatar };
    profileCache.set(auth.currentUser.uid, updated);
    setAvatarElement(accountAvatarLabel, avatar, lockedNick);
    refreshAvatarsForUid(auth.currentUser.uid, avatar, lockedNick);
    bioStatusEl.textContent = "Аватар обновлён";
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || "Не удалось обновить аватар";
    authErrorEl.hidden = false;
  }
});

removeAvatarBtn.addEventListener("click", async () => {
  if (!auth.currentUser) return;
  authErrorEl.hidden = true;
  bioStatusEl.hidden = true;

  try {
    await update(ref(db, `users/${auth.currentUser.uid}`), {
      avatar: "",
      lastLogin: Date.now()
    });
    const cached = profileCache.get(auth.currentUser.uid) || {};
    const updated = { ...cached, avatar: "" };
    profileCache.set(auth.currentUser.uid, updated);
    setAvatarElement(accountAvatarLabel, "", lockedNick);
    refreshAvatarsForUid(auth.currentUser.uid, "", lockedNick);
    bioStatusEl.textContent = "Аватар удалён";
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || "Не удалось убрать аватар";
    authErrorEl.hidden = false;
  }
});

openMyProfileBtn.addEventListener("click", () => {
  if (!auth.currentUser) return;
  accountModal.hidden = true;
  openProfile(auth.currentUser.uid, lockedNick);
});

closeProfileBtn.addEventListener("click", () => {
  profileModal.hidden = true;
});

profileModal.addEventListener("click", (e) => {
  if (e.target === profileModal) profileModal.hidden = true;
});

bioForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!auth.currentUser) return;
  authErrorEl.hidden = true;
  bioStatusEl.hidden = true;

  const bio = bioInput.value.trim().slice(0, 160);
  saveBioBtn.disabled = true;

  try {
    await update(ref(db, `users/${auth.currentUser.uid}`), {
      bio,
      lastLogin: Date.now()
    });
    const currentCached = profileCache.get(auth.currentUser.uid) || {};
    profileCache.set(auth.currentUser.uid, { ...currentCached, bio });
    bioStatusEl.textContent = "Описание сохранено";
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || "Не удалось сохранить описание";
    authErrorEl.hidden = false;
  } finally {
    saveBioBtn.disabled = false;
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
    accountModal.hidden = true;
  } catch (err) {
    authErrorEl.textContent = err.message || "Ошибка выхода";
    authErrorEl.hidden = false;
  }
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    const roomName = chip.querySelector(".chip-name").textContent.trim();
    const room = ROOM_MAP[roomName] || "general";
    roomTitleEl.textContent = roomName;
    subscribeRoom(room);
  });
});

formEl.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = msgInputEl.value.trim().replace(/\s+/g, " ");
  if (text.length < 2) {
    showChatNotice("Слишком короткое сообщение");
    return;
  }

  try {
    const sent = await sendPayload({ text, kind: "text" });
    if (sent) msgInputEl.value = "";
  } catch (err) {
    console.error("Ошибка отправки:", err);
  }
});

onAuthStateChanged(auth, async (user) => {
  if (user) {
    isReady = true;
    authGate.hidden = true;
    appShell.hidden = false;

    const userRef = ref(db, `users/${user.uid}`);
    const snap = await get(userRef);
    const existing = snap.exists() ? snap.val() : null;

    if (existing && existing.nick) {
      lockedNick = existing.nick;
      const patch = {
        email: user.email || existing.email || "",
        provider: "google.com",
        lastLogin: Date.now()
      };
      if (typeof existing.bio !== "string") {
        patch.bio = "";
      }
      if (typeof existing.avatar !== "string") {
        patch.avatar = "";
      }
      await update(userRef, patch);
      const merged = { ...existing, ...patch };
      bioInput.value = merged.bio || "";
      profileCache.set(user.uid, merged);
      setAvatarElement(accountAvatarLabel, merged.avatar, lockedNick);
    } else {
      lockedNick = emailToNick(user.email);
      const createdAt = Date.now();
      const profileData = {
        email: user.email || "",
        nick: lockedNick,
        bio: "",
        avatar: "",
        provider: "google.com",
        createdAt,
        lastLogin: createdAt
      };
      await update(userRef, profileData);
      bioInput.value = "";
      profileCache.set(user.uid, profileData);
      setAvatarElement(accountAvatarLabel, "", lockedNick);
    }

    accountNickLabel.textContent = lockedNick;
    accountEmailLabel.textContent = user.email || "";
    authStatusEl.textContent = lockedNick;

    subscribeRoom(currentRoom);
    cleanupOldMessages(user);
  } else {
    isReady = false;
    lockedNick = "";
    cleanupDoneForUid = "";
    profileCache.clear();
    avatarListeners.clear();
    if (currentQuery) {
      off(currentQuery);
      currentQuery = null;
    }
    messagesEl.innerHTML = "";
    appShell.hidden = true;
    authGate.hidden = false;
  }
});
