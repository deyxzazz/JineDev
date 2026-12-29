import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
  set,
  update,
  query,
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
const db = getDatabase(app);

const root = document.documentElement;
const messagesEl = document.getElementById("messages");
const formEl = document.getElementById("chat-form");
const msgInputEl = document.getElementById("message-input");
const userInputEl = document.getElementById("username-input");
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
const signedOutBox = document.getElementById("account-signed-out");
const signedInBox = document.getElementById("account-signed-in");
const accountEmailLabel = document.getElementById("account-email-label");
const modeLoginBtn = document.getElementById("mode-login-btn");
const modeRegisterBtn = document.getElementById("mode-register-btn");
const authForm = document.getElementById("auth-form");
const authEmailEl = document.getElementById("auth-email");
const authPasswordEl = document.getElementById("auth-password");
const authNickRow = document.getElementById("auth-nick-row");
const authNickEl = document.getElementById("auth-nick");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const logoutBtn = document.getElementById("logout-btn");
const authErrorEl = document.getElementById("auth-error");

const ROOM_MAP = {
  "# general": "general",
  "# summer": "summer",
  "# off-topic": "off-topic"
};

let currentRoom = "general";
let currentQuery = null;
let isReady = false;
let isRegisterMode = false;

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "amoled";
  root.setAttribute("data-theme", next);
  localStorage.setItem("jinedev_theme", next);
  themeBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.themeValue === next);
  });
}

function setAuthMode(register) {
  isRegisterMode = register;
  modeLoginBtn.classList.toggle("is-active", !register);
  modeRegisterBtn.classList.toggle("is-active", register);
  authNickRow.hidden = !register;
  authSubmitBtn.textContent = register ? "Создать аккаунт" : "Войти";
  authErrorEl.hidden = true;
  authErrorEl.textContent = "";
}

function showAuthError(message) {
  authErrorEl.textContent = message;
  authErrorEl.hidden = false;
}

function getNick() {
  const user = auth.currentUser;
  const saved = userInputEl.value.trim();
  if (saved) return saved;
  if (user && user.displayName) return user.displayName;
  if (user && user.email) return user.email.split("@")[0];
  return "User";
}

function setChatEnabled(enabled) {
  msgInputEl.disabled = !enabled;
  const sendBtn = formEl.querySelector("button[type='submit']");
  if (sendBtn) sendBtn.disabled = !enabled;
  msgInputEl.placeholder = enabled ? "Сообщение..." : "Войди в аккаунт, чтобы писать...";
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
  userSpan.textContent = data.user || "User";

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

applyTheme(localStorage.getItem("jinedev_theme") || "amoled");
userInputEl.value = localStorage.getItem("jinedev_nick") || "";
setChatEnabled(false);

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
  if (auth.currentUser) accountModal.hidden = true;
});

accountModal.addEventListener("click", (e) => {
  if (e.target === accountModal && auth.currentUser) accountModal.hidden = true;
});

modeLoginBtn.addEventListener("click", () => setAuthMode(false));
modeRegisterBtn.addEventListener("click", () => setAuthMode(true));

userInputEl.addEventListener("input", async () => {
  const nick = userInputEl.value.trim();
  localStorage.setItem("jinedev_nick", nick);
  if (auth.currentUser && nick) {
    try {
      await updateProfile(auth.currentUser, { displayName: nick });
      await update(ref(db, `users/${auth.currentUser.uid}`), {
        nick,
        lastLogin: Date.now()
      });
    } catch (err) {
      console.error("Ошибка обновления ника:", err);
    }
  }
});

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authErrorEl.hidden = true;

  const email = authEmailEl.value.trim();
  const password = authPasswordEl.value;
  const nick = authNickEl.value.trim();

  try {
    if (isRegisterMode) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const finalNick = nick || email.split("@")[0];
      await updateProfile(cred.user, { displayName: finalNick });
      await set(ref(db, `users/${cred.user.uid}`), {
        email: cred.user.email || email,
        nick: finalNick,
        createdAt: Date.now(),
        lastLogin: Date.now()
      });
      userInputEl.value = finalNick;
      localStorage.setItem("jinedev_nick", finalNick);
    } else {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const finalNick = cred.user.displayName || email.split("@")[0];
      await update(ref(db, `users/${cred.user.uid}`), {
        email: cred.user.email || email,
        nick: finalNick,
        createdAt: Number(cred.user.metadata.creationTime ? Date.parse(cred.user.metadata.creationTime) : Date.now()),
        lastLogin: Date.now()
      });
    }
    authForm.reset();
    accountModal.hidden = true;
  } catch (err) {
    showAuthError(err.message || "Ошибка авторизации");
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (err) {
    showAuthError(err.message || "Ошибка выхода");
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
  if (!isReady || !auth.currentUser) {
    accountModal.hidden = false;
    return;
  }

  const text = msgInputEl.value.trim();
  if (!text) return;

  msgInputEl.value = "";
  const roomRef = ref(db, `messages/${currentRoom}`);

  try {
    await push(roomRef, {
      uid: auth.currentUser.uid,
      user: getNick(),
      text,
      time: Date.now()
    });
  } catch (err) {
    console.error("Ошибка отправки:", err);
  }
});

onAuthStateChanged(auth, (user) => {
  if (user && !user.isAnonymous) {
    isReady = true;
    setChatEnabled(true);
    signedOutBox.hidden = true;
    signedInBox.hidden = false;
    accountEmailLabel.textContent = user.email || "";
    authStatusEl.textContent = user.displayName || user.email || "Аккаунт";
    if (!userInputEl.value.trim() && user.displayName) {
      userInputEl.value = user.displayName;
      localStorage.setItem("jinedev_nick", user.displayName);
    }
    accountModal.hidden = true;
    subscribeRoom(currentRoom);
  } else {
    isReady = false;
    setChatEnabled(false);
    if (currentQuery) {
      off(currentQuery);
      currentQuery = null;
    }
    messagesEl.innerHTML = "";
    signedOutBox.hidden = false;
    signedInBox.hidden = true;
    accountEmailLabel.textContent = "";
    authStatusEl.textContent = "Нужен вход";
    accountModal.hidden = false;
  }
});
