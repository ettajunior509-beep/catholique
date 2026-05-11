// ═══════════════════════════════════════════════════════
//  LA VOIX DE L'EGLISE LIBRARY — DRM & Content Protection
// ═══════════════════════════════════════════════════════

const DRM = {
  // Disable right-click context menu
  blockContextMenu() {
    document.addEventListener('contextmenu', e => {
      e.preventDefault();
      showToast('Content is protected — right-click disabled', 'error');
      return false;
    });
  },

  // Block keyboard shortcuts for screenshots / saving
  blockKeyShortcuts() {
    document.addEventListener('keydown', e => {
      const blocked = [
        e.key === 'PrintScreen',
        (e.ctrlKey || e.metaKey) && e.key === 's',
        (e.ctrlKey || e.metaKey) && e.key === 'p',
        (e.ctrlKey || e.metaKey) && e.key === 'u',
        (e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'i' || e.key === 'I'),
        (e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'j' || e.key === 'J'),
        e.key === 'F12',
      ];
      if (blocked.some(Boolean)) {
        e.preventDefault();
        showToast('🚫 This action is not permitted on protected content', 'error');
        return false;
      }
    });
  },

  // Block text selection on protected elements
  blockSelection() {
    document.addEventListener('selectstart', e => {
      if (e.target.closest('.protected-content')) {
        e.preventDefault();
        return false;
      }
    });
  },

  // Block drag-and-drop of images
  blockDragDrop() {
    document.addEventListener('dragstart', e => {
      if (e.target.tagName === 'IMG' || e.target.closest('.protected-content')) {
        e.preventDefault();
        return false;
      }
    });
    document.addEventListener('drop', e => e.preventDefault());
  },

  // Detect DevTools open (basic heuristic)
  detectDevTools() {
    let devToolsOpen = false;
    const threshold = 160;
    setInterval(() => {
      const widthDiff = window.outerWidth - window.innerWidth > threshold;
      const heightDiff = window.outerHeight - window.innerHeight > threshold;
      if ((widthDiff || heightDiff) && !devToolsOpen) {
        devToolsOpen = true;
        document.getElementById('devtools-warning')?.classList.remove('hidden');
      } else if (!widthDiff && !heightDiff && devToolsOpen) {
        devToolsOpen = false;
        document.getElementById('devtools-warning')?.classList.add('hidden');
      }
    }, 1000);
  },

  // Add dynamic watermark to viewer area
  addWatermark(container, username, email) {
    const watermarks = container.querySelectorAll('.drm-watermark');
    watermarks.forEach(w => w.remove());

    const positions = [
      { top: '15%', left: '10%', rotate: '-25deg', opacity: 0.07 },
      { top: '50%', left: '55%', rotate: '-25deg', opacity: 0.07 },
      { top: '80%', left: '20%', rotate: '-25deg', opacity: 0.07 },
    ];

    positions.forEach(pos => {
      const wm = document.createElement('div');
      wm.className = 'drm-watermark';
      wm.style.cssText = `
        position:absolute; top:${pos.top}; left:${pos.left};
        transform:rotate(${pos.rotate}); opacity:${pos.opacity};
        font-size:0.9rem; font-weight:700; color:#c9a84c;
        pointer-events:none; z-index:50; letter-spacing:2px;
        font-family:'Cinzel',serif; white-space:nowrap; user-select:none;
      `;
      wm.textContent = `LA VOIX DE L'EGLISE • ${email || username} • LICENSED COPY`;
      container.appendChild(wm);
    });
  },

  // Blur content when window loses focus
  setupFocusBlur(container) {
    const overlay = document.createElement('div');
    overlay.id = 'focus-overlay';
    overlay.style.cssText = `
      position:absolute; inset:0; z-index:100;
      background:rgba(10,13,26,0.92); backdrop-filter:blur(20px);
      display:none; align-items:center; justify-content:center;
      flex-direction:column; gap:1rem; color:#c9a84c; font-family:'Cinzel',serif;
    `;
    overlay.innerHTML = `
      <div style="font-size:3rem">🔒</div>
      <div style="font-size:1.1rem;font-weight:700">Content Protected</div>
      <div style="font-size:0.8rem;color:#8899bb;font-family:'Inter',sans-serif">Click here to resume reading</div>
    `;
    overlay.addEventListener('click', () => { overlay.style.display = 'none'; });
    container.appendChild(overlay);

    window.addEventListener('blur', () => {
      overlay.style.display = 'flex';
    });
    window.addEventListener('focus', () => {
      setTimeout(() => { overlay.style.display = 'none'; }, 300);
    });
  },

  // Initialize all DRM protections
  init(container, user) {
    this.blockContextMenu();
    this.blockKeyShortcuts();
    this.blockSelection();
    this.blockDragDrop();
    this.detectDevTools();
    if (container && user) {
      this.addWatermark(container, user.fullName, user.email);
      this.setupFocusBlur(container);
    }
  }
};
