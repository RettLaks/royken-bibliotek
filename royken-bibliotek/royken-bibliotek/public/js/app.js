// app.js – Forsiden: bokgalleri, søk, filter
import { db } from "./firebase-config.js";
import { initAuth, renderStars, formatDate } from "./utils.js";
import {
  collection, getDocs, query, orderBy, where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let allBooks = [];
let activeCategory = "Alle";
let searchTerm = "";

initAuth(() => loadBooks());

async function loadBooks() {
  const grid = document.getElementById("books-grid");
  grid.innerHTML = `<div class="loading-state">Laster bøker…</div>`;
  try {
    const q = query(collection(db, "books"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    allBooks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    renderBooks();
  } catch (e) {
    grid.innerHTML = `<div class="loading-state">Kunne ikke laste bøker. Sjekk Firebase-konfig.</div>`;
    console.error(e);
  }
}

function renderBooks() {
  const grid = document.getElementById("books-grid");
  const noRes = document.getElementById("no-results");

  let books = allBooks;

  if (activeCategory !== "Alle") {
    books = books.filter(b => b.category === activeCategory);
  }
  if (searchTerm) {
    const s = searchTerm.toLowerCase();
    books = books.filter(b =>
      b.title?.toLowerCase().includes(s) ||
      b.author?.toLowerCase().includes(s)
    );
  }

  if (books.length === 0) {
    grid.innerHTML = "";
    noRes.style.display = "block";
    return;
  }
  noRes.style.display = "none";

  grid.innerHTML = books.map(b => bookCardHTML(b)).join("");

  grid.querySelectorAll(".book-card").forEach(card => {
    card.addEventListener("click", () => {
      window.location.href = `/pages/book.html?id=${card.dataset.id}`;
    });
  });
}

function bookCardHTML(b) {
  const avg = b.averageRating ? b.averageRating.toFixed(1) : "–";
  const count = b.reviewCount || 0;
  const cover = b.coverUrl
    ? `<img class="book-cover" src="${escapeAttr(b.coverUrl)}" alt="${escapeAttr(b.title)}" loading="lazy" />`
    : `<div class="book-cover-placeholder">📖</div>`;

  return `
    <article class="book-card" data-id="${b.id}">
      ${cover}
      <div class="book-info">
        <span class="book-category">${escape(b.category || "")}</span>
        <h3 class="book-title">${escape(b.title)}</h3>
        <p class="book-author">${escape(b.author)}</p>
        <div class="book-meta">
          ${renderStars(b.averageRating || 0)}
          <span class="review-count">${avg} (${count})</span>
        </div>
        <p class="book-added-by">Lagt inn av ${escape(b.addedByName || "ukjent")}</p>
      </div>
    </article>`;
}

function escape(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function escapeAttr(s) { return escape(s); }

// ── Filters ────────────────────────────────────────────────────────────
document.getElementById("filter-chips")?.addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  activeCategory = chip.dataset.cat;
  renderBooks();
});

// ── Search ─────────────────────────────────────────────────────────────
document.getElementById("search-btn")?.addEventListener("click", () => {
  searchTerm = document.getElementById("search-input").value.trim();
  renderBooks();
});
document.getElementById("search-input")?.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    searchTerm = e.target.value.trim();
    renderBooks();
  }
});
