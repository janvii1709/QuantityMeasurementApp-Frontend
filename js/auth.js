// =============================================
// QMA - auth.js
// Authentication logic using localStorage
// =============================================

const AUTH_KEY = "qma_users";
const SESSION_KEY = "qma_session";

function getUsers() {
  return JSON.parse(localStorage.getItem(AUTH_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(users));
}

function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}

function isLoggedIn() {
  return !!getSession();
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  showToast("Logged out successfully.", "info");
  setTimeout(() => { window.location.href = "index.html"; }, 900);
}

// ---- SIGNUP ----
function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const confirm = document.getElementById("signup-confirm").value;

  clearErrors();

  let valid = true;
  if (!name) { showError("name-error", "Full name is required."); valid = false; }
  if (!email || !email.includes("@")) { showError("email-error", "Enter a valid email."); valid = false; }
  if (password.length < 6) { showError("password-error", "Password must be at least 6 characters."); valid = false; }
  if (password !== confirm) { showError("confirm-error", "Passwords do not match."); valid = false; }

  if (!valid) return;

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    showError("email-error", "Email already registered.");
    return;
  }

  users.push({ name, email, password });
  saveUsers(users);
  showToast("Account created! Please log in.", "success");
  setTimeout(() => { window.location.href = "login.html"; }, 1200);
}

// ---- LOGIN ----
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  clearErrors();

  let valid = true;
  if (!email) { showError("lemail-error", "Email is required."); valid = false; }
  if (!password) { showError("lpassword-error", "Password is required."); valid = false; }
  if (!valid) return;

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    showError("lemail-error", "Invalid email or password.");
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
  showToast(`Welcome back, ${user.name}! 🎉`, "success");
  setTimeout(() => {
    const redirect = sessionStorage.getItem("qma_redirect") || "history.html";
    sessionStorage.removeItem("qma_redirect");
    window.location.href = redirect;
  }, 1100);
}

// ---- HELPERS ----
function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = "block"; }
}

function clearErrors() {
  document.querySelectorAll(".field-error").forEach(el => {
    el.textContent = "";
    el.style.display = "none";
  });
}

function updateNavAuth() {
  const session = getSession();
  const loginLink = document.getElementById("nav-login");
  const logoutLink = document.getElementById("nav-logout");
  const navUser = document.getElementById("nav-user");

  if (session) {
    if (loginLink) loginLink.style.display = "none";
    if (logoutLink) logoutLink.style.display = "inline-block";
    if (navUser) navUser.textContent = session.name;
  } else {
    if (loginLink) loginLink.style.display = "inline-block";
    if (logoutLink) logoutLink.style.display = "none";
    if (navUser) navUser.textContent = "";
  }
}

function requireLogin(redirectBack) {
  if (!isLoggedIn()) {
    if (redirectBack) sessionStorage.setItem("qma_redirect", redirectBack);
    window.location.href = "login.html";
    return false;
  }
  return true;
}

// Password toggle
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
}
