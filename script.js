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
  onValue,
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

const replyBarEl = document.getElementById("reply-bar");
const replyBarTitleEl = document.getElementById("reply-bar-title");
const replyBarSnippetEl = document.getElementById("reply-bar-snippet");
const cancelReplyBtn = document.getElementById("cancel-reply-btn");

const attachPreviewEl = document.getElementById("attach-preview");
const attachPreviewImgEl = document.getElementById("attach-preview-img");
const attachPreviewLabelEl = document.getElementById("attach-preview-label");
const clearAttachBtn = document.getElementById("clear-attach-btn");

const gifModal = document.getElementById("gif-modal");
const closeGifBtn = document.getElementById("close-gif-btn");
const gifSearchForm = document.getElementById("gif-search-form");
const gifQueryInput = document.getElementById("gif-query-input");
const gifStatusEl = document.getElementById("gif-status");
const gifResultsEl = document.getElementById("gif-results");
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
const COOLDOWN_MS = 2000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_IMAGE_CHARS = 350000;
const MAX_AVATAR_CHARS = 160000;
const ADMIN_UIDS = new Set(["ВАШ_FIREBASE_UID"]);
const GIPHY_API_KEY = "";
const RTC_CONFIG = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
};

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
let pendingAttachment = null;
const profileCache = new Map();
const avatarListeners = new Map();
const knownPeers = new Map();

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
    img.alt = nick || "Аватар";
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

function registerPeer(uid, nick) {
  if (!uid || !auth.currentUser || uid === auth.currentUser.uid) return;
  if (knownPeers.get(uid) === nick) return;
  knownPeers.set(uid, nick || uid);

  const selected = voicePeerSelect.value;
  voicePeerSelect.innerHTML = '<option value="">Выбрать из чата...</option>';
  knownPeers.forEach((peerNick, peerUid) => {
    const opt = document.createElement("option");
    opt.value = peerUid;
    opt.textContent = `${peerNick} (${peerUid.slice(0, 6)})`;
    voicePeerSelect.appendChild(opt);
  });
  if (selected && knownPeers.has(selected)) {
    voicePeerSelect.value = selected;
  }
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
  const snippet = (data.text && data.text.trim()) || (data.kind === "gif" ? "[GIF]" : data.image ? "[Фото]" : "");
  activeReply = {
    id: msgId || "",
    user: data.user || "user",
    text: snippet.slice(0, 120)
  };
  replyBarTitleEl.textContent = `В ответ ${activeReply.user}`;
  replyBarSnippetEl.textContent = activeReply.text;
  replyBarEl.hidden = false;
  msgInputEl.focus();
}

function clearReplyTarget() {
  activeReply = null;
  replyBarEl.hidden = true;
}

function setAttachment(image, kind, label) {
  pendingAttachment = { image, kind, label };
  attachPreviewImgEl.src = image;
  attachPreviewLabelEl.textContent = label;
  attachPreviewEl.hidden = false;
}

function clearAttachment() {
  pendingAttachment = null;
  attachPreviewImgEl.removeAttribute("src");
  attachPreviewLabelEl.textContent = "";
  attachPreviewEl.hidden = true;
}

async function openProfile(uid, fallbackNick) {
  if (!uid) return;
  activeProfileUid = uid;
  const startNick = fallbackNick || "user";
  setAvatarElement(profileAvatarLabel, "", startNick);
  profileNickLabel.textContent = startNick;
  profileBioLabel.textContent = "Загрузка...";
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

function renderMessage(data, msgId = "") {
  if (!data) return;
  const hasText = typeof data.text === "string" && data.text.length > 0;
  const hasImage = isSafeMediaUrl(data.image);
  if (!hasText && !hasImage) return;

  registerPeer(data.uid, data.user);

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

  const metaRight = document.createElement("div");
  metaRight.className = "message-meta-right";

  const replyBtn = document.createElement("button");
  replyBtn.type = "button";
  replyBtn.className = "reply-btn";
  replyBtn.textContent = "Ответить";
  replyBtn.addEventListener("click", () => setReplyTarget(msgId, data));

  const timeSpan = document.createElement("span");
  if (data.time) {
    timeSpan.textContent = new Date(data.time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  metaRight.appendChild(replyBtn);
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
  clearReplyTarget();

  const roomRef = ref(db, `messages/${room}`);
  currentQuery = query(roomRef, limitToLast(100));

  onChildAdded(currentQuery, (snapshot) => {
    renderMessage(snapshot.val(), snapshot.key);
  });
}

async function ensureMicStream() {
  if (localStream) return localStream;
  localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  isMuted = false;
  muteBtn.textContent = "Мик: вкл";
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
    localStream.getTracks().forEach((t) => t.stop());
    localStream = null;
  }
  remoteAudioEl.srcObject = null;
  isMuted = false;
  activePeerUid = "";
  incomingCallData = null;

  callBtn.disabled = false;
  acceptCallBtn.hidden = true;
  muteBtn.disabled = true;
  muteBtn.textContent = "Мик: вкл";
  hangupBtn.disabled = true;
  setVoiceStatus("Офлайн", "idle");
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
      setVoiceStatus("В звонке", "live");
    } else if (conn.connectionState === "disconnected" || conn.connectionState === "failed") {
      hangupCall(false);
    }
  };

  return conn;
}

async function startCallTo(targetUid) {
  const me = auth.currentUser;
  if (!me || !targetUid || targetUid === me.uid) {
    setVoiceStatus("Выбери другой UID", "idle");
    return;
  }

  await hangupCall(false);
  activePeerUid = targetUid;
  callBtn.disabled = true;
  hangupBtn.disabled = false;
  setVoiceStatus("Запрос микрофона...", "ringing");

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
    setVoiceStatus("Звоним...", "ringing");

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
        setVoiceStatus("Соединение...", "live");
      } catch (err) {
        console.error("Ошибка answer:", err);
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
  } catch (err) {
    setVoiceStatus("Нет доступа к мику", "idle");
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
    setVoiceStatus(`В звонке с ${offerData.fromNick || callerUid.slice(0, 6)}`, "live");
    await remove(ref(db, `calls/${me.uid}/offer`));
  } catch (err) {
    setVoiceStatus("Ошибка ответа", "idle");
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
    setVoiceStatus(`Входящий: ${data.fromNick || data.fromUid.slice(0, 6)}`, "ringing");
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

  const replyTo = activeReply ? { ...activeReply } : null;
  const roomRef = ref(db, `messages/${currentRoom}`);
  await push(roomRef, {
    uid: auth.currentUser.uid,
    user: lockedNick,
    text: payload.text || "",
    image: payload.image || null,
    kind: payload.kind || "text",
    replyTo,
    time: now
  });
  clearReplyTarget();
  return true;
}

async function searchGifs(q) {
  gifResultsEl.innerHTML = "";
  if (!GIPHY_API_KEY) {
    gifStatusEl.textContent = "Ключ Giphy не задан — вставь прямую https-ссылку ниже.";
    return;
  }
  gifStatusEl.textContent = "Ищем...";
  const endpoint = q
    ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY_API_KEY)}&q=${encodeURIComponent(q)}&limit=12&rating=pg-13`
    : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(GIPHY_API_KEY)}&limit=12&rating=pg-13`;

  try {
    const res = await fetch(endpoint);
    const json = await res.json();
    const list = Array.isArray(json.data) ? json.data : [];
    gifStatusEl.textContent = list.length ? "" : "Ничего не найдено.";

    list.forEach((item) => {
      const previewUrl = item?.images?.fixed_height_small?.url || item?.images?.fixed_height?.url;
      const sendUrl = item?.images?.downsized_medium?.url || previewUrl;
      if (!isSafeMediaUrl(sendUrl)) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gif-tile";
      const img = document.createElement("img");
      img.src = previewUrl || sendUrl;
      img.loading = "lazy";
      img.alt = item.title || "GIF";
      btn.appendChild(img);

      btn.addEventListener("click", async () => {
        const caption = msgInputEl.value.trim().replace(/\s+/g, " ").slice(0, 500);
        const sent = await sendPayload({ text: caption, image: sendUrl, kind: "gif" });
        if (sent) {
          msgInputEl.value = "";
          gifModal.hidden = true;
        }
      });
      gifResultsEl.appendChild(btn);
    });
  } catch {
    gifStatusEl.textContent = "Не удалось загрузить GIF — используй ссылку ниже.";
  }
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

getRedirectResult(auth).catch((err) => {
  if (err && err.code) {
    gateErrorEl.textContent = err.message || "Ошибка возврата после входа через Google";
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
        gateErrorEl.textContent = redirectErr.message || "Ошибка входа через Google";
        gateErrorEl.hidden = false;
      }
    } else {
      gateErrorEl.textContent = err.message || "Ошибка входа через Google";
      gateErrorEl.hidden = false;
    }
  } finally {
    isSigningIn = false;
    googleLoginBtn.disabled = false;
  }
});

cancelReplyBtn.addEventListener("click", clearReplyTarget);
clearAttachBtn.addEventListener("click", clearAttachment);

document.addEventListener("paste", async (e) => {
  if (!isReady || !e.clipboardData) return;
  const items = Array.from(e.clipboardData.items || []);
  const imgItem = items.find((it) => it.type && it.type.startsWith("image/"));
  if (!imgItem) return;

  const file = imgItem.getAsFile();
  if (!file) return;
  e.preventDefault();

  try {
    const dataUrl = await compressPhoto(file);
    setAttachment(dataUrl, "image", "Скриншот из буфера");
  } catch (err) {
    showChatNotice(err.message || "Не удалось сжать скриншот");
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
    const dataUrl = await compressPhoto(file);
    setAttachment(dataUrl, "image", file.name || "Фото");
  } catch (err) {
    showChatNotice(err.message || "Не удалось подготовить фото");
  }
});

gifBtn.addEventListener("click", () => {
  if (!isReady) return;
  gifModal.hidden = false;
  gifQueryInput.focus();
  searchGifs(gifQueryInput.value.trim());
});

closeGifBtn.addEventListener("click", () => {
  gifModal.hidden = true;
});

gifModal.addEventListener("click", (e) => {
  if (e.target === gifModal) gifModal.hidden = true;
});

gifSearchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  searchGifs(gifQueryInput.value.trim());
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
      clearAttachment();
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
    await hangupCall(true);
    await signOut(auth);
    accountModal.hidden = true;
  } catch (err) {
    authErrorEl.textContent = err.message || "Ошибка выхода";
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
  localStream.getAudioTracks().forEach((t) => {
    t.enabled = !isMuted;
  });
  muteBtn.textContent = isMuted ? "Мик: выкл" : "Мик: вкл";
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

  if (pendingAttachment) {
    try {
      const sent = await sendPayload({
        text,
        image: pendingAttachment.image,
        kind: pendingAttachment.kind
      });
      if (sent) {
        msgInputEl.value = "";
        clearAttachment();
      }
    } catch (err) {
      console.error("Ошибка отправки вложения:", err);
    }
    return;
  }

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
    subscribeIncomingCalls(user.uid);
    cleanupOldMessages(user);
  } else {
    isReady = false;
    lockedNick = "";
    cleanupDoneForUid = "";
    knownPeers.clear();
    profileCache.clear();
    avatarListeners.clear();
    clearReplyTarget();
    clearAttachment();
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
