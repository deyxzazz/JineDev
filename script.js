import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getDatabase,
  ref,
  get,
  set,
  push,
  update,
  remove,
  query,
  orderByChild,
  endAt,
  limitToLast,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  onValue,
  onDisconnect,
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

const I18N = {
  ru: {
    gateDesc: "Вход только через Google-аккаунт.",
    loginBtn: "Войти через Google",
    accountBtn: "Аккаунт",
    settingsBtn: "Настройки",
    cancelReplyTitle: "Отменить ответ",
    photoBtn: "Фото",
    photoTitle: "Отправить фото",
    msgPlaceholder: "Сообщение...",
    sendBtn: "Отправить",
    voiceTitle: "Войс 1 на 1",
    voiceSelectDefault: "Выбрать из чата...",
    voiceUidPlaceholder: "Или вставь UID",
    voiceOffline: "Офлайн",
    callBtn: "Позвонить",
    acceptBtn: "Ответить",
    hangupBtn: "Сброс",
    micOn: "Мик: вкл",
    micOff: "Мик: выкл",
    settingsTitle: "Настройки",
    closeBtn: "Закрыть",
    themeLabel: "Тема",
    themeLight: "Белая",
    langLabel: "Язык",
    accountTitle: "Аккаунт",
    nickForeverLabel: "Ник (навсегда)",
    changeAvatarBtn: "Сменить аватар",
    removeAvatarBtn: "Убрать",
    googleAccountLabel: "Google-аккаунт",
    bioLabel: "Описание профиля",
    bioPlaceholder: "Пара слов о себе...",
    saveBioBtn: "Сохранить описание",
    openMyProfileBtn: "Открыть мой профиль",
    logoutBtn: "Выйти",
    profileTitle: "Профиль",
    nickLabel: "Ник",
    descLabel: "Описание",
    joinedLabel: "В чате с",
    profileCallBtn: "Позвонить 1 на 1",
    replyBtn: "Ответить",
    deleteBtn: "Удалить",
    deleteConfirm: "Удалить это сообщение?",
    replyToPrefix: "В ответ",
    photoTag: "[Фото]",
    loading: "Загрузка...",
    noBio: "Описание не указано.",
    waitCooldown: "Подожди пару секунд перед отправкой",
    noDuplicate: "Не отправляй одинаковые сообщения подряд",
    msgTooShort: "Слишком короткое сообщение",
    msgTooLong: "Сообщение длиннее 500 символов",
    payloadTooBig: "Сообщение слишком большое для отправки",
    badImage: "Не удалось отправить фото",
    badScreenshot: "Не удалось отправить скриншот",
    avatarUpdated: "Аватар обновлён",
    avatarRemoved: "Аватар удалён",
    bioSaved: "Описание сохранено",
    voicePickOther: "Выбери другой UID",
    voiceRequestMic: "Запрос микрофона...",
    voiceCalling: "Звоним...",
    voiceConnecting: "Соединение...",
    voiceInCall: "В звонке",
    voiceInCallWith: "В звонке с",
    voiceNoMic: "Нет доступа к мику",
    voiceAnswerErr: "Ошибка ответа",
    voiceIncoming: "Входящий",
    authRedirectErr: "Ошибка возврата после входа через Google",
    authLoginErr: "Ошибка входа через Google",
    profileLoadErr: "Не удалось загрузить профиль",
    avatarUpdateErr: "Не удалось обновить аватар",
    avatarRemoveErr: "Не удалось убрать аватар",
    bioSaveErr: "Не удалось сохранить описание",
    logoutErr: "Ошибка выхода"
  },
  en: {
    gateDesc: "Sign in with Google account only.",
    loginBtn: "Sign in with Google",
    accountBtn: "Account",
    settingsBtn: "Settings",
    cancelReplyTitle: "Cancel reply",
    photoBtn: "Photo",
    photoTitle: "Send photo",
    msgPlaceholder: "Message...",
    sendBtn: "Send",
    voiceTitle: "Voice 1-on-1",
    voiceSelectDefault: "Pick from chat...",
    voiceUidPlaceholder: "Or paste UID",
    voiceOffline: "Offline",
    callBtn: "Call",
    acceptBtn: "Answer",
    hangupBtn: "Hang up",
    micOn: "Mic: on",
    micOff: "Mic: off",
    settingsTitle: "Settings",
    closeBtn: "Close",
    themeLabel: "Theme",
    themeLight: "Light",
    langLabel: "Language",
    accountTitle: "Account",
    nickForeverLabel: "Nickname (permanent)",
    changeAvatarBtn: "Change avatar",
    removeAvatarBtn: "Remove",
    googleAccountLabel: "Google account",
    bioLabel: "Profile bio",
    bioPlaceholder: "A few words about you...",
    saveBioBtn: "Save bio",
    openMyProfileBtn: "Open my profile",
    logoutBtn: "Log out",
    profileTitle: "Profile",
    nickLabel: "Nickname",
    descLabel: "Bio",
    joinedLabel: "Joined",
    profileCallBtn: "Call 1-on-1",
    replyBtn: "Reply",
    deleteBtn: "Delete",
    deleteConfirm: "Delete this message?",
    replyToPrefix: "Replying to",
    photoTag: "[Photo]",
    loading: "Loading...",
    noBio: "No bio provided.",
    waitCooldown: "Wait a couple seconds before sending",
    noDuplicate: "Don't send duplicate messages in a row",
    msgTooShort: "Message is too short",
    msgTooLong: "Message exceeds 500 characters",
    payloadTooBig: "Message is too large to send",
    badImage: "Failed to prepare photo",
    badScreenshot: "Failed to send screenshot",
    avatarUpdated: "Avatar updated",
    avatarRemoved: "Avatar removed",
    bioSaved: "Bio saved",
    voicePickOther: "Pick a different UID",
    voiceRequestMic: "Requesting microphone...",
    voiceCalling: "Calling...",
    voiceConnecting: "Connecting...",
    voiceInCall: "In call",
    voiceInCallWith: "In call with",
    voiceNoMic: "No microphone access",
    voiceAnswerErr: "Answer error",
    voiceIncoming: "Incoming",
    authRedirectErr: "Google sign-in redirect error",
    authLoginErr: "Google sign-in error",
    profileLoadErr: "Failed to load profile",
    avatarUpdateErr: "Failed to update avatar",
    avatarRemoveErr: "Failed to remove avatar",
    bioSaveErr: "Failed to save bio",
    logoutErr: "Sign-out error"
  }
};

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
const roomTitleEl = document.getElementById("active-room-title");
const authStatusEl = document.getElementById("auth-status");
const chips = Array.from(document.querySelectorAll(".chip"));

const replyBarEl = document.getElementById("reply-bar");
const replyBarTitleEl = document.getElementById("reply-bar-title");
const replyBarSnippetEl = document.getElementById("reply-bar-snippet");
const cancelReplyBtn = document.getElementById("cancel-reply-btn");

const settingsModal = document.getElementById("settings-modal");
const settingsBtn = document.getElementById("settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const themeBtns = Array.from(document.querySelectorAll("[data-theme-value]"));
const langBtns = Array.from(document.querySelectorAll("[data-lang-value]"));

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
const profileCallBtn = document.getElementById("profile-call-btn");

const voicePeerSelect = document.getElementById("voice-peer-select");
const voiceUidInput = document.getElementById("voice-uid-input");
const voiceStatusEl = document.getElementById("voice-status");
const callBtn = document.getElementById("call-btn");
const acceptCallBtn = document.getElementById("accept-call-btn");
const muteBtn = document.getElementById("mute-btn");
const hangupBtn = document.getElementById("hangup-btn");
const remoteAudioEl = document.getElementById("remote-audio");

const ROOM_MAP = {
  "# general": "general",
  "# summer": "summer",
  "# off-topic": "off-topic"
};

const ROOMS = Object.values(ROOM_MAP);
const REACTIONS = ["👍", "😂", "🔥", "❤️", "😮"];
const COOLDOWN_MS = 2000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_TEXT_CHARS = 500;
const MAX_IMAGE_CHARS = 350000;
const MAX_AVATAR_CHARS = 160000;
const MAX_PAYLOAD_BYTES = 450000;
const ADMIN_UIDS = new Set(["ВАШ_FIREBASE_UID"]);
const RTC_CONFIG = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};

let currentLang = localStorage.getItem("jinedev_lang") === "en" ? "en" : "ru";
let currentRoom = "general";
let currentQuery = null;
let isReady = false;
let lockedNick = "";
let lastSentAt = 0;
let lastSentText = "";
let cleanupDoneForUid = "";
let activeProfileUid = "";
let isSigningIn = false;
let activeReply = null;
let presenceRef = null;
let presenceListRef = null;
const profileCache = new Map();
const avatarListeners = new Map();
const knownPeers = new Map();
const onlineUsers = new Set();

let pc = null;
let localStream = null;
let isMuted = false;
let activePeerUid = "";
let incomingCallData = null;
let callBoxRef = null;
let remoteCandidatesRef = null;
let outgoingAnswerRef = null;
let outgoingCandidatesRef = null;
let pendingRemoteCandidates = [];

function t(key) {
  return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ru[key] || key;
}

function applyLanguage(lang) {
  currentLang = lang === "en" ? "en" : "ru";
  localStorage.setItem("jinedev_lang", currentLang);
  root.setAttribute("lang", currentLang);

  langBtns.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.langValue === currentLang);
  });

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.setAttribute("title", t(el.dataset.i18nTitle));
  });

  muteBtn.textContent = isMuted ? t("micOff") : t("micOn");
  document.querySelectorAll(".reply-btn").forEach((btn) => {
    btn.textContent = t("replyBtn");
  });
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.textContent = t("deleteBtn");
  });
  updatePeerSelectLabels();

  if (activeReply) {
    replyBarTitleEl.textContent = `${t("replyToPrefix")} ${activeReply.user}`;
  }

  if (!pc && !incomingCallData) {
    setVoiceStatus(t("voiceOffline"), "idle");
  }
}

function isMobileBrowser() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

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
    img.alt = nick || "Avatar";
    el.appendChild(img);
  } else {
    el.textContent = initialFromNick(nick);
  }
}

function registerAvatarElement(uid, nick, el) {
  if (!uid) return;
  let setEl = avatarListeners.get(uid);
  if (!setEl) {
    setEl = new Set();
    avatarListeners.set(uid, setEl);
  }
  setEl.add({ el, nick });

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
  const setEl = avatarListeners.get(uid);
  if (!setEl) return;
  setEl.forEach((entry) => {
    setAvatarElement(entry.el, avatarData, nick || entry.nick);
  });
}

function updatePeerSelectLabels() {
  const selected = voicePeerSelect.value;
  voicePeerSelect.innerHTML = `<option value="">${t("voiceSelectDefault")}</option>`;
  knownPeers.forEach((peerNick, peerUid) => {
    const opt = document.createElement("option");
    opt.value = peerUid;
    const status = onlineUsers.has(peerUid) ? "● " : "○ ";
    opt.textContent = `${status}${peerNick} (${peerUid.slice(0, 6)})`;
    voicePeerSelect.appendChild(opt);
  });
  if (selected && knownPeers.has(selected)) {
    voicePeerSelect.value = selected;
  }
}

function registerPeer(uid, nick) {
  if (!uid || !auth.currentUser || uid === auth.currentUser.uid) return;
  if (knownPeers.get(uid) === nick) return;
  knownPeers.set(uid, nick || uid);
  updatePeerSelectLabels();
}

function subscribePresence(uid) {
  if (presenceListRef) off(presenceListRef);
  presenceRef = ref(db, `presence/${uid}`);
  set(presenceRef, true);
  onDisconnect(presenceRef).remove();

  presenceListRef = ref(db, "presence");
  onValue(presenceListRef, (snap) => {
    onlineUsers.clear();
    if (snap.exists()) {
      snap.forEach((child) => {
        if (child.val() === true) onlineUsers.add(child.key);
      });
    }
    updatePeerSelectLabels();
    document.querySelectorAll(".online-dot[data-uid]").forEach((dot) => {
      dot.classList.toggle("is-offline", !onlineUsers.has(dot.dataset.uid));
    });
  });
}

function setVoiceStatus(text, mode = "idle") {
  voiceStatusEl.textContent = text;
  voiceStatusEl.classList.remove("is-ringing", "is-live");
  if (mode === "ringing") voiceStatusEl.classList.add("is-ringing");
  if (mode === "live") voiceStatusEl.classList.add("is-live");
}

function getTargetPeerUid() {
  return (voiceUidInput.value || voicePeerSelect.value || "").trim();
}

function showChatNotice(text) {
  msgInputEl.setCustomValidity(text);
  msgInputEl.reportValidity();
  setTimeout(() => msgInputEl.setCustomValidity(""), 1800);
}

function getByteSize(obj) {
  return new TextEncoder().encode(JSON.stringify(obj)).length;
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

function setReplyTarget(msgId, data) {
  const snippet = (data.text && data.text.trim()) || (data.image ? t("photoTag") : "");
  activeReply = {
    id: msgId || "",
    user: data.user || "user",
    text: snippet.slice(0, 120)
  };
  replyBarTitleEl.textContent = `${t("replyToPrefix")} ${activeReply.user}`;
  replyBarSnippetEl.textContent = activeReply.text;
  replyBarEl.hidden = false;
  msgInputEl.focus();
}

function clearReplyTarget() {
  activeReply = null;
  replyBarEl.hidden = true;
}

async function openProfile(uid, fallbackNick) {
  if (!uid) return;
  activeProfileUid = uid;
  const startNick = fallbackNick || "user";
  setAvatarElement(profileAvatarLabel, "", startNick);
  profileNickLabel.textContent = startNick;
  profileBioLabel.textContent = t("loading");
  profileJoinedLabel.textContent = "";
  profileCallBtn.hidden = Boolean(auth.currentUser && auth.currentUser.uid === uid);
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
      console.error("Profile load error:", err);
    }
  }

  const resolvedNick = (profile && profile.nick) || startNick;
  setAvatarElement(profileAvatarLabel, profile && profile.avatar, resolvedNick);
  profileNickLabel.textContent = resolvedNick;
  profileBioLabel.textContent = (profile && profile.bio && profile.bio.trim()) || t("noBio");
  if (profile && profile.createdAt) {
    const locale = currentLang === "en" ? "en-US" : "ru-RU";
    profileJoinedLabel.textContent = new Date(profile.createdAt).toLocaleDateString(locale);
  } else {
    profileJoinedLabel.textContent = "—";
  }
}

function renderReactionsRow(card, msgId, reactionsObj) {
  let row = card.querySelector(".reactions-row");
  if (!row) {
    row = document.createElement("div");
    row.className = "reactions-row";
    card.appendChild(row);
  }
  row.innerHTML = "";
  const myUid = auth.currentUser ? auth.currentUser.uid : "";
  const reactions = reactionsObj || {};

  REACTIONS.forEach((emoji) => {
    const usersMap = reactions[emoji] || {};
    const count = Object.keys(usersMap).length;
    const iReacted = Boolean(myUid && usersMap[myUid]);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "reaction-btn" + (iReacted ? " is-active" : "");
    btn.textContent = count > 0 ? `${emoji} ${count}` : emoji;
    btn.addEventListener("click", async () => {
      if (!auth.currentUser || !msgId) return;
      const reactRef = ref(db, `messages/${currentRoom}/${msgId}/reactions/${emoji}/${auth.currentUser.uid}`);
      try {
        if (iReacted) {
          await remove(reactRef);
        } else {
          await set(reactRef, true);
        }
      } catch (err) {
        console.error("Reaction error:", err);
      }
    });
    row.appendChild(btn);
  });
}

function renderMessage(data, msgId = "") {
  if (!data) return;
  const hasText = typeof data.text === "string" && data.text.length > 0;
  const hasImage = isSafeMediaUrl(data.image);
  if (!hasText && !hasImage) return;

  registerPeer(data.uid, data.user);

  const isMine = auth.currentUser && data.uid === auth.currentUser.uid;
  const card = document.createElement("div");
  card.className = "message" + (isMine ? " mine" : "");
  card.dataset.msgId = msgId;

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const authorWrap = document.createElement("div");
  authorWrap.className = "message-author";

  const avatar = document.createElement("button");
  avatar.type = "button";
  avatar.className = "message-avatar";
  avatar.textContent = initialFromNick(data.user);
  avatar.title = data.user || "user";
  avatar.addEventListener("click", () => openProfile(data.uid, data.user));
  registerAvatarElement(data.uid, data.user, avatar);

  const userBtn = document.createElement("button");
  userBtn.type = "button";
  userBtn.className = "message-user-btn";
  userBtn.textContent = data.user || "user";
  userBtn.addEventListener("click", () => openProfile(data.uid, data.user));

  const onlineDot = document.createElement("span");
  onlineDot.className = "online-dot" + (onlineUsers.has(data.uid) ? "" : " is-offline");
  onlineDot.dataset.uid = data.uid || "";

  authorWrap.appendChild(avatar);
  authorWrap.appendChild(userBtn);
  authorWrap.appendChild(onlineDot);

  const metaRight = document.createElement("div");
  metaRight.className = "message-meta-right";

  const replyBtn = document.createElement("button");
  replyBtn.type = "button";
  replyBtn.className = "reply-btn";
  replyBtn.textContent = t("replyBtn");
  replyBtn.addEventListener("click", () => setReplyTarget(msgId, data));

  metaRight.appendChild(replyBtn);

  if (isMine && msgId) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = t("deleteBtn");
    delBtn.addEventListener("click", async () => {
      if (!confirm(t("deleteConfirm"))) return;
      try {
        await remove(ref(db, `messages/${currentRoom}/${msgId}`));
      } catch (err) {
        console.error("Delete error:", err);
      }
    });
    metaRight.appendChild(delBtn);
  }

  const timeSpan = document.createElement("span");
  if (data.time) {
    timeSpan.textContent = new Date(data.time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  metaRight.appendChild(timeSpan);

  meta.appendChild(authorWrap);
  meta.appendChild(metaRight);
  card.appendChild(meta);

  if (data.replyTo && (data.replyTo.user || data.replyTo.text)) {
    const quote = document.createElement("div");
    quote.className = "message-reply-quote";
    const qAuthor = document.createElement("span");
    qAuthor.className = "message-reply-author";
    qAuthor.textContent = data.replyTo.user || "user";
    quote.appendChild(qAuthor);
    quote.appendChild(document.createTextNode(data.replyTo.text || ""));
    card.appendChild(quote);
  }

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
    img.alt = "Photo";
    img.loading = "lazy";
    card.appendChild(img);
  }

  if (msgId) {
    renderReactionsRow(card, msgId, data.reactions);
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
  clearReplyTarget();

  const roomRef = ref(db, `messages/${room}`);
  currentQuery = query(roomRef, limitToLast(100));

  onChildAdded(currentQuery, (snapshot) => {
    renderMessage(snapshot.val(), snapshot.key);
  });

  onChildChanged(currentQuery, (snapshot) => {
    const id = snapshot.key;
    const data = snapshot.val();
    const card = messagesEl.querySelector(`[data-msg-id="${id}"]`);
    if (card && data) {
      renderReactionsRow(card, id, data.reactions);
    }
  });

  onChildRemoved(currentQuery, (snapshot) => {
    const card = messagesEl.querySelector(`[data-msg-id="${snapshot.key}"]`);
    if (card) card.remove();
  });
}

async function ensureMicStream() {
  if (localStream) return localStream;
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  isMuted = false;
  muteBtn.textContent = t("micOn");
  return localStream;
}

function cleanupPeerConnection() {
  if (outgoingAnswerRef) {
    off(outgoingAnswerRef);
    outgoingAnswerRef = null;
  }
  if (outgoingCandidatesRef) {
    off(outgoingCandidatesRef);
    outgoingCandidatesRef = null;
  }
  if (remoteCandidatesRef) {
    off(remoteCandidatesRef);
    remoteCandidatesRef = null;
  }
  pendingRemoteCandidates = [];

  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.onconnectionstatechange = null;
    pc.close();
    pc = null;
  }
  if (localStream) {
    localStream.getTracks().forEach((tr) => tr.stop());
    localStream = null;
  }
  remoteAudioEl.srcObject = null;
  isMuted = false;
  activePeerUid = "";
  incomingCallData = null;

  callBtn.disabled = false;
  acceptCallBtn.hidden = true;
  muteBtn.disabled = true;
  muteBtn.textContent = t("micOn");
  hangupBtn.disabled = true;
  setVoiceStatus(t("voiceOffline"), "idle");
}

async function hangupCall(notifyPeer = true) {
  const me = auth.currentUser;
  const peer = activePeerUid || (incomingCallData && incomingCallData.fromUid);
  cleanupPeerConnection();

  if (!notifyPeer || !me) return;
  try {
    await remove(ref(db, `calls/${me.uid}/offer`));
    await remove(ref(db, `calls/${me.uid}/candidates/${peer || me.uid}`));
    if (peer) {
      await remove(ref(db, `calls/${peer}/answer`));
      await remove(ref(db, `calls/${peer}/candidates/${me.uid}`));
    }
  } catch {}
}

function createPeerConnection(remoteUid) {
  const conn = new RTCPeerConnection(RTC_CONFIG);

  conn.ontrack = (event) => {
    const [stream] = event.streams;
    if (stream) {
      remoteAudioEl.srcObject = stream;
    }
  };

  conn.onicecandidate = async (event) => {
    if (!event.candidate || !auth.currentUser || !remoteUid) return;
    try {
      const candRef = ref(db, `calls/${remoteUid}/candidates/${auth.currentUser.uid}`);
      await push(candRef, event.candidate.toJSON());
    } catch {}
  };

  conn.onconnectionstatechange = () => {
    if (conn.connectionState === "connected") {
      setVoiceStatus(t("voiceInCall"), "live");
    } else if (conn.connectionState === "disconnected" || conn.connectionState === "failed") {
      hangupCall(false);
    }
  };

  return conn;
}

async function startCallTo(targetUid) {
  const me = auth.currentUser;
  if (!me || !targetUid || targetUid === me.uid) {
    setVoiceStatus(t("voicePickOther"), "idle");
    return;
  }

  await hangupCall(false);
  activePeerUid = targetUid;
  callBtn.disabled = true;
  hangupBtn.disabled = false;
  setVoiceStatus(t("voiceRequestMic"), "ringing");

  try {
    const stream = await ensureMicStream();
    pc = createPeerConnection(targetUid);
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    await set(ref(db, `calls/${targetUid}/offer`), {
      fromUid: me.uid,
      fromNick: lockedNick || "user",
      sdp: offer.sdp,
      type: offer.type,
      time: Date.now()
    });

    muteBtn.disabled = false;
    setVoiceStatus(t("voiceCalling"), "ringing");

    outgoingAnswerRef = ref(db, `calls/${me.uid}/answer`);
    onValue(outgoingAnswerRef, async (snap) => {
      const ans = snap.val();
      if (!ans || !pc || pc.currentRemoteDescription) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription({ type: ans.type, sdp: ans.sdp }));
        for (const cand of pendingRemoteCandidates) {
          await pc.addIceCandidate(new RTCIceCandidate(cand));
        }
        pendingRemoteCandidates = [];
        setVoiceStatus(t("voiceConnecting"), "live");
      } catch (err) {
        console.error("Answer error:", err);
      }
    });

    outgoingCandidatesRef = ref(db, `calls/${me.uid}/candidates/${targetUid}`);
    onChildAdded(outgoingCandidatesRef, async (snap) => {
      const cand = snap.val();
      if (!cand) return;
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
      } else {
        pendingRemoteCandidates.push(cand);
      }
    });
  } catch {
    setVoiceStatus(t("voiceNoMic"), "idle");
    cleanupPeerConnection();
  }
}

async function acceptIncomingCall() {
  const me = auth.currentUser;
  if (!me || !incomingCallData) return;

  const callerUid = incomingCallData.fromUid;
  const offerData = incomingCallData;
  activePeerUid = callerUid;
  acceptCallBtn.hidden = true;
  callBtn.disabled = true;
  hangupBtn.disabled = false;

  try {
    const stream = await ensureMicStream();
    pc = createPeerConnection(callerUid);
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: offerData.type,
      sdp: offerData.sdp
    }));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    await set(ref(db, `calls/${callerUid}/answer`), {
      fromUid: me.uid,
      sdp: answer.sdp,
      type: answer.type,
      time: Date.now()
    });

    for (const cand of pendingRemoteCandidates) {
      await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
    }
    pendingRemoteCandidates = [];

    remoteCandidatesRef = ref(db, `calls/${me.uid}/candidates/${callerUid}`);
    onChildAdded(remoteCandidatesRef, async (snap) => {
      const cand = snap.val();
      if (!cand) return;
      if (pc && pc.remoteDescription) {
        await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
      } else {
        pendingRemoteCandidates.push(cand);
      }
    });

    muteBtn.disabled = false;
    setVoiceStatus(`${t("voiceInCallWith")} ${offerData.fromNick || callerUid.slice(0, 6)}`, "live");
    await remove(ref(db, `calls/${me.uid}/offer`));
  } catch {
    setVoiceStatus(t("voiceAnswerErr"), "idle");
    cleanupPeerConnection();
  }
}

function subscribeIncomingCalls(uid) {
  if (callBoxRef) off(callBoxRef);
  callBoxRef = ref(db, `calls/${uid}/offer`);

  onValue(callBoxRef, (snap) => {
    const data = snap.val();
    if (!data || !data.fromUid || data.fromUid === uid) return;
    if (pc) return;

    incomingCallData = data;
    acceptCallBtn.hidden = false;
    hangupBtn.disabled = false;
    setVoiceStatus(`${t("voiceIncoming")}: ${data.fromNick || data.fromUid.slice(0, 6)}`, "ringing");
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
    throw new Error(t("payloadTooBig"));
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
    throw new Error(t("payloadTooBig"));
  }
  return dataUrl;
}

async function sendPayload(payload) {
  if (!isReady || !auth.currentUser || !lockedNick) return false;

  const cleanText = (payload.text || "").trim().replace(/\s+/g, " ");
  if (cleanText.length > MAX_TEXT_CHARS) {
    showChatNotice(t("msgTooLong"));
    return false;
  }

  const now = Date.now();
  if (now - lastSentAt < COOLDOWN_MS) {
    showChatNotice(t("waitCooldown"));
    return false;
  }

  const dedupeKey = payload.image ? `${payload.kind}:${payload.image.slice(0, 80)}` : cleanText.toLowerCase();
  if (dedupeKey && dedupeKey === lastSentText) {
    showChatNotice(t("noDuplicate"));
    return false;
  }

  const replyTo = activeReply ? { ...activeReply } : null;
  const messageObj = {
    uid: auth.currentUser.uid,
    user: lockedNick,
    text: cleanText,
    image: payload.image || null,
    kind: payload.kind || "text",
    replyTo,
    time: now
  };

  if (getByteSize(messageObj) > MAX_PAYLOAD_BYTES) {
    showChatNotice(t("payloadTooBig"));
    return false;
  }

  lastSentAt = now;
  lastSentText = dedupeKey;

  const roomRef = ref(db, `messages/${currentRoom}`);
  await push(roomRef, messageObj);
  clearReplyTarget();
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
      console.error(`Cleanup error ${room}:`, err);
    }
  }
}

applyTheme(localStorage.getItem("jinedev_theme") || "amoled");
applyLanguage(currentLang);

getRedirectResult(auth).catch((err) => {
  if (err && err.code) {
    gateErrorEl.textContent = err.message || t("authRedirectErr");
    gateErrorEl.hidden = false;
  }
});

googleLoginBtn.addEventListener("click", async () => {
  if (isSigningIn) return;
  isSigningIn = true;
  googleLoginBtn.disabled = true;
  gateErrorEl.hidden = true;

  try {
    if (isMobileBrowser()) {
      await signInWithRedirect(auth, provider);
      return;
    }
    await signInWithPopup(auth, provider);
  } catch (err) {
    const code = err && err.code ? err.code : "";
    if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request") {
      try {
        await signInWithRedirect(auth, provider);
        return;
      } catch (redirectErr) {
        gateErrorEl.textContent = redirectErr.message || t("authLoginErr");
        gateErrorEl.hidden = false;
      }
    } else {
      gateErrorEl.textContent = err.message || t("authLoginErr");
      gateErrorEl.hidden = false;
    }
  } finally {
    isSigningIn = false;
    googleLoginBtn.disabled = false;
  }
});

cancelReplyBtn.addEventListener("click", clearReplyTarget);

document.addEventListener("paste", async (e) => {
  if (!isReady || !e.clipboardData) return;
  const items = Array.from(e.clipboardData.items || []);
  const imgItem = items.find((it) => it.type && it.type.startsWith("image/"));
  if (!imgItem) return;

  const file = imgItem.getAsFile();
  if (!file) return;
  e.preventDefault();

  try {
    const caption = msgInputEl.value.trim().replace(/\s+/g, " ").slice(0, MAX_TEXT_CHARS);
    const dataUrl = await compressPhoto(file);
    const sent = await sendPayload({
      text: caption,
      image: dataUrl,
      kind: "image"
    });
    if (sent) msgInputEl.value = "";
  } catch (err) {
    showChatNotice(err.message || t("badScreenshot"));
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
    const caption = msgInputEl.value.trim().replace(/\s+/g, " ").slice(0, MAX_TEXT_CHARS);
    const dataUrl = await compressPhoto(file);
    const sent = await sendPayload({
      text: caption,
      image: dataUrl,
      kind: "image"
    });
    if (sent) msgInputEl.value = "";
  } catch (err) {
    showChatNotice(err.message || t("badImage"));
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

langBtns.forEach((btn) => {
  btn.addEventListener("click", () => applyLanguage(btn.dataset.langValue));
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
    authErrorEl.textContent = err.message || t("profileLoadErr");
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
    bioStatusEl.textContent = t("avatarUpdated");
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || t("avatarUpdateErr");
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
    bioStatusEl.textContent = t("avatarRemoved");
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || t("avatarRemoveErr");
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

profileCallBtn.addEventListener("click", () => {
  if (!activeProfileUid) return;
  voiceUidInput.value = activeProfileUid;
  profileModal.hidden = true;
  startCallTo(activeProfileUid);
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
    bioStatusEl.textContent = t("bioSaved");
    bioStatusEl.classList.add("is-ok");
    bioStatusEl.hidden = false;
  } catch (err) {
    authErrorEl.textContent = err.message || t("bioSaveErr");
    authErrorEl.hidden = false;
  } finally {
    saveBioBtn.disabled = false;
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await hangupCall(true);
    if (auth.currentUser) {
      await remove(ref(db, `presence/${auth.currentUser.uid}`)).catch(() => {});
    }
    await signOut(auth);
    accountModal.hidden = true;
  } catch (err) {
    authErrorEl.textContent = err.message || t("logoutErr");
    authErrorEl.hidden = false;
  }
});

voicePeerSelect.addEventListener("change", () => {
  if (voicePeerSelect.value) {
    voiceUidInput.value = voicePeerSelect.value;
  }
});

callBtn.addEventListener("click", () => {
  startCallTo(getTargetPeerUid());
});

acceptCallBtn.addEventListener("click", () => {
  acceptIncomingCall();
});

muteBtn.addEventListener("click", () => {
  if (!localStream) return;
  isMuted = !isMuted;
  localStream.getAudioTracks().forEach((tr) => {
    tr.enabled = !isMuted;
  });
  muteBtn.textContent = isMuted ? t("micOff") : t("micOn");
});

hangupBtn.addEventListener("click", () => {
  hangupCall(true);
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
    showChatNotice(t("msgTooShort"));
    return;
  }

  try {
    const sent = await sendPayload({ text, kind: "text" });
    if (sent) msgInputEl.value = "";
  } catch (err) {
    console.error("Send error:", err);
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
      if (typeof existing.bio !== "string") patch.bio = "";
      if (typeof existing.avatar !== "string") patch.avatar = "";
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
    subscribePresence(user.uid);
    subscribeIncomingCalls(user.uid);
    cleanupOldMessages(user);
  } else {
    isReady = false;
    lockedNick = "";
    cleanupDoneForUid = "";
    knownPeers.clear();
    onlineUsers.clear();
    profileCache.clear();
    avatarListeners.clear();
    clearReplyTarget();
    if (presenceListRef) {
      off(presenceListRef);
      presenceListRef = null;
    }
    if (callBoxRef) {
      off(callBoxRef);
      callBoxRef = null;
    }
    cleanupPeerConnection();
    if (currentQuery) {
      off(currentQuery);
      currentQuery = null;
    }
    messagesEl.innerHTML = "";
    appShell.hidden = true;
    authGate.hidden = false;
  }
});
