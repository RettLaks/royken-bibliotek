// login.js
import { auth } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from "./utils.js";

const errorMessages = {
  "auth/user-not-found": "Ingen konto funnet med denne e-posten.",
  "auth/wrong-password": "Feil passord. Prøv igjen.",
  "auth/invalid-email": "Ugyldig e-postadresse.",
  "auth/too-many-requests": "For mange forsøk. Vent litt og prøv igjen.",
  "auth/invalid-credential": "Feil e-post eller passord."
};

document.getElementById("login-btn")?.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const errEl = document.getElementById("error-msg");
  errEl.textContent = "";

  if (!email || !password) {
    errEl.textContent = "Fyll inn e-post og passord.";
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "../index.html";
  } catch (e) {
    errEl.textContent = errorMessages[e.code] || "Innlogging feilet. Prøv igjen.";
  }
});

// Enter key support
document.addEventListener("keydown", e => {
  if (e.key === "Enter") document.getElementById("login-btn")?.click();
});
