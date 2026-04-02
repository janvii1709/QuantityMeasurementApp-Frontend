// =============================================
// QMA - script.js  |  Shared utilities
// White theme, toast, navbar, home page
// =============================================

// ---- TOAST ----
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === "success" ? "✓" : type === "error" ? "✕" : "ℹ"}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add("toast-show"), 10);
  setTimeout(() => {
    toast.classList.remove("toast-show");
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ---- NAVBAR ----
function initNavbar() {
  const hamburger = document.getElementById("hamburger");
  const navMenu   = document.getElementById("nav-menu");
  if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
      navMenu.classList.toggle("open");
      hamburger.classList.toggle("active");
    });
    navMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      navMenu.classList.remove("open");
      hamburger.classList.remove("active");
    }));
  }

  updateNavAuth();

  const logoutBtn = document.getElementById("nav-logout");
  if (logoutBtn) logoutBtn.addEventListener("click", (e) => { e.preventDefault(); logout(); });

  const historyLink = document.getElementById("nav-history");
  if (historyLink) {
    historyLink.addEventListener("click", (e) => {
      if (!isLoggedIn()) {
        e.preventDefault();
        sessionStorage.setItem("qma_redirect", "history.html");
        window.location.href = "login.html";
      }
    });
  }
}

// ---- HOME PAGE ----
function initHomePage() {
  const grid        = document.getElementById("categories-grid");
  const searchInput = document.getElementById("category-search");
  if (!grid) return;

  function renderCards(filter = "") {
    const filtered = CATEGORIES.filter(c =>
      c.name.toLowerCase().includes(filter.toLowerCase()) ||
      c.desc.toLowerCase().includes(filter.toLowerCase())
    );
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>No categories found for "<strong>${filter}</strong>"</p></div>`;
      return;
    }
    filtered.forEach((cat, i) => {
      const card = document.createElement("div");
      card.className = "category-card";
      card.style.animationDelay = `${i * 0.07}s`;
      card.innerHTML = `
        <div class="card-blob"></div>
        <div class="card-blob2"></div>
        <span class="card-icon">${cat.icon}</span>
        <h3 class="card-title">${cat.name}</h3>
        <p class="card-desc">${cat.desc}</p>
        <div class="card-arrow">→</div>
      `;
      card.addEventListener("click", () => {
        window.location.href = `operations.html?category=${cat.id}`;
      });
      grid.appendChild(card);
    });
  }

  renderCards();
  if (searchInput) searchInput.addEventListener("input", () => renderCards(searchInput.value));

  // Scroll animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
  }, { threshold: 0.1 });
  document.querySelectorAll(".animate-on-scroll").forEach(el => observer.observe(el));

  // CTA scroll
  const exploreBtn  = document.getElementById("explore-btn");
  const catSection  = document.getElementById("categories-section");
  if (exploreBtn && catSection) exploreBtn.addEventListener("click", () => catSection.scrollIntoView({ behavior: "smooth" }));

  // Animated counters
  document.querySelectorAll(".counter").forEach(el => {
    const target = parseInt(el.getAttribute("data-target"));
    const suffix = el.getAttribute("data-suffix") || "";
    let count = 0;
    const step = Math.ceil(target / 60);
    const iv = setInterval(() => {
      count = Math.min(count + step, target);
      el.textContent = count + suffix;
      if (count >= target) clearInterval(iv);
    }, 22);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  if (document.getElementById("categories-grid")) initHomePage();
});
