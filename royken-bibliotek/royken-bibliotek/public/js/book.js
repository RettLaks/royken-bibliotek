// book.js – bokdetaljside
import { db } from "./firebase-config.js";
import { initAuth, currentUser, currentUserData, renderStars, formatDate, showToast } from "./utils.js";
import {
  doc, getDoc, collection, getDocs, addDoc, deleteDoc,
  updateDoc, serverTimestamp, query, orderBy, runTransaction, increment
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const params = new URLSearchParams(location.search);
const bookId = params.get("id");
let bookData = null;
let reportTarget = null; // { type, id }

if (!bookId) window.location.href = "../index.html";

initAuth(async () => {
  await loadBook();
  await loadReviews();
});

// ── Load book ──────────────────────────────────────────────────────────
async function loadBook() {
  const snap = await getDoc(doc(db, "books", bookId));
  if (!snap.exists()) { window.location.href = "../index.html"; return; }
  bookData = { id: snap.id, ...snap.data() };
  renderHero(bookData);
}

function renderHero(b) {
  const avg = b.averageRating ? b.averageRating.toFixed(1) : "–";
  const count = b.reviewCount || 0;
  const isAdmin = currentUserData?.role === "admin";
  const isOwner = currentUser?.uid === b.addedBy;

  const cover = b.coverUrl
    ? `<img src="${esc(b.coverUrl)}" alt="${esc(b.title)}" style="width:100%;border-radius:var(--radius-lg)" />`
    : `<div class="placeholder">📖</div>`;

  document.getElementById("book-hero-content").innerHTML = `
    <div class="book-detail-cover">${cover}</div>
    <div class="book-detail-meta">
      <span class="book-detail-category">${esc(b.category || "")}</span>
      <h1 class="book-detail-title">${esc(b.title)}</h1>
      <p class="book-detail-author">av ${esc(b.author)}</p>
      <div class="book-detail-rating">
        ${renderStars(b.averageRating || 0)}
        <span>${avg} / 5 &nbsp;(${count} anmeldelse${count === 1 ? "" : "r"})</span>
      </div>
      <p class="book-detail-added">Lagt inn av <strong>${esc(b.addedByName || "ukjent")}</strong></p>
      ${b.isbn ? `<p style="font-size:.8rem;color:var(--muted)">ISBN: ${esc(b.isbn)}</p>` : ""}
      <div class="book-detail-actions">
        ${currentUser ? `<button class="btn-ghost report-btn" data-type="book" data-id="${bookId}">🚩 Rapporter bok</button>` : ""}
        ${(isAdmin || isOwner) ? `<button class="btn-danger" id="delete-book-btn">Slett bok</button>` : ""}
      </div>
    </div>`;

  document.getElementById("book-description-box").innerHTML =
    `<p class="book-description">${esc(b.description)}</p>`;

  document.title = `${b.title} – Røyken Bibliotek`;

  // Slett bok
  document.getElementById("delete-book-btn")?.addEventListener("click", async () => {
    if (!confirm("Er du sikker på at du vil slette denne boken?")) return;
    await deleteDoc(doc(db, "books", bookId));
    showToast("Bok slettet.");
    setTimeout(() => window.location.href = "../index.html", 800);
  });

  // Rapporter bok
  document.querySelector(`[data-type="book"][data-id="${bookId}"]`)
    ?.addEventListener("click", () => openReportModal("book", bookId));
}

// ── Load reviews ───────────────────────────────────────────────────────
async function loadReviews() {
  const listEl = document.getElementById("reviews-list");
  const q = query(collection(db, "books", bookId, "reviews"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  const reviews = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  // Write review area
  const writeArea = document.getElementById("write-review-area");
  const userReview = currentUser ? reviews.find(r => r.userId === currentUser.uid) : null;
  if (currentUser && !userReview) {
    writeArea.innerHTML = writeReviewHTML();
    initWriteReview();
  } else if (!currentUser) {
    writeArea.innerHTML = `<p style="margin-bottom:1.5rem;color:var(--muted)"><a href="login.html" style="color:var(--gold);font-weight:700">Logg inn</a> for å skrive en anmeldelse.</p>`;
  }

  const heading = document.getElementById("reviews-heading");
  heading.textContent = `Anmeldelser (${reviews.length})`;

  if (reviews.length === 0) {
    listEl.innerHTML = `<p style="color:var(--muted)">Ingen anmeldelser ennå. Bli den første!</p>`;
    return;
  }

  listEl.innerHTML = reviews.map(r => reviewCardHTML(r)).join("");

  // Attach vote & report listeners
  listEl.querySelectorAll(".vote-btn").forEach(btn => {
    btn.addEventListener("click", () => handleVote(btn.dataset.reviewId, btn.dataset.dir));
  });
  listEl.querySelectorAll(".report-btn[data-type='review']").forEach(btn => {
    btn.addEventListener("click", () => openReportModal("review", btn.dataset.id, btn.dataset.bookId));
  });
  listEl.querySelectorAll(".delete-review-btn").forEach(btn => {
    btn.addEventListener("click", () => handleDeleteReview(btn.dataset.id));
  });
}

function reviewCardHTML(r) {
  const isAdmin = currentUserData?.role === "admin";
  const isOwner = currentUser?.uid === r.userId;
  const userVote = currentUser ? (r.voters?.[currentUser.uid] || null) : null;

  return `
    <div class="review-card" id="review-${r.id}">
      <div class="review-header">
        <div>
          <span class="review-user">${esc(r.userName)}</span>
          &nbsp;${renderStars(r.rating)}
        </div>
        <span class="review-date">${formatDate(r.createdAt)}</span>
      </div>
      <p class="review-text">${esc(r.text)}</p>
      <div class="review-actions">
        ${currentUser ? `
          <button class="vote-btn ${userVote === "up" ? "voted-up" : ""}" data-review-id="${r.id}" data-dir="up">
            👍 ${r.thumbsUp || 0}
          </button>
          <button class="vote-btn ${userVote === "down" ? "voted-down" : ""}" data-review-id="${r.id}" data-dir="down">
            👎 ${r.thumbsDown || 0}
          </button>
          <button class="report-btn" data-type="review" data-id="${r.id}" data-book-id="${bookId}">🚩 Rapporter</button>
        ` : `
          <span style="font-size:.8rem;color:var(--muted)">👍 ${r.thumbsUp || 0} &nbsp; 👎 ${r.thumbsDown || 0}</span>
        `}
        ${(isAdmin || isOwner) ? `<button class="delete-review-btn delete-btn" data-id="${r.id}">🗑 Slett</button>` : ""}
      </div>
    </div>`;
}

// ── Write review ───────────────────────────────────────────────────────
function writeReviewHTML() {
  return `
    <div class="write-review-box">
      <h3>Skriv din anmeldelse</h3>
      <div class="form-group">
        <label>Vurdering</label>
        <div class="star-rating" id="star-input">
          ${[1,2,3,4,5].map(i => `<span data-val="${i}">★</span>`).join("")}
        </div>
        <input type="hidden" id="rating-val" value="0" />
      </div>
      <div class="form-group">
        <textarea id="review-text" placeholder="Del dine tanker om boken…" rows="4"></textarea>
      </div>
      <div id="review-error" class="form-error"></div>
      <button class="btn-forest" id="submit-review-btn">Publiser anmeldelse</button>
    </div>`;
}

function initWriteReview() {
  const stars = document.querySelectorAll("#star-input span");
  stars.forEach(s => {
    s.addEventListener("click", () => {
      document.getElementById("rating-val").value = s.dataset.val;
      stars.forEach(x => x.classList.toggle("active", x.dataset.val <= s.dataset.val));
    });
    s.addEventListener("mouseover", () => {
      stars.forEach(x => x.classList.toggle("active", x.dataset.val <= s.dataset.val));
    });
  });
  document.getElementById("star-input")?.addEventListener("mouseleave", () => {
    const cur = document.getElementById("rating-val").value;
    stars.forEach(x => x.classList.toggle("active", x.dataset.val <= cur));
  });

  document.getElementById("submit-review-btn")?.addEventListener("click", async () => {
    const rating = parseInt(document.getElementById("rating-val").value);
    const text   = document.getElementById("review-text").value.trim();
    const errEl  = document.getElementById("review-error");
    errEl.textContent = "";

    if (!rating) { errEl.textContent = "Velg antall stjerner."; return; }
    if (!text)   { errEl.textContent = "Skriv litt om boken."; return; }

    const btn = document.getElementById("submit-review-btn");
    btn.disabled = true; btn.textContent = "Publiserer…";

    try {
      await addDoc(collection(db, "books", bookId, "reviews"), {
        userId: currentUser.uid,
        userName: currentUserData?.displayName || currentUser.email.split("@")[0],
        rating, text,
        createdAt: serverTimestamp(),
        thumbsUp: 0, thumbsDown: 0, voters: {}
      });

      // Update average rating
      await recalcRating();
      showToast("Anmeldelse publisert! 🎉");
      await loadReviews();
    } catch (e) {
      errEl.textContent = "Noe gikk galt. Prøv igjen.";
      btn.disabled = false; btn.textContent = "Publiser anmeldelse";
    }
  });
}

// ── Recalc rating ──────────────────────────────────────────────────────
async function recalcRating() {
  const snap = await getDocs(collection(db, "books", bookId, "reviews"));
  const reviews = snap.docs.map(d => d.data());
  const count = reviews.length;
  const avg = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  await updateDoc(doc(db, "books", bookId), {
    averageRating: Math.round(avg * 10) / 10,
    reviewCount: count
  });
}

// ── Voting ─────────────────────────────────────────────────────────────
async function handleVote(reviewId, dir) {
  if (!currentUser) { showToast("Logg inn for å stemme.", "error"); return; }
  const ref = doc(db, "books", bookId, "reviews", reviewId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data();
      const voters = data.voters || {};
      const prev = voters[currentUser.uid];

      if (prev === dir) {
        // Toggle off
        voters[currentUser.uid] = null;
        const upDelta   = dir === "up"   ? -1 : 0;
        const downDelta = dir === "down" ? -1 : 0;
        tx.update(ref, {
          thumbsUp:   (data.thumbsUp   || 0) + upDelta,
          thumbsDown: (data.thumbsDown || 0) + downDelta,
          voters
        });
      } else {
        const removeOld = prev ? (prev === "up" ? { thumbsUp: (data.thumbsUp || 0) - 1 } : { thumbsDown: (data.thumbsDown || 0) - 1 }) : {};
        const addNew    = dir === "up" ? { thumbsUp: (data.thumbsUp || 0) - (prev === "up" ? 1 : 0) + (prev !== "up" ? 1 : 0) } : { thumbsDown: (data.thumbsDown || 0) - (prev === "down" ? 1 : 0) + (prev !== "down" ? 1 : 0) };
        voters[currentUser.uid] = dir;

        let up   = data.thumbsUp   || 0;
        let down = data.thumbsDown || 0;
        if (prev === "up")   up--;
        if (prev === "down") down--;
        if (dir  === "up")   up++;
        if (dir  === "down") down++;

        tx.update(ref, { thumbsUp: up, thumbsDown: down, voters });
      }
    });
    await loadReviews();
  } catch (e) { console.error(e); showToast("Klarte ikke registrere stemme.", "error"); }
}

// ── Delete review ──────────────────────────────────────────────────────
async function handleDeleteReview(reviewId) {
  if (!confirm("Slette denne anmeldelsen?")) return;
  await deleteDoc(doc(db, "books", bookId, "reviews", reviewId));
  await recalcRating();
  showToast("Anmeldelse slettet.");
  await loadReviews();
}

// ── Report modal ───────────────────────────────────────────────────────
function openReportModal(type, id, bid) {
  if (!currentUser) { showToast("Logg inn for å rapportere.", "error"); return; }
  reportTarget = { type, id, bookId: bid || bookId };
  document.getElementById("report-reason").value = "";
  document.getElementById("report-modal").classList.remove("hidden");
}

document.getElementById("report-cancel")?.addEventListener("click", () => {
  document.getElementById("report-modal").classList.add("hidden");
});

document.getElementById("report-submit")?.addEventListener("click", async () => {
  const reason = document.getElementById("report-reason").value.trim();
  if (!reason) { showToast("Skriv en begrunnelse.", "error"); return; }

  await addDoc(collection(db, "reports"), {
    reportedBy: currentUser.uid,
    targetType: reportTarget.type,
    targetId: reportTarget.id,
    bookId: reportTarget.bookId,
    reason,
    createdAt: serverTimestamp(),
    status: "pending",
    resolvedBy: null
  });

  document.getElementById("report-modal").classList.add("hidden");
  showToast("Rapport sendt til administrator. Takk!");
});

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
