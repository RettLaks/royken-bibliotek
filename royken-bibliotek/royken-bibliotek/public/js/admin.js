// admin.js
import { db } from "./firebase-config.js";
import { initAuth, currentUser, currentUserData, formatDate, showToast } from "./utils.js";
import {
  collection, getDocs, doc, getDoc, updateDoc, deleteDoc,
  query, orderBy, where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

initAuth(async (user, userData) => {
  if (!user || userData?.role !== "admin") {
    showToast("Ingen tilgang. Kun for administratorer.", "error");
    setTimeout(() => window.location.href = "../index.html", 1500);
    return;
  }
  await loadReports();
  setupTabs();
});

// ── Tabs ───────────────────────────────────────────────────────────────
function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-content").forEach(t => t.style.display = "none");
      const tab = btn.dataset.tab;
      document.getElementById(`tab-${tab}`).style.display = "block";
      if (tab === "books") await loadAdminBooks();
      if (tab === "users") await loadAdminUsers();
    });
  });

  document.getElementById("show-resolved")?.addEventListener("change", loadReports);
}

// ── Reports ────────────────────────────────────────────────────────────
async function loadReports() {
  const listEl    = document.getElementById("reports-list");
  const countEl   = document.getElementById("reports-count");
  const showAll   = document.getElementById("show-resolved")?.checked;
  listEl.innerHTML = `<div class="loading-state">Laster…</div>`;

  const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  let reports = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  if (!showAll) reports = reports.filter(r => r.status === "pending");

  countEl.textContent = `${reports.length} rapport${reports.length !== 1 ? "er" : ""}`;

  if (reports.length === 0) {
    listEl.innerHTML = `<p style="color:var(--muted);padding:2rem 0">Ingen ubehandlede rapporter 🎉</p>`;
    return;
  }

  listEl.innerHTML = reports.map(r => reportCardHTML(r)).join("");

  listEl.querySelectorAll(".resolve-btn").forEach(btn => {
    btn.addEventListener("click", () => resolveReport(btn.dataset.id));
  });
  listEl.querySelectorAll(".delete-content-btn").forEach(btn => {
    btn.addEventListener("click", () => deleteReportedContent(btn.dataset.reportId, btn.dataset.type, btn.dataset.targetId, btn.dataset.bookId));
  });
  listEl.querySelectorAll(".view-book-btn").forEach(btn => {
    btn.addEventListener("click", () => window.open(`book.html?id=${btn.dataset.bookId}`, "_blank"));
  });
}

function reportCardHTML(r) {
  return `
    <div class="report-card">
      <div class="report-meta">
        <span class="badge ${r.status === "pending" ? "badge-pending" : "badge-resolved"}">
          ${r.status === "pending" ? "Ubehandlet" : "Behandlet"}
        </span>
        &nbsp;
        Type: <strong>${r.targetType === "book" ? "Bok" : "Anmeldelse"}</strong>
        &nbsp;|&nbsp; Rapportert: ${formatDate(r.createdAt)}
        &nbsp;|&nbsp; Av bruker-ID: ${esc(r.reportedBy?.substring(0,8))}…
      </div>
      <p class="report-reason">«${esc(r.reason)}»</p>
      <div class="report-actions">
        <button class="btn-outline view-book-btn" data-book-id="${esc(r.bookId)}" style="font-size:.8rem;padding:.3rem .8rem">
          👁 Vis bok
        </button>
        ${r.status === "pending" ? `
          <button class="btn-forest resolve-btn" data-id="${r.id}" style="font-size:.8rem;padding:.3rem .8rem">
            ✓ Merk som behandlet
          </button>
          <button class="btn-danger delete-content-btn"
            data-report-id="${r.id}"
            data-type="${r.targetType}"
            data-target-id="${r.targetId}"
            data-book-id="${r.bookId}"
            style="font-size:.8rem;padding:.3rem .8rem">
            🗑 Slett innhold
          </button>
        ` : ""}
      </div>
    </div>`;
}

async function resolveReport(reportId) {
  await updateDoc(doc(db, "reports", reportId), { status: "resolved", resolvedBy: currentUser.uid });
  showToast("Rapport markert som behandlet.");
  await loadReports();
}

async function deleteReportedContent(reportId, type, targetId, bookId) {
  if (!confirm("Slette innholdet permanent?")) return;
  try {
    if (type === "book") {
      await deleteDoc(doc(db, "books", targetId));
    } else if (type === "review") {
      await deleteDoc(doc(db, "books", bookId, "reviews", targetId));
    }
    await updateDoc(doc(db, "reports", reportId), { status: "resolved", resolvedBy: currentUser.uid });
    showToast("Innhold slettet og rapport lukket.");
    await loadReports();
  } catch (e) { showToast("Sletting feilet. Sjekk konsollen.", "error"); console.error(e); }
}

// ── Admin books list ───────────────────────────────────────────────────
async function loadAdminBooks() {
  const el = document.getElementById("admin-books-list");
  el.innerHTML = `<div class="loading-state">Laster…</div>`;
  const snap = await getDocs(query(collection(db, "books"), orderBy("createdAt", "desc")));
  const books = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  if (!books.length) { el.innerHTML = "<p style='color:var(--muted)'>Ingen bøker registrert.</p>"; return; }

  el.innerHTML = `
    <table style="width:100%;border-collapse:collapse;font-size:.88rem">
      <thead>
        <tr style="border-bottom:2px solid var(--border);text-align:left">
          <th style="padding:.6rem">Tittel</th>
          <th style="padding:.6rem">Forfatter</th>
          <th style="padding:.6rem">Kategori</th>
          <th style="padding:.6rem">Vurdering</th>
          <th style="padding:.6rem">Handlinger</th>
        </tr>
      </thead>
      <tbody>
        ${books.map(b => `
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:.6rem"><a href="book.html?id=${b.id}" target="_blank" style="color:var(--gold);font-weight:700">${esc(b.title)}</a></td>
            <td style="padding:.6rem">${esc(b.author)}</td>
            <td style="padding:.6rem">${esc(b.category)}</td>
            <td style="padding:.6rem">${b.averageRating?.toFixed(1) || "–"} ★</td>
            <td style="padding:.6rem">
              <button class="btn-danger admin-del-book" data-id="${b.id}" style="font-size:.78rem;padding:.25rem .7rem">Slett</button>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>`;

  el.querySelectorAll(".admin-del-book").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Slette boken?")) return;
      await deleteDoc(doc(db, "books", btn.dataset.id));
      showToast("Bok slettet.");
      await loadAdminBooks();
    });
  });
}

// ── Admin users list ───────────────────────────────────────────────────
async function loadAdminUsers() {
  const el = document.getElementById("admin-users-list");
  el.innerHTML = `<div class="loading-state">Laster…</div>`;
  const snap = await getDocs(collection(db, "users"));
  const users = snap.docs.map(d => ({ id: d.id, ...d.data() }));

  el.innerHTML = `
    <table style="width:100%;border-collapse:collapse;font-size:.88rem">
      <thead>
        <tr style="border-bottom:2px solid var(--border);text-align:left">
          <th style="padding:.6rem">Navn</th>
          <th style="padding:.6rem">E-post</th>
          <th style="padding:.6rem">Rolle</th>
          <th style="padding:.6rem">Handlinger</th>
        </tr>
      </thead>
      <tbody>
        ${users.map(u => `
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:.6rem">${esc(u.displayName || "–")}</td>
            <td style="padding:.6rem">${esc(u.email)}</td>
            <td style="padding:.6rem">
              <span class="badge ${u.role === "admin" ? "badge-resolved" : "badge-pending"}">${u.role}</span>
            </td>
            <td style="padding:.6rem;display:flex;gap:.5rem;flex-wrap:wrap">
              ${u.role !== "admin"
                ? `<button class="btn-forest make-admin-btn" data-id="${u.id}" style="font-size:.78rem;padding:.25rem .7rem">Gjør til admin</button>`
                : `<button class="btn-ghost remove-admin-btn" data-id="${u.id}" style="font-size:.78rem">Fjern admin</button>`}
            </td>
          </tr>`).join("")}
      </tbody>
    </table>`;

  el.querySelectorAll(".make-admin-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      await updateDoc(doc(db, "users", btn.dataset.id), { role: "admin" });
      showToast("Bruker er nå administrator.");
      await loadAdminUsers();
    });
  });
  el.querySelectorAll(".remove-admin-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (btn.dataset.id === currentUser.uid) { showToast("Du kan ikke fjerne deg selv.", "error"); return; }
      await updateDoc(doc(db, "users", btn.dataset.id), { role: "user" });
      showToast("Admin-rolle fjernet.");
      await loadAdminUsers();
    });
  });
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
