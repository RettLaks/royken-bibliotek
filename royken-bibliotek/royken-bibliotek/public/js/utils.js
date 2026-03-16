// utils.js – shared helpers used across all pages
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

export let currentUser = null;
export let currentUserData = null;

// ── Auth listener ──────────────────────────────────────────────────────
export function initAuth(callback) {
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (user) {
      const snap = await getDoc(doc(db, "users", user.uid));
      currentUserData = snap.exists() ? snap.data() : { role: "user" };
    } else {
      currentUserData = null;
    }
    updateNav();
    if (callback) callback(user, currentUserData);
  });
}

// ── Nav update ─────────────────────────────────────────────────────────
function updateNav() {
  const navLogin  = document.getElementById("nav-login");
  const navUser   = document.getElementById("nav-user");
  const navAdd    = document.getElementById("nav-add");
  const navAdmin  = document.getElementById("nav-admin");
  const navUsername = document.getElementById("nav-username");

  if (currentUser) {
    if (navLogin)  navLogin.style.display  = "none";
    if (navUser)   navUser.style.display   = "flex";
    if (navAdd)    navAdd.style.display    = "inline-flex";
    if (navUsername) navUsername.textContent = currentUserData?.displayName || currentUser.email.split("@")[0];
    if (navAdmin && currentUserData?.role === "admin") navAdmin.style.display = "inline";
  } else {
    if (navLogin)  navLogin.style.display  = "";
    if (navUser)   navUser.style.display   = "none";
    if (navAdd)    navAdd.style.display    = "none";
    if (navAdmin)  navAdmin.style.display  = "none";
  }

  const logoutBtn = document.getElementById("btn-logout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await signOut(auth);
      window.location.href = "/index.html";
    });
  }
}

// ── Hamburger ──────────────────────────────────────────────────────────
const ham = document.getElementById("hamburger");
const navLinks = document.querySelector(".nav-links");
if (ham && navLinks) {
  ham.addEventListener("click", () => navLinks.classList.toggle("open"));
}

// ── Toast ──────────────────────────────────────────────────────────────
let toastTimer;
export function showToast(msg, type = "success") {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
}

// ── Stars renderer ─────────────────────────────────────────────────────
export function renderStars(rating, max = 5) {
  let s = "";
  for (let i = 1; i <= max; i++) {
    s += i <= Math.round(rating)
      ? `<span>★</span>`
      : `<span class="empty">★</span>`;
  }
  return `<span class="stars">${s}</span>`;
}

// ── Date formatter ─────────────────────────────────────────────────────
export function formatDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString("nb-NO", { day: "numeric", month: "long", year: "numeric" });
}

// ── Guard: redirect if not logged in ──────────────────────────────────
export function requireLogin() {
  if (!currentUser) window.location.href = "/pages/login.html";
}

// ── Guard: redirect if not admin ──────────────────────────────────────
export function requireAdmin() {
  if (!currentUser || currentUserData?.role !== "admin") {
    window.location.href = "/index.html";
  }
}
