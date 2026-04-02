// =============================================
// QMA - operations.js  |  All 6 operations
// Convert, Compare, Add, Subtract, Multiply, Divide
// =============================================

let currentCategory = null;

function initOperationsPage() {
  const params = new URLSearchParams(window.location.search);
  const catId  = params.get("category");
  if (!catId) { window.location.href = "index.html"; return; }

  currentCategory = CATEGORIES.find(c => c.id === catId);
  if (!currentCategory) { window.location.href = "index.html"; return; }

  document.title = `QMA – ${currentCategory.name}`;
  document.getElementById("op-category-icon").textContent = currentCategory.icon;
  document.getElementById("op-category-name").textContent = currentCategory.name;
  document.getElementById("op-category-desc").textContent = currentCategory.desc;

  const units = UNITS[catId];
  populateAllDropdowns(units);
  initTabs();
  bindOperations(catId);
}

function populateDropdown(selectId, units, selectedIndex = 0) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = "";
  units.forEach((u, i) => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = u.label;
    if (i === selectedIndex) opt.selected = true;
    sel.appendChild(opt);
  });
}

function populateAllDropdowns(units) {
  populateDropdown("conv-from",    units, 0);
  populateDropdown("conv-to",      units, 1);
  populateDropdown("cmp-unit1",    units, 0);
  populateDropdown("cmp-unit2",    units, 1);
  populateDropdown("add-unit1",    units, 0);
  populateDropdown("add-unit2",    units, 1);
  populateDropdown("add-out-unit", units, 0);
  populateDropdown("sub-unit1",    units, 0);
  populateDropdown("sub-unit2",    units, 1);
  populateDropdown("sub-out-unit", units, 0);
  populateDropdown("mul-unit1",    units, 0);
  populateDropdown("mul-out-unit", units, 0);
  populateDropdown("div-unit1",    units, 0);
  populateDropdown("div-out-unit", units, 0);
}

function initTabs() {
  const tabs   = document.querySelectorAll(".op-tab");
  const panels = document.querySelectorAll(".op-panel");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t   => t.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      const target = document.getElementById(tab.dataset.target);
      if (target) target.classList.add("active");
    });
  });
}

function bindOperations(catId) {

  // ---- CONVERT ----
  document.getElementById("conv-btn").addEventListener("click", () => {
    const val  = parseFloat(document.getElementById("conv-value").value);
    const from = document.getElementById("conv-from").value;
    const to   = document.getElementById("conv-to").value;
    if (isNaN(val)) { showOpError("conv-error", "Please enter a valid number."); return; }
    hideOpError("conv-error");
    const result    = convertValue(val, from, to, catId);
    const fromLabel = getUnitLabel(catId, from);
    const toLabel   = getUnitLabel(catId, to);
    showResult("conv-result", `${val} ${fromLabel} = <strong>${formatResult(result)} ${toLabel}</strong>`);
    storeLastOp("conversion", { category: currentCategory.name, operation: "Conversion", input: `${val} ${fromLabel} → ${toLabel}`, result: `${formatResult(result)} ${toLabel}` });
    showToast("Conversion complete! ✅", "success");
  });

  // ---- COMPARE ----
  document.getElementById("cmp-btn").addEventListener("click", () => {
    const v1 = parseFloat(document.getElementById("cmp-val1").value);
    const v2 = parseFloat(document.getElementById("cmp-val2").value);
    const u1 = document.getElementById("cmp-unit1").value;
    const u2 = document.getElementById("cmp-unit2").value;
    if (isNaN(v1) || isNaN(v2)) { showOpError("cmp-error", "Please enter both values."); return; }
    hideOpError("cmp-error");

    let base1, base2;
    if (catId === "temperature") {
      base1 = convertValue(v1, u1, "C", catId);
      base2 = convertValue(v2, u2, "C", catId);
    } else {
      const bk = Object.keys(CONVERSION_FACTORS[catId])[0];
      base1 = convertValue(v1, u1, bk, catId);
      base2 = convertValue(v2, u2, bk, catId);
    }

    const l1 = getUnitLabel(catId, u1);
    const l2 = getUnitLabel(catId, u2);
    let symbol, text, colorClass;
    if (Math.abs(base1 - base2) < 1e-9) {
      symbol = "="; text = "Both quantities are <strong>Equal</strong>"; colorClass = "equal";
    } else if (base1 > base2) {
      symbol = ">"; text = `<strong>${v1} ${l1}</strong> is <em>greater than</em> <strong>${v2} ${l2}</strong>`; colorClass = "greater";
    } else {
      symbol = "<"; text = `<strong>${v1} ${l1}</strong> is <em>less than</em> <strong>${v2} ${l2}</strong>`; colorClass = "lesser";
    }
    showCompareResult("cmp-result", symbol, text, colorClass);
    storeLastOp("compare", { category: currentCategory.name, operation: "Compare", input: `${v1} ${l1} vs ${v2} ${l2}`, result: `${v1} ${l1} ${symbol} ${v2} ${l2}` });
    showToast("Comparison done! 📊", "success");
  });

  // ---- ADD ----
  document.getElementById("add-btn").addEventListener("click", () => {
    const v1   = parseFloat(document.getElementById("add-val1").value);
    const v2   = parseFloat(document.getElementById("add-val2").value);
    const u1   = document.getElementById("add-unit1").value;
    const u2   = document.getElementById("add-unit2").value;
    const outU = document.getElementById("add-out-unit").value;
    if (isNaN(v1) || isNaN(v2)) { showOpError("add-error", "Please enter both values."); return; }
    if (catId === "temperature") { showOpError("add-error", "Addition not meaningful for temperature."); return; }
    hideOpError("add-error");
    const bk     = Object.keys(CONVERSION_FACTORS[catId])[0];
    const result = convertValue(convertValue(v1, u1, bk, catId) + convertValue(v2, u2, bk, catId), bk, outU, catId);
    const l1 = getUnitLabel(catId, u1), l2 = getUnitLabel(catId, u2), lo = getUnitLabel(catId, outU);
    showResult("add-result", `${v1} ${l1} + ${v2} ${l2} = <strong>${formatResult(result)} ${lo}</strong>`);
    storeLastOp("addition", { category: currentCategory.name, operation: "Addition", input: `${v1} ${l1} + ${v2} ${l2}`, result: `${formatResult(result)} ${lo}` });
    showToast("Addition complete! ➕", "success");
  });

  // ---- SUBTRACT ----
  document.getElementById("sub-btn").addEventListener("click", () => {
    const v1   = parseFloat(document.getElementById("sub-val1").value);
    const v2   = parseFloat(document.getElementById("sub-val2").value);
    const u1   = document.getElementById("sub-unit1").value;
    const u2   = document.getElementById("sub-unit2").value;
    const outU = document.getElementById("sub-out-unit").value;
    if (isNaN(v1) || isNaN(v2)) { showOpError("sub-error", "Please enter both values."); return; }
    if (catId === "temperature") { showOpError("sub-error", "Subtraction not meaningful for temperature."); return; }
    hideOpError("sub-error");
    const bk     = Object.keys(CONVERSION_FACTORS[catId])[0];
    const result = convertValue(convertValue(v1, u1, bk, catId) - convertValue(v2, u2, bk, catId), bk, outU, catId);
    const l1 = getUnitLabel(catId, u1), l2 = getUnitLabel(catId, u2), lo = getUnitLabel(catId, outU);
    showResult("sub-result", `${v1} ${l1} − ${v2} ${l2} = <strong>${formatResult(result)} ${lo}</strong>`);
    storeLastOp("subtraction", { category: currentCategory.name, operation: "Subtraction", input: `${v1} ${l1} − ${v2} ${l2}`, result: `${formatResult(result)} ${lo}` });
    showToast("Subtraction complete! ➖", "success");
  });

  // ---- MULTIPLY ----
  document.getElementById("mul-btn").addEventListener("click", () => {
    const val    = parseFloat(document.getElementById("mul-val1").value);
    const factor = parseFloat(document.getElementById("mul-factor").value);
    const u1     = document.getElementById("mul-unit1").value;
    const outU   = document.getElementById("mul-out-unit").value;
    if (isNaN(val) || isNaN(factor)) { showOpError("mul-error", "Please enter both value and multiplier."); return; }
    if (catId === "temperature") { showOpError("mul-error", "Multiplication not meaningful for temperature."); return; }
    hideOpError("mul-error");
    const bk     = Object.keys(CONVERSION_FACTORS[catId])[0];
    const result = convertValue(convertValue(val, u1, bk, catId) * factor, bk, outU, catId);
    const l1 = getUnitLabel(catId, u1), lo = getUnitLabel(catId, outU);
    showResult("mul-result", `${val} ${l1} × ${factor} = <strong>${formatResult(result)} ${lo}</strong>`);
    storeLastOp("multiply", { category: currentCategory.name, operation: "Multiply", input: `${val} ${l1} × ${factor}`, result: `${formatResult(result)} ${lo}` });
    showToast("Multiplication done! ✖️", "success");
  });

  // ---- DIVIDE ----
  document.getElementById("div-btn").addEventListener("click", () => {
    const val    = parseFloat(document.getElementById("div-val1").value);
    const factor = parseFloat(document.getElementById("div-factor").value);
    const u1     = document.getElementById("div-unit1").value;
    const outU   = document.getElementById("div-out-unit").value;
    if (isNaN(val) || isNaN(factor)) { showOpError("div-error", "Please enter both value and divisor."); return; }
    if (factor === 0) { showOpError("div-error", "Cannot divide by zero."); return; }
    if (catId === "temperature") { showOpError("div-error", "Division not meaningful for temperature."); return; }
    hideOpError("div-error");
    const bk     = Object.keys(CONVERSION_FACTORS[catId])[0];
    const result = convertValue(convertValue(val, u1, bk, catId) / factor, bk, outU, catId);
    const l1 = getUnitLabel(catId, u1), lo = getUnitLabel(catId, outU);
    showResult("div-result", `${val} ${l1} ÷ ${factor} = <strong>${formatResult(result)} ${lo}</strong>`);
    storeLastOp("divide", { category: currentCategory.name, operation: "Divide", input: `${val} ${l1} ÷ ${factor}`, result: `${formatResult(result)} ${lo}` });
    showToast("Division done! ➗", "success");
  });

  // ---- SAVE BUTTONS — login required ----
  document.querySelectorAll(".save-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      // Block save if not logged in
      if (!isLoggedIn()) {
        showToast("Please login first to save history! 🔐", "error");
        // remember current page so we come back after login
        sessionStorage.setItem("qma_redirect", window.location.href);
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
        return;
      }

      const opKey  = btn.dataset.op;
      const stored = sessionStorage.getItem("qma_last_" + opKey);
      if (!stored) { showToast("Run the operation first!", "info"); return; }
      saveToHistory(JSON.parse(stored));
      showToast("Saved to history! 📚", "success");
    });
  });
}

function storeLastOp(key, data) {
  sessionStorage.setItem("qma_last_" + key, JSON.stringify(data));
}

function getUnitLabel(catId, unitId) {
  const unit = UNITS[catId].find(u => u.id === unitId);
  return unit ? unit.label.split(" ")[0] : unitId;
}

function showResult(containerId, html) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `<div class="result-box animate-in">${html}</div>`;
}

function showCompareResult(containerId, symbol, html, colorClass) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="compare-result-box animate-in ${colorClass}">
      <div class="compare-symbol">${symbol}</div>
      <div class="compare-text">${html}</div>
    </div>`;
}

function showOpError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = "block"; }
}
function hideOpError(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ""; el.style.display = "none"; }
}

// ---- HISTORY — per-user key ----
// Key format: qma_history_<email>  so every user has separate history
function getHistoryKey() {
  const session = getSession();
  if (!session) return null;
  // sanitize email for use as key part
  return "qma_history_" + session.email.replace(/[^a-zA-Z0-9]/g, "_");
}

function saveToHistory(data) {
  const key = getHistoryKey();
  if (!key) return; // not logged in, do nothing
  const history = JSON.parse(localStorage.getItem(key) || "[]");
  history.unshift({
    id:        Date.now(),
    category:  data.category,
    operation: data.operation,
    input:     data.input,
    result:    data.result,
    timestamp: new Date().toLocaleString()
  });
  localStorage.setItem(key, JSON.stringify(history));
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("op-category-name")) initOperationsPage();
});
