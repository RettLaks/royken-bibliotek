// add-book.js
import { db } from "./firebase-config.js";
import { initAuth, currentUser, currentUserData, requireLogin, showToast } from "./utils.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

initAuth((user) => {
  if (!user) window.location.href = "/pages/login.html";
});

document.getElementById("add-btn")?.addEventListener("click", async () => {
  const title       = document.getElementById("title").value.trim();
  const author      = document.getElementById("author").value.trim();
  const category    = document.getElementById("category").value;
  const isbn        = document.getElementById("isbn").value.trim();
  const coverUrl    = document.getElementById("coverUrl").value.trim();
  const description = document.getElementById("description").value.trim();
  const errEl       = document.getElementById("error-msg");
  errEl.textContent = "";

  if (!title || !author || !category || !description) {
    errEl.textContent = "Fyll inn alle obligatoriske felt (merket med *).";
    return;
  }

  if (!currentUser) { window.location.href = "/pages/login.html"; return; }

  const btn = document.getElementById("add-btn");
  btn.disabled = true; btn.textContent = "Legger til…";

  try {
    const ref = await addDoc(collection(db, "books"), {
      title, author, category, isbn, coverUrl, description,
      addedBy: currentUser.uid,
      addedByName: currentUserData?.displayName || currentUser.email.split("@")[0],
      createdAt: serverTimestamp(),
      averageRating: 0,
      reviewCount: 0
    });
    showToast("Bok lagt til! 🎉");
    setTimeout(() => window.location.href = `/pages/book.html?id=${ref.id}`, 800);
  } catch (e) {
    errEl.textContent = "Noe gikk galt. Prøv igjen.";
    console.error(e);
    btn.disabled = false; btn.textContent = "Legg til bok";
  }
});
