// register.js
import { auth, db } from "./firebase-config.js";
import { createUserWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { showToast } from "./utils.js";

document.getElementById("register-btn")?.addEventListener("click", async () => {
  const name  = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const pw    = document.getElementById("password").value;
  const pw2   = document.getElementById("password2").value;
  const errEl = document.getElementById("error-msg");
  errEl.textContent = "";

  if (!name || !email || !pw || !pw2) { errEl.textContent = "Fyll inn alle felt."; return; }
  if (pw !== pw2) { errEl.textContent = "Passordene er ikke like."; return; }
  if (pw.length < 6) { errEl.textContent = "Passordet må være minst 6 tegn."; return; }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pw);
    await updateProfile(cred.user, { displayName: name });

    // Save user doc in Firestore
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      email,
      displayName: name,
      role: "user",
      createdAt: serverTimestamp(),
      disabled: false
    });

    window.location.href = "../index.html";
  } catch (e) {
    const msgs = {
      "auth/email-already-in-use": "E-posten er allerede registrert.",
      "auth/invalid-email": "Ugyldig e-postadresse.",
      "auth/weak-password": "Passordet er for svakt."
    };
    errEl.textContent = msgs[e.code] || "Registrering feilet. Prøv igjen.";
  }
});
