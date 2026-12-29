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
const roomTitleEl = document.getElementById("active-room-title");
const authStatusEl = document.getElementById("auth-status");
const chips = Array.from(document.querySelectorAll(".chip"));

const settingsModal = document.getElementById("settings-modal");
const settingsBtn = document.getElementById("settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const themeBtns = Array.from(document.querySelectorAll("[data-theme-value]"));

const accountModal = document.getElementById("account-modal");
const accountBtn = document.getElementById("account-btn");
const closeAccountBtn = document.getElementById("close-account-btn");
const accountNickLabel = document.getElementById("account-nick-label");
const accountEmailLabel = document.getElementById("account-email-label");
const logoutBtn = document.getElementById("logout-btn");
const authErrorEl = document.getElementById("auth-error");

const ROOM_MAP = {
  "# general": "general",
  "# summer": "summer",
  "# off-topic": "off-topic"
};

const ROOMS = Object.values(ROOM_MAP);
const COOLDOWN_MS = 2000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const ADMIN_UIDS = new Set(["ВАШ_FIREBASE_UID"]);

let currentRoom = "general";
let currentQuery = null;
let isReady = false;
let lockedNick = "";
let lastSentAt = 0;
let lastSentText = "";
let cleanupDoneForUid = "";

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

function showChatNotice(text) {
  msgInputEl.setCustomValidity(text);
  msgInputEl.reportValidity();
  setTimeout(() => msgInputEl.setCustomValidity(""), 1500);
}

function renderMessage(data) {
  if (!data || !data.text) return;

  const isMine = auth.currentUser && data.uid === auth.currentUser.uid;
  const card = document.createElement("div");
  card.className = "message" + (isMine ? " mine" : "");

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const userSpan = document.createElement("span");
  userSpan.className = "message-user";
  userSpan.textContent = data.user || "user";

  const timeSpan = document.createElement("span");
  if (data.time) {
    timeSpan.textContent = new Date(data.time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  const textDiv = document.createElement("div");
  textDiv.className = "message-text";
  textDiv.textContent = data.text;

  meta.appendChild(userSpan);
  meta.appendChild(timeSpan);
  card.appendChild(meta);
  card.appendChild(textDiv);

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

  const roomRef = ref(db, `messages/${room}`);
  currentQuery = query(roomRef, limitToLast(100));

  onChildAdded(currentQuery, (snapshot) => {
    renderMessage(snapshot.val());
  });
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

accountBtn.addEventListener("click", () => {
  authErrorEl.hidden = true;
  accountModal.hidden = false;
});

closeAccountBtn.addEventListener("click", () => {
  accountModal.hidden = true;
});

accountModal.addEventListener("click", (e) => {
  if (e.target === accountModal) accountModal.hidden = true;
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
  if (!isReady || !auth.currentUser || !lockedNick) return;

  const text = msgInputEl.value.trim().replace(/\s+/g, " ");
  if (text.length < 2) {
    showChatNotice("Слишком короткое сообщение");
    return;
  }

  const now = Date.now();
  if (now - lastSentAt < COOLDOWN_MS) {
    showChatNotice("Подожди пару секунд перед отправкой");
    return;
  }

  if (text.toLowerCase() === lastSentText) {
    showChatNotice("Не отправляй одинаковые сообщения подряд");
    return;
  }

  msgInputEl.value = "";
  lastSentAt = now;
  lastSentText = text.toLowerCase();

  const roomRef = ref(db, `messages/${currentRoom}`);

  try {
    await push(roomRef, {
      uid: auth.currentUser.uid,
      user: lockedNick,
      text,
      time: now
    });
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
      await update(userRef, {
        email: user.email || existing.email || "",
        provider: "google.com",
        lastLogin: Date.now()
      });
    } else {
      lockedNick = emailToNick(user.email);
      await update(userRef, {
        email: user.email || "",
        nick: lockedNick,
        provider: "google.com",
        createdAt: Date.now(),
        lastLogin: Date.now()
      });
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
    if (currentQuery) {
      off(currentQuery);
      currentQuery = null;
    }
    messagesEl.innerHTML = "";
    appShell.hidden = true;
    authGate.hidden = false;
  }
});
