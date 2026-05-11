// ═══════════════════════════════════════════════════════
//  LA VOIX DE L'EGLISE — Core App Logic
// ═══════════════════════════════════════════════════════

// ── DATA STORE ──────────────────────────────────────────
const DB = {
  get: (key) => { try { return JSON.parse(localStorage.getItem('lavoix_' + key)); } catch { return null; } },
  set: (key, val) => localStorage.setItem('lavoix_' + key, JSON.stringify(val)),
  del: (key) => localStorage.removeItem('lavoix_' + key),
  users: () => DB.get('users') || [],
  currentUser: () => DB.get('current_user'),
  saveUsers: (u) => DB.set('users', u),
  books: () => DB.get('books') || DEFAULT_BOOKS,
  saveBooks: (b) => DB.set('books', b),
};

// ── CURRENCY HELPER ──────────────────────────────────────
function formatCFA(amount) {
  return amount.toLocaleString('en-US') + ' FCFA';
}

// ── DEFAULT BOOKS CATALOGUE ──────────────────────────────
const DEFAULT_BOOKS = [
  {
    id: 1,
    title: "The Lost Chronicles of Aethoria",
    author: "E.R. Blackwood",
    genre: "Fantasy",
    price: 7500,
    published: "2024-03-15",
    cover: "book1.png",
    badge: "popular",
    pages: 412,
    description: "A fantasy epic of forgotten kingdoms and ancient magic that redefines destiny across three realms.",
    preview: "book1.png"
  },
  {
    id: 2,
    title: "Quantum Brains: The AI Revolution",
    author: "Dr. Sarah Chen",
    genre: "Science",
    price: 11000,
    published: "2025-01-10",
    cover: "book2.png",
    badge: "new",
    pages: 328,
    description: "A groundbreaking exploration of artificial intelligence and its profound impact on human consciousness.",
    preview: "book2.png"
  },
  {
    id: 3,
    title: "Secrets of the Ancient Pharaohs",
    author: "Prof. Amir Hassan",
    genre: "History",
    price: 9500,
    published: "2023-09-22",
    cover: "book3.png",
    badge: "popular",
    pages: 540,
    description: "Discover the hidden chambers, lost rituals, and untold stories of Egypt's most powerful rulers.",
    preview: "book3.png"
  },
  {
    id: 4,
    title: "The Midnight Garden",
    author: "Isabelle Monroe",
    genre: "Romance",
    price: 5900,
    published: "2025-04-01",
    cover: "book4.png",
    badge: "new",
    pages: 280,
    description: "A breathtaking romance that blossoms under the moonlight, defying fate and time itself.",
    preview: "book4.png"
  },
  {
    id: 5,
    title: "Business Mastery: The Billionaire Blueprint",
    author: "Marcus T. Reynolds",
    genre: "Business",
    price: 14500,
    published: "2024-11-05",
    cover: null,
    badge: "popular",
    pages: 390,
    description: "The definitive guide to building an empire from scratch with proven strategies from top entrepreneurs.",
    preview: null
  },
  {
    id: 6,
    title: "Beyond the Stars: Space Odyssey",
    author: "Capt. Lyra Nova",
    genre: "Sci-Fi",
    price: 8900,
    published: "2025-02-18",
    cover: null,
    badge: "new",
    pages: 460,
    description: "A thrilling interstellar adventure that pushes the boundaries of human exploration.",
    preview: null
  },
  {
    id: 7,
    title: "The Psychology of Persuasion",
    author: "Dr. Nora Whitfield",
    genre: "Psychology",
    price: 9900,
    published: "2024-07-30",
    cover: null,
    badge: null,
    pages: 310,
    description: "Master the subtle art of influence and understand the hidden forces that drive every human decision.",
    preview: null
  },
  {
    id: 8,
    title: "Ocean of Silence",
    author: "Kai Tanaka",
    genre: "Mystery",
    price: 7000,
    published: "2025-03-12",
    cover: null,
    badge: "new",
    pages: 352,
    description: "A gripping mystery from the deep sea where the darkest secrets rise to the surface.",
    preview: null
  },
  {
    id: 9,
    title: "Cameroon: Land of Riches",
    author: "Prof. Jean-Marie Mbarga",
    genre: "History",
    price: 6500,
    published: "2025-05-01",
    cover: null,
    badge: "new",
    pages: 290,
    description: "A journey through the rich history and vibrant culture of Cameroon, Africa in miniature.",
    preview: null
  },
  {
    id: 10,
    title: "The Path to Success",
    author: "Dr. Amina Fouda",
    genre: "Personal Development",
    price: 8500,
    published: "2024-12-20",
    cover: null,
    badge: "popular",
    pages: 245,
    description: "A practical guide to transforming your life and achieving your goals in the African context.",
    preview: null
  }
];

// Dynamic books list (editable by admin)
let BOOKS = DB.books();

// Migrate books from old localStorage keys if needed
const oldKeys = ['lexara_books', 'ettas_books'];
for (const oldKey of oldKeys) {
  try {
    const old = JSON.parse(localStorage.getItem(oldKey));
    if (old && old.length > 0 && !DB.get('books')) {
      DB.saveBooks(old);
      BOOKS = old;
    }
  } catch(e) {}
}

// Force update from French to English if old cache exists
if (BOOKS.length > 0 && BOOKS[0].title === "Les Chroniques Perdues d'Aethoria") {
  BOOKS = DEFAULT_BOOKS;
  DB.saveBooks(BOOKS);
}

// Force update if old images/ path prefix found in cache
if (BOOKS.length > 0 && BOOKS[0].cover && BOOKS[0].cover.startsWith('images/')) {
  BOOKS = DEFAULT_BOOKS;
  DB.saveBooks(BOOKS);
}

// ── TOAST NOTIFICATIONS ──────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: '🔔' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── AUTH GUARDS ───────────────────────────────────────────
function requireAuth() {
  const user = DB.currentUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  return user;
}

function requireToken() {
  const user = DB.currentUser();
  if (!user) { window.location.href = 'login.html'; return null; }
  if (!user.tokenVerified) { window.location.href = 'token.html'; return null; }
  return user;
}

function requireAdmin() {
  const user = DB.currentUser();
  if (!user || !user.isAdmin) { window.location.href = 'login.html'; return null; }
  return user;
}

function redirectIfLoggedIn() {
  const user = DB.currentUser();
  if (user && user.isAdmin) { window.location.href = 'admin.html'; return; }
  if (user && user.tokenVerified) window.location.href = 'dashboard.html';
}

function logout() {
  DB.del('current_user');
  window.location.href = 'index.html';
}

// ── TOKEN GENERATOR ───────────────────────────────────────
function generateToken() {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

// ── DATE HELPERS ──────────────────────────────────────────
function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatDateShort(d) {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ── BOOK CARD RENDERER ────────────────────────────────────
function renderBookCard(book, locked = false) {
  const badgeHtml = book.badge
    ? `<span class="book-badge badge-${book.badge}">${book.badge === 'new' ? '🆕 New' : '🔥 Popular'}</span>`
    : '';
  const coverHtml = book.cover
    ? `<img class="book-cover" src="${book.cover}" alt="${book.title}" draggable="false" oncontextmenu="return false">`
    : `<div class="book-cover-placeholder"><span style="font-size:3rem">📚</span><span style="font-size:0.75rem;text-align:center;padding:0 0.75rem">${book.title}</span></div>`;
  const lockIcon = locked ? `<span class="book-badge badge-locked">🔒 Locked</span>` : '';

  return `
    <div class="book-card" onclick="openBook(${book.id})" data-id="${book.id}" data-genre="${book.genre}">
      <div style="position:relative">
        ${coverHtml}
        ${locked ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;font-size:2.5rem">🔒</div>` : ''}
      </div>
      <div class="book-info">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px;margin-bottom:4px">
          ${badgeHtml}${lockIcon}
        </div>
        <div class="book-title">${book.title}</div>
        <div class="book-author">by ${book.author}</div>
        <div class="book-meta">
          <span class="book-price">${formatCFA(book.price)}</span>
          <span class="book-date">📅 ${formatDateShort(book.published)}</span>
        </div>
      </div>
    </div>`;
}

// ── INIT DEFAULT DATA ─────────────────────────────────────
function initDemoData() {
  // Init books if not stored
  if (!DB.get('books')) DB.saveBooks(DEFAULT_BOOKS);
  else BOOKS = DB.books();

  const users = DB.users();
  const hasDemo  = users.find(u => u.email === 'demo@lavoix.com');
  const hasAdmin = users.find(u => u.email === 'admin@lavoix.cm');

  if (!hasDemo) {
    users.push({
      id: 1, fullName: 'Demo Reader', firstName: 'Demo', lastName: 'Reader',
      email: 'demo@lavoix.com', phone: '+237 600000001', password: 'Demo@1234',
      plan: 'annual', token: '48291', tokenVerified: false,
      paymentDone: true, paymentMethod: 'MTN',
      purchasedBooks: [1,2,3,4,5,6,7,8,9,10],
      joinDate: new Date().toISOString(), isAdmin: false
    });
  }

  if (!hasAdmin) {
    users.push({
      id: 0, fullName: 'Administrator', firstName: 'Admin', lastName: 'Admin',
      email: 'admin@lavoix.cm', phone: '+237 699000000', password: 'Admin@2025',
      plan: 'admin', token: '00000', tokenVerified: true,
      paymentDone: true, paymentMethod: 'admin',
      purchasedBooks: [], joinDate: new Date().toISOString(), isAdmin: true
    });
  }

  DB.saveUsers(users);
}

initDemoData();
