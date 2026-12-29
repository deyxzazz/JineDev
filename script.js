import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  push,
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

const messagesEl = document.getElementById("messages");
const formEl = document.getElementById("chat-form");
const msgInputEl = document.getElementById("message-input");
const userInputEl = document.getElementById("username-input");
const roomTitleEl = document.getElementById("active-room-title");
const chips = Array.from(document.querySelectorAll(".chip"));

const ROOM_MAP = {
  "# general": "general",
  "# summer": "summer",
  "# off-topic": "off-topic"
};

let currentRoom = "general";
let currentQuery = null;
let isReady = false;

userInputEl.value = localStorage.getItem("jinedev_nick") || "deyxzazz";
userInputEl.addEventListener("input", () => {
  localStorage.setItem("jinedev_nick", userInputEl.value.trim());
});

function getNick() {
  return userInputEl.value.trim() || "Anon";
}

function renderMessage(data) {
  if (!data || !data.text) return;

  const isMine = data.user === getNick();
  const card = document.createElement("div");
  card.className = "message" + (isMine ? " mine" : "");

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const userSpan = document.createElement("span");
  userSpan.className = "message-user";
  userSpan.textContent = data.user || "Anon";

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
  if (!isReady || !auth.currentUser) return;

  const text = msgInputEl.value.trim();
  if (!text) return;

  msgInputEl.value = "";
  const roomRef = ref(db, `messages/${currentRoom}`);

  try {
    await push(roomRef, {
      user: getNick(),
      text,
      time: Date.now()
    });
  } catch (err) {
    console.error("Ошибка отправки:", err);
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    isReady = true;
    subscribeRoom(currentRoom);
  }
});

signInAnonymously(auth).catch((err) => {
  console.error("Ошибка анонимного входа:", err);
});
