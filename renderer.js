// DOM Elements
const editor = document.getElementById('editor');
const wordCountEl = document.getElementById('word-count');
const charCountEl = document.getElementById('char-count');
const saveStatusEl = document.getElementById('save-status');

const btnMinimize = document.getElementById('btn-minimize');
const btnMaximize = document.getElementById('btn-maximize');
const btnClose = document.getElementById('btn-close');

const sidebar = document.getElementById('sidebar');
const btnSidebarToggle = document.getElementById('btn-sidebar-toggle');
const panelLibrary = document.getElementById('panel-library');
const btnSelectFolder = document.getElementById('btn-select-folder');
const btnOpenFolderEmpty = document.getElementById('btn-open-folder-empty');
const btnAddFile = document.getElementById('btn-add-file');
const currentFolderNameEl = document.getElementById('current-folder-name');
const fileListContainer = document.getElementById('file-list-container');
const sidebarResizeHandle = document.getElementById('sidebar-resize-handle');

// Navigation elements in file explorer
const btnLibraryUp = document.getElementById('btn-library-up');
const btnLibraryHome = document.getElementById('btn-library-home');

// Floating Browser Elements
const floatingBrowser = document.getElementById('floating-browser');
const btnBrowserClose = document.getElementById('btn-browser-close');
const btnBrowserBack = document.getElementById('btn-browser-back');
const btnBrowserForward = document.getElementById('btn-browser-forward');
const btnBrowserReload = document.getElementById('btn-browser-reload');
const btnBrowserUnfloat = document.getElementById('btn-browser-unfloat');
const browserUrlInput = document.getElementById('browser-url-input');
const browserViewContainer = document.getElementById('browser-view-container');
const browserTabsContainer = document.getElementById('browser-tabs');
const btnBrowserNewTab = document.getElementById('btn-browser-new-tab');
const mainContainer = document.getElementById('main-container');
const snapIndicator = document.getElementById('browser-snap-indicator');
const btnBrowserToggle = document.getElementById('btn-browser-toggle');
const btnBrowserStudy = document.getElementById('btn-browser-study');
const browserStudySidebar = document.getElementById('browser-study-sidebar');
const btnCloseStudy = document.getElementById('btn-close-study');
const studyScratchpad = document.getElementById('study-scratchpad');

// Search Engine Selector Elements
const btnSearchEngineSelect = document.getElementById('btn-search-engine-select');
const searchEngineMenu = document.getElementById('search-engine-menu');
const searchEngineIcon = document.getElementById('search-engine-icon');
const resizeOverlay = document.getElementById('resize-overlay');

// Search Engine Mappings
const SEARCH_ENGINES = {
  google: {
    name: 'Google',
    url: 'https://www.google.com/search?q=',
    icon: 'G',
    home: 'https://www.google.com'
  },
  duckduckgo: {
    name: 'DuckDuckGo',
    url: 'https://duckduckgo.com/?q=',
    icon: 'D',
    home: 'https://duckduckgo.com'
  },
  bing: {
    name: 'Bing',
    url: 'https://www.bing.com/search?q=',
    icon: 'B',
    home: 'https://www.bing.com'
  },
  wikipedia: {
    name: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Special:Search?search=',
    icon: 'W',
    home: 'https://en.wikipedia.org'
  }
};

let currentSearchEngine = localStorage.getItem('aeronote-search-engine') || 'google';

function getSearchEngineHome() {
  return SEARCH_ENGINES[currentSearchEngine]?.home || 'https://www.google.com';
}

function getSearchEngineQueryUrl(query) {
  const engine = SEARCH_ENGINES[currentSearchEngine] || SEARCH_ENGINES.google;
  return engine.url + encodeURIComponent(query);
}

function setSearchEngine(engineKey, refreshTab = true) {
  if (!SEARCH_ENGINES[engineKey]) return;
  currentSearchEngine = engineKey;
  localStorage.setItem('aeronote-search-engine', engineKey);

  if (searchEngineIcon) {
    searchEngineIcon.textContent = SEARCH_ENGINES[engineKey].icon;
  }

  document.querySelectorAll('.search-engine-option').forEach(opt => {
    opt.classList.toggle('active', opt.getAttribute('data-engine') === engineKey);
  });

  if (refreshTab && activeTabId !== null) {
    const tab = browserTabs.find(t => t.id === activeTabId);
    if (tab && tab.webview) {
      const oldHomes = Object.values(SEARCH_ENGINES).map(se => se.home.toLowerCase());
      if (oldHomes.includes(tab.url.toLowerCase()) || tab.url === '' || tab.url === 'about:blank') {
        const homeUrl = getSearchEngineHome();
        if (window.api && window.api.isMobile) {
          tab.url = homeUrl;
          browserUrlInput.value = homeUrl;
        } else {
          tab.webview.src = homeUrl;
          tab.url = homeUrl;
          browserUrlInput.value = homeUrl;
        }
      }
    }
  }
}

function initSearchEngine() {
  const savedEngine = localStorage.getItem('aeronote-search-engine') || 'google';
  setSearchEngine(savedEngine, false);

  if (btnSearchEngineSelect) {
    btnSearchEngineSelect.addEventListener('click', (e) => {
      e.stopPropagation();
      searchEngineMenu.classList.toggle('hidden');
    });
  }

  document.querySelectorAll('.search-engine-option').forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      const engineKey = opt.getAttribute('data-engine');
      setSearchEngine(engineKey);
      searchEngineMenu.classList.add('hidden');
    });
  });

  document.addEventListener('click', () => {
    if (searchEngineMenu) searchEngineMenu.classList.add('hidden');
  });
}


// Toolbar Elements
const btnFileTab = document.getElementById('btn-file-tab');
const btnLayoutTab = document.getElementById('btn-layout-tab');
const btnFormatTab = document.getElementById('btn-format-tab');
const btnViewTab = document.getElementById('btn-view-tab');

const dropdownFile = document.getElementById('dropdown-file');
const dropdownLayout = document.getElementById('dropdown-layout');
const dropdownFormat = document.getElementById('dropdown-format');
const dropdownView = document.getElementById('dropdown-view');

// File Menu Options
const menuNewFile = document.getElementById('menu-new-file');
const menuOpenFile = document.getElementById('menu-open-file');
const menuSaveFile = document.getElementById('menu-save-file');
const menuSaveAsFile = document.getElementById('menu-save-as-file');
const menuExportHtml = document.getElementById('menu-export-html');
const menuExportPdf = document.getElementById('menu-export-pdf');
const menuExportMd = document.getElementById('menu-export-md');

// Layout Options
const inputWatermark = document.getElementById('input-watermark');
const btnSaveWatermark = document.getElementById('btn-save-watermark');

// View Options
const menuPreviewFile = document.getElementById('menu-preview-file');
const menuToggleBrowser = document.getElementById('menu-toggle-browser');

// Preview Modal Elements
const previewModal = document.getElementById('preview-modal');
const previewWatermarkOverlay = document.getElementById('preview-watermark-overlay');
const previewContent = document.getElementById('preview-content');
const btnPreviewExportPdf = document.getElementById('btn-preview-export-pdf');
const btnPreviewExportHtml = document.getElementById('btn-preview-export-html');
const btnPreviewExportMd = document.getElementById('btn-preview-export-md');
const btnPreviewClose = document.getElementById('btn-preview-close');

// Titlebar Title
const titleSpan = document.querySelector('#titlebar .app-logo span');

// Drawing DOM Elements
const btnModeText = document.getElementById('btn-mode-text');
const btnModeSplit = document.getElementById('btn-mode-split');
const btnModeScribble = document.getElementById('btn-mode-scribble');
const scribbleContainer = document.getElementById('scribble-container');
const scribbleCanvas = document.getElementById('scribble-canvas');
const btnDrawPen = document.getElementById('btn-draw-pen');
const btnFingerDraw = document.getElementById('btn-finger-draw');
const btnPalmRejection = document.getElementById('btn-palm-rejection');
const sliderBrushSize = document.getElementById('slider-brush-size');
const brushSizeVal = document.getElementById('brush-size-val');
const browserWebviewOverlay = document.getElementById('browser-webview-overlay');
const btnDrawHighlighter = document.getElementById('btn-draw-highlighter');
const btnDrawEraser = document.getElementById('btn-draw-eraser');
const btnDrawUndo = document.getElementById('btn-draw-undo');
const btnDrawRedo = document.getElementById('btn-draw-redo');
const btnDrawClear = document.getElementById('btn-draw-clear');
const scribbleToolbar = document.getElementById('scribble-toolbar-section');
const normalColorsGroup = document.getElementById('normal-colors-group');
const highlighterColorsGroup = document.getElementById('highlighter-colors-group');
const btnDrawAddPage = document.getElementById('btn-draw-add-page');
const eraserModeGroup = document.getElementById('eraser-mode-group');
const eraserModeDivider = document.getElementById('eraser-mode-divider');
const btnEraserArea = document.getElementById('btn-eraser-area');
const btnEraserStroke = document.getElementById('btn-eraser-stroke');

// Dashboard Elements
const btnModeDashboard = document.getElementById('btn-mode-dashboard');
const dashboardContainer = document.getElementById('dashboard-container');
const menuToggleTheme = document.getElementById('menu-toggle-theme');
const dashboardSearchInput = document.getElementById('dashboard-search-input');
const btnEmptyBin = document.getElementById('btn-empty-bin');
const dashboardNotesGrid = document.getElementById('dashboard-notes-grid');
const dashboardNotesEmpty = document.getElementById('dashboard-notes-empty');
const dashboardBinList = document.getElementById('dashboard-bin-list');
const dashboardBinEmpty = document.getElementById('dashboard-bin-empty');
const statTotalNotes = document.getElementById('stat-total-notes');
const statBinCount = document.getElementById('stat-bin-count');
const statCurrentFolder = document.getElementById('stat-current-folder');
const btnBannerAddNote = document.getElementById('btn-banner-add-note');
const btnDashboardChangeDir = document.getElementById('btn-dashboard-change-dir');
const dashboardListModal = document.getElementById('dashboard-list-modal');
const dashboardListTitle = document.getElementById('dashboard-list-title');
const dashboardListIcon = document.getElementById('dashboard-list-icon');
const dashboardListItems = document.getElementById('dashboard-list-items');
const dashboardListEmpty = document.getElementById('dashboard-list-empty');
const btnDashboardListClose = document.getElementById('btn-dashboard-list-close');

// State Tracking
let currentFilePath = null;
let currentWatermark = '';
let currentMargin = 'normal';
let currentFontFamily = 'SF Pro Text';
let currentFontSize = '15px';
let currentAccentColor = '#ff3344';
let saveTimeout = null;
let isEditingPlainText = false;
let currentTheme = localStorage.getItem('aeronote-theme') || 'dark'; // 'dark' | 'light'
let dashboardAllNotes = []; // Stores the scanned notes list

// Scribble Drawing State
let currentMode = 'text'; // 'text' | 'scribble' | 'dashboard'
let isDrawing = false;
let drawPaths = []; // format: { tool, color, width, points: [{x, y, pressure}], layerId }
let activeDrawTool = 'pen'; // 'pen' | 'eraser' | 'highlighter'
let activeDrawColor = '#ffffff';
let activeHighlighterColor = 'rgba(255, 149, 0, 0.4)';
let activeDrawWidth = 2;
let scribbleCtx = null;
let zoomLevel = 1.0;
let isFingerDrawActive = false;
let isPalmRejectionActive = true;

// Touch tracking state for panning & zoom gestures
let touchPointers = [];
let isPanning = false;
let isPinching = false;
let startPinchDist = 0;
let startZoomLevel = 1.0;
let panStartX = 0;
let panStartY = 0;
let startScrollLeft = 0;
let startScrollTop = 0;
let currentTemplateType = 'none'; // 'none' | 'dotted' | 'square' | 'lines'
let currentTemplateSpacing = 'normal'; // 'narrow' | 'normal' | 'wide'

// Scrolling Scribble Pages Guides
let pageHeight = 1123;
let numPages = 4;
let eraserMode = 'area'; // 'area' | 'stroke'
let undoStack = []; // snapshot undo list
let redoStack = []; // snapshot redo list

// Layers State
let layers = [{ id: 'default', name: 'Background Layer', visible: true }];
let activeLayerId = 'default';
let offscreenCanvas = null;
let offscreenCtx = null;

// Helpers to check and set up editing mode (HTML/Source Code as plain text vs Rich Text)
function shouldLoadAsPlainText(filePath, content) {
  if (!filePath) return false;
  const ext = filePath.split('.').pop().toLowerCase();
  if (ext === 'html' || ext === 'htm') {
    return true;
  }
  const lowerContent = (content || '').toLowerCase();
  if (lowerContent.includes('<!doctype html>') ||
    lowerContent.includes('<html') ||
    lowerContent.includes('<head') ||
    lowerContent.includes('<body') ||
    lowerContent.includes('<script') ||
    lowerContent.includes('<style')) {
    return true;
  }
  return false;
}

let canvasImages = []; // Array of { id, src, x, y, width, height, rotation, layerId, el: HTMLImageElement }

function loadCanvasImages(images) {
  const imagesOverlay = document.getElementById('scribble-images-overlay');
  if (imagesOverlay) imagesOverlay.innerHTML = '';
  canvasImages = [];

  images.forEach(img => {
    const imgEl = new Image();
    imgEl.src = img.src;
    const newImg = {
      id: img.id,
      src: img.src,
      x: img.x,
      y: img.y,
      width: img.width,
      height: img.height,
      rotation: img.rotation,
      layerId: img.layerId,
      el: imgEl
    };
    canvasImages.push(newImg);
    imgEl.onload = () => {
      createInteractiveImageDOM(newImg);
      redrawScribbleCanvas();
    };
  });
}

function setupFileMode(filePath, content) {
  // Clear existing images DOM
  const imagesOverlay = document.getElementById('scribble-images-overlay');
  if (imagesOverlay) imagesOverlay.innerHTML = '';
  canvasImages = [];

  if (filePath && filePath.endsWith('.aeronote')) {
    try {
      const data = JSON.parse(content || '{}');
      editor.innerHTML = data.textContent || '';
      drawPaths = data.scribblePaths || [];
      layers = data.scribbleLayers || [{ id: 'default', name: 'Background Layer', visible: true }];
      numPages = data.scribblePages || 4;
      currentTemplateType = data.scribbleTemplateType || 'none';
      currentTemplateSpacing = data.scribbleTemplateSpacing || 'normal';
      activeLayerId = layers[layers.length - 1].id;
      undoStack = [];
      redoStack = [];

      const savedImages = data.scribbleImages || [];
      loadCanvasImages(savedImages);

      setAppMode(data.mode || 'text');
      updateLayersUI();
      updateTemplateUI();
      redrawScribbleCanvas();
      return;
    } catch (e) {
      console.error('Error parsing .aeronote file JSON:', e);
    }
  }

  // Check for vector paths comment
  const pathsMatch = (content || '').match(/<!-- aeronote-vector-paths: (.*) -->/);
  const layersMatch = (content || '').match(/<!-- aeronote-layers: (.*) -->/);
  const pagesMatch = (content || '').match(/<!-- aeronote-num-pages: (.*) -->/);
  const templateTypeMatch = (content || '').match(/<!-- aeronote-template-type: (.*) -->/);
  const templateSpacingMatch = (content || '').match(/<!-- aeronote-template-spacing: (.*) -->/);
  if (pathsMatch) {
    try {
      drawPaths = JSON.parse(pathsMatch[1]);
      undoStack = [];
      redoStack = [];

      if (layersMatch) {
        layers = JSON.parse(layersMatch[1]);
      } else {
        layers = [{ id: 'default', name: 'Background Layer', visible: true }];
        drawPaths.forEach(p => { if (!p.layerId) p.layerId = 'default'; });
      }
      activeLayerId = layers[layers.length - 1].id;

      if (pagesMatch) {
        numPages = parseInt(pagesMatch[1], 10);
      } else {
        numPages = 4;
      }

      currentTemplateType = templateTypeMatch ? templateTypeMatch[1] : 'none';
      currentTemplateSpacing = templateSpacingMatch ? templateSpacingMatch[1] : 'normal';

      const modeMatch = (content || '').match(/<!-- aeronote-mode: (.*) -->/);
      const fileMode = modeMatch ? modeMatch[1] : 'scribble';
      setAppMode(fileMode);
      updateLayersUI();
      updateTemplateUI();
      redrawScribbleCanvas();
      
      if (fileMode === 'split') {
        let textPart = content || '';
        const imgIndex = textPart.indexOf('\n\n![Handwritten Note](');
        if (imgIndex !== -1) {
          textPart = textPart.substring(0, imgIndex);
        } else {
          const imgIndex2 = textPart.indexOf('![Handwritten Note](');
          if (imgIndex2 !== -1) {
            textPart = textPart.substring(0, imgIndex2);
          }
        }
        textPart = textPart.replace(/<!-- aeronote-vector-paths:[\s\S]*?-->/g, '')
                           .replace(/<!-- aeronote-layers:[\s\S]*?-->/g, '')
                           .replace(/<!-- aeronote-num-pages:[\s\S]*?-->/g, '')
                           .replace(/<!-- aeronote-template-type:[\s\S]*?-->/g, '')
                           .replace(/<!-- aeronote-template-spacing:[\s\S]*?-->/g, '')
                           .replace(/<!-- aeronote-mode:[\s\S]*?-->/g, '')
                           .trim();
        isEditingPlainText = shouldLoadAsPlainText(filePath, textPart);
        if (isEditingPlainText) {
          editor.textContent = textPart;
        } else {
          editor.innerHTML = textPart;
        }
      } else {
        isEditingPlainText = false;
        editor.innerHTML = '';
      }
      return;
    } catch (e) {
      console.error('Error parsing vector paths:', e);
    }
  }

  // Otherwise, default to text mode
  currentTemplateType = 'none';
  currentTemplateSpacing = 'normal';
  updateTemplateUI();
  setAppMode('text');
  isEditingPlainText = shouldLoadAsPlainText(filePath, content);
  if (isEditingPlainText) {
    editor.textContent = content || '';
  } else {
    editor.innerHTML = content || '';
  }
}

// Initialize Editor content on launch
window.addEventListener('DOMContentLoaded', async () => {
  try {
    // Run intro animation first, then load the rest
    await runIntroAnimation();

    // Load persisted accent color
    const savedAccent = localStorage.getItem('aeronote-accent');
    if (savedAccent) {
      applyAccentColor(savedAccent);
    } else {
      applyAccentColor('#ff3344');
    }

    // Load persisted theme
    const savedTheme = localStorage.getItem('aeronote-theme') || 'dark';
    applyAppTheme(savedTheme);

    // Set default active classes for font and size
    updateFontFamilyActive(currentFontFamily);
    updateFontSizeActive(currentFontSize);

    const content = await window.api.loadContent();
    setupFileMode(null, content);
    updateMetrics(editor.innerText || editor.textContent || '');
    updateTitle(null);

    // Set default margin
    applyMargin('normal');

    // Restore sidebar state and width
    const savedOpen = localStorage.getItem('aeronote-sidebar-open');
    if (savedOpen === 'true') {
      toggleSidebar(true);
    } else {
      toggleSidebar(false);
    }

    // Force web companion browser closed on default per user request
    floatingBrowser.classList.add('browser-hidden');
    localStorage.setItem('aeronote-browser-open', 'false');

    // Restore panel order preference
    const savedPanelOrder = localStorage.getItem('aeronote-panel-order') || 'editor-left';
    applyPanelOrder(savedPanelOrder, false);

    updateEditorMargin();
    updateUnfloatButton();

    // Check if we've already selected a folder before (one-time onboarding)
    const hasSelectedFolder = localStorage.getItem('aeronote-folder-selected') === 'true';
    let savedFolder = localStorage.getItem('aeronote-library-folder');

    if (!savedFolder || savedFolder === 'virtual://this-pc') {
      try {
        const defaultDir = await window.api.getDefaultNotesDirectory();
        if (defaultDir) {
          savedFolder = defaultDir;
          localStorage.setItem('aeronote-library-folder', defaultDir);
          localStorage.setItem('aeronote-folder-selected', 'true');
        }
      } catch (e) {
        console.error('Failed to get default notes directory:', e);
      }
    }

    if (savedFolder && savedFolder !== 'virtual://this-pc') {
      showLandingScreen(false);
      await loadFolder(savedFolder);
      setAppMode('dashboard');
    } else {
      showLandingScreen(true);
    }

    // Focus the editor immediately if not in dashboard mode
    if (currentMode !== 'dashboard') {
      editor.focus();
    }

    // Initialize scribble drawing canvas and controls
    initScribbleDrawing();

    // Mobile navigation click event binding
    const mobDashboard = document.getElementById('mobile-nav-dashboard');
    const mobText = document.getElementById('mobile-nav-text');
    const mobSplit = document.getElementById('mobile-nav-split');
    const mobScribble = document.getElementById('mobile-nav-scribble');

    if (mobDashboard) {
      mobDashboard.addEventListener('click', () => {
        if (btnModeDashboard) btnModeDashboard.click();
      });
    }
    if (mobText) {
      mobText.addEventListener('click', () => {
        btnModeText.click();
      });
    }
    if (mobSplit) {
      mobSplit.addEventListener('click', () => {
        if (btnModeSplit) btnModeSplit.click();
      });
    }
    if (mobScribble) {
      mobScribble.addEventListener('click', () => {
        btnModeScribble.click();
      });
    }

    // Mobile sidebar backdrop click
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');
    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener('click', () => {
        toggleSidebar(false);
      });
    }
  } catch (error) {
    console.error('Failed to load initial content:', error);
  }
});

// ==========================================================================
// Intro Rocket Launch Animation
// ==========================================================================
function runIntroAnimation() {
  return new Promise((resolve) => {
    const overlay = document.getElementById('intro-overlay');
    const wrapper = document.getElementById('intro-triangle-wrapper');
    const smokeCanvas = document.getElementById('intro-smoke-canvas');
    const greetingOverlay = document.getElementById('greeting-overlay');
    if (!overlay || !wrapper) { resolve(); return; }

    const smokeCtx = smokeCanvas ? smokeCanvas.getContext('2d') : null;
    smokeCanvas.width = window.innerWidth;
    smokeCanvas.height = window.innerHeight;

    let particles = [];
    let animFrame = null;
    let smokeRunning = true;

    // Smoke particle emitter
    function spawnSmoke(cx, cy) {
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: cx + (Math.random() - 0.5) * 20,
          y: cy + Math.random() * 10,
          vx: (Math.random() - 0.5) * 1.2,
          vy: Math.random() * 1.5 + 0.5,
          alpha: 0.55,
          size: Math.random() * 14 + 6,
          decay: Math.random() * 0.012 + 0.008
        });
      }
    }

    let wrapperRect = wrapper.getBoundingClientRect();
    let smokeCx = wrapperRect.left + wrapperRect.width / 2;
    let smokeCy = wrapperRect.bottom;

    function drawSmoke() {
      if (!smokeCtx || !smokeRunning) return;
      smokeCtx.clearRect(0, 0, smokeCanvas.width, smokeCanvas.height);
      particles = particles.filter(p => p.alpha > 0);
      particles.forEach(p => {
        smokeCtx.save();
        const grad = smokeCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, getAccentRGBA(p.alpha * 0.6));
        grad.addColorStop(0.4, `rgba(100,60,60,${p.alpha * 0.4})`);
        grad.addColorStop(1, `rgba(30,20,20,0)`);
        smokeCtx.fillStyle = grad;
        smokeCtx.beginPath();
        smokeCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        smokeCtx.fill();
        smokeCtx.restore();
        p.x += p.vx;
        p.y += p.vy;
        p.size += 0.5;
        p.alpha -= p.decay;
      });
      animFrame = requestAnimationFrame(drawSmoke);
    }

    // Phase 1: Pulsate for ~1.8 seconds, then launch with smoke together
    const pulseTimer = setTimeout(() => {
      // Launch rocket immediately
      wrapper.classList.add('launching');

      // Delay smoke until triangle actually starts moving upward (~400ms into the launch)
      let launchSmokeInterval;
      const smokeDelayTimer = setTimeout(() => {
        drawSmoke();
        let launchY;
        launchSmokeInterval = setInterval(() => {
          wrapperRect = wrapper.getBoundingClientRect();
          smokeCx = wrapperRect.left + wrapperRect.width / 2;
          if (launchY === undefined) launchY = wrapperRect.bottom - 5;
          launchY -= 10;
          spawnSmoke(smokeCx + (Math.random() - 0.5) * 12, launchY);
          spawnSmoke(smokeCx + (Math.random() - 0.5) * 8, launchY + 10);
          spawnSmoke(smokeCx + (Math.random() - 0.5) * 16, launchY + 20);
        }, 35);
      }, 400);

      // Phase 2: After launch, show greeting
      setTimeout(() => {
        clearInterval(launchSmokeInterval);
        clearTimeout(smokeDelayTimer);
        smokeRunning = false;
        if (animFrame) cancelAnimationFrame(animFrame);
        overlay.classList.add('hidden');

        // Show greeting screen
        if (greetingOverlay) {
          greetingOverlay.classList.remove('greeting-hidden');

          // Personalize greeting
          const hour = new Date().getHours();
          const greetText = document.getElementById('greeting-text');
          if (greetText) {
            if (hour < 12) greetText.textContent = 'Good morning.';
            else if (hour < 17) greetText.textContent = 'Good afternoon.';
            else greetText.textContent = 'Good evening.';
          }

          // Hold greeting then fade it out
          setTimeout(() => {
            greetingOverlay.classList.add('greeting-fading-out');
            setTimeout(() => {
              greetingOverlay.classList.add('greeting-hidden');
              resolve();
            }, 650);
          }, 1400);
        } else {
          resolve();
        }
      }, 900);
    }, 1800);
  });
}

// ==========================================================================
// Universal App-Themed Dialog Helpers (replacing native alert/confirm/prompt)
// ==========================================================================
function appAlert(message, title = 'AeroNote') {
  return new Promise((resolve) => {
    const modal = document.getElementById('app-dialog-modal');
    const titleEl = document.getElementById('app-dialog-title');
    const msgEl = document.getElementById('app-dialog-message');
    const inputEl = document.getElementById('app-dialog-input');
    const actionsEl = document.getElementById('app-dialog-actions');
    if (!modal) { window.alert(message); resolve(); return; }

    titleEl.textContent = title;
    msgEl.textContent = message;
    inputEl.style.display = 'none';
    actionsEl.innerHTML = '';

    const btnOk = document.createElement('button');
    btnOk.className = 'custom-alert-btn primary';
    btnOk.textContent = 'OK';
    actionsEl.appendChild(btnOk);

    modal.classList.remove('modal-hidden');
    btnOk.focus();

    btnOk.onclick = () => {
      modal.classList.add('modal-hidden');
      resolve();
    };
  });
}

function appConfirm(message, title = 'AeroNote') {
  return new Promise((resolve) => {
    const modal = document.getElementById('app-dialog-modal');
    const titleEl = document.getElementById('app-dialog-title');
    const msgEl = document.getElementById('app-dialog-message');
    const inputEl = document.getElementById('app-dialog-input');
    const actionsEl = document.getElementById('app-dialog-actions');
    if (!modal) { resolve(window.confirm(message)); return; }

    titleEl.textContent = title;
    msgEl.textContent = message;
    inputEl.style.display = 'none';
    actionsEl.innerHTML = '';

    const btnCancel = document.createElement('button');
    btnCancel.className = 'custom-alert-btn';
    btnCancel.textContent = 'Cancel';

    const btnOk = document.createElement('button');
    btnOk.className = 'custom-alert-btn primary';
    btnOk.textContent = 'Confirm';

    actionsEl.appendChild(btnCancel);
    actionsEl.appendChild(btnOk);
    modal.classList.remove('modal-hidden');
    btnOk.focus();

    const close = (val) => {
      modal.classList.add('modal-hidden');
      resolve(val);
    };
    btnCancel.onclick = () => close(false);
    btnOk.onclick = () => close(true);
  });
}

function appPrompt(message, defaultValue = '', title = 'AeroNote') {
  return new Promise((resolve) => {
    const modal = document.getElementById('app-dialog-modal');
    const titleEl = document.getElementById('app-dialog-title');
    const msgEl = document.getElementById('app-dialog-message');
    const inputEl = document.getElementById('app-dialog-input');
    const actionsEl = document.getElementById('app-dialog-actions');
    if (!modal) { resolve(window.prompt(message, defaultValue)); return; }

    titleEl.textContent = title;
    msgEl.textContent = message;
    inputEl.style.display = 'block';
    inputEl.value = defaultValue;
    actionsEl.innerHTML = '';

    const btnCancel = document.createElement('button');
    btnCancel.className = 'custom-alert-btn';
    btnCancel.textContent = 'Cancel';

    const btnOk = document.createElement('button');
    btnOk.className = 'custom-alert-btn primary';
    btnOk.textContent = 'OK';

    actionsEl.appendChild(btnCancel);
    actionsEl.appendChild(btnOk);
    modal.classList.remove('modal-hidden');
    inputEl.focus();
    inputEl.select();

    const close = (val) => {
      modal.classList.add('modal-hidden');
      inputEl.style.display = 'none';
      resolve(val);
    };
    btnCancel.onclick = () => close(null);
    btnOk.onclick = () => close(inputEl.value);
    inputEl.onkeydown = (e) => {
      if (e.key === 'Enter') close(inputEl.value);
      if (e.key === 'Escape') close(null);
    };
  });
}

// Calculate and update word and character counts
function updateMetrics(text) {
  const chars = text.length;

  // Clean whitespace and split words
  const wordsArray = text.trim().split(/\s+/).filter(word => word.length > 0);
  const words = wordsArray.length;

  wordCountEl.textContent = `${words} word${words !== 1 ? 's' : ''}`;
  charCountEl.textContent = `${chars} character${chars !== 1 ? 's' : ''}`;
}

// Perform Auto-Save action with UI updates
async function performSave() {
  saveStatusEl.textContent = 'Saving...';
  saveStatusEl.className = 'saving';

  try {
    let content;
    const isAeroNote = currentFilePath && currentFilePath.endsWith('.aeronote');

    if (isAeroNote) {
      const data = {
        type: 'aeronote',
        version: '1.0',
        mode: currentMode,
        textContent: editor.innerHTML,
        scribblePaths: drawPaths,
        scribbleLayers: layers,
        scribblePages: numPages,
        scribbleTemplateType: currentTemplateType,
        scribbleTemplateSpacing: currentTemplateSpacing,
        scribbleImages: canvasImages.map(img => ({
          id: img.id,
          src: img.src,
          x: img.x,
          y: img.y,
          width: img.width,
          height: img.height,
          rotation: img.rotation,
          layerId: img.layerId
        }))
      };
      content = JSON.stringify(data, null, 2);
    } else {
      if (currentMode === 'scribble') {
        const base64Image = getCanvasDataURLWithoutGuides();
        content = `![Handwritten Note](${base64Image})\n\n<!-- aeronote-vector-paths: ${JSON.stringify(drawPaths)}  -->\n<!-- aeronote-layers: ${JSON.stringify(layers)}  -->\n<!-- aeronote-num-pages: ${numPages}  -->\n<!-- aeronote-template-type: ${currentTemplateType}  -->\n<!-- aeronote-template-spacing: ${currentTemplateSpacing}  -->\n<!-- aeronote-mode: scribble -->`;
      } else if (currentMode === 'split') {
        const base64Image = getCanvasDataURLWithoutGuides();
        const textVal = isEditingPlainText ? editor.innerText : editor.innerHTML;
        content = `${textVal}\n\n![Handwritten Note](${base64Image})\n\n<!-- aeronote-vector-paths: ${JSON.stringify(drawPaths)}  -->\n<!-- aeronote-layers: ${JSON.stringify(layers)}  -->\n<!-- aeronote-num-pages: ${numPages}  -->\n<!-- aeronote-template-type: ${currentTemplateType}  -->\n<!-- aeronote-template-spacing: ${currentTemplateSpacing}  -->\n<!-- aeronote-mode: split -->`;
      } else {
        content = isEditingPlainText ? editor.innerText : editor.innerHTML;
      }
    }

    let result;
    if (currentFilePath) {
      result = await window.api.writeFile(currentFilePath, content);
    } else {
      result = await window.api.saveContent(content);
    }

    if (result && (result.success || result.filePath)) {
      saveStatusEl.textContent = 'Saved';
      saveStatusEl.className = 'saved';

      if (result.filePath && result.filePath !== currentFilePath) {
        currentFilePath = result.filePath;
        updateTitle(currentFilePath);
        
        const lastSlash = Math.max(currentFilePath.lastIndexOf('\\'), currentFilePath.lastIndexOf('/'));
        if (lastSlash !== -1) {
          const parentFolder = currentFilePath.substring(0, lastSlash);
          if (!currentFolderPath || currentFolderPath !== parentFolder) {
            localStorage.setItem('aeronote-folder-selected', 'true');
            await loadFolder(parentFolder);
          } else {
            await refreshFileList();
          }
        }
      } else {
        await refreshFileList();
      }

      if (currentMode === 'dashboard') {
        loadDashboardData();
      }
    } else {
      saveStatusEl.textContent = 'Save Error';
      saveStatusEl.className = '';
    }
  } catch (err) {
    console.error('Auto-save error:', err);
    saveStatusEl.textContent = 'Save Error';
    saveStatusEl.className = '';
  }
}

// Debounce helper for typing events
function handleInput() {
  updateMetrics(editor.innerText || editor.textContent || '');

  // Update UI status to unsaved
  saveStatusEl.textContent = 'Unsaved changes';
  saveStatusEl.className = 'saving';

  // Clear existing save timeouts
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }

  // Schedule auto-save after 750ms of inactivity
  saveTimeout = setTimeout(performSave, 750);
}

// Event listener for editor inputs
if (editor) {
  editor.addEventListener('input', handleInput);
  editor.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && link.href) {
      e.preventDefault();
      // Ensure browser is visible
      if (floatingBrowser.classList.contains('browser-hidden')) {
        toggleBrowser(true);
      }
      
      const activeTabEl = document.querySelector('.browser-tab.active');
      const activeTabId = activeTabEl ? activeTabEl.getAttribute('data-tab-id') : null;
      const tabData = activeTabId ? browserTabsData[activeTabId] : null;
      
      if (tabData && tabData.webview) {
        if (typeof tabData.webview.loadURL === 'function') {
          tabData.webview.loadURL(link.href);
        } else {
          tabData.webview.src = link.href;
        }
        tabData.url = link.href;
        if (browserUrlInput) browserUrlInput.value = link.href;
      } else {
        createNewBrowserTab(link.href);
      }
    }
  });
}

// ==========================================================================
// Toolbar Dropdown Toggle Logic
// ==========================================================================
const dropdowns = {
  file: dropdownFile,
  layout: dropdownLayout,
  format: dropdownFormat,
  view: dropdownView
};

const tabBtns = {
  file: btnFileTab,
  layout: btnLayoutTab,
  format: btnFormatTab,
  view: btnViewTab
};

function closeAllDropdowns() {
  Object.values(dropdowns).forEach(d => d.classList.remove('show'));
  Object.values(tabBtns).forEach(b => b.classList.remove('active'));
  // Collapse accordions and rotate chevrons back
  document.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('show'));
  document.querySelectorAll('.accordion-header').forEach(h => h.classList.remove('expanded'));
}

Object.keys(dropdowns).forEach(key => {
  tabBtns[key].addEventListener('click', (e) => {
    e.stopPropagation();
    const isShowing = dropdowns[key].classList.contains('show');
    closeAllDropdowns();
    if (!isShowing) {
      dropdowns[key].classList.add('show');
      tabBtns[key].classList.add('active');
    }
  });

  dropdowns[key].addEventListener('click', (e) => {
    e.stopPropagation();
  });
});

document.addEventListener('click', () => {
  closeAllDropdowns();
});

// ==========================================================================
// Titlebar Update Helper
// ==========================================================================
function updateTitle(filePath) {
  if (filePath) {
    const filename = filePath.split(/[/\\]/).pop();
    titleSpan.textContent = `AeroNote - ${filename}`;
  } else {
    titleSpan.textContent = 'AeroNote - Untitled';
  }
  updateModeButtonsState();
}

// ==========================================================================
// File Options Handlers
// ==========================================================================

// New File
menuNewFile.addEventListener('click', () => {
  closeAllDropdowns();
  createNewFileInFolder();
});

// Open File
menuOpenFile.addEventListener('click', async () => {
  closeAllDropdowns();
  try {
    const fileData = await window.api.openFileDialog();
    if (fileData) {
      currentFilePath = fileData.filePath;
      setupFileMode(currentFilePath, fileData.content);
      updateTitle(currentFilePath);
      updateMetrics(editor.innerText || editor.textContent || '');
      saveStatusEl.textContent = 'Opened';
      saveStatusEl.className = 'saved';

      // Load parent folder in sidebar
      if (currentFilePath) {
        const lastSlash = Math.max(currentFilePath.lastIndexOf('\\'), currentFilePath.lastIndexOf('/'));
        if (lastSlash !== -1) {
          const parentFolder = currentFilePath.substring(0, lastSlash);
          loadFolder(parentFolder);
        }
      }

      editor.focus();
    }
  } catch (error) {
    console.error('Error opening file:', error);
    saveStatusEl.textContent = 'Error Opening';
    saveStatusEl.className = '';
  }
});

function getFileContentToSave(filePath) {
  const isAeroNote = filePath && filePath.endsWith('.aeronote');
  if (isAeroNote || (!filePath && (currentMode === 'text' || currentMode === 'split'))) {
    const data = {
      type: 'aeronote',
      version: '1.0',
      mode: currentMode,
      textContent: editor.innerHTML,
      scribblePaths: drawPaths,
      scribbleLayers: layers,
      scribblePages: numPages,
      scribbleImages: canvasImages.map(img => ({
        id: img.id,
        src: img.src,
        x: img.x,
        y: img.y,
        width: img.width,
        height: img.height,
        rotation: img.rotation,
        layerId: img.layerId
      }))
    };
    return JSON.stringify(data, null, 2);
  } else {
    if (currentMode === 'scribble') {
      const base64Image = getCanvasDataURLWithoutGuides();
      return `![Handwritten Note](${base64Image})\n\n<!-- aeronote-vector-paths: ${JSON.stringify(drawPaths)}  -->\n<!-- aeronote-layers: ${JSON.stringify(layers)}  -->\n<!-- aeronote-num-pages: ${numPages}  -->\n<!-- aeronote-mode: scribble -->`;
    } else if (currentMode === 'split') {
      const base64Image = getCanvasDataURLWithoutGuides();
      const textVal = isEditingPlainText ? editor.innerText : editor.innerHTML;
      return `${textVal}\n\n![Handwritten Note](${base64Image})\n\n<!-- aeronote-vector-paths: ${JSON.stringify(drawPaths)}  -->\n<!-- aeronote-layers: ${JSON.stringify(layers)}  -->\n<!-- aeronote-num-pages: ${numPages}  -->\n<!-- aeronote-mode: split -->`;
    } else {
      return isEditingPlainText ? editor.innerText : editor.innerHTML;
    }
  }
}

// Save As
async function performSaveAs() {
  try {
    const result = await window.api.saveFileDialog('', currentFilePath || 'untitled.aeronote');
    if (result && result.filePath) {
      currentFilePath = result.filePath;
      const content = getFileContentToSave(currentFilePath);
      await window.api.writeFile(currentFilePath, content);

      // Update plain text mode state since extension or content might have changed
      isEditingPlainText = shouldLoadAsPlainText(currentFilePath, content);

      updateTitle(currentFilePath);
      saveStatusEl.textContent = 'Saved';
      saveStatusEl.className = 'saved';

      const lastSlash = Math.max(currentFilePath.lastIndexOf('\\'), currentFilePath.lastIndexOf('/'));
      if (lastSlash !== -1) {
        const parentFolder = currentFilePath.substring(0, lastSlash);
        if (!currentFolderPath || currentFolderPath !== parentFolder) {
          localStorage.setItem('aeronote-folder-selected', 'true');
          await loadFolder(parentFolder);
        } else {
          await refreshFileList();
        }
      }

      if (currentMode === 'dashboard') {
        loadDashboardData();
      }

      return true;
    }
  } catch (error) {
    console.error('Error saving file as:', error);
    saveStatusEl.textContent = 'Save Error';
    saveStatusEl.className = '';
  }
  return false;
}

menuSaveAsFile.addEventListener('click', () => {
  closeAllDropdowns();
  performSaveAs();
});

// Save
menuSaveFile.addEventListener('click', async () => {
  closeAllDropdowns();
  if (currentFilePath) {
    try {
      saveStatusEl.textContent = 'Saving...';
      const content = getFileContentToSave(currentFilePath);
      const result = await window.api.writeFile(currentFilePath, content);
      if (result && result.success) {
        saveStatusEl.textContent = 'Saved';
        saveStatusEl.className = 'saved';
        await refreshFileList();
        if (currentMode === 'dashboard') {
          loadDashboardData();
        }
      } else {
        saveStatusEl.textContent = 'Save Error';
        saveStatusEl.className = '';
      }
    } catch (error) {
      console.error('Error saving file:', error);
      saveStatusEl.textContent = 'Save Error';
      saveStatusEl.className = '';
    }
  } else {
    await performSaveAs();
  }
});

// ==========================================================================
// Margins Layout Handlers
// ==========================================================================
function applyMargin(marginName) {
  editor.classList.remove('margin-narrow', 'margin-normal', 'margin-wide');
  editor.classList.add(`margin-${marginName}`);

  document.querySelectorAll('.margin-option').forEach(btn => {
    if (btn.getAttribute('data-margin') === marginName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  currentMargin = marginName;
}

document.querySelectorAll('.margin-option').forEach(btn => {
  btn.addEventListener('click', () => {
    applyMargin(btn.getAttribute('data-margin'));
    closeAllDropdowns();
  });
});

// ==========================================================================
// Watermark Settings Handlers
// ==========================================================================
btnSaveWatermark.addEventListener('click', () => {
  currentWatermark = inputWatermark.value.trim();
  btnSaveWatermark.textContent = 'Set ✓';
  setTimeout(() => {
    btnSaveWatermark.textContent = 'Set';
  }, 1200);
});

// ==========================================================================
// View Options: Accordions, Fonts, Sizes, Preview & Accents
// ==========================================================================

// Accordion Toggle Logic
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', (e) => {
    e.stopPropagation();
    const contentId = header.id.replace('header-', 'content-');
    const content = document.getElementById(contentId);
    const isShowing = content.classList.contains('show');

    // Collapse all other accordions
    document.querySelectorAll('.accordion-content').forEach(c => {
      if (c.id !== contentId) c.classList.remove('show');
    });
    document.querySelectorAll('.accordion-header').forEach(h => {
      if (h.id !== header.id) h.classList.remove('expanded');
    });

    if (!isShowing) {
      content.classList.add('show');
      header.classList.add('expanded');
    } else {
      content.classList.remove('show');
      header.classList.remove('expanded');
    }
  });
});

// Font Options Selection Handlers
document.querySelectorAll('.font-option-btn').forEach(btn => {
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault(); // keep text selection and focus
  });
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const font = btn.getAttribute('data-font');
    currentFontFamily = font;
    editor.style.fontFamily = getFontFamilyStyle(font);
    updateFontFamilyActive(font);
    closeAllDropdowns();
    editor.focus();
  });
});

function updateFontFamilyActive(selectedFont) {
  document.querySelectorAll('.font-option-btn').forEach(btn => {
    if (btn.getAttribute('data-font') === selectedFont) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Font Size Selection Handlers
document.querySelectorAll('.font-size-btn').forEach(btn => {
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault(); // keep text selection and focus
  });
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const size = btn.getAttribute('data-size');
    currentFontSize = size;
    editor.style.fontSize = size;
    updateFontSizeActive(size);
    closeAllDropdowns();
    editor.focus();
  });
});

function updateFontSizeActive(selectedSize) {
  document.querySelectorAll('.font-size-btn').forEach(btn => {
    if (btn.getAttribute('data-size') === selectedSize) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function getFontFamilyStyle(font) {
  switch (font) {
    case 'SF Pro Text': return "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif";
    case 'Inter': return "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
    case 'JetBrains Mono': return "'JetBrains Mono', 'Fira Code', monospace";
    case 'Fira Code': return "'Fira Code', monospace";
    case 'Georgia': return "Georgia, serif";
    case 'Arial': return "Arial, sans-serif";
    case 'Courier New': return "'Courier New', Courier, monospace";
    default: return font;
  }
}

// Accent Color Application
function lightenColor(hex, factor) {
  const lr = Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) + (255 - parseInt(hex.slice(1, 3), 16)) * factor));
  const lg = Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) + (255 - parseInt(hex.slice(3, 5), 16)) * factor));
  const lb = Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) + (255 - parseInt(hex.slice(5, 7), 16)) * factor));
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`;
}

function darkenColor(hex, factor) {
  const dr = Math.round(parseInt(hex.slice(1, 3), 16) * (1 - factor));
  const dg = Math.round(parseInt(hex.slice(3, 5), 16) * (1 - factor));
  const db = Math.round(parseInt(hex.slice(5, 7), 16) * (1 - factor));
  return `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`;
}

function applyAccentColor(color) {
  document.documentElement.style.setProperty('--accent-color', color);

  let r = 255, g = 51, b = 68;
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  }
  document.documentElement.style.setProperty('--accent-transparent', `rgba(${r}, ${g}, ${b}, 0.15)`);
  document.documentElement.style.setProperty('--accent-r', r);
  document.documentElement.style.setProperty('--accent-g', g);
  document.documentElement.style.setProperty('--accent-b', b);
  document.documentElement.style.setProperty('--accent-hover', lightenColor(color, 0.15));
  document.documentElement.style.setProperty('--accent-dark', darkenColor(color, 0.25));

  document.querySelectorAll('.accent-text-option').forEach(btn => {
    if (btn.getAttribute('data-color') === color) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  currentAccentColor = color;
  localStorage.setItem('aeronote-accent', color);
}

function getAccentRGBA(alpha) {
  const style = getComputedStyle(document.documentElement);
  const r = style.getPropertyValue('--accent-r').trim() || '255';
  const g = style.getPropertyValue('--accent-g').trim() || '51';
  const b = style.getPropertyValue('--accent-b').trim() || '68';
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

document.querySelectorAll('.accent-text-option').forEach(btn => {
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault(); // keep text selection and focus
  });
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    applyAccentColor(btn.getAttribute('data-color'));
    closeAllDropdowns();
    editor.focus();
  });
});

// Document Preview Modal Toggle
menuPreviewFile.addEventListener('click', () => {
  closeAllDropdowns();

  if (!currentFilePath) {
    appAlert('Please open or create a note before using the document preview.', 'No Note Open');
    return;
  }

  previewWatermarkOverlay.textContent = currentWatermark;

  if (currentMode === 'scribble') {
    const base64Image = scribbleCanvas.toDataURL('image/png');
    previewContent.innerHTML = `<img src="${base64Image}" style="max-width: 100%; height: auto; display: block; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.2);" />`;
  } else if (currentMode === 'split') {
    const base64Image = scribbleCanvas.toDataURL('image/png');
    previewContent.innerHTML = `${editor.innerHTML}<br/><hr style="border: none; border-top: 1px solid var(--border-color); margin: 30px 0;" /><br/><img src="${base64Image}" style="max-width: 100%; height: auto; display: block; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.2);" />`;
  } else {
    previewContent.innerHTML = editor.innerHTML;
  }

  // Apply visual configurations to preview content
  previewContent.style.fontFamily = getFontFamilyStyle(currentFontFamily);
  previewContent.style.fontSize = currentFontSize;

  if (currentMargin === 'narrow') {
    previewContent.style.padding = '40px';
  } else if (currentMargin === 'wide') {
    previewContent.style.padding = '100px';
  } else {
    previewContent.style.padding = '70px';
  }

  previewModal.classList.remove('modal-hidden');
});

btnPreviewClose.addEventListener('click', () => {
  previewModal.classList.add('modal-hidden');
});

// ==========================================================================
// Text Formatting (Inline Color Highlights)
// ==========================================================================
document.querySelectorAll('.color-text-option').forEach(btn => {
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault(); // CRITICAL: Prevent losing focus and selection in editor
  });
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const color = btn.getAttribute('data-text-color');
    document.execCommand('foreColor', false, color);
    closeAllDropdowns();
    editor.focus();
  });
});

// Helper for print friendly inverted handwriting note
function getPrintFriendlyDrawing() {
  if (drawPaths.length === 0) {
    return getCanvasDataURLWithoutGuides();
  }

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = scribbleCanvas.width;
  tempCanvas.height = scribbleCanvas.height;
  const tempCtx = tempCanvas.getContext('2d');

  tempCtx.fillStyle = '#ffffff';
  tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

  // Create offscreen canvas to isolate erasers per layer for print friendly export
  const printOffscreen = document.createElement('canvas');
  printOffscreen.width = tempCanvas.width;
  printOffscreen.height = tempCanvas.height;
  const printOffCtx = printOffscreen.getContext('2d');

  layers.forEach(layer => {
    if (!layer.visible) return;

    const pathsInLayer = drawPaths.filter(path => path.layerId === layer.id);
    if (pathsInLayer.length === 0) return;

    printOffCtx.clearRect(0, 0, printOffscreen.width, printOffscreen.height);

    pathsInLayer.forEach(path => {
      if (path.points.length < 1) return;

      if (path.tool === 'eraser') {
        printOffCtx.globalCompositeOperation = 'destination-out';
        printOffCtx.lineWidth = path.width * 2.5;
      } else {
        printOffCtx.globalCompositeOperation = 'source-over';
        let strokeColor = path.color;
        let strokeWidth = path.width;

        if (path.tool === 'highlighter') {
          strokeColor = path.color;
          strokeWidth = path.width * 5;
        } else {
          if (strokeColor === '#ffffff' || strokeColor.toLowerCase() === '#fff') {
            strokeColor = '#141416'; // Invert white ink to dark
          } else if (strokeColor === '#ffcc00' || strokeColor.toLowerCase() === '#ffcc00') {
            strokeColor = '#d9a300'; // Darken yellow for print contrast
          }
        }

        printOffCtx.strokeStyle = strokeColor;
        printOffCtx.lineWidth = strokeWidth;
      }

      printOffCtx.lineCap = 'round';
      printOffCtx.lineJoin = 'round';

      printOffCtx.beginPath();
      const points = path.points;

      if (points.length === 1) {
        printOffCtx.fillStyle = path.tool === 'eraser' ? 'rgba(0,0,0,0)' : printOffCtx.strokeStyle;
        const radius = path.tool === 'eraser' ? path.width * 1.25 : strokeWidth / 2;
        printOffCtx.arc(points[0].x, points[0].y, radius, 0, Math.PI * 2);
        if (path.tool === 'eraser') {
          printOffCtx.globalCompositeOperation = 'destination-out';
          printOffCtx.fill();
        } else {
          printOffCtx.globalCompositeOperation = 'source-over';
          printOffCtx.fill();
        }
        return;
      }

      printOffCtx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        printOffCtx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      printOffCtx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      printOffCtx.stroke();
    });

    // Draw the print-layer onto the print-canvas
    tempCtx.drawImage(printOffscreen, 0, 0);
  });

  return tempCanvas.toDataURL('image/png');
}

// ==========================================================================
// Document Export Operations
// ==========================================================================
async function exportPdfDocument() {
  const paddingVal = currentMargin === 'narrow' ? '40px' : currentMargin === 'wide' ? '100px' : '70px';
  let bodyContent = editor.innerHTML;
  if (currentMode === 'scribble') {
    bodyContent = `<img src="${getPrintFriendlyDrawing()}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`;
  } else if (currentMode === 'split') {
    bodyContent = `${editor.innerHTML}<br/><hr style="border: none; border-top: 1px solid var(--border-color); margin: 30px 0;" /><br/><img src="${getPrintFriendlyDrawing()}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`;
  }

  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      @page {
        size: letter;
        margin: 0;
      }
      body {
        margin: 0;
        padding: 0;
        font-family: ${getFontFamilyStyle(currentFontFamily)};
        font-size: ${currentFontSize};
        background-color: #ffffff;
        color: #222222;
        position: relative;
        min-height: 100vh;
        box-sizing: border-box;
      }
      #watermark {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        font-size: 5rem;
        font-weight: 800;
        color: rgba(0, 0, 0, 0.04);
        letter-spacing: 0.15em;
        text-transform: uppercase;
        white-space: nowrap;
        pointer-events: none;
        z-index: 1;
        font-family: sans-serif;
      }
      #content {
        position: relative;
        z-index: 2;
        padding: ${paddingVal};
        line-height: 1.6;
        word-wrap: break-word;
        white-space: pre-wrap;
        box-sizing: border-box;
      }
    </style>
  </head>
  <body>
    ${currentWatermark ? `<div id="watermark">${currentWatermark}</div>` : ''}
    <div id="content">${bodyContent}</div>
  </body>
  </html>`;

  try {
    saveStatusEl.textContent = 'Exporting PDF...';
    const result = await window.api.exportPdf(htmlContent);
    if (result && result.success) {
      saveStatusEl.textContent = 'PDF Exported';
      saveStatusEl.className = 'saved';
    } else {
      saveStatusEl.textContent = 'Export Canceled';
      saveStatusEl.className = '';
    }
  } catch (error) {
    console.error('Failed to export PDF:', error);
    saveStatusEl.textContent = 'Export Error';
    saveStatusEl.className = '';
  }
}

async function exportHtmlDocument() {
  const paddingVal = currentMargin === 'narrow' ? '40px' : currentMargin === 'wide' ? '100px' : '70px';
  let bodyContent = editor.innerHTML;
  if (currentMode === 'scribble') {
    bodyContent = `<img src="${getPrintFriendlyDrawing()}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`;
  } else if (currentMode === 'split') {
    bodyContent = `${editor.innerHTML}<br/><hr style="border: none; border-top: 1px solid var(--border-color); margin: 30px 0;" /><br/><img src="${getPrintFriendlyDrawing()}" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />`;
  }

  const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>AeroNote Export</title>
  <style>
    body {
      font-family: ${getFontFamilyStyle(currentFontFamily)};
      font-size: ${currentFontSize};
      line-height: 1.6;
      color: #222222;
      padding: ${paddingVal};
      background-color: #ffffff;
      max-width: 800px;
      margin: 0 auto;
      position: relative;
    }
    #watermark {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-45deg);
      font-size: 5rem;
      font-weight: 800;
      color: rgba(0, 0, 0, 0.03);
      letter-spacing: 0.15em;
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
      z-index: 1;
      font-family: sans-serif;
    }
    #content {
      position: relative;
      z-index: 2;
    }
  </style>
</head>
<body>
  ${currentWatermark ? `<div id="watermark">${currentWatermark}</div>` : ''}
  <div id="content">${bodyContent}</div>
</body>
</html>`;

  try {
    saveStatusEl.textContent = 'Exporting HTML...';
    const result = await window.api.saveFileDialog(htmlContent, 'document.html');
    if (result && result.filePath) {
      saveStatusEl.textContent = 'HTML Exported';
      saveStatusEl.className = 'saved';
    } else {
      saveStatusEl.textContent = 'Export Canceled';
      saveStatusEl.className = '';
    }
  } catch (error) {
    console.error('Failed to export HTML:', error);
    saveStatusEl.textContent = 'Export Error';
    saveStatusEl.className = '';
  }
}

function htmlToMarkdown(html) {
  let md = html;
  
  // Replace divs/paragraphs/brs with newlines
  md = md.replace(/<div[^>]*>/gi, '\n');
  md = md.replace(/<\/div>/gi, '');
  md = md.replace(/<p[^>]*>/gi, '\n\n');
  md = md.replace(/<\/p>/gi, '');
  md = md.replace(/<br\s*[\/]?>/gi, '\n');
  
  // Headings
  md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n');
  md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n');
  md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n');
  
  // Formatting
  md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');
  md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');
  md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  md = md.replace(/<u[^>]*>(.*?)<\/u>/gi, '__$1__');
  md = md.replace(/<strike[^>]*>(.*?)<\/strike>/gi, '~~$1~~');
  
  // Links
  md = md.replace(/<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');
  
  // Code block
  md = md.replace(/<pre><code[^>]*>(.*?)<\/code><\/pre>/gi, (match, p1) => {
    const code = p1.replace(/<br\s*[\/]?>/gi, '\n').replace(/<[^>]+>/g, '');
    return `\n\`\`\`\n${code}\n\`\`\`\n`;
  });
  
  // Tables
  md = md.replace(/<table[^>]*>(.*?)<\/table>/gi, (match, tableContent) => {
    let tableMd = '\n';
    let isFirstRow = true;
    const rows = tableContent.match(/<tr[^>]*>(.*?)<\/tr>/gi);
    if (rows) {
      rows.forEach(row => {
        let cols = row.match(/<td[^>]*>(.*?)<\/td>/gi);
        if (!cols) cols = row.match(/<th[^>]*>(.*?)<\/th>/gi);
        if (cols) {
          tableMd += '| ' + cols.map(c => c.replace(/<[^>]+>/g, '').trim()).join(' | ') + ' |\n';
          if (isFirstRow) {
            tableMd += '|' + cols.map(() => '---').join('|') + '|\n';
            isFirstRow = false;
          }
        }
      });
    }
    return tableMd;
  });

  // Strip remaining HTML tags
  md = md.replace(/<[^>]+>/g, '');
  
  // Decode HTML entities
  md = md.replace(/&nbsp;/g, ' ');
  md = md.replace(/&lt;/g, '<');
  md = md.replace(/&gt;/g, '>');
  md = md.replace(/&amp;/g, '&');
  
  return md.trim();
}

async function exportMarkdownDocument() {
  const content = editor.innerHTML;
  const mdContent = htmlToMarkdown(content);

  try {
    saveStatusEl.textContent = 'Exporting Markdown...';
    const result = await window.api.saveFileDialog(mdContent, 'document.md');
    if (result && result.filePath) {
      saveStatusEl.textContent = 'Markdown Exported';
      saveStatusEl.className = 'saved';
      setTimeout(() => {
        saveStatusEl.textContent = 'Ready';
        saveStatusEl.className = '';
      }, 3000);
    } else {
      saveStatusEl.textContent = 'Export Canceled';
      saveStatusEl.className = '';
    }
  } catch (error) {
    console.error('Failed to export MD:', error);
    saveStatusEl.textContent = 'Export Error';
    saveStatusEl.className = '';
  }
}

btnPreviewExportPdf.addEventListener('click', exportPdfDocument);
btnPreviewExportHtml.addEventListener('click', exportHtmlDocument);
btnPreviewExportMd.addEventListener('click', exportMarkdownDocument);
menuExportPdf.addEventListener('click', () => {
  closeAllDropdowns();
  exportPdfDocument();
});
menuExportHtml.addEventListener('click', () => {
  closeAllDropdowns();
  exportHtmlDocument();
});
menuExportMd.addEventListener('click', () => {
  closeAllDropdowns();
  exportMarkdownDocument();
});

// ==========================================================================
// Sidebar & Library Logic
// ==========================================================================
let currentFolderPath = null;

function toggleSidebar(open) {
  const backdrop = document.getElementById('sidebar-backdrop');
  if (open) {
    sidebar.classList.remove('sidebar-collapsed');
    btnSidebarToggle.classList.add('active');
    const savedWidth = localStorage.getItem('aeronote-sidebar-width') || '260px';
    sidebar.style.width = savedWidth;
    localStorage.setItem('aeronote-sidebar-open', 'true');
    if (backdrop) backdrop.classList.add('active');
  } else {
    sidebar.classList.add('sidebar-collapsed');
    btnSidebarToggle.classList.remove('active');
    sidebar.style.width = '0px';
    localStorage.setItem('aeronote-sidebar-open', 'false');
    if (backdrop) backdrop.classList.remove('active');
  }
  if (currentMode === 'scribble' || currentMode === 'split') {
    resizeScribbleCanvas();
  }
}

btnSidebarToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = !sidebar.classList.contains('sidebar-collapsed');
  toggleSidebar(!isOpen);
});

// Sidebar Resizing Logic
let isResizing = false;
sidebarResizeHandle.addEventListener('mousedown', (e) => {
  isResizing = true;
  document.body.classList.add('resizing');
  sidebarResizeHandle.classList.add('dragging');
  e.preventDefault();
});

window.addEventListener('mousemove', (e) => {
  if (!isResizing) return;
  const newWidth = Math.max(220, Math.min(600, e.clientX));
  sidebar.style.width = `${newWidth}px`;
  if (currentMode === 'scribble' || currentMode === 'split') {
    resizeScribbleCanvas();
  }
});

window.addEventListener('mouseup', () => {
  if (isResizing) {
    isResizing = false;
    document.body.classList.remove('resizing');
    sidebarResizeHandle.classList.remove('dragging');
    const widthVal = sidebar.style.width;
    if (widthVal && !sidebar.classList.contains('sidebar-collapsed')) {
      localStorage.setItem('aeronote-sidebar-width', widthVal);
    }
    if (currentMode === 'scribble' || currentMode === 'split') {
      resizeScribbleCanvas();
    }
  }
});

// Browser Tab Management System
const MAX_BROWSER_TABS = 8;
let browserTabs = [];
let activeTabId = null;
let tabIdCounter = 0;

function createTabElement(tab) {
  const tabEl = document.createElement('div');
  tabEl.className = 'browser-tab' + (tab.active ? ' active' : '');
  tabEl.dataset.tabId = tab.id;
  tabEl.innerHTML = `
    <span class="browser-tab-title">${tab.title || 'New Tab'}</span>
    <button class="browser-tab-close" title="Close tab">
      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;
  tabEl.addEventListener('click', (e) => {
    if (e.target.closest('.browser-tab-close')) return;
    switchTab(tab.id);
  });
  tabEl.querySelector('.browser-tab-close').addEventListener('click', (e) => {
    e.stopPropagation();
    closeTab(tab.id);
  });
  return tabEl;
}

function createWebviewElement(tab) {
  const isMobile = window.api && window.api.isMobile;
  const tag = isMobile ? 'iframe' : 'webview';
  const wv = document.createElement(tag);
  wv.style.cssText = 'width:100%;height:100%;border:none;background:var(--bg-primary);grid-area:1/1/2/2;';
  wv.style.visibility = tab.active ? 'visible' : 'hidden';
  wv.style.pointerEvents = tab.active ? 'auto' : 'none';
  
  if (isMobile) {
    const landingHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            background-color: #0d0d11;
            color: #e4e4e9;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            padding: 20px;
            text-align: center;
            box-sizing: border-box;
          }
          .icon {
            font-size: 40px;
            margin-bottom: 12px;
            color: #ff3344;
          }
          h3 {
            margin: 0 0 8px 0;
            font-weight: 600;
            font-size: 16px;
          }
          p {
            margin: 0;
            font-size: 12px;
            color: #8a8a93;
            line-height: 1.5;
            max-width: 280px;
          }
        </style>
      </head>
      <body>
        <div class="icon">🧭</div>
        <h3>Web Companion</h3>
        <p>Enter a URL or search query in the address bar above. External websites will open in a secure browser window.</p>
      </body>
      </html>
    `;
    wv.src = 'data:text/html;charset=utf-8,' + encodeURIComponent(landingHtml);
  } else {
    wv.setAttribute('src', tab.url || getSearchEngineHome());
  }

  if (!isMobile) {
    wv.addEventListener('did-navigate', (event) => {
      if (tab.id === activeTabId) {
        browserUrlInput.value = event.url;
      }
      tab.url = event.url;
    });
    wv.addEventListener('did-navigate-in-page', (event) => {
      if (tab.id === activeTabId) {
        browserUrlInput.value = event.url;
      }
      tab.url = event.url;
    });
    wv.addEventListener('page-title-updated', (event) => {
      tab.title = event.title;
      const tabEl = browserTabsContainer.querySelector(`[data-tab-id="${tab.id}"] .browser-tab-title`);
      if (tabEl) tabEl.textContent = event.title;
    });
  }
  return wv;
}

function addTab(url) {
  if (browserTabs.length >= MAX_BROWSER_TABS) return null;
  const id = ++tabIdCounter;
  const isMobile = window.api && window.api.isMobile;
  const tabUrl = url || getSearchEngineHome();
  const tab = { id, url: tabUrl, title: 'New Tab', active: false };
  const webview = createWebviewElement(tab);
  tab.webview = webview;
  browserViewContainer.appendChild(webview);
  const tabEl = createTabElement(tab);
  browserTabsContainer.appendChild(tabEl);
  browserTabs.push(tab);
  switchTab(id);
  updateNewTabButton();
  
  if (isMobile && url && url !== getSearchEngineHome()) {
    window.api.openInBrowserWindow(url);
  }
  
  return tab;
}

function closeTab(id) {
  const idx = browserTabs.findIndex(t => t.id === id);
  if (idx === -1) return;
  const tab = browserTabs[idx];
  if (tab.webview && tab.webview.parentNode) tab.webview.parentNode.removeChild(tab.webview);
  browserTabs.splice(idx, 1);
  const tabEl = browserTabsContainer.querySelector(`[data-tab-id="${id}"]`);
  if (tabEl) tabEl.remove();
  if (activeTabId === id) {
    if (browserTabs.length > 0) {
      const newIdx = Math.min(idx, browserTabs.length - 1);
      switchTab(browserTabs[newIdx].id);
    } else {
      activeTabId = null;
      addTab();
    }
  }
  updateNewTabButton();
}

function switchTab(id) {
  const tab = browserTabs.find(t => t.id === id);
  if (!tab) return;
  browserTabs.forEach(t => {
    t.active = (t.id === id);
    if (t.webview) {
      t.webview.style.visibility = (t.id === id) ? 'visible' : 'hidden';
      t.webview.style.pointerEvents = (t.id === id) ? 'auto' : 'none';
    }
    const tabEl = browserTabsContainer.querySelector(`[data-tab-id="${t.id}"]`);
    if (tabEl) tabEl.classList.toggle('active', t.id === id);
  });
  activeTabId = id;
  if (tab.webview) {
    browserUrlInput.value = tab.url || '';
  }
}

function updateNewTabButton() {
  btnBrowserNewTab.classList.toggle('disabled', browserTabs.length >= MAX_BROWSER_TABS);
}

function getActiveWebview() {
  const tab = browserTabs.find(t => t.id === activeTabId);
  return tab ? tab.webview : null;
}

// Initialize Search Engine UI and Default Tab
initSearchEngine();
addTab(getSearchEngineHome());

// Tab limit notification
function showTabLimitNotification() {
  const existing = document.querySelector('.tab-limit-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'tab-limit-toast';
  toast.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
    <span>Maximum ${MAX_BROWSER_TABS} tabs allowed. Close a tab to open a new one.</span>
  `;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// New tab button
btnBrowserNewTab.addEventListener('click', async () => {
  if (browserTabs.length < MAX_BROWSER_TABS) {
    addTab();
  } else {
    await appAlert("Maximum 8 tabs allowed. Close a tab to open a new one.", "Tab Limit Reached");
  }
});

// Browser Navigation Logic
btnBrowserBack.addEventListener('click', () => {
  const wv = getActiveWebview();
  if (wv && typeof wv.canGoBack === 'function' && wv.canGoBack()) wv.goBack();
});

btnBrowserForward.addEventListener('click', () => {
  const wv = getActiveWebview();
  if (wv && typeof wv.canGoForward === 'function' && wv.canGoForward()) wv.goForward();
});

btnBrowserReload.addEventListener('click', () => {
  const wv = getActiveWebview();
  if (wv && typeof wv.reload === 'function') wv.reload();
});

browserUrlInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    let url = browserUrlInput.value.trim();
    if (url) {
      if (!/^https?:\/\//i.test(url)) {
        if (url.includes('.') && !url.includes(' ')) {
          url = 'https://' + url;
        } else {
          url = getSearchEngineQueryUrl(url);
        }
      }
      if (window.api && window.api.isMobile) {
        window.api.openInBrowserWindow(url);
        const tab = browserTabs.find(t => t.id === activeTabId);
        if (tab) tab.url = url;
      } else {
        const wv = getActiveWebview();
        if (wv) wv.src = url;
      }
    }
  }
});

// Browser Toggle Button in Toolbar
btnBrowserToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  if (currentMode === 'split') {
    appAlert('You cannot snap the Web Companion while in Split mode.', 'Notice');
  }
  toggleBrowser();
});

// Browser Pop-Out Button
const btnBrowserPopOut = document.getElementById('btn-browser-pop-out');
if (btnBrowserPopOut) {
  btnBrowserPopOut.addEventListener('click', () => {
    const wv = getActiveWebview();
    if (wv) {
      const url = wv.src || 'https://www.google.com';
      window.api.openInBrowserWindow(url);
    }
  });
}

// Function to update the editor container's margin when browser is snapped/visible
function updateEditorMargin() {
  const editorContainer = document.getElementById('editor-container');
  if (!editorContainer) return;
  const isSnapped = floatingBrowser.classList.contains('snapped');
  const isHidden = floatingBrowser.classList.contains('browser-hidden');
  const isSplitView = mainContainer.classList.contains('split-view');

  if (isSplitView) {
    // Browser is in flex flow — no marginRight needed
    editorContainer.style.marginRight = '0px';
  } else if (isSnapped && !isHidden) {
    // Legacy floating snapped mode: push editor left
    const widthVal = floatingBrowser.style.width || '380px';
    editorContainer.style.marginRight = widthVal;
  } else {
    editorContainer.style.marginRight = '0px';
  }

  if (currentMode === 'scribble' || currentMode === 'split') {
    resizeScribbleCanvas();
  }
}

// Toggle Browser Visibility Helper
function toggleBrowser(show) {
  if (show === undefined) {
    show = floatingBrowser.classList.contains('browser-hidden');
  }
  if (show) {
    // Exit split view / snap modes completely on open
    floatingBrowser.classList.remove('snapped');
    disableSplitView();
    localStorage.setItem('aeronote-browser-snapped', 'false');
    localStorage.setItem('aeronote-split-view', 'false');

    // Reset position to bottom-right corner
    floatingBrowser.style.left = 'auto';
    floatingBrowser.style.top = 'auto';
    floatingBrowser.style.right = '20px';
    floatingBrowser.style.bottom = '20px';
    floatingBrowser.style.width = '380px';
    floatingBrowser.style.height = '480px';

    floatingBrowser.classList.remove('browser-hidden');
    localStorage.setItem('aeronote-browser-open', 'true');
  } else {
    floatingBrowser.classList.add('browser-hidden');
    localStorage.setItem('aeronote-browser-open', 'false');
    disableSplitView();
  }
  updateUnfloatButton();
  updateEditorMargin();
}

function updateUnfloatButton() {
  const isSnapped = floatingBrowser.classList.contains('snapped');
  btnBrowserUnfloat.style.display = isSnapped ? 'flex' : 'none';
}

// Un-snap / Float button
btnBrowserUnfloat.addEventListener('click', () => {
  floatingBrowser.classList.remove('snapped');
  localStorage.setItem('aeronote-browser-snapped', 'false');
  disableSplitView();
  updateUnfloatButton();
  updateEditorMargin();
});

// Floating Browser Dragging, Snapping, and Resizing Logic
const resizeL = document.getElementById('browser-resize-l');
const resizeT = document.getElementById('browser-resize-t');
const resizeTL = document.getElementById('browser-resize-tl');
const browserHeader = document.querySelector('.browser-header');

let isBrowserResizing = false;
let currentResizeType = null;
let startWidth, startHeight, startX, startY;
let startLeft = 0, startTop = 0;

let isBrowserDragging = false;
let dragStartX = 0, dragStartY = 0;
let dragStartLeft = 0, dragStartTop = 0;
let shouldSnap = false;

// Helper to get floating browser position relative to mainContainer
function getBrowserRelativePosition() {
  const rect = floatingBrowser.getBoundingClientRect();
  const containerRect = mainContainer.getBoundingClientRect();
  return {
    left: rect.left - containerRect.left,
    top: rect.top - containerRect.top,
    width: rect.width,
    height: rect.height
  };
}

// Resizing Initialization
function initBrowserResize(e, type) {
  isBrowserResizing = true;
  currentResizeType = type;
  startX = e.clientX;
  startY = e.clientY;
  startWidth = floatingBrowser.offsetWidth;
  startHeight = floatingBrowser.offsetHeight;

  const pos = getBrowserRelativePosition();
  startLeft = pos.left;
  startTop = pos.top;

  // Apply absolute values if not snapped
  const isSnapped = floatingBrowser.classList.contains('snapped');
  if (!isSnapped) {
    floatingBrowser.style.left = `${startLeft}px`;
    floatingBrowser.style.top = `${startTop}px`;
    floatingBrowser.style.right = 'auto';
    floatingBrowser.style.bottom = 'auto';
  }

  document.body.classList.add('resizing');
  if (browserWebviewOverlay) {
    browserWebviewOverlay.style.display = 'block';
  }
  if (resizeOverlay) {
    if (type === 'left') resizeOverlay.style.cursor = 'w-resize';
    else if (type === 'top') resizeOverlay.style.cursor = 'n-resize';
    else if (type === 'topleft') resizeOverlay.style.cursor = 'nw-resize';
  }
  e.preventDefault();
}

if (resizeL) resizeL.addEventListener('mousedown', (e) => initBrowserResize(e, 'left'));
if (resizeT) resizeT.addEventListener('mousedown', (e) => initBrowserResize(e, 'top'));
if (resizeTL) resizeTL.addEventListener('mousedown', (e) => initBrowserResize(e, 'topleft'));

// Dragging and Double-Click Snapping Hook
if (browserHeader) {
  browserHeader.addEventListener('mousedown', (e) => {
    // Left click only, ignore when clicking actions/buttons in header
    if (e.button !== 0 || e.target.closest('button')) return;

    const containerRect = mainContainer.getBoundingClientRect();
    const isSnapped = floatingBrowser.classList.contains('snapped');

    let leftVal = 0;
    let topVal = 0;

    if (isSnapped) {
      // Unsnap first, center the window around pointer
      floatingBrowser.classList.remove('snapped');
      localStorage.setItem('aeronote-browser-snapped', 'false');

      const widthVal = parseFloat(floatingBrowser.style.width) || 380;
      const heightVal = parseFloat(floatingBrowser.style.height) || 480;

      leftVal = e.clientX - containerRect.left - (widthVal / 2);
      topVal = e.clientY - containerRect.top - 18; // offset from header height (36px)

      // Keep it within boundaries on unsnap
      leftVal = Math.max(0, Math.min(containerRect.width - widthVal, leftVal));
      topVal = Math.max(0, Math.min(containerRect.height - heightVal, topVal));

      floatingBrowser.style.left = `${leftVal}px`;
      floatingBrowser.style.top = `${topVal}px`;
      floatingBrowser.style.right = 'auto';
      floatingBrowser.style.bottom = 'auto';

      updateEditorMargin(); // Instant margin removal on unsnap
    } else {
      const pos = getBrowserRelativePosition();
      leftVal = pos.left;
      topVal = pos.top;

      floatingBrowser.style.left = `${leftVal}px`;
      floatingBrowser.style.top = `${topVal}px`;
      floatingBrowser.style.right = 'auto';
      floatingBrowser.style.bottom = 'auto';
    }

    isBrowserDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartLeft = leftVal;
    dragStartTop = topVal;

    document.body.classList.add('resizing'); // Prevents webview cursor capture/issues
    if (browserWebviewOverlay) {
      browserWebviewOverlay.style.display = 'block';
    }
    if (resizeOverlay) resizeOverlay.style.cursor = 'move';
    e.preventDefault();
  });

  // Double click on header to snap/unsnap
  browserHeader.addEventListener('dblclick', (e) => {
    if (e.target.closest('button')) return;

    const isSnapped = floatingBrowser.classList.contains('snapped');
    const containerRect = mainContainer.getBoundingClientRect();

    if (isSnapped) {
      // Unsnap to floating mode
      floatingBrowser.classList.remove('snapped');
      localStorage.setItem('aeronote-browser-snapped', 'false');
      disableSplitView();

      const widthVal = parseFloat(floatingBrowser.style.width) || 380;
      const heightVal = parseFloat(floatingBrowser.style.height) || 480;

      const leftVal = (containerRect.width - widthVal) / 2;
      const topVal = (containerRect.height - heightVal) / 2;

      floatingBrowser.style.left = `${leftVal}px`;
      floatingBrowser.style.top = `${topVal}px`;
      floatingBrowser.style.right = 'auto';
      floatingBrowser.style.bottom = 'auto';

      localStorage.setItem('aeronote-browser-left', `${leftVal}px`);
      localStorage.setItem('aeronote-browser-top', `${topVal}px`);
    } else {
      // Snap to right side → enter split-view
      floatingBrowser.classList.add('snapped');
      localStorage.setItem('aeronote-browser-snapped', 'true');
      localStorage.setItem('aeronote-split-view', 'true');

      floatingBrowser.style.left = '';
      floatingBrowser.style.top = '';
      floatingBrowser.style.right = '';
      floatingBrowser.style.bottom = '';

      const savedW = parseFloat(localStorage.getItem('aeronote-split-width') || '380');
      enableSplitView(savedW);
    }

    updateUnfloatButton();
    updateEditorMargin();
  });
}

// Mouse movement and dragging updates
window.addEventListener('mousemove', (e) => {
  if (isBrowserDragging) {
    const deltaX = e.clientX - dragStartX;
    const deltaY = e.clientY - dragStartY;
    const containerRect = mainContainer.getBoundingClientRect();

    let newLeft = dragStartLeft + deltaX;
    let newTop = dragStartTop + deltaY;

    const browserWidth = floatingBrowser.offsetWidth;
    const browserHeight = floatingBrowser.offsetHeight;

    // Bounds constraints: allow dragging window partially off left/right side (but leave 100px)
    newLeft = Math.max(-browserWidth + 100, Math.min(containerRect.width - 100, newLeft));
    // Keep window header/body visible on top and bottom
    newTop = Math.max(0, Math.min(containerRect.height - 40, newTop));

    floatingBrowser.style.left = `${newLeft}px`;
    floatingBrowser.style.top = `${newTop}px`;

    // Snapping detection: pointer near right edge or browser right edge pushed past right margin
    const rightEdgeDistance = containerRect.right - e.clientX;
    const rightBrowserEdgeDistance = containerRect.right - (containerRect.left + newLeft + browserWidth);

    if (rightEdgeDistance < 40 || rightBrowserEdgeDistance < 20) {
      shouldSnap = true;
      snapIndicator.style.width = floatingBrowser.style.width || '380px';
      snapIndicator.classList.add('visible');
    } else {
      shouldSnap = false;
      snapIndicator.classList.remove('visible');
    }
    return;
  }

  if (isBrowserResizing) {
    const deltaX = startX - e.clientX;
    const deltaY = startY - e.clientY;
    const isSnapped = floatingBrowser.classList.contains('snapped');

    if (isSnapped) {
      // Snapped to right side: resizing only changes width leftwards up to window width minus 100px
      const maxWidth = window.innerWidth - 100;
      const newWidth = Math.max(300, Math.min(maxWidth, startWidth + deltaX));
      floatingBrowser.style.width = `${newWidth}px`;
      updateEditorMargin(); // Update layout margins in real-time as width changes
    } else {
      // Floating window resizing: width/height changes and shifts coordinates
      if (currentResizeType === 'left' || currentResizeType === 'topleft') {
        const newWidth = Math.max(300, Math.min(800, startWidth + deltaX));
        const actualDeltaX = newWidth - startWidth;
        floatingBrowser.style.width = `${newWidth}px`;
        floatingBrowser.style.left = `${startLeft - actualDeltaX}px`;
      }
      if (currentResizeType === 'top' || currentResizeType === 'topleft') {
        const newHeight = Math.max(250, Math.min(650, startHeight + deltaY));
        const actualDeltaY = newHeight - startHeight;
        floatingBrowser.style.height = `${newHeight}px`;
        floatingBrowser.style.top = `${startTop - actualDeltaY}px`;
      }
    }
    return;
  }
});

// Drop/Mouseup events to persist position and apply snap state
window.addEventListener('mouseup', () => {
  if (browserWebviewOverlay) {
    browserWebviewOverlay.style.display = 'none';
  }
  if (isBrowserDragging) {
    isBrowserDragging = false;
    document.body.classList.remove('resizing');
    snapIndicator.classList.remove('visible');
    if (resizeOverlay) resizeOverlay.style.cursor = '';

    if (shouldSnap) {
      floatingBrowser.classList.add('snapped');
      localStorage.setItem('aeronote-browser-snapped', 'true');
      localStorage.setItem('aeronote-split-view', 'true');

      floatingBrowser.style.left = '';
      floatingBrowser.style.top = '';
      floatingBrowser.style.right = '';
      floatingBrowser.style.bottom = '';

      const savedW = parseFloat(localStorage.getItem('aeronote-split-width') || '380');
      enableSplitView(savedW);
    } else {
      localStorage.setItem('aeronote-browser-left', floatingBrowser.style.left);
      localStorage.setItem('aeronote-browser-top', floatingBrowser.style.top);
      localStorage.setItem('aeronote-browser-snapped', 'false');
      localStorage.setItem('aeronote-split-view', 'false');
    }
    updateUnfloatButton();
    updateEditorMargin();
  }

  if (isBrowserResizing) {
    isBrowserResizing = false;
    currentResizeType = null;
    document.body.classList.remove('resizing');
    if (resizeOverlay) resizeOverlay.style.cursor = '';
    localStorage.setItem('aeronote-browser-width', floatingBrowser.style.width);
    localStorage.setItem('aeronote-browser-height', floatingBrowser.style.height);

    const isSnapped = floatingBrowser.classList.contains('snapped');
    if (!isSnapped) {
      localStorage.setItem('aeronote-browser-left', floatingBrowser.style.left);
      localStorage.setItem('aeronote-browser-top', floatingBrowser.style.top);
    }
  }
});

// Browser Toggle Button Wires
menuToggleBrowser.addEventListener('click', (e) => {
  e.stopPropagation();
  closeAllDropdowns();
  toggleBrowser();
});

btnBrowserClose.addEventListener('click', () => {
  toggleBrowser(false);
});

// Virtual This PC view renderer
async function renderThisPCView() {
  fileListContainer.innerHTML = '';
  try {
    const { drives, places } = await window.api.getSystemPlaces();

    const container = document.createElement('div');
    container.className = 'explorer-root';

    // 1. Storage Section
    if (drives.length > 0) {
      const storageHeader = document.createElement('div');
      storageHeader.className = 'explorer-section-title';
      storageHeader.innerHTML = `
        <svg class="chevron" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="transform: rotate(90deg); margin-right: 4px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <span>Storage</span>
      `;
      container.appendChild(storageHeader);

      const storageList = document.createElement('ul');
      storageList.className = 'file-list';
      drives.forEach(drive => {
        const li = document.createElement('li');
        li.className = 'file-item storage-item';
        li.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
            <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
            <line x1="6" y1="6" x2="6.01" y2="6"></line>
            <line x1="6" y1="18" x2="6.01" y2="18"></line>
          </svg>
          <span>${drive.name}</span>
        `;
        li.addEventListener('click', () => {
          loadFolder(drive.path);
        });
        storageList.appendChild(li);
      });
      container.appendChild(storageList);
    }

    // 2. Places Section
    if (places.length > 0) {
      const placesHeader = document.createElement('div');
      placesHeader.className = 'explorer-section-title';
      placesHeader.innerHTML = `
        <svg class="chevron" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="transform: rotate(90deg); margin-right: 4px;"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <span>Places</span>
      `;
      container.appendChild(placesHeader);

      const placesList = document.createElement('ul');
      placesList.className = 'file-list';
      places.forEach(place => {
        if (place.isVirtual) return; // skip virtual This PC inside places
        const li = document.createElement('li');
        li.className = 'file-item place-item';

        let iconSvg = '';
        if (place.name === 'Desktop') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`;
        } else if (place.name === 'Downloads') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`;
        } else if (place.name === 'Documents') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`;
        } else if (place.name === 'Music') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`;
        } else if (place.name === 'Pictures') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`;
        } else if (place.name === 'Videos') {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`;
        } else {
          iconSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`;
        }

        li.innerHTML = `
          ${iconSvg}
          <span>${place.name}</span>
        `;
        li.addEventListener('click', () => {
          loadFolder(place.path);
        });
        placesList.appendChild(li);
      });
      container.appendChild(placesList);
    }

    fileListContainer.appendChild(container);
  } catch (error) {
    console.error('Error rendering system places:', error);
  }
}

// Library File Explorer Logic
async function loadFolder(folderPath) {
  if (!folderPath) return;
  currentFolderPath = folderPath;
  localStorage.setItem('aeronote-library-folder', folderPath);

  if (folderPath === 'virtual://this-pc') {
    currentFolderNameEl.textContent = 'This PC';
    currentFolderNameEl.title = 'This PC';
    btnAddFile.classList.add('disabled');
    btnAddFile.disabled = true;
    btnLibraryUp.classList.add('disabled');
    btnLibraryUp.disabled = true;

    await renderThisPCView();
    return;
  }

  const folderName = folderPath.split(/[/\\]/).pop() || folderPath;
  currentFolderNameEl.textContent = folderName;
  currentFolderNameEl.title = folderPath;

  btnAddFile.classList.remove('disabled');
  btnAddFile.disabled = false;
  btnLibraryUp.classList.remove('disabled');
  btnLibraryUp.disabled = false;

  await refreshFileList();
  
  // Auto-clean Recycle Bin files older than 10 days
  try {
    await window.api.cleanOldBinFiles(folderPath);
  } catch (e) {
    console.error('Error auto-cleaning old bin files:', e);
  }

  // Refresh dashboard if active
  if (currentMode === 'dashboard') {
    loadDashboardData();
  }
}

btnLibraryUp.addEventListener('click', () => {
  if (!currentFolderPath || currentFolderPath === 'virtual://this-pc') return;

  const isWindowsDriveRoot = /^[A-Z]:\\?$/i.test(currentFolderPath);
  if (isWindowsDriveRoot) {
    loadFolder('virtual://this-pc');
    return;
  }

  const lastSlash = Math.max(currentFolderPath.lastIndexOf('\\'), currentFolderPath.lastIndexOf('/'));
  if (lastSlash !== -1) {
    let parentPath = currentFolderPath.substring(0, lastSlash);
    if (/^[A-Z]:$/i.test(parentPath)) {
      parentPath += '\\';
    }
    loadFolder(parentPath);
  } else {
    loadFolder('virtual://this-pc');
  }
});

btnLibraryHome.addEventListener('click', () => {
  loadFolder('virtual://this-pc');
});

async function refreshFileList() {
  if (!currentFolderPath) return;
  try {
    const items = await window.api.readFolder(currentFolderPath);
    renderFileList(items);
  } catch (error) {
    console.error('Error refreshing library:', error);
  }
}

function renderFileList(items) {
  fileListContainer.innerHTML = '';
  if (items.length === 0) {
    fileListContainer.innerHTML = `
      <div class="sidebar-placeholder">
        <span>This folder is empty.</span>
      </div>
    `;
    return;
  }

  const ul = document.createElement('ul');
  ul.className = 'file-list';

  items.sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1;
    if (!a.isDirectory && b.isDirectory) return 1;
    return a.name.localeCompare(b.name);
  });

  items.forEach(item => {
    const ext = item.name.split('.').pop().toLowerCase();
    if (!item.isDirectory && !['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
      return;
    }

    const li = document.createElement('li');
    li.className = 'file-item';
    if (item.isDirectory) {
      li.classList.add('directory');
    } else if (currentFilePath === item.path) {
      li.classList.add('active');
    }

    let iconSvg = '';
    if (item.isDirectory) {
      iconSvg = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
        </svg>
      `;
    } else {
      iconSvg = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
      `;
    }

    li.innerHTML = `
      <div class="file-item-content">
        ${iconSvg}
        <span class="file-name" title="${item.name}">${item.name}</span>
        ${!item.isDirectory && item.noteType ? `<span class="sidebar-badge badge-${item.noteType}">${item.noteType === 'miscellaneous' ? 'misc' : item.noteType}</span>` : ''}
      </div>
      ${!item.isDirectory ? `
      <button class="file-delete-btn" title="Move to Recycle Bin">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>` : ''}
    `;

    li.querySelector('.file-item-content').addEventListener('click', async () => {
      if (item.isDirectory) {
        loadFolder(item.path);
      } else {
        await openFileByPath(item.path);
      }
    });

    if (!item.isDirectory) {
      const delBtn = li.querySelector('.file-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await deleteFileToBin(item.path);
        });
      }
    }

    ul.appendChild(li);
  });

  fileListContainer.appendChild(ul);
}

async function openFileByPath(filePath) {
  try {
    const result = await window.api.readFileByPath(filePath);
    if (result && result.success) {
      currentFilePath = filePath;
      setupFileMode(currentFilePath, result.content);
      updateTitle(currentFilePath);
      updateMetrics(editor.innerText || editor.textContent || '');
      saveStatusEl.textContent = 'Opened';
      saveStatusEl.className = 'saved';

      // Select the item visually
      document.querySelectorAll('.file-item').forEach(el => {
        el.classList.remove('active');
        if (el.querySelector('span').textContent === filePath.split(/[/\\]/).pop()) {
          el.classList.add('active');
        }
      });

      // Close sidebar drawer on mobile screens upon opening a file
      if (window.innerWidth <= 767) {
        toggleSidebar(false);
      }
      editor.focus();
    } else {
      console.error('Failed to open file:', result.error);
    }
  } catch (error) {
    console.error('Error opening file path:', error);
  }
}

async function createNewFileInFolder() {
  if (!currentFolderPath || currentFolderPath === 'virtual://this-pc') {
    const selected = await appConfirm('Please select or open a notebook folder first.', 'No Folder Selected');
    if (selected) {
      const folder = await window.api.selectFolder();
      if (folder) {
        localStorage.setItem('aeronote-folder-selected', 'true');
        await loadFolder(folder);
      } else {
        return;
      }
    } else {
      return;
    }
  }

  const fileName = await appPrompt('Enter a name for the new file (e.g. note.aeronote):', 'Untitled.aeronote', 'New File');
  if (!fileName) return;

  let sanitizedName = fileName.trim();
  if (!sanitizedName) return;
  if (!sanitizedName.includes('.')) {
    sanitizedName += '.aeronote';
  }

  const ext = sanitizedName.split('.').pop().toLowerCase();
  if (!['aeronote', 'md', 'txt', 'html', 'htm'].includes(ext)) {
    await appAlert('Please use a supportable format (.aeronote, .md, .txt, .html)', 'Invalid Format');
    return;
  }

  try {
    const result = await window.api.createNewFile(currentFolderPath, sanitizedName);
    if (result && result.success) {
      await openFileByPath(result.filePath);
      await refreshFileList();
    } else {
      await appAlert(`Error creating file: ${result.error || 'Unknown error'}`, 'Error');
    }
  } catch (error) {
    console.error('Error creating file:', error);
  }
}

// Folder Selection Buttons Wiring
btnSelectFolder.addEventListener('click', async () => {
  const folder = await window.api.selectFolder();
  if (folder) {
    localStorage.setItem('aeronote-folder-selected', 'true');
    await loadFolder(folder);
  }
});

btnOpenFolderEmpty.addEventListener('click', async () => {
  const folder = await window.api.selectFolder();
  if (folder) {
    localStorage.setItem('aeronote-folder-selected', 'true');
    await loadFolder(folder);
  }
});

btnAddFile.addEventListener('click', () => {
  createNewFileInFolder();
});

if (btnBannerAddNote) {
  btnBannerAddNote.addEventListener('click', () => {
    createNewFileInFolder();
  });
}

if (btnDashboardChangeDir) {
  btnDashboardChangeDir.addEventListener('click', async () => {
    const folder = await window.api.selectFolder();
    if (folder) {
      localStorage.setItem('aeronote-folder-selected', 'true');
      await loadFolder(folder);
    }
  });
}

// ==========================================================================
// Window Min/Max/Close Triggers
// ==========================================================================
btnMinimize.addEventListener('click', () => {
  window.api.window.minimize();
});

btnMaximize.addEventListener('click', () => {
  window.api.window.maximize();
});

btnClose.addEventListener('click', () => {
  window.api.window.close();
});

// ==========================================================================
// Toolbar Toggle Button Logic (floating bottom-right)
// ==========================================================================
const btnToggleToolbar = document.getElementById('btn-toggle-toolbar');
const toolbarEl = document.getElementById('toolbar');

let toolbarCollapsed = false;

// Load persisted collapsed state if any
const savedToolbarState = localStorage.getItem('aeronote-toolbar-collapsed');
if (savedToolbarState === 'true') {
  setToolbarCollapsed(true);
}

function setToolbarCollapsed(collapsed) {
  toolbarCollapsed = collapsed;
  localStorage.setItem('aeronote-toolbar-collapsed', collapsed);

  if (collapsed) {
    document.body.classList.add('toolbar-collapsed');
    document.body.classList.add('immersive-mode');
    toolbarEl.classList.add('collapsed');
    if (btnToggleToolbar) {
      btnToggleToolbar.title = 'Exit Immersive Mode';
      btnToggleToolbar.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      `;
    }
    toggleSidebar(false);
  } else {
    document.body.classList.remove('toolbar-collapsed');
    document.body.classList.remove('immersive-mode');
    toolbarEl.classList.remove('collapsed');
    if (btnToggleToolbar) {
      btnToggleToolbar.title = 'Enter Immersive Mode';
      btnToggleToolbar.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      `;
    }
    showToolbar();
    const savedOpen = localStorage.getItem('aeronote-sidebar-open');
    if (savedOpen === 'true') {
      toggleSidebar(true);
    }
  }
}

if (btnToggleToolbar) {
  btnToggleToolbar.addEventListener('click', (e) => {
    e.stopPropagation();
    setToolbarCollapsed(!toolbarCollapsed);
  });
}

// ==========================================================================
// Distraction-Free Writing: Toolbar Auto-Fade
// ==========================================================================
let toolbarFadeTimeout = null;

function showToolbar() {
  if (toolbarCollapsed) return;
  const toolbar = document.getElementById('toolbar');
  toolbar.classList.remove('fade-out');

  if (toolbarFadeTimeout) {
    clearTimeout(toolbarFadeTimeout);
    toolbarFadeTimeout = null;
  }
}

function hideToolbarDelayed() {
  if (toolbarCollapsed) return;
  const toolbar = document.getElementById('toolbar');

  // Don't hide if a dropdown is open or if mouse is hovering over the toolbar
  const isHovered = toolbar.matches(':hover');
  const activeDropdown = document.querySelector('.toolbar-dropdown.show');

  if (isHovered || activeDropdown) {
    return;
  }

  if (toolbarFadeTimeout) {
    clearTimeout(toolbarFadeTimeout);
  }

  toolbarFadeTimeout = setTimeout(() => {
    const activeDropdownCheck = document.querySelector('.toolbar-dropdown.show');
    const isHoveredCheck = toolbar.matches(':hover');
    if (!activeDropdownCheck && !isHoveredCheck && document.activeElement === editor) {
      toolbar.classList.add('fade-out');
    }
  }, 2000); // Fade out after 2 seconds of stationary writing
}

// Attach listeners to editor to trigger auto-fade
editor.addEventListener('input', () => {
  closeAllDropdowns();
  hideToolbarDelayed();
});

editor.addEventListener('keydown', (e) => {
  closeAllDropdowns();
  hideToolbarDelayed();

  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const mod = isMac ? e.metaKey : e.ctrlKey;

  if (mod && e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    insertCodeBlock();
  } else if (mod && e.shiftKey && e.key.toLowerCase() === 'm') {
    e.preventDefault();
    insertMathBlock();
  } else if (mod && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    document.execCommand('bold', false, null);
  } else if (mod && e.key.toLowerCase() === 'i') {
    e.preventDefault();
    document.execCommand('italic', false, null);
  } else if (mod && e.key.toLowerCase() === 'u') {
    e.preventDefault();
    document.execCommand('underline', false, null);
  }
});

editor.addEventListener('focus', () => {
  hideToolbarDelayed();
});

editor.addEventListener('blur', () => {
  showToolbar();
});

// Reveal toolbar on mouse movement anywhere in window
window.addEventListener('mousemove', () => {
  showToolbar();
  if (document.activeElement === editor) {
    hideToolbarDelayed();
  }
});

// ==========================================================================
// Scribble / Handwriting Canvas Drawing Implementation
// ==========================================================================

function setAppMode(mode) {
  currentMode = mode;
  
  // Update body classes for mode specific styling
  document.body.classList.remove('mode-text', 'mode-scribble', 'mode-split', 'mode-dashboard');
  document.body.classList.add('mode-' + mode);
  
  // Deactivate all buttons in the mode group
  btnModeText.classList.remove('active');
  if (btnModeSplit) btnModeSplit.classList.remove('active');
  btnModeScribble.classList.remove('active');
  if (btnModeDashboard) btnModeDashboard.classList.remove('active');

  // Sync mobile bottom navigation items
  const mobDashboard = document.getElementById('mobile-nav-dashboard');
  const mobText = document.getElementById('mobile-nav-text');
  const mobSplit = document.getElementById('mobile-nav-split');
  const mobScribble = document.getElementById('mobile-nav-scribble');
  if (mobDashboard) mobDashboard.classList.toggle('active', mode === 'dashboard');
  if (mobText) mobText.classList.toggle('active', mode === 'text');
  if (mobSplit) mobSplit.classList.toggle('active', mode === 'split');
  if (mobScribble) mobScribble.classList.toggle('active', mode === 'scribble');

  // Toggle container split-mode styling
  const editorContainer = document.getElementById('editor-container');
  if (editorContainer) {
    editorContainer.classList.toggle('split-mode', mode === 'split');
  }

  // Toggle alignment switch button visibility
  const btnSplitAlign = document.getElementById('btn-split-align');
  if (btnSplitAlign) {
    btnSplitAlign.style.display = (mode === 'split') ? 'flex' : 'none';
  }

  // Toggle scribble toolbar section in unified toolbar
  const scribbleToolbarSection = document.getElementById('scribble-toolbar-section');
  if (scribbleToolbarSection) {
    scribbleToolbarSection.classList.toggle('scribble-toolbar-section-hidden', mode !== 'scribble' && mode !== 'split');
  }

  // Hide/Show containers
  if (mode === 'text' || mode === 'split') {
    document.querySelector('.editor-scroller').style.display = 'flex';
  } else {
    document.querySelector('.editor-scroller').style.display = 'none';
  }

  if (mode === 'scribble' || mode === 'split') {
    scribbleContainer.classList.remove('scribble-hidden');
  } else {
    scribbleContainer.classList.add('scribble-hidden');
  }

  if (dashboardContainer) {
    dashboardContainer.classList.toggle('dashboard-hidden', mode !== 'dashboard');
  }

  if (mode === 'scribble' || mode === 'split') {
    if (mode === 'scribble') {
      btnModeScribble.classList.add('active');
    } else {
      if (btnModeSplit) btnModeSplit.classList.add('active');
    }

    // Set status
    updateMetrics('');

    // Trigger canvas resize to fit container
    const rect = scribbleContainer.getBoundingClientRect();
    const containerWidth = rect.width || (mode === 'split' ? window.innerWidth / 2 : window.innerWidth);
    if (window.api && window.api.isMobile) {
      const fitZoom = Math.max(0.3, Math.min(1.0, (containerWidth - 32) / 794));
      applyZoom(fitZoom);
    } else {
      resizeScribbleCanvas();
    }
    updateLayersUI();
    redrawScribbleCanvas();
  } else if (mode === 'dashboard') {
    if (btnModeDashboard) btnModeDashboard.classList.add('active');
    // Set status
    updateMetrics('');
    // Load dashboard files and recycle bin
    loadDashboardData();
  } else {
    btnModeText.classList.add('active');
    // Focus and update metrics
    updateMetrics(editor.innerText || editor.textContent || '');
    editor.focus();
  }
}

function drawScribbleTemplate(ctx, width, height) {
  if (currentTemplateType === 'none') return;

  ctx.save();

  let spacing = 24;
  if (currentTemplateType === 'lines') {
    if (currentTemplateSpacing === 'narrow') spacing = 18;
    else if (currentTemplateSpacing === 'wide') spacing = 38;
    else spacing = 28; // normal
  } else {
    if (currentTemplateSpacing === 'narrow') spacing = 16;
    else if (currentTemplateSpacing === 'wide') spacing = 36;
    else spacing = 24; // normal
  }

  ctx.lineWidth = 1;

  const templateColor = currentTheme === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)';
  const marginColor = currentTheme === 'light' ? getAccentRGBA(0.25) : getAccentRGBA(0.2);

  if (currentTemplateType === 'dotted') {
    ctx.fillStyle = templateColor;
    for (let x = spacing; x < width; x += spacing) {
      for (let y = spacing; y < height; y += spacing) {
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
    }
  } else if (currentTemplateType === 'square') {
    ctx.strokeStyle = templateColor;
    ctx.beginPath();
    for (let x = spacing; x < width; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = spacing; y < height; y += spacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  } else if (currentTemplateType === 'lines') {
    ctx.strokeStyle = templateColor;
    ctx.beginPath();
    for (let y = spacing; y < height; y += spacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Red vertical margin line at 80px (classic ruled paper margin)
    ctx.strokeStyle = marginColor;
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(80, height);
    ctx.stroke();
  }

  ctx.restore();
}

function applyZoom(newZoom) {
  zoomLevel = Math.max(0.5, Math.min(3.0, newZoom));
  zoomLevel = Math.round(zoomLevel * 20) / 20; // Round to nearest 0.05

  const zoomResetBtn = document.getElementById('btn-zoom-reset');
  if (zoomResetBtn) {
    zoomResetBtn.textContent = `${Math.round(zoomLevel * 100)}%`;
  }

  const width = 794;
  const height = pageHeight * numPages;
  if (scribbleCanvas) {
    scribbleCanvas.width = Math.round(width * zoomLevel);
    scribbleCanvas.height = Math.round(height * zoomLevel);
    scribbleCanvas.style.width = `${width}px`;
    scribbleCanvas.style.height = `${height}px`;
  }
  if (offscreenCanvas) {
    offscreenCanvas.width = Math.round(width * zoomLevel);
    offscreenCanvas.height = Math.round(height * zoomLevel);
  }

  const wrapper = document.getElementById('scribble-canvas-wrapper');
  const holder = document.getElementById('scribble-zoom-holder');
  if (wrapper && holder) {
    wrapper.style.transform = `scale(${zoomLevel})`;
    wrapper.style.transformOrigin = 'top left';
    wrapper.style.marginBottom = `${height * (zoomLevel - 1)}px`;
    wrapper.style.marginRight = `${width * (zoomLevel - 1)}px`;
    
    holder.style.width = '100%';
    holder.style.height = '100%';
  }

  redrawScribbleCanvas();
}

function updateTemplateUI() {
  document.querySelectorAll('.template-style-option').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-style') === currentTemplateType);
  });
  document.querySelectorAll('.template-spacing-option').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-spacing') === currentTemplateSpacing);
  });
}

function resizeScribbleCanvas() {
  if (!scribbleCanvas || !scribbleContainer) return;
  const width = 794; // Fixed A4 Width
  const height = pageHeight * numPages; // Fixed A4 height * pages

  const targetBackingWidth = Math.round(width * zoomLevel);
  const targetBackingHeight = Math.round(height * zoomLevel);

  if (scribbleCanvas.width !== targetBackingWidth || scribbleCanvas.height !== targetBackingHeight) {
    scribbleCanvas.width = targetBackingWidth;
    scribbleCanvas.height = targetBackingHeight;
    if (offscreenCanvas) {
      offscreenCanvas.width = targetBackingWidth;
      offscreenCanvas.height = targetBackingHeight;
    }
  }

  scribbleCanvas.style.width = `${width}px`;
  scribbleCanvas.style.height = `${height}px`;

  const wrapper = document.getElementById('scribble-canvas-wrapper');
  const holder = document.getElementById('scribble-zoom-holder');
  if (wrapper && holder) {
    wrapper.style.height = `${height}px`;
    holder.style.width = `${width * zoomLevel}px`;
    holder.style.height = `${height * zoomLevel}px`;
    wrapper.style.transform = `scale(${zoomLevel})`;
  }

  redrawScribbleCanvas();
}

function redrawScribbleCanvas(drawGuides = true) {
  if (!scribbleCtx || !scribbleCanvas) return;

  // Clear the canvas using backing store size
  scribbleCtx.clearRect(0, 0, scribbleCanvas.width, scribbleCanvas.height);

  const targetW = Math.round(794 * zoomLevel);
  const targetH = Math.round((pageHeight * numPages) * zoomLevel);

  // Initialize offscreen canvas for layered drawing if needed
  if (!offscreenCanvas) {
    offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = targetW;
    offscreenCanvas.height = targetH;
    offscreenCtx = offscreenCanvas.getContext('2d');
  }

  if (offscreenCanvas.width !== targetW || offscreenCanvas.height !== targetH) {
    offscreenCanvas.width = targetW;
    offscreenCanvas.height = targetH;
  }

  // Draw background templates in scaled context
  scribbleCtx.save();
  scribbleCtx.scale(zoomLevel, zoomLevel);
  drawScribbleTemplate(scribbleCtx, 794, pageHeight * numPages);
  scribbleCtx.restore();

  layers.forEach(layer => {
    if (!layer.visible) return;

    const pathsInLayer = drawPaths.filter(path => path.layerId === layer.id);
    const imagesInLayer = canvasImages.filter(img => img.layerId === layer.id);
    if (pathsInLayer.length === 0 && imagesInLayer.length === 0) return;

    // Clear offscreen canvas
    offscreenCtx.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);

    // Save and scale offscreen context
    offscreenCtx.save();
    offscreenCtx.scale(zoomLevel, zoomLevel);

    // Render images in this layer first (so strokes go over them)
    imagesInLayer.forEach(img => {
      if (img.el && img.el.complete) {
        offscreenCtx.save();
        offscreenCtx.translate(img.x + img.width / 2, img.y + img.height / 2);
        offscreenCtx.rotate(img.rotation * Math.PI / 180);
        offscreenCtx.drawImage(img.el, -img.width / 2, -img.height / 2, img.width, img.height);
        offscreenCtx.restore();
      }
    });

    pathsInLayer.forEach(path => {
      if (path.points.length === 0) return;

      let strokeWidth = path.width;
      if (path.tool === 'eraser') {
        offscreenCtx.globalCompositeOperation = 'destination-out';
        offscreenCtx.lineWidth = path.width * 2.5;
      } else {
        offscreenCtx.globalCompositeOperation = 'source-over';
        
        let pathColor = path.color;
        if (currentTheme === 'light') {
          if (pathColor === '#ffffff' || pathColor.toLowerCase() === '#fff') {
            pathColor = '#141416';
          }
        } else {
          if (pathColor === '#141416') {
            pathColor = '#ffffff';
          }
        }
        
        offscreenCtx.strokeStyle = pathColor;
        if (path.tool === 'highlighter') {
          strokeWidth = path.width * 5;
        }
        offscreenCtx.lineWidth = strokeWidth;
      }

      offscreenCtx.lineCap = 'round';
      offscreenCtx.lineJoin = 'round';

      offscreenCtx.beginPath();
      const points = path.points;

      if (points.length === 1) {
        let pathColor = path.color;
        if (currentTheme === 'light') {
          if (pathColor === '#ffffff' || pathColor.toLowerCase() === '#fff') {
            pathColor = '#141416';
          }
        } else {
          if (pathColor === '#141416') {
            pathColor = '#ffffff';
          }
        }
        offscreenCtx.fillStyle = path.tool === 'eraser' ? 'rgba(0,0,0,0)' : pathColor;
        const radius = path.tool === 'eraser' ? path.width * 1.25 : strokeWidth / 2;
        offscreenCtx.arc(points[0].x, points[0].y, radius, 0, Math.PI * 2);
        if (path.tool === 'eraser') {
          offscreenCtx.globalCompositeOperation = 'destination-out';
          offscreenCtx.fill();
        } else {
          offscreenCtx.globalCompositeOperation = 'source-over';
          offscreenCtx.fill();
        }
        return;
      }

      offscreenCtx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        offscreenCtx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      offscreenCtx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      offscreenCtx.stroke();
    });

    offscreenCtx.restore();

    // Draw the finished layer onto the main canvas (1:1 copy in unscaled space)
    scribbleCtx.drawImage(offscreenCanvas, 0, 0);
  });

  scribbleCtx.globalCompositeOperation = 'source-over';

  // Draw red page guide lines in scaled context
  if (drawGuides) {
    scribbleCtx.save();
    scribbleCtx.scale(zoomLevel, zoomLevel);
    scribbleCtx.strokeStyle = getAccentRGBA(0.4);
    scribbleCtx.lineWidth = 1.5;
    scribbleCtx.setLineDash([6, 4]);
    for (let y = pageHeight; y < pageHeight * numPages; y += pageHeight) {
      scribbleCtx.beginPath();
      scribbleCtx.moveTo(0, y);
      scribbleCtx.lineTo(794, y);
      scribbleCtx.stroke();
    }
    scribbleCtx.restore();
  }
}

function getCanvasDataURLWithoutGuides() {
  redrawScribbleCanvas(false);
  const dataURL = scribbleCanvas.toDataURL('image/png');
  redrawScribbleCanvas(true);
  return dataURL;
}

function updateLayersUI() {
  const list = document.getElementById('layers-list');
  if (!list) return;
  list.innerHTML = '';

  // Render layers from top to bottom
  [...layers].reverse().forEach(layer => {
    const li = document.createElement('li');
    li.className = 'layer-item';
    if (layer.id === activeLayerId) {
      li.classList.add('active');
    }

    const visibilityBtn = document.createElement('button');
    visibilityBtn.className = 'layer-visibility-btn';
    visibilityBtn.title = layer.visible ? 'Hide Layer' : 'Show Layer';
    visibilityBtn.innerHTML = layer.visible ?
      `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>` :
      `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

    visibilityBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      layer.visible = !layer.visible;
      updateLayersUI();
      redrawScribbleCanvas();
      handleInput();
    });

    const nameSpan = document.createElement('span');
    nameSpan.className = 'layer-name';
    nameSpan.textContent = layer.name;
    nameSpan.addEventListener('dblclick', async (e) => {
      e.stopPropagation();
      const newName = await appPrompt('Enter new layer name:', layer.name, 'Rename Layer');
      if (newName && newName.trim()) {
        layer.name = newName.trim();
        updateLayersUI();
        handleInput();
      }
    });

    li.appendChild(visibilityBtn);
    li.appendChild(nameSpan);

    if (layers.length > 1) {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'layer-delete-btn';
      deleteBtn.title = 'Delete Layer';
      deleteBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
      deleteBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const confirmed = await appConfirm(`Delete "${layer.name}"? All drawings on this layer will be lost.`, 'Delete Layer');
        if (confirmed) {
          drawPaths = drawPaths.filter(path => path.layerId !== layer.id);
          layers = layers.filter(l => l.id !== layer.id);
          if (activeLayerId === layer.id) {
            activeLayerId = layers[layers.length - 1].id;
          }
          updateLayersUI();
          redrawScribbleCanvas();
          handleInput();
        }
      });
      li.appendChild(deleteBtn);
    }

    li.addEventListener('click', () => {
      activeLayerId = layer.id;
      updateLayersUI();
    });

    list.appendChild(li);
  });
}

function checkIfEraser(e) {
  if (e.pointerType === 'eraser') return true;
  if (e.buttons & 32) return true;
  if (e.button === 5) return true;
  if (e.pointerType === 'pen' && (e.buttons & 2)) return true;
  return false;
}

let tempEraserActive = false;
let preEraserTool = null;

function saveState() {
  const state = JSON.parse(JSON.stringify(drawPaths));
  undoStack.push(state);
  redoStack = [];
  if (undoStack.length > 50) {
    undoStack.shift();
  }
}

function initScribbleDrawing() {
  scribbleCtx = scribbleCanvas.getContext('2d');

  // Canvas pointer events for high-performance touch/stylus/mouse drawing
  scribbleCanvas.addEventListener('contextmenu', e => e.preventDefault());

  scribbleCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    // Stylus barrel button (right click) shortcut: toggle between pen and eraser
    if (e.pointerType === 'pen' && (e.button === 2 || e.buttons === 2)) {
      if (activeDrawTool === 'eraser') {
        btnDrawPen.click();
      } else {
        btnDrawEraser.click();
      }
      e.preventDefault();
      return; // Do not draw with toggle tap
    }

    // Check pointer type for Palm Rejection & Finger Drawing
    const isTouch = e.pointerType === 'touch';
    if (isTouch) {
      const existingIdx = touchPointers.findIndex(tp => tp.id === e.pointerId);
      if (existingIdx === -1) {
        touchPointers.push({
          id: e.pointerId,
          clientX: e.clientX,
          clientY: e.clientY
        });
      }

      if (!isFingerDrawActive || isPalmRejectionActive) {
        try {
          scribbleCanvas.setPointerCapture(e.pointerId);
        } catch (err) {}
        
        if (touchPointers.length === 1) {
          isPanning = true;
          panStartX = e.clientX;
          panStartY = e.clientY;
          if (canvasContainerEl) {
            startScrollLeft = canvasContainerEl.scrollLeft;
            startScrollTop = canvasContainerEl.scrollTop;
          }
        } else if (touchPointers.length === 2) {
          isPanning = false;
          isPinching = true;
          startPinchDist = Math.hypot(
            touchPointers[0].clientX - touchPointers[1].clientX,
            touchPointers[0].clientY - touchPointers[1].clientY
          );
          startZoomLevel = zoomLevel;
        }
        return; // Suppress drawing
      } else {
        if (touchPointers.length === 2) {
          if (isDrawing && drawPaths.length > 0) {
            drawPaths.pop();
            redrawScribbleCanvas();
          }
          isDrawing = false;
          isPanning = false;
          isPinching = true;
          startPinchDist = Math.hypot(
            touchPointers[0].clientX - touchPointers[1].clientX,
            touchPointers[0].clientY - touchPointers[1].clientY
          );
          startZoomLevel = zoomLevel;
          
          try {
            scribbleCanvas.releasePointerCapture(e.pointerId);
          } catch (err) {}
          return;
        }
      }
    }

    try {
      scribbleCanvas.setPointerCapture(e.pointerId);
    } catch (err) { }

    isDrawing = true;

    // Fade out drawing toolbar to give clean screen space
    scribbleToolbar.classList.add('fade-out');

    // Save state for undo before applying new actions
    saveState();

    // Tablet Pen button shortcut: temporarily act as eraser
    if (checkIfEraser(e)) {
      tempEraserActive = true;
      preEraserTool = activeDrawTool;
      activeDrawTool = 'eraser';
      btnDrawEraser.classList.add('active');
      btnDrawPen.classList.remove('active');
      if (btnDrawHighlighter) btnDrawHighlighter.classList.remove('active');
      if (eraserModeGroup) {
        eraserModeGroup.style.display = 'flex';
        eraserModeDivider.style.display = 'block';
      }
    }

    const rect = scribbleCanvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;
    const pressure = (e.pressure !== undefined && e.pressure !== 0) ? e.pressure : 0.5;

    if (activeDrawTool === 'eraser' && eraserMode === 'stroke') {
      const R = activeDrawWidth * 2.5;
      let intersected = false;
      drawPaths = drawPaths.filter(path => {
        if (path.tool === 'eraser') return true;
        const points = path.points;
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          const dist = Math.hypot(p.x - x, p.y - y);
          if (dist < (R + path.width / 2)) {
            intersected = true;
            return false;
          }
        }
        return true;
      });
      if (intersected) {
        redrawScribbleCanvas();
        handleInput();
      }
    } else {
      const newPath = {
        tool: activeDrawTool,
        color: activeDrawTool === 'eraser' ? 'transparent' : activeDrawColor,
        width: activeDrawWidth,
        points: [{ x, y, pressure }],
        layerId: activeLayerId
      };

      drawPaths.push(newPath);

      // Live render the starting dot
      scribbleCtx.save();
      scribbleCtx.scale(zoomLevel, zoomLevel);
      scribbleCtx.beginPath();
      if (newPath.tool === 'eraser') {
        scribbleCtx.globalCompositeOperation = 'destination-out';
        scribbleCtx.lineWidth = newPath.width * 2.5;
      } else {
        scribbleCtx.globalCompositeOperation = 'source-over';
        
        let pathColor = newPath.color;
        if (currentTheme === 'light') {
          if (pathColor === '#ffffff' || pathColor.toLowerCase() === '#fff') {
            pathColor = '#141416';
          }
        } else {
          if (pathColor === '#141416') {
            pathColor = '#ffffff';
          }
        }
        
        scribbleCtx.strokeStyle = pathColor;
        let strokeWidth = newPath.width;
        if (newPath.tool === 'highlighter') {
          strokeWidth = newPath.width * 5;
        }
        scribbleCtx.lineWidth = strokeWidth * (0.3 + pressure * 1.4);
      }
      scribbleCtx.lineCap = 'round';
      scribbleCtx.lineJoin = 'round';

      let drawRadius = newPath.tool === 'eraser' ? newPath.width * 1.25 : (newPath.width * (0.3 + pressure * 1.4)) / 2;
      if (newPath.tool === 'highlighter') {
        drawRadius = ((newPath.width * 5) * (0.3 + pressure * 1.4)) / 2;
      }

      scribbleCtx.arc(x, y, drawRadius, 0, Math.PI * 2);
      if (newPath.tool === 'eraser') {
        scribbleCtx.globalCompositeOperation = 'destination-out';
        scribbleCtx.fill();
      } else {
        scribbleCtx.globalCompositeOperation = 'source-over';
        
        let pathColor = newPath.color;
        if (currentTheme === 'light') {
          if (pathColor === '#ffffff' || pathColor.toLowerCase() === '#fff') {
            pathColor = '#141416';
          }
        } else {
          if (pathColor === '#141416') {
            pathColor = '#ffffff';
          }
        }
        
        scribbleCtx.fillStyle = pathColor;
        scribbleCtx.fill();
      }
      scribbleCtx.restore();
    }
  });

  scribbleCanvas.addEventListener('pointermove', (e) => {
    const isTouch = e.pointerType === 'touch';
    if (isTouch) {
      const tp = touchPointers.find(p => p.id === e.pointerId);
      if (tp) {
        tp.clientX = e.clientX;
        tp.clientY = e.clientY;
      }

      if (isPinching && touchPointers.length === 2) {
        const currentDist = Math.hypot(
          touchPointers[0].clientX - touchPointers[1].clientX,
          touchPointers[0].clientY - touchPointers[1].clientY
        );
        if (startPinchDist > 0) {
          const scale = currentDist / startPinchDist;
          applyZoom(startZoomLevel * scale);
        }
        return;
      }

      if (isPanning && touchPointers.length === 1 && (!isFingerDrawActive || isPalmRejectionActive)) {
        const dx = e.clientX - panStartX;
        const dy = e.clientY - panStartY;
        const container = document.querySelector('.scribble-canvas-container');
        if (container) {
          container.scrollLeft = startScrollLeft - dx;
          container.scrollTop = startScrollTop - dy;
        }
        return;
      }

      if (isPinching) return;
    }

    if (!isDrawing) return;

    // If eraser button is released or pressed mid-stroke
    const isEraserNow = checkIfEraser(e);
    if (isEraserNow && !tempEraserActive && activeDrawTool !== 'eraser') {
      tempEraserActive = true;
      preEraserTool = activeDrawTool;
      activeDrawTool = 'eraser';
      btnDrawEraser.classList.add('active');
      btnDrawPen.classList.remove('active');
      if (btnDrawHighlighter) btnDrawHighlighter.classList.remove('active');
      if (eraserModeGroup) {
        eraserModeGroup.style.display = 'flex';
        eraserModeDivider.style.display = 'block';
      }
    }

    const rect = scribbleCanvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoomLevel;
    const y = (e.clientY - rect.top) / zoomLevel;
    const pressure = (e.pressure !== undefined && e.pressure !== 0) ? e.pressure : 0.5;

    if (activeDrawTool === 'eraser' && eraserMode === 'stroke') {
      const R = activeDrawWidth * 2.5;
      let intersected = false;
      drawPaths = drawPaths.filter(path => {
        if (path.tool === 'eraser') return true;
        const points = path.points;
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          const dist = Math.hypot(p.x - x, p.y - y);
          if (dist < (R + path.width / 2)) {
            intersected = true;
            return false;
          }
        }
        return true;
      });
      if (intersected) {
        redrawScribbleCanvas();
        handleInput();
      }
    } else {
      const currentPath = drawPaths[drawPaths.length - 1];
      if (!currentPath) return;

      currentPath.points.push({ x, y, pressure });

      if (currentPath.tool === 'highlighter') {
        redrawScribbleCanvas();
      } else {
        const points = currentPath.points;
        const p1 = points[points.length - 2];
        const p2 = points[points.length - 1];

        scribbleCtx.save();
        scribbleCtx.scale(zoomLevel, zoomLevel);
        scribbleCtx.beginPath();
        if (currentPath.tool === 'eraser') {
          scribbleCtx.globalCompositeOperation = 'destination-out';
          scribbleCtx.lineWidth = currentPath.width * 2.5;
        } else {
          scribbleCtx.globalCompositeOperation = 'source-over';
          
          let pathColor = currentPath.color;
          if (currentTheme === 'light') {
            if (pathColor === '#ffffff' || pathColor.toLowerCase() === '#fff') {
              pathColor = '#141416';
            }
          } else {
            if (pathColor === '#141416') {
              pathColor = '#ffffff';
            }
          }
          
          scribbleCtx.strokeStyle = pathColor;
          scribbleCtx.lineWidth = currentPath.width * (0.3 + p2.pressure * 1.4);
        }
        scribbleCtx.lineCap = 'round';
        scribbleCtx.lineJoin = 'round';

        if (points.length > 2) {
          const p0 = points[points.length - 3];
          const xc = (p1.x + p2.x) / 2;
          const yc = (p1.y + p2.y) / 2;
          scribbleCtx.moveTo((p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
          scribbleCtx.quadraticCurveTo(p1.x, p1.y, xc, yc);
        } else {
          scribbleCtx.moveTo(p1.x, p1.y);
          scribbleCtx.lineTo(p2.x, p2.y);
        }
        scribbleCtx.stroke();
        scribbleCtx.restore();
      }
    }
  });

  const endDrawing = (e) => {
    if (e.pointerType === 'touch') {
      touchPointers = touchPointers.filter(tp => tp.id !== e.pointerId);
      
      const wasPinching = isPinching;
      const wasPanning = isPanning;
      
      if (touchPointers.length < 2) {
        isPinching = false;
      }
      if (touchPointers.length === 0) {
        isPanning = false;
      }
      
      if (wasPinching || wasPanning || !isFingerDrawActive || isPalmRejectionActive) {
        try {
          scribbleCanvas.releasePointerCapture(e.pointerId);
        } catch (err) {}
        return;
      }
    }

    if (!isDrawing) return;
    isDrawing = false;

    // Restore drawing toolbar visibility
    scribbleToolbar.classList.remove('fade-out');

    try {
      scribbleCanvas.releasePointerCapture(e.pointerId);
    } catch (err) { }

    // Restore previous tool if we temporarily switched to eraser via shortcut
    if (tempEraserActive) {
      tempEraserActive = false;
      if (preEraserTool) {
        activeDrawTool = preEraserTool;
        btnDrawEraser.classList.remove('active');
        if (activeDrawTool === 'pen') {
          btnDrawPen.classList.add('active');
          if (eraserModeGroup) {
            eraserModeGroup.style.display = 'none';
            eraserModeDivider.style.display = 'none';
          }
        } else if (activeDrawTool === 'highlighter') {
          if (btnDrawHighlighter) btnDrawHighlighter.classList.add('active');
          if (eraserModeGroup) {
            eraserModeGroup.style.display = 'none';
            eraserModeDivider.style.display = 'none';
          }
        }
      }
    }

    redrawScribbleCanvas();

    // Trigger auto-save
    handleInput();
  };

  scribbleCanvas.addEventListener('pointerup', endDrawing);
  scribbleCanvas.addEventListener('pointercancel', endDrawing);

  // Wire up color selectors
  document.querySelectorAll('.scribble-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scribble-color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeDrawColor = btn.getAttribute('data-color');
      activeDrawTool = 'pen';
      btnDrawPen.classList.add('active');
      btnDrawEraser.classList.remove('active');
      if (btnDrawHighlighter) btnDrawHighlighter.classList.remove('active');

      if (normalColorsGroup) normalColorsGroup.style.display = 'flex';
      if (highlighterColorsGroup) highlighterColorsGroup.style.display = 'none';
      if (eraserModeGroup) {
        eraserModeGroup.style.display = 'none';
        eraserModeDivider.style.display = 'none';
      }
    });
  });

  // Wire up highlighter color selectors
  document.querySelectorAll('.scribble-hl-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scribble-hl-color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeHighlighterColor = btn.getAttribute('data-color');
      activeDrawColor = activeHighlighterColor;
      activeDrawTool = 'highlighter';
      if (btnDrawHighlighter) btnDrawHighlighter.classList.add('active');
      btnDrawPen.classList.remove('active');
      btnDrawEraser.classList.remove('active');
      if (eraserModeGroup) {
        eraserModeGroup.style.display = 'none';
        eraserModeDivider.style.display = 'none';
      }
    });
  });

  // Wire up brush size presets
  document.querySelectorAll('.scribble-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scribble-size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeDrawWidth = parseInt(btn.getAttribute('data-size'), 10);
      if (sliderBrushSize) sliderBrushSize.value = activeDrawWidth;
      if (brushSizeVal) brushSizeVal.textContent = `${activeDrawWidth}px`;
    });
  });

  // Wire up brush size slider
  if (sliderBrushSize) {
    sliderBrushSize.addEventListener('input', () => {
      const val = parseInt(sliderBrushSize.value, 10);
      activeDrawWidth = val;
      if (brushSizeVal) brushSizeVal.textContent = `${val}px`;
      document.querySelectorAll('.scribble-size-btn').forEach(btn => {
        const presetSize = parseInt(btn.getAttribute('data-size'), 10);
        btn.classList.toggle('active', presetSize === val);
      });
    });
  }

  // Wire up Pen tool
  btnDrawPen.addEventListener('click', () => {
    activeDrawTool = 'pen';
    btnDrawPen.classList.add('active');
    btnDrawEraser.classList.remove('active');
    if (btnDrawHighlighter) btnDrawHighlighter.classList.remove('active');

    if (normalColorsGroup) normalColorsGroup.style.display = 'flex';
    if (highlighterColorsGroup) highlighterColorsGroup.style.display = 'none';
    if (eraserModeGroup) {
      eraserModeGroup.style.display = 'none';
      eraserModeDivider.style.display = 'none';
    }

    const activeColorBtn = document.querySelector('.scribble-color-btn.active');
    if (activeColorBtn) {
      activeDrawColor = activeColorBtn.getAttribute('data-color');
    }
  });

  // Wire up Highlighter tool
  if (btnDrawHighlighter) {
    btnDrawHighlighter.addEventListener('click', () => {
      activeDrawTool = 'highlighter';
      btnDrawHighlighter.classList.add('active');
      btnDrawPen.classList.remove('active');
      btnDrawEraser.classList.remove('active');

      if (highlighterColorsGroup) highlighterColorsGroup.style.display = 'flex';
      if (normalColorsGroup) normalColorsGroup.style.display = 'none';
      if (eraserModeGroup) {
        eraserModeGroup.style.display = 'none';
        eraserModeDivider.style.display = 'none';
      }

      activeDrawColor = activeHighlighterColor;
    });
  }

  // Wire up Eraser tool
  btnDrawEraser.addEventListener('click', () => {
    activeDrawTool = 'eraser';
    btnDrawEraser.classList.add('active');
    btnDrawPen.classList.remove('active');
    if (btnDrawHighlighter) btnDrawHighlighter.classList.remove('active');

    if (eraserModeGroup) {
      eraserModeGroup.style.display = 'flex';
      eraserModeDivider.style.display = 'block';
    }
    if (normalColorsGroup) normalColorsGroup.style.display = 'none';
    if (highlighterColorsGroup) highlighterColorsGroup.style.display = 'none';
  });

  // Eraser modes: Area vs Stroke
  if (btnEraserArea) {
    btnEraserArea.addEventListener('click', () => {
      eraserMode = 'area';
      btnEraserArea.classList.add('active');
      btnEraserStroke.classList.remove('active');
    });
  }
  if (btnEraserStroke) {
    btnEraserStroke.addEventListener('click', () => {
      eraserMode = 'stroke';
      btnEraserStroke.classList.add('active');
      btnEraserArea.classList.remove('active');
    });
  }

  // Wire up Undo (using State Snapshot model)
  btnDrawUndo.addEventListener('click', () => {
    if (undoStack.length > 0) {
      const currentState = JSON.parse(JSON.stringify(drawPaths));
      redoStack.push(currentState);

      const prevState = undoStack.pop();
      drawPaths = prevState;
      redrawScribbleCanvas();
      handleInput();
    }
  });

  // Wire up Redo (using State Snapshot model)
  btnDrawRedo.addEventListener('click', () => {
    if (redoStack.length > 0) {
      const currentState = JSON.parse(JSON.stringify(drawPaths));
      undoStack.push(currentState);

      const nextState = redoStack.pop();
      drawPaths = nextState;
      redrawScribbleCanvas();
      handleInput();
    }
  });

  // Wire up Clear (supports undo!)
  btnDrawClear.addEventListener('click', async () => {
    if (drawPaths.length > 0) {
      const confirmed = await appConfirm('Are you sure you want to clear your drawing?', 'Clear Canvas');
      if (confirmed) {
        saveState();
        drawPaths = [];
        layers = [{ id: 'default', name: 'Background Layer', visible: true }];
        activeLayerId = 'default';
        updateLayersUI();
        redrawScribbleCanvas();
        handleInput();
      }
    }
  });

  // Add Page Button wiring
  if (btnDrawAddPage) {
    btnDrawAddPage.addEventListener('click', () => {
      saveState();
      numPages++;
      resizeScribbleCanvas();

      // Scroll smoothly to the top of the new page
      const container = scribbleCanvas.parentElement;
      container.scrollTo({
        top: pageHeight * (numPages - 1),
        behavior: 'smooth'
      });
      handleInput();
    });
  }

  // Wire up Layer Add Button
  const btnAddLayer = document.getElementById('btn-add-layer');
  if (btnAddLayer) {
    btnAddLayer.addEventListener('click', () => {
      saveState();
      const layerId = 'layer_' + Date.now();
      const layerName = 'Layer ' + (layers.length + 1);
      layers.push({ id: layerId, name: layerName, visible: true });
      activeLayerId = layerId;
      updateLayersUI();
      handleInput();
    });
  }

  // Keyboard Shortcuts for Scribble Mode
  window.addEventListener('keydown', (e) => {
    if (currentMode !== 'scribble' && currentMode !== 'split') return;

    // Ignore keypresses if they happen inside inputs/prompts/editor
    if (document.activeElement.tagName === 'INPUT' || 
        document.activeElement.tagName === 'TEXTAREA' || 
        document.activeElement === editor || 
        editor.contains(document.activeElement) ||
        document.activeElement.isContentEditable) return;

    const key = e.key.toLowerCase();

    if (key === 'p') {
      btnDrawPen.click();
    } else if (key === 'h') {
      if (btnDrawHighlighter) btnDrawHighlighter.click();
    } else if (key === 'e') {
      btnDrawEraser.click();
    } else if (key === '[') {
      const activeBtn = document.querySelector('.scribble-size-btn.active');
      if (activeBtn) {
        const sib = activeBtn.previousElementSibling;
        if (sib && sib.classList.contains('scribble-size-btn')) sib.click();
      }
    } else if (key === ']') {
      const activeBtn = document.querySelector('.scribble-size-btn.active');
      if (activeBtn) {
        const sib = activeBtn.nextElementSibling;
        if (sib && sib.classList.contains('scribble-size-btn')) sib.click();
      }
    }
  });

  // Zoom Controls UI Wiring
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomReset = document.getElementById('btn-zoom-reset');

  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
      const presets = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0];
      let nextZoom = presets[0];
      for (let i = presets.length - 1; i >= 0; i--) {
        if (presets[i] < zoomLevel - 0.01) {
          nextZoom = presets[i];
          break;
        }
      }
      applyZoom(nextZoom);
    });
  }

  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
      const presets = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0];
      let nextZoom = presets[presets.length - 1];
      for (let i = 0; i < presets.length; i++) {
        if (presets[i] > zoomLevel + 0.01) {
          nextZoom = presets[i];
          break;
        }
      }
      applyZoom(nextZoom);
    });
  }

  if (btnZoomReset) {
    btnZoomReset.addEventListener('click', () => {
      applyZoom(1.0);
    });
  }

  // Ctrl + Wheel Zoom Listener
  const canvasContainerEl = document.querySelector('.scribble-canvas-container');
  if (canvasContainerEl) {
    canvasContainerEl.addEventListener('wheel', (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        applyZoom(zoomLevel + delta);
      }
    }, { passive: false });
  }

  // Template selector controls
  const btnScribbleTemplate = document.getElementById('btn-scribble-template');
  const dropdownScribbleTemplate = document.getElementById('dropdown-scribble-template');

  if (btnScribbleTemplate && dropdownScribbleTemplate) {
    btnScribbleTemplate.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdownScribbleTemplate.classList.toggle('hidden');
    });

    document.querySelectorAll('.template-style-option').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.template-style-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTemplateType = btn.getAttribute('data-style');
        redrawScribbleCanvas();
        handleInput();
      });
    });

    document.querySelectorAll('.template-spacing-option').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.template-spacing-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTemplateSpacing = btn.getAttribute('data-spacing');
        redrawScribbleCanvas();
        handleInput();
      });
    });

    // Close when clicking anywhere else
    document.addEventListener('click', (e) => {
      if (dropdownScribbleTemplate && !dropdownScribbleTemplate.contains(e.target) && e.target !== btnScribbleTemplate) {
        dropdownScribbleTemplate.classList.add('hidden');
      }
    });

    // Touch settings: Finger Drawing and Palm Rejection button wiring
    if (btnFingerDraw) {
      btnFingerDraw.addEventListener('click', () => {
        isFingerDrawActive = true;
        isPalmRejectionActive = false;
        btnFingerDraw.classList.add('active');
        if (btnPalmRejection) btnPalmRejection.classList.remove('active');
      });
    }

    if (btnPalmRejection) {
      btnPalmRejection.addEventListener('click', () => {
        isFingerDrawActive = false;
        isPalmRejectionActive = true;
        btnPalmRejection.classList.add('active');
        if (btnFingerDraw) btnFingerDraw.classList.remove('active');
      });
    }
  }
}

function updateModeButtonsState() {
  const hasFile = !!currentFilePath;
  if (hasFile) {
    btnModeText.classList.remove('disabled');
    btnModeScribble.classList.remove('disabled');
    if (btnModeSplit) btnModeSplit.classList.remove('disabled');
    btnModeText.removeAttribute('disabled');
    btnModeScribble.removeAttribute('disabled');
    if (btnModeSplit) btnModeSplit.removeAttribute('disabled');
  } else {
    btnModeText.classList.add('disabled');
    btnModeScribble.classList.add('disabled');
    if (btnModeSplit) btnModeSplit.classList.add('disabled');
    btnModeText.setAttribute('disabled', 'true');
    btnModeScribble.setAttribute('disabled', 'true');
    if (btnModeSplit) btnModeSplit.setAttribute('disabled', 'true');
  }
}

// Wire up workspace mode selector toggles
btnModeScribble.addEventListener('click', async () => {
  if (!currentFilePath) {
    appAlert('Please open or create a note before using Scribble mode.', 'No Note Open');
    return;
  }
  if (currentMode === 'scribble') return;

  const isLegacy = currentFilePath && !currentFilePath.endsWith('.aeronote');
  let message = 'Would you like to switch to Scribble drawing mode? Your text and drawing will remain separate and fully preserved.';
  if (isLegacy) {
    message = 'Warning: Switching modes on a legacy file (.md) may overwrite content. We highly recommend saving as .aeronote to preserve both text and scribble data independently. Do you want to proceed?';
  }

  const proceed = await showCustomConfirm('Switch to Scribble Mode', message);
  if (!proceed) return;

  setAppMode('scribble');
  handleInput();
});

if (btnModeSplit) {
  btnModeSplit.addEventListener('click', async () => {
    if (!currentFilePath) {
      appAlert('Please open or create a note before using Split mode.', 'No Note Open');
      return;
    }
    if (currentMode === 'split') return;

    const isLegacy = currentFilePath && !currentFilePath.endsWith('.aeronote');
    let message = 'Would you like to switch to Split mode? Your text and drawing will remain separate and fully preserved.';
    if (isLegacy) {
      message = 'Warning: Switching modes on a legacy file (.md) may overwrite content. We highly recommend saving as .aeronote to preserve both text and scribble data independently. Do you want to proceed?';
    }

    const proceed = await showCustomConfirm('Switch to Split Mode', message);
    if (!proceed) return;

    setAppMode('split');
    handleInput();
  });
}

const btnSplitAlign = document.getElementById('btn-split-align');
if (btnSplitAlign) {
  btnSplitAlign.addEventListener('click', () => {
    const editorContainer = document.getElementById('editor-container');
    if (editorContainer) {
      editorContainer.classList.toggle('split-reverse');
    }
  });
}

btnModeText.addEventListener('click', async () => {
  if (!currentFilePath) {
    appAlert('Please open or create a note before using Text mode.', 'No Note Open');
    return;
  }
  if (currentMode === 'text') return;

  const isLegacy = currentFilePath && !currentFilePath.endsWith('.aeronote');
  let message = 'Would you like to switch to Text editing mode? Your drawing and text will remain separate and fully preserved.';
  if (isLegacy) {
    message = 'Warning: Switching modes on a legacy file (.md) will merge your drawing as a static image in the text area. We highly recommend saving as .aeronote to edit both independently. Do you want to proceed?';

    const proceed = await showCustomConfirm('Switch to Text Mode', message);
    if (!proceed) return;

    const base64Image = getCanvasDataURLWithoutGuides();
    const rawContent = `![Handwritten Note](${base64Image})\n\n<!-- aeronote-vector-paths: ${JSON.stringify(drawPaths)} -->\n<!-- aeronote-layers: ${JSON.stringify(layers)} -->\n<!-- aeronote-num-pages: ${numPages} -->`;

    drawPaths = [];
    undoStack = [];
    redoStack = [];
    numPages = 4;
    layers = [{ id: 'default', name: 'Background Layer', visible: true }];
    activeLayerId = 'default';
    redrawScribbleCanvas();
    updateLayersUI();

    isEditingPlainText = false;
    editor.innerHTML = rawContent;
  } else {
    const proceed = await showCustomConfirm('Switch to Text Mode', message);
    if (!proceed) return;
  }

  setAppMode('text');
  handleInput();
});

// Window resize listener for responsive canvas
window.addEventListener('resize', () => {
  if (currentMode === 'scribble' || currentMode === 'split') {
    resizeScribbleCanvas();
  }
});

// ==========================================================================
// Onboarding Landing Screen Forcing Directory Selection
// ==========================================================================
function showLandingScreen(show) {
  const landingScreen = document.getElementById('landing-screen');
  if (!landingScreen) return;
  if (show) {
    landingScreen.classList.remove('landing-hidden');
    document.getElementById('main-container').style.pointerEvents = 'none';
    if (btnSidebarToggle) btnSidebarToggle.disabled = true;
  } else {
    landingScreen.classList.add('landing-hidden');
    document.getElementById('main-container').style.pointerEvents = 'auto';
    if (btnSidebarToggle) btnSidebarToggle.disabled = false;
  }
}

const btnLandingAdd = document.getElementById('btn-landing-add');
if (btnLandingAdd) {
  btnLandingAdd.addEventListener('click', async () => {
    const folder = await window.api.selectFolder();
    if (folder) {
      localStorage.setItem('aeronote-library-folder', folder);
      localStorage.setItem('aeronote-folder-selected', 'true');
      showLandingScreen(false);
      await loadFolder(folder);
      setAppMode('dashboard');
    }
  });
}

// ==========================================================================
// View Switcher / Panel Order Logic
// ==========================================================================
let currentPanelOrder = 'editor-left';

function applyPanelOrder(order, save = true) {
  currentPanelOrder = order;
  if (order === 'browser-left') {
    mainContainer.classList.add('browser-left');
  } else {
    mainContainer.classList.remove('browser-left');
  }

  // Update active state on buttons
  document.querySelectorAll('.view-order-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-order') === order);
  });

  if (save) localStorage.setItem('aeronote-panel-order', order);
}

const btnViewSwitcher = document.getElementById('btn-view-switcher');
const viewOrderDropdown = document.getElementById('view-order-dropdown');

if (btnViewSwitcher) {
  btnViewSwitcher.addEventListener('click', (e) => {
    e.stopPropagation();
    viewOrderDropdown.classList.toggle('hidden');
  });
}

document.querySelectorAll('.view-order-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const order = btn.getAttribute('data-order');
    applyPanelOrder(order);
    viewOrderDropdown.classList.add('hidden');
  });
});

document.addEventListener('click', () => {
  if (viewOrderDropdown) viewOrderDropdown.classList.add('hidden');
});

// ==========================================================================
// Split-View Browser: Inline panel mode when browser is snapped
// ==========================================================================
let splitViewWidth = 380;

function enableSplitView(width) {
  splitViewWidth = width || 380;
  mainContainer.classList.add('split-view');
  mainContainer.style.setProperty('--browser-split-width', `${splitViewWidth}px`);
  const viewDivider = document.getElementById('view-divider');
  if (viewDivider) viewDivider.classList.remove('view-divider-hidden');
  updateEditorMarginSplit();
}

function disableSplitView() {
  mainContainer.classList.remove('split-view');
  const viewDivider = document.getElementById('view-divider');
  if (viewDivider) viewDivider.classList.add('view-divider-hidden');
}

function updateEditorMarginSplit() {
  // In split-view mode, the browser is in the flow, so no right margin needed on editor
  const editorContainer = document.getElementById('editor-container');
  if (editorContainer) editorContainer.style.marginRight = '0px';
  if (currentMode === 'scribble') resizeScribbleCanvas();
}

// Split-view divider drag handler
const viewDivider = document.getElementById('view-divider');
let isDividerDragging = false;
let dividerStartX = 0;
let dividerStartWidth = 380;

if (viewDivider) {
  viewDivider.addEventListener('mousedown', (e) => {
    if (e.target === document.getElementById('btn-view-switcher') ||
      e.target.closest('#btn-view-switcher') ||
      e.target.closest('#view-order-dropdown')) return;

    isDividerDragging = true;
    dividerStartX = e.clientX;
    dividerStartWidth = parseFloat(mainContainer.style.getPropertyValue('--browser-split-width')) || splitViewWidth;
    viewDivider.classList.add('dragging');
    document.body.classList.add('resizing');
    if (resizeOverlay) resizeOverlay.style.cursor = 'col-resize';
    e.preventDefault();
  });
}

window.addEventListener('mousemove', (e) => {
  if (!isDividerDragging) return;
  const delta = currentPanelOrder === 'browser-left'
    ? e.clientX - dividerStartX
    : dividerStartX - e.clientX;
  const maxWidth = window.innerWidth - 100;
  const newWidth = Math.max(280, Math.min(maxWidth, dividerStartWidth + delta));
  splitViewWidth = newWidth;
  mainContainer.style.setProperty('--browser-split-width', `${newWidth}px`);
  localStorage.setItem('aeronote-split-width', newWidth);
  if (currentMode === 'scribble') resizeScribbleCanvas();
});

window.addEventListener('mouseup', () => {
  if (isDividerDragging) {
    isDividerDragging = false;
    document.body.classList.remove('resizing');
    if (viewDivider) viewDivider.classList.remove('dragging');
    if (resizeOverlay) resizeOverlay.style.cursor = '';
  }
});

// ==========================================================================
// App-Themed Switch Mode Custom Modal Confirmation
// ==========================================================================
function showCustomConfirm(title, message) {
  return new Promise((resolve) => {
    const modal = document.getElementById('switch-mode-modal');
    const titleEl = document.getElementById('switch-modal-title');
    const msgEl = document.getElementById('switch-modal-message');
    const btnCancel = document.getElementById('btn-switch-cancel');
    const btnConfirm = document.getElementById('btn-switch-confirm');

    titleEl.textContent = title;
    msgEl.textContent = message;
    modal.classList.remove('modal-hidden');

    btnCancel.onclick = () => {
      modal.classList.add('modal-hidden');
      resolve(false);
    };
    btnConfirm.onclick = () => {
      modal.classList.add('modal-hidden');
      resolve(true);
    };
  });
}

// ==========================================================================
// Formatting Tab / Toolbar Menu Implementations
// ==========================================================================
const menuFormatH1 = document.getElementById('menu-format-h1');
const menuFormatH2 = document.getElementById('menu-format-h2');
const menuFormatH3 = document.getElementById('menu-format-h3');
const menuFormatP = document.getElementById('menu-format-p');
const menuFormatBold = document.getElementById('menu-format-bold');
const menuFormatItalic = document.getElementById('menu-format-italic');
const menuFormatUnderline = document.getElementById('menu-format-underline');
const menuFormatStrike = document.getElementById('menu-format-strike');
const menuFormatLink = document.getElementById('menu-format-link');
const menuFormatTable2x2 = document.getElementById('menu-format-table-2x2');
const menuFormatTable3x3 = document.getElementById('menu-format-table-3x3');
const menuFormatTable4x4 = document.getElementById('menu-format-table-4x4');

function formatBlock(tag) {
  document.execCommand('formatBlock', false, tag);
  closeAllDropdowns();
  editor.focus();
}

if (menuFormatH1) menuFormatH1.addEventListener('click', () => formatBlock('H1'));
if (menuFormatH2) menuFormatH2.addEventListener('click', () => formatBlock('H2'));
if (menuFormatH3) menuFormatH3.addEventListener('click', () => formatBlock('H3'));
if (menuFormatP) menuFormatP.addEventListener('click', () => formatBlock('P'));

function formatInline(command) {
  document.execCommand(command, false, null);
  closeAllDropdowns();
  editor.focus();
}

if (menuFormatBold) menuFormatBold.addEventListener('click', () => formatInline('bold'));
if (menuFormatItalic) menuFormatItalic.addEventListener('click', () => formatInline('italic'));
if (menuFormatUnderline) menuFormatUnderline.addEventListener('click', () => formatInline('underline'));
if (menuFormatStrike) menuFormatStrike.addEventListener('click', () => formatInline('strikeThrough'));

if (menuFormatLink) {
  menuFormatLink.addEventListener('click', () => {
    const url = prompt('Enter link URL (e.g. https://wikipedia.org):', 'https://');
    if (url) {
      document.execCommand('createLink', false, url);
      // Make all links visually distinct and clickable
      const links = editor.querySelectorAll('a');
      links.forEach(a => {
        a.title = "Click to open in Web Companion";
        a.style.cursor = "pointer";
      });
    }
    closeAllDropdowns();
  });
}

function insertTable(rows, cols) {
  let tableHTML = '<table style="width: 100%; border-collapse: collapse; margin: 16px 0; border: 1px solid rgba(255,255,255,0.08);">';
  for (let r = 0; r < rows; r++) {
    tableHTML += '<tr>';
    for (let c = 0; c < cols; c++) {
      tableHTML += '<td style="border: 1px solid rgba(255,255,255,0.08); padding: 10px 14px; min-width: 50px; color: var(--text-editor);" contenteditable="true">&nbsp;</td>';
    }
    tableHTML += '</tr>';
  }
  tableHTML += '</table><p>&nbsp;</p>';

  closeAllDropdowns();
  editor.focus();
  document.execCommand('insertHTML', false, tableHTML);
}

if (menuFormatTable2x2) menuFormatTable2x2.addEventListener('click', () => insertTable(2, 2));
if (menuFormatTable3x3) menuFormatTable3x3.addEventListener('click', () => insertTable(3, 3));
if (menuFormatTable4x4) menuFormatTable4x4.addEventListener('click', () => insertTable(4, 4));

// ==========================================================================
// Code Block Insertion
// ==========================================================================
const menuFormatCodeBlock = document.getElementById('menu-format-code-block');

function insertCodeBlock() {
  const codeBlockHTML = `<pre><code contenteditable="true">// write your code here</code></pre><p>&nbsp;</p>`;
  closeAllDropdowns();
  editor.focus();
  document.execCommand('insertHTML', false, codeBlockHTML);
}

if (menuFormatCodeBlock) menuFormatCodeBlock.addEventListener('click', insertCodeBlock);

// ==========================================================================
// Math Block Insertion (KaTeX)
// ==========================================================================
const menuFormatMathBlock = document.getElementById('menu-format-math-block');

function insertMathBlock() {
  const blockId = 'math-block-' + Date.now();
  const mathBlockHTML = `<div class="math-block" id="${blockId}" contenteditable="false"><span class="math-placeholder">Type LaTeX here... (e.g. E = mc^2)</span></div><p>&nbsp;</p>`;
  closeAllDropdowns();
  editor.focus();
  document.execCommand('insertHTML', false, mathBlockHTML);

  setTimeout(() => {
    const block = document.getElementById(blockId);
    if (block) setupMathBlock(block);
  }, 50);
}

function setupMathBlock(block) {
  block.setAttribute('contenteditable', 'true');
  block.innerHTML = '<span class="math-placeholder">Type LaTeX here... (e.g. E = mc^2)</span>';

  block.addEventListener('focus', function onBlockFocus() {
    const placeholder = block.querySelector('.math-placeholder');
    if (placeholder) {
      block.innerHTML = '';
    }
  });

  block.addEventListener('blur', function onBlockBlur() {
    const text = block.textContent.trim();
    if (!text) {
      block.innerHTML = '<span class="math-placeholder">Type LaTeX here... (e.g. E = mc^2)</span>';
      return;
    }
    if (typeof katex !== 'undefined') {
      try {
        katex.render(text, block, {
          throwOnError: false,
          displayMode: true,
          output: 'html'
        });
      } catch (e) {
        block.innerHTML = `<span style="color: #ff6b7a; font-size: 13px;">${e.message}</span>`;
      }
    } else {
      block.innerHTML = `<span style="color: var(--text-muted); font-style: italic;">${text}</span>`;
    }
  });

  block.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      block.blur();
    }
  });
}

if (menuFormatMathBlock) menuFormatMathBlock.addEventListener('click', insertMathBlock);

// ==========================================================================
// Custom Table Grid Picker (Word-style hover selection)
// ==========================================================================
const menuFormatTableCustom = document.getElementById('menu-format-table-custom');
const tableGridContainer = document.getElementById('table-grid-picker-container');
const tableGridPicker = document.getElementById('table-grid-picker');
const tableGridLabel = document.getElementById('table-grid-label');
const GRID_MAX_ROWS = 8;
const GRID_MAX_COLS = 8;
let gridCells = [];
let gridSelectedRows = 0;
let gridSelectedCols = 0;
let gridPickerVisible = false;

function buildGrid() {
  tableGridPicker.innerHTML = '';
  gridCells = [];
  for (let r = 0; r < GRID_MAX_ROWS; r++) {
    for (let c = 0; c < GRID_MAX_COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'table-grid-cell';
      cell.dataset.row = r;
      cell.dataset.col = c;
      tableGridPicker.appendChild(cell);
      gridCells.push(cell);
    }
  }
}

function highlightGrid(row, col) {
  gridSelectedRows = row + 1;
  gridSelectedCols = col + 1;
  gridCells.forEach(cell => {
    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);
    if (r <= row && c <= col) {
      cell.classList.add('active');
    } else {
      cell.classList.remove('active');
    }
  });
  tableGridLabel.textContent = `${gridSelectedRows} x ${gridSelectedCols} Table`;
}

function clearGridHighlight() {
  gridCells.forEach(cell => cell.classList.remove('active'));
  tableGridLabel.textContent = 'Insert Table';
}

if (menuFormatTableCustom) {
  menuFormatTableCustom.addEventListener('click', (e) => {
    e.stopPropagation();
    gridPickerVisible = !gridPickerVisible;
    tableGridContainer.style.display = gridPickerVisible ? 'block' : 'none';
    if (gridPickerVisible && gridCells.length === 0) {
      buildGrid();
    }
    if (!gridPickerVisible) {
      clearGridHighlight();
    }
  });
}

if (tableGridPicker) {
  tableGridPicker.addEventListener('mousemove', (e) => {
    const cell = e.target.closest('.table-grid-cell');
    if (!cell) return;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    highlightGrid(row, col);
  });

  tableGridPicker.addEventListener('mouseleave', () => {
    clearGridHighlight();
  });

  tableGridPicker.addEventListener('click', (e) => {
    const cell = e.target.closest('.table-grid-cell');
    if (!cell) return;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const rows = row + 1;
    const cols = col + 1;
    gridPickerVisible = false;
    tableGridContainer.style.display = 'none';
    clearGridHighlight();
    insertTable(rows, cols);
  });
}

// ==========================================================================
// Layers Panel Minimize & Toggle Controls
// ==========================================================================
const btnToggleLayers = document.getElementById('btn-toggle-layers');
const btnMinimizeLayers = document.getElementById('btn-minimize-layers');
const scribbleLayersPanel = document.getElementById('scribble-layers-panel');

if (btnToggleLayers && scribbleLayersPanel) {
  btnToggleLayers.addEventListener('click', () => {
    const isHidden = scribbleLayersPanel.classList.toggle('hidden-panel');
    if (isHidden) {
      btnToggleLayers.classList.remove('active');
    } else {
      btnToggleLayers.classList.add('active');
    }
  });
}

if (btnMinimizeLayers && scribbleLayersPanel) {
  btnMinimizeLayers.addEventListener('click', (e) => {
    e.stopPropagation();
    const isMinimized = scribbleLayersPanel.classList.toggle('minimized');
    btnMinimizeLayers.title = isMinimized ? 'Expand Layers' : 'Minimize Layers';
    btnMinimizeLayers.innerHTML = isMinimized ?
      `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>` :
      `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
  });
}

// ==========================================================================
// Interactive Canvas Images Drag, Resize & Rotate
// ==========================================================================
const btnInsertImage = document.getElementById('btn-insert-image');
const inputCanvasImage = document.getElementById('input-canvas-image');

if (btnInsertImage && inputCanvasImage) {
  btnInsertImage.addEventListener('click', () => {
    inputCanvasImage.click();
  });

  inputCanvasImage.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Data = event.target.result;
      insertImageToCanvas(base64Data);
    };
    reader.readAsDataURL(file);
    inputCanvasImage.value = ''; // Reset input to choose same file
  });
}

function insertImageToCanvas(base64Data) {
  const imgId = 'img_' + Date.now();
  const imgEl = new Image();
  imgEl.src = base64Data;

  imgEl.onload = () => {
    let w = imgEl.width;
    let h = imgEl.height;
    const maxDim = 300;
    if (w > maxDim || h > maxDim) {
      if (w > h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }

    const newImg = {
      id: imgId,
      src: base64Data,
      x: (794 - w) / 2, // Centered horizontally
      y: 150,
      width: w,
      height: h,
      rotation: 0,
      layerId: activeLayerId,
      el: imgEl
    };

    canvasImages.push(newImg);
    createInteractiveImageDOM(newImg);
    redrawScribbleCanvas();
    handleInput(); // Auto-save
  };
}

function createInteractiveImageDOM(img) {
  const imagesOverlay = document.getElementById('scribble-images-overlay');
  if (!imagesOverlay) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'canvas-image-wrapper';
  wrapper.id = `wrapper_${img.id}`;
  wrapper.style.width = `${img.width}px`;
  wrapper.style.height = `${img.height}px`;
  wrapper.style.transform = `translate(${img.x}px, ${img.y}px) rotate(${img.rotation}deg)`;
  wrapper.setAttribute('data-id', img.id);

  const imgTag = document.createElement('img');
  imgTag.src = img.src;
  wrapper.appendChild(imgTag);

  // Resize handle
  const resizeHandle = document.createElement('div');
  resizeHandle.className = 'image-handle handle-resize';
  resizeHandle.title = 'Resize';
  wrapper.appendChild(resizeHandle);

  // Rotate handle
  const rotateHandle = document.createElement('div');
  rotateHandle.className = 'image-handle handle-rotate';
  rotateHandle.title = 'Rotate';
  wrapper.appendChild(rotateHandle);

  // Delete handle
  const deleteHandle = document.createElement('div');
  deleteHandle.className = 'image-handle handle-delete';
  deleteHandle.title = 'Delete';
  wrapper.appendChild(deleteHandle);

  deleteHandle.addEventListener('pointerdown', async (e) => {
    e.stopPropagation();
    const confirmed = await appConfirm('Are you sure you want to delete this image?', 'Delete Image');
    if (confirmed) {
      canvasImages = canvasImages.filter(item => item.id !== img.id);
      wrapper.remove();
      redrawScribbleCanvas();
      handleInput();
    }
  });

  imagesOverlay.appendChild(wrapper);

  // Selection state
  wrapper.addEventListener('pointerdown', (e) => {
    document.querySelectorAll('.canvas-image-wrapper').forEach(w => w.classList.remove('active'));
    wrapper.classList.add('active');
  });

  // 1. DRAG LOGIC
  wrapper.addEventListener('pointerdown', (e) => {
    if (e.target.classList.contains('image-handle')) return;
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startImgX = img.x;
    const startImgY = img.y;

    const onPointerMove = (moveEvent) => {
      const dx = (moveEvent.clientX - startX) / zoomLevel;
      const dy = (moveEvent.clientY - startY) / zoomLevel;
      img.x = startImgX + dx;
      img.y = startImgY + dy;

      // Boundaries
      img.x = Math.max(-img.width + 20, Math.min(794 - 20, img.x));
      img.y = Math.max(-img.height + 20, Math.min(scribbleCanvas.height - 20, img.y));

      wrapper.style.transform = `translate(${img.x}px, ${img.y}px) rotate(${img.rotation}deg)`;
      redrawScribbleCanvas();
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      handleInput();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  });

  // 2. RESIZE LOGIC
  resizeHandle.addEventListener('pointerdown', (e) => {
    e.stopPropagation();

    const startWidth = img.width;
    const startHeight = img.height;
    const startImgX = img.x;
    const startImgY = img.y;

    const centerX = startImgX + startWidth / 2;
    const centerY = startImgY + startHeight / 2;
    const rad = -img.rotation * Math.PI / 180;

    const onPointerMove = (moveEvent) => {
      const overlayRect = imagesOverlay.getBoundingClientRect();
      const mouseX = (moveEvent.clientX - overlayRect.left) / zoomLevel;
      const mouseY = (moveEvent.clientY - overlayRect.top) / zoomLevel;

      const dx = mouseX - centerX;
      const dy = mouseY - centerY;

      const unrotatedX = dx * Math.cos(rad) - dy * Math.sin(rad);
      const unrotatedY = dx * Math.sin(rad) + dy * Math.cos(rad);

      let newW = Math.max(40, unrotatedX * 2);
      let newH = Math.max(40, unrotatedY * 2);

      const aspect = startWidth / startHeight;
      if (newW / newH > aspect) {
        newH = newW / aspect;
      } else {
        newW = newH * aspect;
      }

      img.width = Math.round(newW);
      img.height = Math.round(newH);
      img.x = Math.round(centerX - img.width / 2);
      img.y = Math.round(centerY - img.height / 2);

      wrapper.style.width = `${img.width}px`;
      wrapper.style.height = `${img.height}px`;
      wrapper.style.transform = `translate(${img.x}px, ${img.y}px) rotate(${img.rotation}deg)`;

      redrawScribbleCanvas();
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      handleInput();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  });

  // 3. ROTATE LOGIC
  rotateHandle.addEventListener('pointerdown', (e) => {
    e.stopPropagation();

    const overlayRect = imagesOverlay.getBoundingClientRect();
    const centerX = overlayRect.left + (img.x + img.width / 2) * zoomLevel;
    const centerY = overlayRect.top + (img.y + img.height / 2) * zoomLevel;

    const onPointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - centerX;
      const dy = moveEvent.clientY - centerY;

      const angleRad = Math.atan2(dy, dx);
      let angleDeg = angleRad * 180 / Math.PI;

      angleDeg = (angleDeg + 90) % 360;
      if (angleDeg < 0) angleDeg += 360;

      img.rotation = Math.round(angleDeg);
      wrapper.style.transform = `translate(${img.x}px, ${img.y}px) rotate(${img.rotation}deg)`;

      redrawScribbleCanvas();
    };

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      handleInput();
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  });
}

// Clear focus when clicking empty space in canvas
const imagesOverlayEl = document.getElementById('scribble-images-overlay');
if (imagesOverlayEl) {
  imagesOverlayEl.addEventListener('pointerdown', (e) => {
    if (e.target === e.currentTarget) {
      document.querySelectorAll('.canvas-image-wrapper').forEach(w => w.classList.remove('active'));
    }
  });
}

// ==========================================================================
// Rebuilt Web Companion: Study Sidebar Integrations
// ==========================================================================

// Study Sidebar Toggle Wires
if (btnBrowserStudy) {
  btnBrowserStudy.addEventListener('click', (e) => {
    e.stopPropagation();
    const isCollapsed = browserStudySidebar.classList.contains('study-sidebar-collapsed');
    if (isCollapsed) {
      browserStudySidebar.classList.remove('study-sidebar-collapsed');
      btnBrowserStudy.classList.add('active');
    } else {
      browserStudySidebar.classList.add('study-sidebar-collapsed');
      btnBrowserStudy.classList.remove('active');
    }
  });
}

if (btnCloseStudy) {
  btnCloseStudy.addEventListener('click', () => {
    browserStudySidebar.classList.add('study-sidebar-collapsed');
    if (btnBrowserStudy) btnBrowserStudy.classList.remove('active');
  });
}

// Quick scratchpad notes loading and auto-save
if (studyScratchpad) {
  studyScratchpad.value = localStorage.getItem('aeronote-study-notes') || '';
  studyScratchpad.addEventListener('input', () => {
    localStorage.setItem('aeronote-study-notes', studyScratchpad.value);
  });
}

// Educational Portal search shortcuts
document.querySelectorAll('.portal-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const url = btn.getAttribute('data-url');
    if (url) {
      if (window.api && window.api.isMobile) {
        window.api.openInBrowserWindow(url);
      } else {
        if (browserTabs.length < MAX_BROWSER_TABS) {
          addTab(url);
        } else {
          appAlert("Maximum 8 tabs allowed. Close a tab to open a new one.", "Tab Limit Reached");
        }
      }
    }
  });
});

// Pomodoro Timer Logic
const timerDisplay = document.getElementById('pomodoro-timer-display');
const btnPomodoroStart = document.getElementById('btn-pomodoro-start');
const btnPomodoroReset = document.getElementById('btn-pomodoro-reset');
let pomodoroInterval = null;
let pomodoroSecondsLeft = 25 * 60;
let pomodoroRunning = false;

function updateTimerDisplay() {
  if (!timerDisplay) return;
  const m = Math.floor(pomodoroSecondsLeft / 60);
  const s = pomodoroSecondsLeft % 60;
  timerDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function startPomodoro() {
  if (pomodoroRunning) {
    // Pause
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    btnPomodoroStart.textContent = 'Start';
    btnPomodoroStart.classList.remove('primary');
  } else {
    // Start
    pomodoroRunning = true;
    btnPomodoroStart.textContent = 'Pause';
    btnPomodoroStart.classList.add('primary');

    pomodoroInterval = setInterval(() => {
      if (pomodoroSecondsLeft > 0) {
        pomodoroSecondsLeft--;
        updateTimerDisplay();
      } else {
        clearInterval(pomodoroInterval);
        pomodoroRunning = false;
        btnPomodoroStart.textContent = 'Start';
        btnPomodoroStart.classList.remove('primary');

        // Notify user with custom dialog modal
        appAlert("Timer session completed! Take a break or start a new focus session.", "Pomodoro Timer");

        // Reset to default
        const activePreset = document.querySelector('.pomodoro-preset.active');
        const mins = activePreset ? parseInt(activePreset.getAttribute('data-time'), 10) : 25;
        resetPomodoro(mins);
      }
    }, 1000);
  }
}

function resetPomodoro(minutes) {
  clearInterval(pomodoroInterval);
  pomodoroRunning = false;
  pomodoroSecondsLeft = (minutes || 25) * 60;
  updateTimerDisplay();
  if (btnPomodoroStart) {
    btnPomodoroStart.textContent = 'Start';
    btnPomodoroStart.classList.remove('primary');
  }
}

if (btnPomodoroStart) {
  btnPomodoroStart.addEventListener('click', startPomodoro);
}

if (btnPomodoroReset) {
  btnPomodoroReset.addEventListener('click', () => {
    const activePreset = document.querySelector('.pomodoro-preset.active');
    const mins = activePreset ? parseInt(activePreset.getAttribute('data-time'), 10) : 25;
    resetPomodoro(mins);
  });
}

document.querySelectorAll('.pomodoro-preset').forEach(preset => {
  preset.addEventListener('click', () => {
    document.querySelectorAll('.pomodoro-preset').forEach(p => p.classList.remove('active'));
    preset.classList.add('active');
    const mins = parseInt(preset.getAttribute('data-time'), 10);
    resetPomodoro(mins);
  });
});

// ==========================================================================
// Theme Toggling and Management (Light / Dark Modes)
// ==========================================================================
function applyAppTheme(theme) {
  currentTheme = theme;
  localStorage.setItem('aeronote-theme', theme);
  
  const whiteBtn = document.querySelector('.scribble-color-btn[data-color="#ffffff"]');
  
  if (theme === 'light') {
    document.body.classList.add('light-theme');
    if (menuToggleTheme) {
      menuToggleTheme.textContent = 'Toggle Dark Mode';
    }
    if (whiteBtn) {
      whiteBtn.title = 'Black';
    }
    
    // Switch canvas brush color if currently white (unusable on light theme)
    if (activeDrawColor === '#ffffff' || activeDrawColor.toLowerCase() === '#fff') {
      activeDrawColor = '#141416';
      
      // Sync color selectors
      document.querySelectorAll('.scribble-color-btn').forEach(b => {
        const color = b.getAttribute('data-color');
        b.classList.toggle('active', color === '#ffffff' || color === '#141416');
      });
    }
  } else {
    document.body.classList.remove('light-theme');
    if (menuToggleTheme) {
      menuToggleTheme.textContent = 'Toggle Light Mode';
    }
    if (whiteBtn) {
      whiteBtn.title = 'White';
    }
    
    // Switch canvas brush color if currently dark (unusable on dark theme)
    if (activeDrawColor === '#141416') {
      activeDrawColor = '#ffffff';
      
      // Sync color selectors
      document.querySelectorAll('.scribble-color-btn').forEach(b => {
        const color = b.getAttribute('data-color');
        b.classList.toggle('active', color === '#ffffff');
      });
    }
  }
  
  // Redraw canvas if in scribble mode to adapt templates and paths
  if (currentMode === 'scribble' || currentMode === 'split') {
    redrawScribbleCanvas();
  }
}

function toggleAppTheme() {
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyAppTheme(newTheme);
}

if (menuToggleTheme) {
  menuToggleTheme.addEventListener('click', () => {
    closeAllDropdowns();
    toggleAppTheme();
  });
}

// ==========================================================================
// Recycle Bin Logic & File Deletion
// ==========================================================================

async function deleteFileToBin(filePath) {
  const filename = filePath.split(/[/\\]/).pop();
  const confirmed = await appConfirm(`Are you sure you want to move "${filename}" to the Recycle Bin? It will be deleted permanently after 10 days.`, 'Move to Recycle Bin');
  if (!confirmed) return;

  try {
    const result = await window.api.moveToBin(filePath, currentFolderPath);
    if (result && result.success) {
      // If it was the currently open file, reset editor
      if (currentFilePath === filePath) {
        currentFilePath = null;
        editor.innerHTML = '';
        drawPaths = [];
        updateTitle(null);
        updateMetrics('');
        saveStatusEl.textContent = 'Ready';
        saveStatusEl.className = '';
      }
      
      // Refresh folder view
      await refreshFileList();
      
      // Refresh dashboard if active
      if (currentMode === 'dashboard') {
        loadDashboardData();
      }
    } else {
      await appAlert(`Error moving file to Recycle Bin: ${result.error || 'Unknown error'}`, 'Error');
    }
  } catch (err) {
    console.error('Failed to move file to bin:', err);
  }
}

// ==========================================================================
// Dashboard Logic & Renderers
// ==========================================================================

async function loadDashboardData() {
  if (statCurrentFolder) {
    if (!currentFolderPath || currentFolderPath === 'virtual://this-pc') {
      statCurrentFolder.textContent = 'No Folder Loaded';
      statCurrentFolder.title = '';
    } else {
      const folderName = currentFolderPath.split(/[/\\]/).pop() || currentFolderPath;
      statCurrentFolder.textContent = folderName;
      statCurrentFolder.title = currentFolderPath;
    }
  }

  if (!currentFolderPath || currentFolderPath === 'virtual://this-pc') {
    // Disable elements or show placeholder
    statTotalNotes.textContent = '0';
    statBinCount.textContent = '0';
    dashboardNotesGrid.innerHTML = '';
    dashboardBinList.innerHTML = '';
    dashboardNotesEmpty.style.display = 'flex';
    dashboardBinEmpty.style.display = 'flex';
    btnEmptyBin.classList.add('disabled');
    btnEmptyBin.disabled = true;
    return;
  }

  try {
    // 1. Run 10-day auto-purge first
    await window.api.cleanOldBinFiles(currentFolderPath);

    // 2. Scan folder recursively for active notes
    const notes = await window.api.scanAllNotes(currentFolderPath);
    dashboardAllNotes = notes;

    // 3. Read deleted files in Recycle Bin
    const binFiles = await window.api.getBinFiles(currentFolderPath);

    // 4. Update counters
    statTotalNotes.textContent = notes.length;
    statBinCount.textContent = binFiles.length;

    // 5. Render active notes (apply search filter first)
    filterAndRenderDashboardNotes();

    // 6. Render recycle bin
    renderRecycleBin(binFiles);

  } catch (error) {
    console.error('Error loading dashboard data:', error);
  }
}

function filterAndRenderDashboardNotes() {
  const query = dashboardSearchInput ? dashboardSearchInput.value.trim().toLowerCase() : '';
  const filtered = dashboardAllNotes.filter(note => note.name.toLowerCase().includes(query));

  // Sort notes by modification time descending
  filtered.sort((a, b) => b.mtime - a.mtime);

  dashboardNotesGrid.innerHTML = '';

  // Prepended "New Note" Card
  const newNoteCard = document.createElement('div');
  newNoteCard.className = 'note-card add-new-card';
  newNoteCard.innerHTML = `
    <div class="note-card-icon add-icon">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
      </svg>
    </div>
    <div class="note-card-info">
      <span class="note-card-title">New Note</span>
      <span class="note-card-date">Create new note...</span>
    </div>
  `;
  newNoteCard.addEventListener('click', () => {
    createNewFileInFolder();
  });
  dashboardNotesGrid.appendChild(newNoteCard);

  if (filtered.length === 0 && query !== '') {
    dashboardNotesEmpty.style.display = 'flex';
    const emptyHeader = dashboardNotesEmpty.querySelector('p');
    if (emptyHeader) emptyHeader.textContent = 'No matching notes found';
    const emptySub = dashboardNotesEmpty.querySelector('span');
    if (emptySub) emptySub.textContent = 'Try searching with a different name.';
  } else {
    dashboardNotesEmpty.style.display = 'none';
  }

  dashboardNotesGrid.style.display = 'grid';

  filtered.forEach(note => {
    const ext = note.name.split('.').pop().toLowerCase();
    const card = document.createElement('div');
    card.className = 'note-card';
    
    card.innerHTML = `
      <div class="note-card-icon ext-${ext}">
        ${ext.toUpperCase().substring(0, 4)}
      </div>
      <div class="note-card-info">
        <span class="note-card-title" title="${note.name}">${note.name}</span>
        <div class="note-card-meta-row">
          <span class="note-card-date">${new Date(note.mtime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          <span class="note-badge badge-${note.noteType}">${note.noteType}</span>
        </div>
      </div>
      <div class="note-card-actions">
        <button class="note-card-btn delete-to-bin" title="Move to Recycle Bin">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;

    // Open note when clicking card
    card.addEventListener('click', (e) => {
      if (e.target.closest('.delete-to-bin')) return;
      openFileByPath(note.path);
    });

    // Delete note when clicking card action
    card.querySelector('.delete-to-bin').addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteFileToBin(note.path);
    });

    dashboardNotesGrid.appendChild(card);
  });
}

function renderRecycleBin(binFiles) {
  dashboardBinList.innerHTML = '';
  
  if (binFiles.length === 0) {
    dashboardBinEmpty.style.display = 'flex';
    dashboardBinList.style.display = 'none';
    btnEmptyBin.classList.add('disabled');
    btnEmptyBin.disabled = true;
  } else {
    dashboardBinEmpty.style.display = 'none';
    dashboardBinList.style.display = 'flex';
    btnEmptyBin.classList.remove('disabled');
    btnEmptyBin.disabled = false;

    // Sort bin files by deletion timestamp descending
    binFiles.sort((a, b) => b.deletedAt - a.deletedAt);

    binFiles.forEach(file => {
      const row = document.createElement('div');
      row.className = 'bin-row';

      const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
      const msElapsed = Date.now() - file.deletedAt;
      const msLeft = Math.max(0, TEN_DAYS_MS - msElapsed);
      const daysLeft = Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));

      row.innerHTML = `
        <div class="bin-row-left">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <div class="bin-row-file-info">
            <span class="bin-row-name" title="${file.originalName}">${file.originalName}</span>
            <span class="bin-row-time">${daysLeft} days remaining</span>
          </div>
        </div>
        <div class="bin-row-actions">
          <button class="bin-row-btn restore" title="Restore to original location">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
          </button>
          <button class="bin-row-btn delete-permanent" title="Delete permanently">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      `;

      // Restore file listener
      row.querySelector('.restore').addEventListener('click', async () => {
        const confirmed = await appConfirm(`Restore "${file.originalName}" to its original folder?`, 'Restore Note');
        if (!confirmed) return;

        try {
          const result = await window.api.restoreFile(file.id, currentFolderPath);
          if (result && result.success) {
            await refreshFileList();
            loadDashboardData();
          } else {
            await appAlert(`Failed to restore note: ${result.error || 'Unknown error'}`, 'Error');
          }
        } catch (err) {
          console.error('Failed to restore file:', err);
        }
      });

      // Delete permanently listener
      row.querySelector('.delete-permanent').addEventListener('click', async () => {
        const confirmed = await appConfirm(`Permanently delete "${file.originalName}"? This action cannot be undone.`, 'Delete Permanently');
        if (!confirmed) return;

        try {
          const result = await window.api.deletePermanently(file.id, currentFolderPath);
          if (result && result.success) {
            loadDashboardData();
          } else {
            await appAlert(`Failed to delete permanently: ${result.error || 'Unknown error'}`, 'Error');
          }
        } catch (err) {
          console.error('Failed to delete permanently:', err);
        }
      });

      dashboardBinList.appendChild(row);
    });
  }
}

// Empty Recycle Bin
if (btnEmptyBin) {
  btnEmptyBin.addEventListener('click', async () => {
    const confirmed = await appConfirm('Are you sure you want to permanently delete all items in the Recycle Bin? This action is irreversible.', 'Empty Recycle Bin');
    if (!confirmed) return;

    try {
      const result = await window.api.emptyBin(currentFolderPath);
      if (result && result.success) {
        loadDashboardData();
      } else {
        await appAlert(`Failed to empty bin: ${result.error || 'Unknown error'}`, 'Error');
      }
    } catch (err) {
      console.error('Failed to empty recycle bin:', err);
    }
  });
}

// Note search filter
if (dashboardSearchInput) {
  dashboardSearchInput.addEventListener('input', () => {
    filterAndRenderDashboardNotes();
  });
}

// Wire up Dashboard Mode Toggle Button
if (btnModeDashboard) {
  btnModeDashboard.addEventListener('click', () => {
    setAppMode('dashboard');
  });
}

// Dashboard List Modal - show/hide helpers
function openDashboardListModal(title, iconHTML, items) {
  if (!dashboardListModal) return;
  dashboardListTitle.textContent = title;
  dashboardListIcon.innerHTML = iconHTML;
  dashboardListItems.innerHTML = '';

  if (items.length === 0) {
    dashboardListItems.style.display = 'none';
    dashboardListEmpty.style.display = 'flex';
  } else {
    dashboardListItems.style.display = 'flex';
    dashboardListEmpty.style.display = 'none';
    items.forEach(item => {
      const row = document.createElement('div');
      row.className = 'dashboard-list-item';
      row.innerHTML = `
        <div class="dashboard-list-item-icon">${item.icon}</div>
        <div class="dashboard-list-item-info">
          <span class="dashboard-list-item-name" title="${item.name}">${item.name}</span>
          <span class="dashboard-list-item-meta">${item.meta}</span>
        </div>
        ${item.badge ? `<span class="dashboard-list-item-badge badge-${item.badge}">${item.badge}</span>` : ''}
      `;
      dashboardListItems.appendChild(row);
    });
  }

  dashboardListModal.classList.remove('modal-hidden');
}

function closeDashboardListModal() {
  if (dashboardListModal) dashboardListModal.classList.add('modal-hidden');
}

if (btnDashboardListClose) {
  btnDashboardListClose.addEventListener('click', closeDashboardListModal);
}

if (dashboardListModal) {
  dashboardListModal.addEventListener('click', (e) => {
    if (e.target === dashboardListModal) closeDashboardListModal();
  });
}

// Total Notes stat card click handler
const statTotalNotesCard = statTotalNotes ? statTotalNotes.closest('.stat-card') : null;
if (statTotalNotesCard) {
  statTotalNotesCard.style.cursor = 'pointer';
  statTotalNotesCard.addEventListener('click', () => {
    const notesIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
    </svg>`;

    if (!dashboardAllNotes || dashboardAllNotes.length === 0) {
      openDashboardListModal('All Notes', notesIcon, []);
      return;
    }

    const sorted = [...dashboardAllNotes].sort((a, b) => b.mtime - a.mtime);
    const items = sorted.map(note => ({
      icon: note.name.split('.').pop().toUpperCase().substring(0, 4),
      name: note.name,
      meta: new Date(note.mtime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + ' \u2022 ' + (note.relativePath || ''),
      badge: note.noteType
    }));

    openDashboardListModal('All Notes', notesIcon, items);
  });
}

// Recycle Bin stat card click handler
const statBinCountCard = statBinCount ? statBinCount.closest('.stat-card') : null;
if (statBinCountCard) {
  statBinCountCard.style.cursor = 'pointer';
  statBinCountCard.addEventListener('click', async () => {
    const binIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>`;

    try {
      const binFiles = await window.api.getBinFiles(currentFolderPath);
      if (!binFiles || binFiles.length === 0) {
        openDashboardListModal('Recycle Bin', binIcon, []);
        return;
      }

      const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
      const sorted = [...binFiles].sort((a, b) => b.deletedAt - a.deletedAt);
      const items = sorted.map(file => {
        const msElapsed = Date.now() - file.deletedAt;
        const msLeft = Math.max(0, TEN_DAYS_MS - msElapsed);
        const daysLeft = Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
        return {
          icon: file.originalName.split('.').pop().toUpperCase().substring(0, 4),
          name: file.originalName,
          meta: `${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining \u2022 deleted ${new Date(file.deletedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`,
          badge: null
        };
      });

      openDashboardListModal('Recycle Bin', binIcon, items);
    } catch (err) {
      console.error('Error loading bin files for modal:', err);
      openDashboardListModal('Recycle Bin', binIcon, []);
    }
  });
}

// Mobile Swipe Gestures for Sidebar
(function() {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;

  window.addEventListener('touchstart', (e) => {
    if (!(window.api && window.api.isMobile)) return;
    if (e.touches.length > 1) return;

    // In scribble mode, drawing takes priority unless the sidebar is already open
    const isSidebarOpen = !sidebar.classList.contains('sidebar-collapsed');
    if ((currentMode === 'scribble' || currentMode === 'split') && !isSidebarOpen) {
      return;
    }

    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartTime = Date.now();
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (!(window.api && window.api.isMobile)) return;
    if (e.changedTouches.length !== 1) return;

    const isSidebarOpen = !sidebar.classList.contains('sidebar-collapsed');
    if ((currentMode === 'scribble' || currentMode === 'split') && !isSidebarOpen) {
      return;
    }

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    const elapsedTime = Date.now() - touchStartTime;

    const swipeThreshold = 50; // min pixels
    const maxVerticalDiff = 40; // ensures it's a horizontal swipe
    const maxTime = 300; // max ms

    if (Math.abs(diffX) > swipeThreshold && Math.abs(diffY) < maxVerticalDiff && elapsedTime < maxTime) {
      if (diffX > 0 && !isSidebarOpen) {
        toggleSidebar(true);
      } else if (diffX < 0 && isSidebarOpen) {
        toggleSidebar(false);
      }
    }
  });
})();

