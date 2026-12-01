// Browser-only URL shortener prototype.
// Mappings live in this browser's localStorage; links are not shared across devices.

function generateShortCode(length = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
}

function normalizeHttpUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function saveMapping(short, long) {
  const mappings = getAllMappings();
  mappings[short] = long;
  localStorage.setItem("urlMappings", JSON.stringify(mappings));
}

function getMapping(short) {
  return getAllMappings()[short];
}

function getAllMappings() {
  try {
    const parsed = JSON.parse(localStorage.getItem("urlMappings") || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function createShortUrl(short) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("s", short);
  return url.href;
}

function renderHistory() {
  const historyDiv = document.getElementById("history");
  const historyList = document.getElementById("historyList");
  const clearBtn = document.getElementById("clearHistoryBtn");
  const mappings = getAllMappings();
  historyList.replaceChildren();

  const keys = Object.keys(mappings).reverse();
  if (keys.length === 0) {
    historyDiv.style.display = "none";
    clearBtn.style.display = "none";
    return;
  }

  historyDiv.style.display = "block";
  clearBtn.style.display = "block";

  keys.forEach((short) => {
    const li = document.createElement("li");
    const original = document.createElement("span");
    original.textContent = mappings[short];

    const link = document.createElement("a");
    link.className = "short-link";
    link.href = createShortUrl(short);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = link.href;

    li.append(original, document.createTextNode(" "), link);
    historyList.appendChild(li);
  });
}

function handleRedirect() {
  const params = new URLSearchParams(window.location.search);
  const short = params.get("s");
  if (!short) return;

  const longUrl = normalizeHttpUrl(getMapping(short) || "");
  if (longUrl) {
    window.location.replace(longUrl);
    return;
  }

  document.body.replaceChildren();
  const message = document.createElement("div");
  message.style.cssText = "padding:2rem;text-align:center;font-size:1.2rem;";
  message.textContent = "Short URL not found in this browser.";
  document.body.appendChild(message);
}

const THEME_KEY = "urlShortenerTheme";

function setTheme(theme) {
  const dark = theme === "dark";
  document.body.style.background = dark ? "#181a1b" : "#f4f6fb";
  document.body.style.color = dark ? "#f1f5f9" : "#222";
  const container = document.querySelector(".container");
  if (container) {
    container.style.background = dark ? "#23272f" : "#fff";
    container.style.boxShadow = dark ? "0 4px 24px rgba(0,0,0,0.25)" : "0 4px 24px rgba(0,0,0,0.08)";
  }

  document.querySelectorAll('input[type="url"]').forEach((el) => {
    el.style.background = dark ? "#23272f" : "#fff";
    el.style.color = dark ? "#f1f5f9" : "#222";
    el.style.border = dark ? "1px solid #475569" : "1px solid #cbd5e1";
  });

  document.querySelectorAll("button").forEach((el) => {
    if (el.id === "themeSwitchBtn") {
      el.style.background = dark ? "#23272f" : "#e2e8f0";
      el.style.color = dark ? "#f1f5f9" : "#222";
    } else if (el.id === "clearHistoryBtn") {
      el.style.background = dark ? "#b91c1c" : "#e53e3e";
      el.style.color = "#fff";
    } else {
      el.style.background = dark ? "#2563eb" : "#3182ce";
      el.style.color = "#fff";
    }
  });

  document.querySelectorAll(".result").forEach((el) => {
    el.style.background = dark ? "#181a1b" : "#f1f5f9";
    el.style.color = dark ? "#f1f5f9" : "#222";
  });
  document.querySelectorAll(".history").forEach((el) => {
    el.style.background = "transparent";
    el.style.color = dark ? "#f1f5f9" : "#222";
  });

  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  const themeButton = document.getElementById("themeSwitchBtn");
  if (themeButton) themeButton.textContent = dark ? "☀️" : "🌙";
}

function toggleTheme() {
  const current = localStorage.getItem(THEME_KEY) || "light";
  setTheme(current === "light" ? "dark" : "light");
}

document.addEventListener("DOMContentLoaded", () => {
  const isRedirect = new URLSearchParams(window.location.search).has("s");
  if (isRedirect) {
    handleRedirect();
    return;
  }

  const shortenBtn = document.getElementById("shortenBtn");
  const longUrlInput = document.getElementById("longUrl");
  const resultDiv = document.getElementById("result");

  shortenBtn.addEventListener("click", () => {
    const longUrl = normalizeHttpUrl(longUrlInput.value.trim());
    if (!longUrl) {
      resultDiv.style.display = "block";
      resultDiv.textContent = "Enter a valid http:// or https:// URL.";
      return;
    }

    let short;
    const mappings = getAllMappings();
    for (const [key, value] of Object.entries(mappings)) {
      if (value === longUrl) {
        short = key;
        break;
      }
    }

    if (!short) {
      do {
        short = generateShortCode();
      } while (mappings[short]);
      saveMapping(short, longUrl);
    }

    const shortUrl = createShortUrl(short);
    resultDiv.replaceChildren(document.createTextNode("Short URL: "));
    const link = document.createElement("a");
    link.className = "short-link";
    link.href = shortUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = shortUrl;
    resultDiv.appendChild(link);
    resultDiv.style.display = "block";
    renderHistory();
  });

  renderHistory();
  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    localStorage.removeItem("urlMappings");
    renderHistory();
    resultDiv.style.display = "none";
  });

  document.getElementById("themeSwitchBtn").addEventListener("click", toggleTheme);
  setTheme(localStorage.getItem(THEME_KEY) || "light");
});
