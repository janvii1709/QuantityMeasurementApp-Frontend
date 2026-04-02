// =============================================
// QMA - history.js  |  Per-user history
// =============================================

// Per-user history key — same logic as operations.js
function getHistoryKey() {
  const session = getSession();
  if (!session) return null;
  return "qma_history_" + session.email.replace(/[^a-zA-Z0-9]/g, "_");
}

function getHistory() {
  const key = getHistoryKey();
  if (!key) return [];
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function deleteHistoryItem(id) {
  const key = getHistoryKey();
  if (!key) return;
  let history = getHistory();
  history = history.filter(item => item.id !== id);
  localStorage.setItem(key, JSON.stringify(history));
  renderHistory();
  showToast("Entry deleted.", "info");
}

function clearAllHistory() {
  if (!confirm("Are you sure you want to clear all history? This cannot be undone.")) return;
  const key = getHistoryKey();
  if (!key) return;
  localStorage.removeItem(key);
  renderHistory();
  showToast("History cleared.", "info");
}

function renderHistory(filter = "all", search = "") {
  const list = document.getElementById("history-list");
  if (!list) return;
  let history = getHistory();

  if (filter !== "all") {
    history = history.filter(h => h.operation.toLowerCase() === filter.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    history = history.filter(h =>
      h.category.toLowerCase().includes(q)  ||
      h.operation.toLowerCase().includes(q) ||
      h.input.toLowerCase().includes(q)     ||
      h.result.toLowerCase().includes(q)
    );
  }

  document.getElementById("history-count").textContent =
    `${history.length} record${history.length !== 1 ? "s" : ""}`;

  if (history.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No history yet</h3>
        <p>Perform operations, login, then save results to see them here.</p>
        <a href="index.html" class="btn btn-primary">Start Using QMA</a>
      </div>`;
    return;
  }

  const opColors = {
    "Conversion":  "#7c3aed",
    "Compare":     "#ec4899",
    "Addition":    "#10b981",
    "Subtraction": "#ef4444",
    "Multiply":    "#f59e0b",
    "Divide":      "#0ea5e9"
  };

  list.innerHTML = "";
  history.forEach((item, i) => {
    const card  = document.createElement("div");
    card.className = "history-card animate-in";
    card.style.animationDelay = `${i * 0.04}s`;
    const color = opColors[item.operation] || "#7c3aed";
    card.innerHTML = `
      <div class="history-card-header">
        <span class="history-op-badge" style="background:${color}18;color:${color};">${item.operation}</span>
        <span class="history-category">${item.category}</span>
        <button class="history-delete-btn" onclick="deleteHistoryItem(${item.id})">✕</button>
      </div>
      <div class="history-card-body">
        <div class="history-input"><span class="label">Input:</span> ${item.input}</div>
        <div class="history-result"><span class="label">Result:</span> <strong>${item.result}</strong></div>
      </div>
      <div class="history-card-footer">
        <span class="history-time">🕒 ${item.timestamp}</span>
      </div>`;
    list.appendChild(card);
  });
}

function initHistoryPage() {
  // Redirect to login if not logged in
  if (!requireLogin("history.html")) return;

  const session = getSession();
  const userEl  = document.getElementById("history-user");
  if (userEl && session) userEl.textContent = `Welcome, ${session.name}!`;

  const filterSel   = document.getElementById("history-filter");
  const searchInput = document.getElementById("history-search");
  const clearBtn    = document.getElementById("clear-history-btn");

  let currentFilter = "all";
  let currentSearch = "";

  renderHistory();

  if (filterSel) {
    filterSel.addEventListener("change", () => {
      currentFilter = filterSel.value;
      renderHistory(currentFilter, currentSearch);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      currentSearch = searchInput.value;
      renderHistory(currentFilter, currentSearch);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", clearAllHistory);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("history-list")) initHistoryPage();
});
