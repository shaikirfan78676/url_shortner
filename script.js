// Helper to generate a short code
function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Save mapping to localStorage
function saveMapping(short, long) {
  let mappings = JSON.parse(localStorage.getItem('urlMappings') || '{}');
  mappings[short] = long;
  localStorage.setItem('urlMappings', JSON.stringify(mappings));
}

// Get mapping from localStorage
function getMapping(short) {
  let mappings = JSON.parse(localStorage.getItem('urlMappings') || '{}');
  return mappings[short];
}

// Get all mappings
function getAllMappings() {
  return JSON.parse(localStorage.getItem('urlMappings') || '{}');
}

// Render history
function renderHistory() {
  const historyDiv = document.getElementById('history');
  const historyList = document.getElementById('historyList');
  const clearBtn = document.getElementById('clearHistoryBtn');
  const mappings = getAllMappings();
  historyList.innerHTML = '';
  const keys = Object.keys(mappings).reverse();
  if (keys.length === 0) {
    historyDiv.style.display = 'none';
    return;
  }
  historyDiv.style.display = 'block';
  clearBtn.style.display = 'block';
  keys.forEach(short => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${mappings[short]}</span> <a class="short-link" href="${location.origin + location.pathname}?s=${short}" target="_blank">${location.origin + location.pathname}?s=${short}</a>`;
    historyList.appendChild(li);
  });
}

// Handle short URL redirect
function handleRedirect() {
  const params = new URLSearchParams(window.location.search);
  const short = params.get('s');
  if (short) {
    const longUrl = getMapping(short);
    if (longUrl) {
      window.location.href = longUrl;
    } else {
      document.body.innerHTML = '<div style="padding:2rem;text-align:center;font-size:1.2rem;">Short URL not found.</div>';
    }
  }
}

// Theme switching logic
const THEME_KEY = 'urlShortenerTheme';
function setTheme(theme) {
  if (theme === 'dark') {
    document.body.style.background = '#181a1b';
    document.body.style.color = '#f1f5f9';
    document.querySelector('.container').style.background = '#23272f';
    document.querySelector('.container').style.boxShadow = '0 4px 24px rgba(0,0,0,0.25)';
    document.querySelectorAll('input[type="url"]').forEach(el => {
      el.style.background = '#23272f';
      el.style.color = '#f1f5f9';
      el.style.border = '1px solid #475569';
    });
    document.querySelectorAll('button').forEach(el => {
      if (el.id === 'themeSwitchBtn') {
        el.style.background = '#23272f';
        el.style.color = '#f1f5f9';
      } else if (el.id === 'clearHistoryBtn') {
        el.style.background = '#b91c1c';
        el.style.color = '#fff';
      } else {
        el.style.background = '#2563eb';
        el.style.color = '#fff';
      }
    });
    document.querySelectorAll('.result').forEach(el => {
      el.style.background = '#181a1b';
      el.style.color = '#f1f5f9';
    });
    document.querySelectorAll('.history').forEach(el => {
      el.style.background = 'transparent';
      el.style.color = '#f1f5f9';
    });
  } else {
    document.body.style.background = '#f4f6fb';
    document.body.style.color = '#222';
    document.querySelector('.container').style.background = '#fff';
    document.querySelector('.container').style.boxShadow = '0 4px 24px rgba(0,0,0,0.08)';
    document.querySelectorAll('input[type="url"]').forEach(el => {
      el.style.background = '#fff';
      el.style.color = '#222';
      el.style.border = '1px solid #cbd5e1';
    });
    document.querySelectorAll('button').forEach(el => {
      if (el.id === 'themeSwitchBtn') {
        el.style.background = '#e2e8f0';
        el.style.color = '#222';
      } else if (el.id === 'clearHistoryBtn') {
        el.style.background = '#e53e3e';
        el.style.color = '#fff';
      } else {
        el.style.background = '#3182ce';
        el.style.color = '#fff';
      }
    });
    document.querySelectorAll('.result').forEach(el => {
      el.style.background = '#f1f5f9';
      el.style.color = '#222';
    });
    document.querySelectorAll('.history').forEach(el => {
      el.style.background = 'transparent';
      el.style.color = '#222';
    });
  }
  localStorage.setItem(THEME_KEY, theme);
  document.getElementById('themeSwitchBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
}
function toggleTheme() {
  const current = localStorage.getItem(THEME_KEY) || 'light';
  setTheme(current === 'light' ? 'dark' : 'light');
}

// Main logic
document.addEventListener('DOMContentLoaded', function () {
  handleRedirect();
  const shortenBtn = document.getElementById('shortenBtn');
  const longUrlInput = document.getElementById('longUrl');
  const resultDiv = document.getElementById('result');

  shortenBtn.addEventListener('click', function () {
    const longUrl = longUrlInput.value.trim();
    if (!longUrl) {
      resultDiv.style.display = 'block';
      resultDiv.textContent = 'Please enter a valid URL.';
      return;
    }
    let short;
    let mappings = getAllMappings();
    // Check if already exists
    for (const [k, v] of Object.entries(mappings)) {
      if (v === longUrl) {
        short = k;
        break;
      }
    }
    if (!short) {
      do {
        short = generateShortCode();
      } while (mappings[short]);
      saveMapping(short, longUrl);
    }
    const shortUrl = `${location.origin + location.pathname}?s=${short}`;
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `Short URL: <a class="short-link" href="${shortUrl}" target="_blank">${shortUrl}</a>`;
    renderHistory();
  });

  renderHistory();
  // Add clear history button logic
  const clearBtn = document.getElementById('clearHistoryBtn');
  clearBtn.addEventListener('click', function () {
    localStorage.removeItem('urlMappings');
    renderHistory();
    document.getElementById('result').style.display = 'none';
  });

  // Theme button
  const themeBtn = document.getElementById('themeSwitchBtn');
  themeBtn.addEventListener('click', toggleTheme);
  // Set initial theme
  setTheme(localStorage.getItem(THEME_KEY) || 'light');
}); 