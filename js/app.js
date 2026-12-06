/**
 * shohojtype v2.0 Application Controller
 * Minimalistic Monkeytype-inspired UX + Dedicated English & Bangla (Avro / Bijoy 52) Engines
 * Levels: Beginner (guided lessons & keymap), Medium (word pools & quotes), High Config (time/words/quote/zen/custom)
 */

const STORAGE_PREFS_KEY = "novatype_prefs_v1";
const STORAGE_USER_KEY = "novatype_user_v1";
const STORAGE_HISTORY_KEY = "novatype_history_v1";
const STORAGE_PB_KEY = "novatype_pb_v1";
const STORAGE_PROGRESS_KEY = "novatype_beginner_progress_v1";
const STORAGE_MEDIUM_PROGRESS_KEY = "novatype_medium_progress_v1";
const PREVIEW_UNLOCK_ALL = false; // Production sequential lesson unlock

const DEFAULT_SETTINGS = {
  theme: "abyssal-mint",
  difficulty: "normal",       // 'normal' | 'expert' | 'master'
  quickRestart: "off",        // 'off' | 'tab'
  blindMode: "false",         // 'false' | 'true'
  stopOnError: "off",         // 'off' | 'letter' | 'word'
  smoothCaret: "medium",      // 'off' | 'slow' | 'medium' | 'fast'
  caretStyle: "line",         // 'line' | 'block' | 'outline' | 'underline'
  fontFamily: "JetBrains Mono",
  fontSize: "1.85",
  focusMode: "false",
  liveStats: "true",
  soundPack: "tactile",       // 'off' | 'tactile' | 'mechanical' | 'typewriter' | 'pop'
  errorSound: "true",
  voiceEnabled: "false",
  showKeymap: "auto",         // 'auto' | 'true' | 'false'
  beginnerLock: "strict",     // strict sequential lock enforced
  prefsVersion: 2
};

class ShohojTypeApp {
  constructor() {
    this.user = this.loadUser();
    this.prefs = this.loadPrefs();
    this.reloadLearnerData();

    this.soundCtrl = new SoundController();
    this.keyboard = new VirtualKeyboard("keyboard-container");
    this.chart = new ResultChart("result-chart");

    // Primary state
    this.language = "english";    // 'english' | 'bangla'
    this.banglaMethod = "avro";   // 'avro' | 'bijoy'
    this.level = "beginner";      // 'beginner' | 'medium' | 'advanced'

    // Level configs
    this.beginnerLessonIdx = 0;
    this.showCourseMap = true;
    this.mediumMode = "lessons";  // 'lessons' | 'words' | 'quote'
    this.mediumLessonIdx = 0;
    this.mediumCount = 30;
    this.mediumTime = 60;
    this.advMode = "gauntlet";    // 'gauntlet' | 'time' | 'words' | 'quote' | 'zen' | 'custom'
    this.advTime = 45;
    this.advWords = 25;
    this.vocabMode = "extreme";   // 'standard' | 'hard' | 'extreme'
    this.mixedCase = true;
    this.punctuation = false;
    this.numbers = false;
    this.customText = "";
    this.customShuffle = false;
    this.customNumTarget = "time";
    this.canAdvanceFromResult = true;
    this.lastFailReason = "";

    this.miniGame = window.TypingMiniGame ? new TypingMiniGame("game-canvas", {
      onWin: () => this.handleGameWin(),
      onLose: (reason) => this.handleGameLose(reason),
      onTargetChange: (word) => this.handleGameTargetWord(word),
      onHudUpdate: (hud) => this.updateGameHud(hud),
      onHitSound: () => this.soundCtrl.playKeyClick(),
      onDamageSound: () => this.soundCtrl.playErrorSound()
    }) : null;

    this.ghostStage = window.MediumGhostStage ? new MediumGhostStage("ghost-canvas", {
      onCaught: () => this.handleGhostCaught("ghost"),
      onHudUpdate: (hud) => this.updateGhostHud(hud)
    }) : null;

    // Runtime test state
    this.words = [];
    this.wordIndex = 0;
    this.wordResults = []; // { target, typed, correct, extra, incorrect, missed, isCorrect }
    this.zenWords = [];
    this.missedWordsList = [];
    this.isPracticeMissed = false;

    this.avroRoman = "";
    this.lastHandledKey = null;
    this.lastHandledTime = 0;
    this.expectedInputValue = "";
    this.isComposing = false;
    this.wasInErrorState = false;
    this.tabPressedAt = 0;

    // Metrics
    this.startTime = null;
    this.timerInterval = null;
    this.sampleInterval = null;
    this.isActive = false;
    this.isFinished = false;
    this.timeLeft = 30;
    this.elapsedSec = 0;
    this.samples = [];
    this.secErrors = 0;
    this.totalKeystrokes = 0;
    this.correctKeystrokes = 0;
    this.errorKeystrokes = 0;
    this.lastSoundPack = this.prefs.soundPack === "off" ? "tactile" : this.prefs.soundPack;

    this.initElements();
    this.initLandingHero();
    this.applyAllSettings();
    this.bindEvents();
    this.renderThemesModal();
    this.syncLanguageUI();
    this.syncUserUI();
    this.renderConfigBar();
    this.startNewTest(false);
    this.showLandingHero();
  }

  getActiveEngineMode() {
    return this.language === "english" ? "english" : this.banglaMethod;
  }

  normalizePhone(raw) {
    let clean = String(raw || "").replace(/[\s\-().]/g, "").trim();
    if (/^\+?8801[3-9]\d{8}$/.test(clean)) {
      clean = clean.replace(/^\+?88/, "");
    }
    return clean;
  }

  isValidPhone(phone) {
    const clean = this.normalizePhone(phone);
    return /^(?:\+?88)?01[3-9]\d{8}$/.test(clean) || /^\+?\d{10,15}$/.test(clean);
  }

  isRegistered() {
    return Boolean(this.user && this.user.name && this.user.name.trim().length >= 2 && this.isValidPhone(this.user.phone));
  }

  getProfileSuffix() {
    const clean = this.normalizePhone(this.user?.phone || "");
    return clean ? `_${clean}` : "";
  }

  loadUser() {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      if (!raw) return null;
      const u = JSON.parse(raw);
      return u && u.name && u.phone ? u : null;
    } catch {
      return null;
    }
  }

  saveUser(userObj) {
    this.user = userObj;
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userObj));
      if (userObj && userObj.phone) {
        const clean = this.normalizePhone(userObj.phone);
        const dir = this.loadAccountDirectory();
        dir[clean] = {
          name: userObj.name,
          phone: clean,
          registeredAt: userObj.registeredAt || new Date().toISOString()
        };
        localStorage.setItem("novatype_accounts_v1", JSON.stringify(dir));
      }
    } catch {}
  }

  loadAccountDirectory() {
    try {
      const raw = localStorage.getItem("novatype_accounts_v1");
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  lookupAccountByPhone(phone) {
    const clean = this.normalizePhone(phone);
    if (!clean) return null;
    const dir = this.loadAccountDirectory();
    return dir[clean] || null;
  }

  logout() {
    // Only clear active session user; preserve all per-account history, PBs & progress!
    this.user = null;
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {}
    this.reloadLearnerData();
    this.syncUserUI();
    this.renderConfigBar();
    this.startNewTest(false);
    this.showLandingHero();
    if (this.modalRegister) this.modalRegister.classList.add("hidden");
    this.showToast(this.language === "bangla"
      ? "লগআউট সম্পন্ন হয়েছে! আপনার হিস্ট্রি ও প্রগ্রেস সংরক্ষিত আছে।"
      : "Logged out! Your typing history & progress are safely saved.");
  }

  reloadLearnerData() {
    this.history = this.loadHistory();
    this.pbs = this.loadPBs();
    this.beginnerProgress = this.loadBeginnerProgress();
    this.mediumProgress = this.loadMediumProgress();
  }

  loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      const parsed = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
      // Enforce strict sequential step lock across updates
      parsed.beginnerLock = "strict";
      parsed.prefsVersion = 2;
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(parsed));
      return parsed;
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  savePrefs() {
    try {
      this.prefs.beginnerLock = "strict";
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(this.prefs));
    } catch {}
  }

  loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY + this.getProfileSuffix());
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveHistory() {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY + this.getProfileSuffix(), JSON.stringify(this.history.slice(0, 50)));
    } catch {}
  }

  loadPBs() {
    try {
      const raw = localStorage.getItem(STORAGE_PB_KEY + this.getProfileSuffix());
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  savePBs() {
    try {
      localStorage.setItem(STORAGE_PB_KEY + this.getProfileSuffix(), JSON.stringify(this.pbs));
    } catch {}
  }

  loadBeginnerProgress() {
    const fallback = {
      unlockedMax: { english: 0, avro: 0, bijoy: 0 },
      completed: { english: [], avro: [], bijoy: [] }
    };
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY + this.getProfileSuffix());
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedMax: { ...fallback.unlockedMax, ...(parsed.unlockedMax || {}) },
        completed: { ...fallback.completed, ...(parsed.completed || {}) }
      };
    } catch {
      return fallback;
    }
  }

  saveBeginnerProgress() {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY + this.getProfileSuffix(), JSON.stringify(this.beginnerProgress));
    } catch {}
  }

  loadMediumProgress() {
    const fallback = {
      unlockedMax: { english: 0, bangla: 0 },
      completed: { english: [], bangla: [] }
    };
    try {
      const raw = localStorage.getItem(STORAGE_MEDIUM_PROGRESS_KEY + this.getProfileSuffix());
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedMax: { ...fallback.unlockedMax, ...(parsed.unlockedMax || {}) },
        completed: { ...fallback.completed, ...(parsed.completed || {}) }
      };
    } catch {
      return fallback;
    }
  }

  saveMediumProgress() {
    try {
      localStorage.setItem(STORAGE_MEDIUM_PROGRESS_KEY + this.getProfileSuffix(), JSON.stringify(this.mediumProgress));
    } catch {}
  }

  getUnlockedLessonMax(mode = this.getActiveEngineMode()) {
    if (PREVIEW_UNLOCK_ALL) {
      const lessons = window.LESSONS_DATA?.BEGINNER_LESSONS?.[mode] || [];
      return Math.max(0, lessons.length - 1);
    }
    return Math.max(0, Number(this.beginnerProgress?.unlockedMax?.[mode]) || 0);
  }

  isLessonUnlocked(idx, mode = this.getActiveEngineMode()) {
    return idx <= this.getUnlockedLessonMax(mode);
  }

  isLessonCompleted(idx, mode = this.getActiveEngineMode()) {
    const arr = this.beginnerProgress?.completed?.[mode] || [];
    return arr.includes(idx);
  }

  markLessonCompleted(idx, mode = this.getActiveEngineMode()) {
    if (!this.beginnerProgress.completed[mode]) this.beginnerProgress.completed[mode] = [];
    if (!this.beginnerProgress.completed[mode].includes(idx)) {
      this.beginnerProgress.completed[mode].push(idx);
    }
    const lessons = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
    const strictMax = Math.max(0, Number(this.beginnerProgress?.unlockedMax?.[mode]) || 0);
    let unlockedNew = false;
    if (idx >= strictMax && idx + 1 < lessons.length) {
      this.beginnerProgress.unlockedMax[mode] = idx + 1;
      unlockedNew = true;
    }
    this.saveBeginnerProgress();
    return unlockedNew;
  }

  getMediumUnlockedMax(lang = this.language) {
    const k = lang === "english" ? "english" : "bangla";
    if (PREVIEW_UNLOCK_ALL) {
      const med = window.LESSONS_DATA?.MEDIUM_LESSONS?.[k] || [];
      return Math.max(0, med.length - 1);
    }
    return Math.max(0, Number(this.mediumProgress?.unlockedMax?.[k]) || 0);
  }

  isMediumLessonUnlocked(idx, lang = this.language) {
    return idx <= this.getMediumUnlockedMax(lang);
  }

  isMediumLessonCompleted(idx, lang = this.language) {
    const k = lang === "english" ? "english" : "bangla";
    return (this.mediumProgress?.completed?.[k] || []).includes(idx);
  }

  markMediumLessonCompleted(idx, lang = this.language) {
    const k = lang === "english" ? "english" : "bangla";
    if (!this.mediumProgress.completed[k]) this.mediumProgress.completed[k] = [];
    if (!this.mediumProgress.completed[k].includes(idx)) {
      this.mediumProgress.completed[k].push(idx);
    }
    const list = window.LESSONS_DATA.MEDIUM_LESSONS[k] || [];
    const strictMax = Math.max(0, Number(this.mediumProgress?.unlockedMax?.[k]) || 0);
    let unlockedNew = false;
    if (idx >= strictMax && idx + 1 < list.length) {
      this.mediumProgress.unlockedMax[k] = idx + 1;
      unlockedNew = true;
    }
    this.saveMediumProgress();
    return unlockedNew;
  }

  resetMediumToStart(lang = this.language) {
    const k = lang === "english" ? "english" : "bangla";
    this.mediumLessonIdx = 0;
    this.mediumProgress.unlockedMax[k] = 0;
    this.mediumProgress.completed[k] = [];
    this.saveMediumProgress();
  }

  getLockedLessonMessage(idx) {
    if (this.language === "bangla") {
      return `আগে ধাপ ${idx} শেষ করুন — তারপর ধাপ ${idx + 1} আনলক হবে।`;
    }
    return `Complete Step ${idx} first to unlock Step ${idx + 1}.`;
  }

  initElements() {
    this.logoBtn = document.getElementById("logo-btn");
    this.navTestBtn = document.getElementById("nav-test");
    this.navHistoryBtn = document.getElementById("nav-history");
    this.navPreviousBtn = document.getElementById("nav-previous");
    this.navThemesBtn = document.getElementById("nav-themes");
    this.navSettingsBtn = document.getElementById("nav-settings");
    this.footerThemeBtn = document.getElementById("footer-theme-btn");

    this.langBtns = document.querySelectorAll(".lang-switch .pill-btn");
    this.banglaSwitchWrap = document.getElementById("bangla-method-switch");
    this.methodBtns = document.querySelectorAll("#bangla-method-switch .pill-btn");
    this.userProfilePill = document.getElementById("user-profile-pill");
    this.userProfileName = document.getElementById("user-profile-name");
    this.soundQuickBtn = document.getElementById("btn-sound-quick");
    this.iconSoundOn = this.soundQuickBtn ? this.soundQuickBtn.querySelector(".icon-sound-on") : null;
    this.iconSoundOff = this.soundQuickBtn ? this.soundQuickBtn.querySelector(".icon-sound-off") : null;

    this.levelBtns = document.querySelectorAll(".level-btn");
    this.configBar = document.getElementById("test-config-bar");
    this.typingView = document.getElementById("typing-view");
    this.resultView = document.getElementById("result-view");

    this.modeInfoTitle = document.getElementById("mode-info-title");
    this.modeInfoHint = document.getElementById("mode-info-hint");
    this.beginnerCourseMap = document.getElementById("beginner-course-map");
    this.cmSections = document.getElementById("cm-sections");
    this.cmScorePill = document.getElementById("cm-score-pill");
    this.cmProgressPill = document.getElementById("cm-progress-pill");
    this.cmCourseName = document.getElementById("cm-course-name");
    this.cmContinueBtn = document.getElementById("cm-continue-btn");
    this.btnBackToMap = document.getElementById("btn-back-to-map");
    this.modeInfoStrip = document.getElementById("mode-info-strip");
    this.liveHud = document.getElementById("live-hud");
    this.testActionsEl = document.getElementById("test-actions");
    this.liveCounter = document.getElementById("live-counter");
    this.liveWpm = document.getElementById("live-wpm");
    this.liveAcc = document.getElementById("live-acc");
    this.liveBufferPill = document.getElementById("live-buffer-pill");
    this.capsWarning = document.getElementById("caps-warning");
    this.gameArena = document.getElementById("game-arena");
    this.gameShieldPips = document.getElementById("game-shield-pips");
    this.gameRaceGap = document.getElementById("game-race-gap");
    this.gameModeBadge = document.getElementById("game-mode-badge");
    this.gameHudMeterFill = document.getElementById("game-hud-meter-fill");
    this.gameHudMeterLabel = document.getElementById("game-hud-meter-label");
    this.gameComboPill = document.getElementById("game-combo-pill");
    this.gameWpmPill = document.getElementById("game-wpm-pill");
    this.gameTargetChip = document.getElementById("game-target-chip");
    this.gameKeystrokeFill = document.getElementById("game-keystroke-fill");
    this.mediumGhostArena = document.getElementById("medium-ghost-arena");
    this.ghostModeBadge = document.getElementById("ghost-mode-badge");
    this.ghostGapStatus = document.getElementById("ghost-gap-status");
    this.ghostProgressLabel = document.getElementById("ghost-progress-label");
    this.timerProgressTrack = document.getElementById("timer-progress-track");
    this.timerProgressFill = document.getElementById("timer-progress-fill");

    this.wordsWrapper = document.getElementById("words-wrapper");
    this.typingInput = document.getElementById("typing-input");
    this.wordsViewport = document.getElementById("words-viewport");
    this.wordsEl = document.getElementById("words");
    this.caretEl = document.getElementById("caret");
    this.banglaPreview = document.getElementById("bangla-live-preview");
    this.blpTyped = document.getElementById("blp-typed");
    this.blpTarget = document.getElementById("blp-target");
    this.focusOverlay = document.getElementById("focus-overlay");

    this.btnRestart = document.getElementById("btn-restart");
    this.btnZenFinish = document.getElementById("btn-zen-finish");
    this.keyboardSection = document.getElementById("keyboard-section");
    this.cueDot = document.getElementById("cue-dot");
    this.cueFinger = document.getElementById("cue-finger");
    this.cueKey = document.getElementById("cue-key");

    // Result elements
    this.resWpm = document.getElementById("res-wpm");
    this.resAcc = document.getElementById("res-acc");
    this.resPbBadge = document.getElementById("res-pb-badge");
    this.resType = document.getElementById("res-type");
    this.resRaw = document.getElementById("res-raw");
    this.resChars = document.getElementById("res-chars");
    this.resConsistency = document.getElementById("res-consistency");
    this.resTime = document.getElementById("res-time");
    this.resFeedback = document.getElementById("res-feedback");
    this.resBtnNext = document.getElementById("res-btn-next");
    this.resBtnRepeat = document.getElementById("res-btn-repeat");
    this.resBtnNew = document.getElementById("res-btn-new");
    this.resBtnMissed = document.getElementById("res-btn-missed");
    this.resBtnCopy = document.getElementById("res-btn-copy");

    // Modals
    this.modalThemes = document.getElementById("modal-themes");
    this.themesGrid = document.getElementById("themes-grid");
    this.modalSettings = document.getElementById("modal-settings");
    this.modalCustom = document.getElementById("modal-custom");
    this.customTextInput = document.getElementById("custom-text-input");
    this.customShuffleCheck = document.getElementById("custom-shuffle-words");
    this.customPresetEn = document.getElementById("custom-preset-en");
    this.customPresetBn = document.getElementById("custom-preset-bn");
    this.btnApplyCustom = document.getElementById("btn-apply-custom");

    this.modalCustomNum = document.getElementById("modal-custom-number");
    this.customNumDesc = document.getElementById("custom-num-desc");
    this.customNumInput = document.getElementById("custom-num-input");
    this.btnApplyCustomNum = document.getElementById("btn-apply-custom-num");

    this.modalHistory = document.getElementById("modal-history");
    this.historyUserBanner = document.getElementById("history-user-banner");
    this.historySummary = document.getElementById("history-summary");
    this.historyProgress = document.getElementById("history-progress");
    this.historyList = document.getElementById("history-list");
    this.btnClearHistory = document.getElementById("btn-clear-history");

    this.modalRegister = document.getElementById("modal-register");
    this.registerForm = document.getElementById("register-form");
    this.regNameInput = document.getElementById("reg-name-input");
    this.regPhoneInput = document.getElementById("reg-phone-input");
    this.regError = document.getElementById("reg-error");
    this.regCloseBtn = document.getElementById("reg-close-btn");
    this.regSwitchResetBtn = document.getElementById("reg-switch-reset-btn");
    this.regLogoutBtn = document.getElementById("reg-logout-btn");

    this.toastEl = document.getElementById("toast");
  }

  syncUserUI() {
    if (!this.userProfilePill || !this.userProfileName) return;
    if (this.isRegistered()) {
      this.userProfilePill.classList.remove("hidden");
      this.userProfileName.textContent = this.user.name.split(" ")[0];
      this.userProfilePill.title = `${this.user.name} (${this.user.phone}) — Click to switch`;
    } else {
      this.userProfilePill.classList.add("hidden");
    }
  }

  openRegisterModal(mandatory = false) {
    if (!this.modalRegister) return;
    const onLanding = this.landingHero && !this.landingHero.classList.contains("hidden");
    const isMand = (mandatory || !this.isRegistered()) && !onLanding;
    if (this.regCloseBtn) this.regCloseBtn.classList.toggle("hidden", isMand);
    if (this.regSwitchResetBtn) this.regSwitchResetBtn.classList.toggle("hidden", !this.isRegistered());
    if (this.regLogoutBtn) this.regLogoutBtn.classList.toggle("hidden", !this.isRegistered());
    if (this.regError) {
      this.regError.textContent = "";
      this.regError.classList.add("hidden");
    }
    if (this.regNameInput) this.regNameInput.value = this.user?.name || "";
    if (this.regPhoneInput) this.regPhoneInput.value = this.user?.phone || "";
    this.openModal(this.modalRegister);
    setTimeout(() => {
      if (this.regNameInput) this.regNameInput.focus();
    }, 30);
  }

  submitRegistration() {
    const rawName = (this.regNameInput?.value || "").trim();
    const rawPhone = (this.regPhoneInput?.value || "").trim();
    const cleanPhone = this.normalizePhone(rawPhone);

    const showErr = (msg) => {
      if (this.regError) {
        this.regError.textContent = msg;
        this.regError.classList.remove("hidden");
      }
      this.soundCtrl.playErrorSound();
    };

    if (rawName.length < 2) {
      showErr(this.language === "bangla"
        ? "দয়া করে কমপক্ষে ২ অক্ষরের সঠিক নাম লিখুন।"
        : "Please enter your full name (at least 2 characters).");
      if (this.regNameInput) this.regNameInput.focus();
      return;
    }

    if (!this.isValidPhone(cleanPhone)) {
      showErr(this.language === "bangla"
        ? "সঠিক মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।"
        : "Please enter a valid mobile number (e.g. 017XXXXXXXX).");
      if (this.regPhoneInput) this.regPhoneInput.focus();
      return;
    }

    const prevPhone = this.normalizePhone(this.user?.phone || "");
    const changedAccount = prevPhone !== cleanPhone;
    this.saveUser({
      name: rawName,
      phone: cleanPhone,
      registeredAt: this.user?.registeredAt || new Date().toISOString()
    });

    if (changedAccount) {
      this.reloadLearnerData();
      const mode = this.getActiveEngineMode();
      const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
      const poolLang = this.language === "english" ? "english" : "bangla";
      const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
      this.beginnerLessonIdx = Math.min(this.getUnlockedLessonMax(mode), Math.max(0, pool.length - 1));
      this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
    }

    this.syncUserUI();
    this.renderConfigBar();
    this.closeModal(this.modalRegister);
    this.hideLandingHero();
    if (typeof this._pendingLandingAction === "function") {
      const fn = this._pendingLandingAction;
      this._pendingLandingAction = null;
      fn();
    } else {
      this.startNewTest(false);
    }
    setTimeout(() => this.focusInput(), 80);
    this.showToast(this.language === "bangla"
      ? `স্বাগতম, ${rawName}! টাইপিং শুরু করুন।`
      : `Welcome, ${rawName}! Ready to start typing.`);
  }

  initLandingHero() {
    this.landingHero = document.getElementById("landing-hero");
    if (!this.landingHero) return;

    // Populate subtle twinkling starfield
    const starsEl = document.getElementById("hero-stars");
    if (starsEl && !starsEl.dataset.populated) {
      starsEl.dataset.populated = "1";
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 110; i++) {
        const s = document.createElement("span");
        const size = (i % 7 === 0) ? 3 : (i % 3 === 0 ? 2 : 1.4);
        s.className = "hero-star";
        s.style.left = `${(Math.sin(i * 73.1) * 0.5 + 0.5) * 100}%`;
        s.style.top = `${(Math.cos(i * 41.7) * 0.5 + 0.5) * 86}%`;
        s.style.width = `${size}px`;
        s.style.height = `${size}px`;
        s.style.opacity = (0.35 + (i % 5) * 0.14).toFixed(2);
        s.style.animationDelay = `${((i * 0.37) % 4.5).toFixed(2)}s`;
        frag.appendChild(s);
      }
      starsEl.appendChild(frag);
    }

    const enterAction = (afterEnter = null) => {
      if (this.isRegistered()) {
        this.hideLandingHero();
        if (typeof afterEnter === "function") afterEnter();
        setTimeout(() => this.focusInput(), 80);
      } else {
        this._pendingLandingAction = afterEnter;
        this.openRegisterModal(true);
      }
    };

    ["hero-get-started-btn", "hero-nav-start", "hero-down-btn"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", () => enterAction());
    });

    const openLessons = () => enterAction(() => {
      this.setLevel("beginner");
    });
    ["hero-nav-lessons", "hero-feat-lessons"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", openLessons);
    });

    const openGames = () => enterAction(() => {
      this.setLevel("beginner");
      const mode = this.getActiveEngineMode();
      const pool = window.LESSONS_DATA?.BEGINNER_LESSONS?.[mode] || [];
      const gameIdx = pool.findIndex(l => l.isGame);
      if (gameIdx >= 0 && typeof this.getUnlockedLessonMax === "function") {
        const unlockedMax = this.getUnlockedLessonMax(mode);
        if (unlockedMax >= gameIdx) {
          this.beginnerLessonIdx = gameIdx;
          this.renderConfigBar();
          this.startNewTest(false);
        } else {
          this.showToast(this.language === "bangla"
            ? "গেম আনলক করতে শুরুর লেসনগুলো সম্পূর্ণ করুন!"
            : "Complete the initial lessons to unlock the Arcade Games!");
        }
      }
    });
    ["hero-nav-games", "hero-feat-games"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", openGames);
    });

    const openBangla = () => enterAction(() => {
      this.setLanguage("bangla");
    });
    ["hero-bangla-btn", "hero-feat-bangla"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", openBangla);
    });

    const openStats = () => {
      this.renderHistoryModal();
      this.openModal(this.modalHistory);
    };
    ["hero-nav-stats", "hero-feat-stats"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", openStats);
    });

    const loginBtn = document.getElementById("hero-login-btn");
    if (loginBtn) {
      loginBtn.addEventListener("click", () => {
        if (this.isRegistered()) {
          this.hideLandingHero();
          setTimeout(() => this.focusInput(), 80);
        } else {
          this.openRegisterModal(true);
        }
      });
    }

    const heroLogoutBtn = document.getElementById("hero-logout-btn");
    if (heroLogoutBtn) {
      heroLogoutBtn.addEventListener("click", () => this.logout());
    }

    const themesBtn = document.getElementById("hero-nav-themes");
    if (themesBtn) {
      themesBtn.addEventListener("click", () => this.openModal(this.modalThemes));
    }

    const langBtn = document.getElementById("hero-nav-lang");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        const nextLang = this.language === "english" ? "bangla" : "english";
        this.setLanguage(nextLang);
        this.syncLandingLanguage();
      });
    }

    const logoBtn = document.getElementById("logo-btn");
    if (logoBtn) {
      logoBtn.addEventListener("click", (e) => {
        e.preventDefault();
        this.showLandingHero();
      });
    }

    this.syncLandingLanguage();
  }

  syncLandingLanguage() {
    const langLabel = document.getElementById("hero-lang-label");
    const titleEl = document.getElementById("hero-title");
    const subEl = document.getElementById("hero-subtitle");
    const ctaBtn = document.getElementById("hero-get-started-btn");
    const loginBtn = document.getElementById("hero-login-btn");
    const heroLogoutBtn = document.getElementById("hero-logout-btn");
    if (heroLogoutBtn) {
      heroLogoutBtn.classList.toggle("hidden", !this.isRegistered());
      heroLogoutBtn.textContent = this.language === "bangla" ? "লগআউট" : "Logout";
    }
    if (this.language === "bangla") {
      if (langLabel) langLabel.textContent = "Language: বাংলা";
      if (titleEl) titleEl.innerHTML = 'বিনামূল্যে টাচ টাইপিং শিখুন!<span class="hero-cursor" aria-hidden="true">|</span>';
      if (subEl) subEl.textContent = "ইন্টারেক্টিভ লেসন, লাইভ হ্যান্ড গাইড ও মজার গেম দিয়ে টাইপিং শিখুন।";
      if (ctaBtn) ctaBtn.textContent = "শুরু করুন →";
      if (loginBtn) loginBtn.textContent = this.isRegistered() ? "টাইপিংয়ে ফিরুন" : "রেজিস্ট্রেশন / লগইন";
    } else {
      if (langLabel) langLabel.textContent = "Language: English";
      if (titleEl) titleEl.innerHTML = 'Learn Touch Typing <span class="hero-title-accent" style="white-space:nowrap">for free!<span class="hero-cursor" aria-hidden="true">|</span></span>';
      if (subEl) subEl.textContent = "Interactive lessons, live hand guides & arcade games.";
      if (ctaBtn) ctaBtn.textContent = "Get Started →";
      if (loginBtn) loginBtn.textContent = this.isRegistered() ? "Continue Typing" : "Register / Login";
    }
  }

  setLanguage(lang) {
    if (!lang || (lang !== "english" && lang !== "bangla")) return;
    this.language = lang;
    if (this.langBtns) {
      this.langBtns.forEach(b => {
        const isMatch = b.dataset.lang === lang;
        b.classList.toggle("active", isMatch);
        b.setAttribute("aria-selected", isMatch ? "true" : "false");
      });
    }
    const mode = this.getActiveEngineMode();
    const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
    const poolLang = this.language === "english" ? "english" : "bangla";
    const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
    this.beginnerLessonIdx = Math.min(this.getUnlockedLessonMax(mode), Math.max(0, pool.length - 1));
    this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
    this.syncLanguageUI();
    this.syncLandingLanguage();
    this.renderConfigBar();
    this.startNewTest(false);
  }

  setLevel(level) {
    if (!level) return;
    this.level = level;
    if (this.levelBtns) {
      this.levelBtns.forEach(b => {
        const isMatch = b.dataset.level === level;
        b.classList.toggle("active", isMatch);
        b.setAttribute("aria-selected", isMatch ? "true" : "false");
      });
    }
    if (this.level === "medium") {
      const poolLang = this.language === "english" ? "english" : "bangla";
      const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
      this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
    }
    if (this.level === "beginner") {
      this.showCourseMap = true;
    }
    this.updateKeymapVisibility();
    this.renderConfigBar();
    this.startNewTest(false);
  }

  showLandingHero() {
    if (!this.landingHero) return;
    this.syncLandingLanguage();
    this.landingHero.classList.remove("hidden", "is-leaving");
    document.body.classList.add("hero-active");
    this.startGalaxyAnimation();
  }

  hideLandingHero() {
    if (!this.landingHero || this.landingHero.classList.contains("hidden")) return;
    this.stopGalaxyAnimation();
    this.landingHero.classList.add("is-leaving");
    document.body.classList.remove("hero-active");
    setTimeout(() => {
      if (this.landingHero) this.landingHero.classList.add("hidden");
    }, 340);
  }

  startGalaxyAnimation() {
    const canvas = document.getElementById("hero-galaxy-canvas");
    if (!canvas) return;
    if (this._galaxyRaf) return;

    const ctx = canvas.getContext("2d");
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (!this._galaxyInit) {
      this._galaxyInit = true;
      this._galaxyMouse = { x: 0, y: 0, tx: 0, ty: 0 };
      window.addEventListener("resize", resize);
      this.landingHero.addEventListener("mousemove", (e) => {
        this._galaxyMouse.tx = (e.clientX / window.innerWidth - 0.5) * 18;
        this._galaxyMouse.ty = (e.clientY / window.innerHeight - 0.5) * 12;
      });

      const colors = ["#ffffff", "#bae6fd", "#e0e7ff", "#ddd6fe", "#7dd3fc"];
      this._galaxyStars = Array.from({ length: 140 }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: (i % 9 === 0) ? 1.9 : (i % 3 === 0 ? 1.2 : 0.75),
        depth: 0.25 + (i % 5) * 0.2,
        vx: -0.04 - (i % 4) * 0.025,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.025,
        color: colors[i % colors.length]
      }));

      // Solar System planets & asteroid belt
      this._solarPlanets = [
        { name: "Mercury", rx: 0.08, ry: 0.044, size: 3.4, speed: 0.00145, angle: 0.4, c1: "#cbd5e1", c2: "#64748b" },
        { name: "Venus",   rx: 0.12, ry: 0.066, size: 5.2, speed: 0.00105, angle: 2.1, c1: "#fde68a", c2: "#d97706" },
        { name: "Earth",   rx: 0.17, ry: 0.094, size: 6.2, speed: 0.00078, angle: 3.9, c1: "#38bdf8", c2: "#1d4ed8", hasMoon: true },
        { name: "Mars",    rx: 0.22, ry: 0.122, size: 4.5, speed: 0.00060, angle: 5.2, c1: "#fb923c", c2: "#b91c1c" },
        { name: "Jupiter", rx: 0.30, ry: 0.166, size: 11.5, speed: 0.00036, angle: 1.2, c1: "#fed7aa", c2: "#b45309" },
        { name: "Saturn",  rx: 0.38, ry: 0.210, size: 9.2, speed: 0.00025, angle: 4.6, c1: "#fef08a", c2: "#a16207", hasRing: true },
        { name: "Uranus",  rx: 0.45, ry: 0.248, size: 6.8, speed: 0.00018, angle: 2.9, c1: "#a5f3fc", c2: "#0891b2" },
        { name: "Neptune", rx: 0.51, ry: 0.282, size: 6.4, speed: 0.00013, angle: 0.8, c1: "#93c5fd", c2: "#1e40af" }
      ];
      this._solarAsteroids = Array.from({ length: 48 }, (_, i) => ({
        angle: (i / 48) * Math.PI * 2 + Math.random() * 0.2,
        rJitter: (Math.random() - 0.5) * 0.025,
        size: 0.8 + Math.random() * 1.1,
        speed: 0.00044 + Math.random() * 0.00012
      }));
      this._shootingStars = [];
      this._nextMeteorAt = performance.now() + 2200;
    }

    const tick = (now) => {
      if (!this.landingHero || this.landingHero.classList.contains("hidden")) {
        this._galaxyRaf = null;
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      this._galaxyMouse.x += (this._galaxyMouse.tx - this._galaxyMouse.x) * 0.06;
      this._galaxyMouse.y += (this._galaxyMouse.ty - this._galaxyMouse.y) * 0.06;

      // Draw drifting & twinkling stars
      for (const s of this._galaxyStars) {
        s.x += s.vx * s.depth;
        if (s.x < -10) s.x = w + 10;
        s.twinklePhase += s.twinkleSpeed;
        const alpha = 0.32 + (Math.sin(s.twinklePhase) * 0.5 + 0.5) * 0.68;
        const px = s.x - this._galaxyMouse.x * s.depth;
        const py = s.y - this._galaxyMouse.y * s.depth;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.8 && alpha > 0.72) {
          ctx.globalAlpha = alpha * 0.28;
          ctx.beginPath();
          ctx.arc(px, py, s.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Solar System (Nebula Glow, Sun Rays, Elliptical Orbits + Motion Trails, Asteroid Belt & 3D Planets)
      const cx = w * 0.50 - this._galaxyMouse.x * 0.45;
      const cy = h * 0.48 - this._galaxyMouse.y * 0.45;
      const baseScale = Math.min(w, h * 1.35);
      const tilt = -0.14;
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);

      ctx.save();
      // Subtle cosmic nebula clouds behind the solar system
      const neb1 = ctx.createRadialGradient(cx - w * 0.22, cy - h * 0.14, 10, cx - w * 0.22, cy - h * 0.14, w * 0.34);
      neb1.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      neb1.addColorStop(1, "transparent");
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, w, h);

      const neb2 = ctx.createRadialGradient(cx + w * 0.24, cy + h * 0.12, 10, cx + w * 0.24, cy + h * 0.12, w * 0.32);
      neb2.addColorStop(0, "rgba(139, 92, 246, 0.09)");
      neb2.addColorStop(1, "transparent");
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, w, h);

      // Orbit rings
      for (const p of this._solarPlanets) {
        const rx = baseScale * p.rx;
        const ry = baseScale * p.ry;
        ctx.strokeStyle = "rgba(125, 211, 252, 0.13)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, tilt, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Asteroid belt between Mars & Jupiter
      for (const a of this._solarAsteroids) {
        a.angle += a.speed;
        const rx = baseScale * (0.26 + a.rJitter);
        const ry = baseScale * (0.144 + a.rJitter * 0.55);
        const ax = cx + Math.cos(a.angle) * rx * cosTilt - Math.sin(a.angle) * ry * sinTilt;
        const ay = cy + Math.cos(a.angle) * rx * sinTilt + Math.sin(a.angle) * ry * cosTilt;
        ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
        ctx.beginPath();
        ctx.arc(ax, ay, a.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating Solar Flare Rays + Central Glowing Sun
      const sunPulse = 1 + Math.sin(now * 0.0022) * 0.06;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(now * 0.00018);
      for (let r = 0; r < 12; r++) {
        ctx.rotate((Math.PI * 2) / 12);
        const rayGrad = ctx.createLinearGradient(14, 0, 56 * sunPulse, 0);
        rayGrad.addColorStop(0, "rgba(253, 224, 71, 0.35)");
        rayGrad.addColorStop(1, "rgba(249, 115, 22, 0)");
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(54 * sunPulse, 0);
        ctx.stroke();
      }
      ctx.restore();

      const sunGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 74 * sunPulse);
      sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.92)");
      sunGlow.addColorStop(0.24, "rgba(251, 146, 60, 0.46)");
      sunGlow.addColorStop(0.58, "rgba(234, 88, 12, 0.14)");
      sunGlow.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 74 * sunPulse, 0, Math.PI * 2);
      ctx.fill();

      const sunCore = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 20);
      sunCore.addColorStop(0, "#fffbeb");
      sunCore.addColorStop(0.5, "#fde047");
      sunCore.addColorStop(1, "#ea580c");
      ctx.fillStyle = sunCore;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.fill();

      // Advance planets & draw luminous orbital trails + 3D spheres
      const renderedPlanets = this._solarPlanets.map(p => {
        p.angle += p.speed;
        const rx = baseScale * p.rx;
        const ry = baseScale * p.ry;
        const lx = Math.cos(p.angle) * rx;
        const ly = Math.sin(p.angle) * ry;
        return {
          p,
          rx,
          ry,
          px: cx + lx * cosTilt - ly * sinTilt,
          py: cy + lx * sinTilt + ly * cosTilt
        };
      }).sort((a, b) => a.py - b.py);

      for (const { p, px, py } of renderedPlanets) {
        // Saturn back-half ring
        if (p.hasRing) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.32);
          ctx.strokeStyle = "rgba(253, 224, 71, 0.42)";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 2.15, p.size * 0.65, 0, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Smooth radial atmospheric glow (no hard circle edge)
        const halo = ctx.createRadialGradient(px, py, p.size * 0.5, px, py, p.size * 2.1);
        halo.addColorStop(0, p.c1);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Planet 3D sphere
        const pg = ctx.createRadialGradient(px - p.size * 0.32, py - p.size * 0.32, 1, px, py, p.size);
        pg.addColorStop(0, p.c1);
        pg.addColorStop(1, p.c2);
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Jupiter bands
        if (p.name === "Jupiter") {
          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = "rgba(154, 52, 18, 0.32)";
          ctx.fillRect(px - p.size, py - p.size * 0.35, p.size * 2, p.size * 0.24);
          ctx.fillRect(px - p.size, py + p.size * 0.14, p.size * 2, p.size * 0.20);
          ctx.restore();
        }

        // Saturn front-half ring (wraps around planet in 3D!)
        if (p.hasRing) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-0.32);
          ctx.strokeStyle = "rgba(254, 240, 138, 0.68)";
          ctx.lineWidth = 3.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 2.15, p.size * 0.65, 0, 0, Math.PI);
          ctx.stroke();
          ctx.restore();
        }

        // Earth orbiting Moon + tiny orbit ring
        if (p.hasMoon) {
          const ma = p.angle * 9.5;
          const mx = px + Math.cos(ma) * (p.size + 7.2);
          const my = py + Math.sin(ma) * (p.size + 4.4);
          ctx.strokeStyle = "rgba(226, 232, 240, 0.18)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(px, py, p.size + 7.2, p.size + 4.4, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#f8fafc";
          ctx.beginPath();
          ctx.arc(mx, my, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Spawn periodic shooting stars
      if (now >= this._nextMeteorAt) {
        this._shootingStars.push({
          x: w * (0.25 + Math.random() * 0.65),
          y: h * (0.04 + Math.random() * 0.28),
          vx: -(8 + Math.random() * 5),
          vy: 3.5 + Math.random() * 2.5,
          len: 85 + Math.random() * 65,
          life: 1
        });
        this._nextMeteorAt = now + 2600 + Math.random() * 3400;
      }

      for (let i = this._shootingStars.length - 1; i >= 0; i--) {
        const m = this._shootingStars[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.022;
        if (m.life <= 0) {
          this._shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 8, m.y - m.vy * 8);
        grad.addColorStop(0, `rgba(255, 255, 255, ${m.life.toFixed(2)})`);
        grad.addColorStop(0.35, `rgba(125, 211, 252, ${(m.life * 0.65).toFixed(2)})`);
        grad.addColorStop(1, "rgba(168, 85, 247, 0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * (m.len / 12), m.y - m.vy * (m.len / 12));
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      this._galaxyRaf = requestAnimationFrame(tick);
    };

    this._galaxyRaf = requestAnimationFrame(tick);
  }

  stopGalaxyAnimation() {
    if (this._galaxyRaf) {
      cancelAnimationFrame(this._galaxyRaf);
      this._galaxyRaf = null;
    }
  }

  applyAllSettings() {
    if (window.ThemeManager) {
      window.ThemeManager.applyTheme(this.prefs.theme);
    }

    const root = document.documentElement;
    root.style.setProperty("--typing-font", `'${this.prefs.fontFamily}', 'Hind Siliguri', 'Noto Sans Bengali', monospace`);
    root.style.setProperty("--typing-size", `${this.prefs.fontSize}rem`);

    const speeds = { off: "0s", slow: "0.14s", medium: "0.085s", fast: "0.04s" };
    root.style.setProperty("--caret-speed", speeds[this.prefs.smoothCaret] || "0.085s");

    if (this.caretEl) {
      this.caretEl.className = `caret caret-${this.prefs.caretStyle}`;
      if (this.prefs.smoothCaret === "off") this.caretEl.classList.add("no-smooth");
    }

    this.soundCtrl.setSoundPack(this.prefs.soundPack);
    this.soundCtrl.setErrorSound(this.prefs.errorSound === "true");
    this.soundCtrl.setVoiceEnabled(this.prefs.voiceEnabled === "true");

    this.syncSoundButton();
    this.syncSettingsUI();
    this.updateKeymapVisibility();
    this.updateLiveHudVisibility();
  }

  syncSoundButton() {
    const isMuted = this.prefs.soundPack === "off";
    if (this.soundQuickBtn) this.soundQuickBtn.classList.toggle("muted", isMuted);
    if (this.iconSoundOn) this.iconSoundOn.classList.toggle("hidden", isMuted);
    if (this.iconSoundOff) this.iconSoundOff.classList.toggle("hidden", !isMuted);
  }

  syncSettingsUI() {
    document.querySelectorAll("#modal-settings .segmented").forEach(group => {
      const key = group.dataset.setting;
      const val = String(this.prefs[key]);
      group.querySelectorAll("button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.val === val);
      });
    });
  }

  updateKeymapVisibility() {
    if (!this.keyboardSection) return;
    const pref = this.prefs.showKeymap;
    const show = pref === "true" || (pref === "auto" && this.level === "beginner");
    this.keyboardSection.classList.toggle("hidden", !show);
  }

  updateLiveHudVisibility() {
    const showLive = this.prefs.liveStats === "true";
    if (this.liveWpm) this.liveWpm.classList.toggle("hidden", !showLive);
    if (this.liveAcc) this.liveAcc.classList.toggle("hidden", !showLive);
  }

  bindEvents() {
    // Primary Language Switch (EN | বাংলা)
    this.langBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        this.langBtns.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        btn.blur();
        this.language = btn.dataset.lang;
        const mode = this.getActiveEngineMode();
        const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
        const poolLang = this.language === "english" ? "english" : "bangla";
        const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
        this.beginnerLessonIdx = Math.min(this.getUnlockedLessonMax(mode), Math.max(0, pool.length - 1));
        this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
        this.syncLanguageUI();
        this.renderConfigBar();
        this.startNewTest(false);
      });
    });

    // Bangla Method Switch (Avro | Bijoy 52)
    this.methodBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        this.methodBtns.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        btn.blur();
        this.banglaMethod = btn.dataset.method;
        const mode = this.getActiveEngineMode();
        const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
        const poolLang = this.language === "english" ? "english" : "bangla";
        const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
        this.beginnerLessonIdx = Math.min(this.getUnlockedLessonMax(mode), Math.max(0, pool.length - 1));
        this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
        this.syncLanguageUI();
        this.renderConfigBar();
        this.startNewTest(false);
      });
    });

    // Level Tabs (Beginner | Medium | High Config)
    this.levelBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        this.levelBtns.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        btn.blur();
        this.level = btn.dataset.level;
        if (this.level === "medium") {
          const poolLang = this.language === "english" ? "english" : "bangla";
          const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
          this.mediumLessonIdx = Math.min(this.getMediumUnlockedMax(poolLang), Math.max(0, medList.length - 1));
        }
        this.updateKeymapVisibility();
        this.renderConfigBar();
        this.startNewTest(false);
      });
    });

    // Header Navigation & Modals
    if (this.logoBtn) {
      this.logoBtn.addEventListener("click", (e) => {
        e.preventDefault();
        this.showTypingView();
        this.startNewTest(false);
      });
    }
    if (this.navTestBtn) {
      this.navTestBtn.addEventListener("click", () => {
        this.showTypingView();
        if (this.level === "beginner") {
          this.showCourseMap = true;
          this.syncCourseMapVisibility();
        } else {
          this.focusInput();
        }
      });
    }
    if (this.btnBackToMap) {
      this.btnBackToMap.addEventListener("click", () => {
        this.stopTimers();
        if (this.miniGame) this.miniGame.stop();
        this.showCourseMap = true;
        this.renderBeginnerCourseMap();
        this.syncCourseMapVisibility();
      });
    }
    if (this.cmContinueBtn) {
      this.cmContinueBtn.addEventListener("click", () => {
        const mode = this.getActiveEngineMode();
        const maxUnlocked = this.getUnlockedLessonMax(mode);
        this.beginnerLessonIdx = maxUnlocked;
        this.showCourseMap = false;
        this.renderConfigBar();
        this.startNewTest(false);
      });
    }
    if (this.navThemesBtn) {
      this.navThemesBtn.addEventListener("click", () => this.openModal(this.modalThemes));
    }
    if (this.footerThemeBtn) {
      this.footerThemeBtn.addEventListener("click", () => this.openModal(this.modalThemes));
    }
    if (this.navSettingsBtn) {
      this.navSettingsBtn.addEventListener("click", () => this.openModal(this.modalSettings));
    }
    if (this.navHistoryBtn) {
      this.navHistoryBtn.addEventListener("click", () => {
        this.renderHistoryModal();
        this.openModal(this.modalHistory);
      });
    }
    if (this.navPreviousBtn) {
      this.navPreviousBtn.addEventListener("click", () => {
        this.renderHistoryModal();
        this.openModal(this.modalHistory);
      });
    }

    if (this.userProfilePill) {
      this.userProfilePill.addEventListener("click", () => {
        this.userProfilePill.blur();
        this.openRegisterModal(false);
      });
    }
    if (this.registerForm) {
      this.registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.submitRegistration();
      });
    }
    if (this.regLogoutBtn) {
      this.regLogoutBtn.addEventListener("click", () => this.logout());
    }
    if (this.regPhoneInput) {
      this.regPhoneInput.addEventListener("input", () => {
        if (!this.regNameInput || this.regNameInput.value.trim().length > 0) return;
        const found = this.lookupAccountByPhone(this.regPhoneInput.value);
        if (found && found.name) {
          this.regNameInput.value = found.name;
        }
      });
    }
    if (this.regSwitchResetBtn) {
      this.regSwitchResetBtn.addEventListener("click", () => {
        if (this.regNameInput) this.regNameInput.value = "";
        if (this.regPhoneInput) this.regPhoneInput.value = "";
        if (this.regError) {
          this.regError.textContent = "";
          this.regError.classList.add("hidden");
        }
        if (this.regNameInput) this.regNameInput.focus();
      });
    }

    if (this.soundQuickBtn) {
      this.soundQuickBtn.addEventListener("click", () => {
        this.soundQuickBtn.blur();
        if (this.prefs.soundPack === "off") {
          this.prefs.soundPack = this.lastSoundPack || "tactile";
        } else {
          this.lastSoundPack = this.prefs.soundPack;
          this.prefs.soundPack = "off";
        }
        this.savePrefs();
        this.applyAllSettings();
        this.focusInput();
      });
    }

    // Close modal buttons & backdrop click
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        this.closeModal(modal);
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this.closeModal(backdrop);
      });
    });

    // Settings buttons
    document.querySelectorAll("#modal-settings .segmented button").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.parentElement.dataset.setting;
        if (key === "beginnerLock" || btn.disabled) return;
        this.prefs[key] = btn.dataset.val;
        if (key === "soundPack" && btn.dataset.val !== "off") {
          this.lastSoundPack = btn.dataset.val;
        }
        this.savePrefs();
        this.applyAllSettings();
        this.positionCaret();
      });
    });

    // Custom Text Modal
    if (this.customPresetEn) {
      this.customPresetEn.addEventListener("click", () => {
        this.customTextInput.value = window.LESSONS_DATA.QUOTES_POOL.english[0];
      });
    }
    if (this.customPresetBn) {
      this.customPresetBn.addEventListener("click", () => {
        this.customTextInput.value = window.LESSONS_DATA.QUOTES_POOL.bangla[0];
      });
    }
    if (this.btnApplyCustom) {
      this.btnApplyCustom.addEventListener("click", () => {
        const txt = this.customTextInput.value.trim();
        if (!txt) {
          this.showToast("Please paste or type some text first.");
          return;
        }
        this.customText = txt;
        this.customShuffle = this.customShuffleCheck.checked;
        this.advMode = "custom";
        this.closeModal(this.modalCustom);
        this.renderConfigBar();
        this.startNewTest(false);
      });
    }

    // Custom Number Modal
    if (this.btnApplyCustomNum) {
      this.btnApplyCustomNum.addEventListener("click", () => {
        const val = Math.max(5, Math.min(600, parseInt(this.customNumInput.value, 10) || 30));
        if (this.customNumTarget === "time") {
          this.advTime = val;
        } else {
          this.advWords = val;
        }
        this.closeModal(this.modalCustomNum);
        this.renderConfigBar();
        this.startNewTest(false);
      });
    }

    if (this.btnClearHistory) {
      this.btnClearHistory.addEventListener("click", () => {
        this.history = [];
        this.pbs = {};
        this.saveHistory();
        this.savePBs();
        this.renderHistoryModal();
        this.showToast("History cleared.");
      });
    }

    // Typing focus & overlay
    if (this.wordsWrapper) {
      this.wordsWrapper.addEventListener("click", () => this.focusInput());
    }
    if (this.focusOverlay) {
      this.focusOverlay.addEventListener("click", () => this.focusInput());
    }
    if (this.typingInput) {
      this.typingInput.addEventListener("focus", () => {
        if (this.focusOverlay) this.focusOverlay.classList.add("hidden");
      });
      this.typingInput.addEventListener("blur", () => {
        if (!this.isFinished && !this.hasOpenModal() && !this.typingView.classList.contains("hidden")) {
          setTimeout(() => {
            if (document.activeElement !== this.typingInput && !this.hasOpenModal() && !this.isFinished) {
              if (this.focusOverlay) this.focusOverlay.classList.remove("hidden");
            }
          }, 120);
        }
      });

      this.typingInput.addEventListener("compositionstart", () => {
        this.isComposing = true;
      });
      this.typingInput.addEventListener("compositionend", () => {
        this.isComposing = false;
        this.onTypedValueChanged();
      });
      this.typingInput.addEventListener("input", () => {
        if (this.isComposing) return;
        if (
          this.lastHandledKey &&
          Date.now() - this.lastHandledTime < 120 &&
          this.typingInput.value !== this.expectedInputValue
        ) {
          this.typingInput.value = this.expectedInputValue;
          this.lastHandledKey = null;
          return;
        }
        this.lastHandledKey = null;
        this.onTypedValueChanged();
      });
      this.typingInput.addEventListener("keydown", (e) => this.handleInputKeyDown(e));
    }

    // Restart & Zen Finish
    if (this.btnRestart) {
      this.btnRestart.addEventListener("click", () => {
        this.btnRestart.blur();
        this.startNewTest(false);
        this.focusInput();
      });
    }
    if (this.btnZenFinish) {
      this.btnZenFinish.addEventListener("click", () => {
        this.btnZenFinish.blur();
        this.finishTest();
      });
    }

    // Result actions
    if (this.resBtnNext) {
      this.resBtnNext.addEventListener("click", () => {
        this.resBtnNext.blur();
        if (this.level === "beginner") {
          const mode = this.getActiveEngineMode();
          const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
          const nextIdx = this.beginnerLessonIdx + 1;
          if (nextIdx < pool.length) {
            if (!this.isLessonUnlocked(nextIdx, mode)) {
              this.soundCtrl.playErrorSound();
              this.showToast(this.getLockedLessonMessage(this.beginnerLessonIdx + 1));
              return;
            }
            this.beginnerLessonIdx = nextIdx;
          } else {
            this.beginnerLessonIdx = 0;
          }
          this.renderConfigBar();
        } else if (this.level === "medium" && this.mediumMode === "lessons") {
          const poolLang = this.language === "english" ? "english" : "bangla";
          const list = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
          const nextIdx = this.mediumLessonIdx + 1;
          if (nextIdx < list.length) {
            if (!this.isMediumLessonUnlocked(nextIdx, poolLang)) {
              this.soundCtrl.playErrorSound();
              this.showToast(this.getLockedLessonMessage(this.mediumLessonIdx + 1));
              return;
            }
            this.mediumLessonIdx = nextIdx;
          } else {
            this.mediumLessonIdx = 0;
          }
          this.renderConfigBar();
        }
        this.startNewTest(false);
      });
    }
    if (this.resBtnRepeat) {
      this.resBtnRepeat.addEventListener("click", () => {
        this.resBtnRepeat.blur();
        const freshAfterFail = this.level === "medium" && Boolean(this.lastFailReason);
        this.startNewTest(!freshAfterFail);
      });
    }
    if (this.resBtnNew) {
      this.resBtnNew.addEventListener("click", () => {
        this.resBtnNew.blur();
        this.startNewTest(false);
      });
    }
    if (this.resBtnMissed) {
      this.resBtnMissed.addEventListener("click", () => this.startMissedPractice());
    }
    if (this.resBtnCopy) {
      this.resBtnCopy.addEventListener("click", () => this.copyResultSummary());
    }

    // Virtual keyboard clicks
    window.addEventListener("virtualKeyPress", (e) => {
      if (!this.isRegistered()) {
        this.openRegisterModal(true);
        return;
      }
      this.focusInput();
      this.handleVirtualKeyInput(e.detail);
    });

    // Global shortcuts & CapsLock detection
    window.addEventListener("keydown", (e) => {
      if (this.capsWarning && e.getModifierState) {
        this.capsWarning.classList.toggle("hidden", !e.getModifierState("CapsLock"));
      }

      if (e.key === "Escape") {
        const openModal = document.querySelector(".modal-backdrop:not(.hidden)");
        const onLanding = this.landingHero && !this.landingHero.classList.contains("hidden");
        if (openModal) {
          this.closeModal(openModal);
        } else if (onLanding) {
          return;
        } else if (!this.isRegistered()) {
          this.openRegisterModal(true);
        } else {
          this.openModal(this.modalSettings);
        }
        return;
      }

      if (this.hasOpenModal() || !this.isRegistered()) return;

      if (e.key === "Tab") {
        e.preventDefault();
        if (this.prefs.quickRestart === "tab") {
          this.showTypingView();
          this.startNewTest(false);
        } else {
          this.tabPressedAt = Date.now();
        }
        return;
      }

      if (e.key === "Enter" && Date.now() - this.tabPressedAt < 900) {
        e.preventDefault();
        this.tabPressedAt = 0;
        this.showTypingView();
        this.startNewTest(false);
        return;
      }

      // On Result View: Enter advances to next step if passed/unlocked, or retries same step if failed/locked
      if (
        this.isFinished &&
        this.resultView &&
        !this.resultView.classList.contains("hidden") &&
        e.key === "Enter" &&
        !e.shiftKey
      ) {
        e.preventDefault();
        if (this.canAdvanceFromResult && this.resBtnNext && !this.resBtnNext.classList.contains("locked-next")) {
          this.resBtnNext.click();
        } else {
          this.startNewTest(false);
        }
        return;
      }

      if (e.key === "Enter" && e.shiftKey && this.level === "advanced" && this.advMode === "zen" && this.isActive && !this.isFinished) {
        e.preventDefault();
        this.finishTest();
        return;
      }

      // Click/type anywhere to refocus and keep first ASCII character
      if (
        !this.isFinished &&
        !this.typingView.classList.contains("hidden") &&
        document.activeElement !== this.typingInput &&
        !["SELECT", "INPUT", "TEXTAREA"].includes(document.activeElement.tagName) &&
        !e.ctrlKey && !e.altKey && !e.metaKey &&
        e.key.length === 1
      ) {
        this.focusInput();
        if (/^[\x20-\x7E]$/.test(e.key)) {
          e.preventDefault();
          if (e.key === " ") {
            this.commitCurrentWord();
          } else {
            this.handleVirtualKeyInput({ code: "", typedChar: e.key, en: e.key });
          }
        }
      }
    });

    window.addEventListener("mousemove", () => {
      if (document.body.classList.contains("focus-active")) {
        document.body.classList.remove("focus-active");
      }
    });

    window.addEventListener("resize", () => this.positionCaret());
  }

  hasOpenModal() {
    return Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
  }

  openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("hidden");
  }

  closeModal(modalEl) {
    if (!modalEl) return;
    const onLanding = this.landingHero && !this.landingHero.classList.contains("hidden");
    if (modalEl === this.modalRegister && !this.isRegistered() && !onLanding) {
      this.showToast(this.language === "bangla"
        ? "টাইপিং শুরু করতে আগে নাম ও মোবাইল নম্বর দিন।"
        : "Please register with Name and Mobile Number first.");
      if (this.regNameInput) this.regNameInput.focus();
      return;
    }
    modalEl.classList.add("hidden");
    if (onLanding) return;
    if (!this.isFinished && !this.typingView.classList.contains("hidden")) {
      this.focusInput();
    }
  }

  renderThemesModal() {
    if (!this.themesGrid || !window.ThemeManager) return;
    this.themesGrid.innerHTML = "";
    window.ThemeManager.THEMES.forEach(theme => {
      const btn = document.createElement("button");
      btn.className = `theme-card ${this.prefs.theme === theme.id ? "active" : ""}`;
      btn.style.background = theme.vars["--sub-alt-color"];
      btn.style.color = theme.vars["--text-color"];

      btn.innerHTML = `
        <div class="theme-card-top">
          <span class="theme-card-name">${theme.name}</span>
          <span class="theme-card-tag" style="background:${theme.vars["--bg-color"]};color:${theme.vars["--sub-color"]}">${theme.tag}</span>
        </div>
        <div class="theme-swatches">
          <span class="swatch-dot" style="background:${theme.vars["--bg-color"]}"></span>
          <span class="swatch-dot" style="background:${theme.vars["--main-color"]}"></span>
          <span class="swatch-dot" style="background:${theme.vars["--sub-color"]}"></span>
          <span class="swatch-dot" style="background:${theme.vars["--error-color"]}"></span>
        </div>
      `;

      btn.addEventListener("click", () => {
        this.prefs.theme = theme.id;
        this.savePrefs();
        window.ThemeManager.applyTheme(theme.id);
        this.themesGrid.querySelectorAll(".theme-card").forEach(c => c.classList.remove("active"));
        btn.classList.add("active");
      });

      this.themesGrid.appendChild(btn);
    });
  }

  renderHistoryModal() {
    if (!this.historySummary || !this.historyList) return;

    if (this.historyUserBanner) {
      if (this.isRegistered()) {
        this.historyUserBanner.classList.remove("hidden");
        this.historyUserBanner.textContent = `${this.user.name} • ${this.user.phone}`;
      } else {
        this.historyUserBanner.classList.add("hidden");
      }
    }

    const total = this.history.length;
    const totalWords = this.history.reduce((s, h) => s + (Number(h.words) || 0), 0);
    const bestWpm = total ? Math.max(...this.history.map(h => h.wpm)) : 0;
    const avgAcc = total ? Math.round(this.history.reduce((s, h) => s + h.acc, 0) / total) : 100;

    this.historySummary.innerHTML = `
      <div class="history-stat-card"><div class="h-lbl">Tests Done</div><div class="h-val">${total}</div></div>
      <div class="history-stat-card"><div class="h-lbl">Words Typed</div><div class="h-val">${totalWords}</div></div>
      <div class="history-stat-card"><div class="h-lbl">Best WPM</div><div class="h-val">${bestWpm}</div></div>
      <div class="history-stat-card"><div class="h-lbl">Avg Accuracy</div><div class="h-val">${avgAcc}%</div></div>
    `;

    if (this.historyProgress && window.LESSONS_DATA) {
      const begEn = (this.beginnerProgress?.completed?.english || []).length;
      const begAvro = (this.beginnerProgress?.completed?.avro || []).length;
      const begBijoy = (this.beginnerProgress?.completed?.bijoy || []).length;
      const medEn = (this.mediumProgress?.completed?.english || []).length;
      const medBn = (this.mediumProgress?.completed?.bangla || []).length;
      const totEn = (window.LESSONS_DATA.BEGINNER_LESSONS.english || []).length;
      const totAv = (window.LESSONS_DATA.BEGINNER_LESSONS.avro || []).length;
      const totBj = (window.LESSONS_DATA.BEGINNER_LESSONS.bijoy || []).length;
      const totMedEn = (window.LESSONS_DATA.MEDIUM_LESSONS.english || []).length;
      const totMedBn = (window.LESSONS_DATA.MEDIUM_LESSONS.bangla || []).length;

      this.historyProgress.innerHTML = `
        <div class="hp-pill"><span class="hp-name">English Beginner</span><span class="hp-val">${begEn}/${totEn}</span></div>
        <div class="hp-pill"><span class="hp-name">বাংলা Avro</span><span class="hp-val">${begAvro}/${totAv}</span></div>
        <div class="hp-pill"><span class="hp-name">বাংলা Bijoy 52</span><span class="hp-val">${begBijoy}/${totBj}</span></div>
        <div class="hp-pill"><span class="hp-name">Medium (EN / BN)</span><span class="hp-val">${medEn}/${totMedEn} • ${medBn}/${totMedBn}</span></div>
      `;
    }

    if (total === 0) {
      this.historyList.innerHTML = `<p style="color:var(--sub-color);font-size:0.86rem;text-align:center;padding:18px;">No completed tests yet. Finish a test to see your progress!</p>`;
      return;
    }

    this.historyList.innerHTML = "";
    this.history.slice(0, 25).forEach(item => {
      const row = document.createElement("div");
      row.className = "history-row";
      const wordsTxt = item.words ? ` • ${item.words}w` : "";
      row.innerHTML = `
        <span class="hr-wpm">${item.wpm} wpm</span>
        <span class="hr-acc">${item.acc}%</span>
        <span class="hr-mode">${item.label}${wordsTxt}</span>
        <span class="hr-date">${item.date}</span>
      `;
      this.historyList.appendChild(row);
    });
  }

  syncLanguageUI() {
    if (this.banglaSwitchWrap) {
      this.banglaSwitchWrap.classList.toggle("hidden", this.language !== "bangla");
    }
    this.keyboard.setMode(this.getActiveEngineMode());
  }

  getCourseCardSvg(lesson) {
    if (lesson.type === "game") {
      if (lesson.gameType === "snake") {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17c0-3 2.5-5 5.5-5h3c3 0 5.5-2 5.5-5s-2.2-4-5-4H10"/><circle cx="10" cy="3" r="1.5" fill="currentColor"/><circle cx="18.5" cy="17.5" r="2.2"/></svg>`;
      }
      if (lesson.gameType === "fire") {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1.8 3.6 5.5 5.6 5.5 10.2a5.5 5.5 0 0 1-11 0c0-3.2 2.2-5.4 3.5-7.2.4 1.6 1.4 2 2-3z"/></svg>`;
      }
      if (lesson.gameType === "cube") {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;
      }
      if (lesson.gameType === "meteor") {
        // Train Rescue: Crisp Express Locomotive
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2.5"/><path d="M4 11h16M9 5v6M15 5v6"/><circle cx="8" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/><path d="M2 21h20"/></svg>`;
      }
      if (lesson.gameType === "sprint") {
        // Dragon Chase: Winged Dragon / Flame Sprint
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14l4-6 4 2 5-6 3 4-4 5 2 5H6l-2-4z"/><path d="M2 10l3-2M2 14l3 0"/><circle cx="15" cy="9.5" r="1" fill="currentColor"/></svg>`;
      }
      if (lesson.gameType === "boss") {
        // Dragon Boss: Crowned Boss Emblem
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5L3 8z"/><path d="M6 21h12"/></svg>`;
      }
      // Fighter Duel (knockback): Crossed Duel Swords
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5L18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>`;
    }
    if (lesson.kind === "review") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
    }
    if (lesson.kind === "practice") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M10 2h4"/><path d="M12 2v3"/></svg>`;
    }
    if (lesson.kind === "speed") {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M4.5 16.5a9 9 0 1 1 15 0"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/><path d="M5 20h14"/></svg>`;
    }
    const bk = (lesson.badgeKeys || "").trim();
    if (bk === "␣") {
      return `<div class="cm-keycap-pair"><span class="cm-keycap cm-keycap-space">Space</span></div>`;
    }
    const chars = bk.length === 2 ? [bk[0], bk[1]] : [bk || "•"];
    return `<div class="cm-keycap-pair">${chars.map(c => `<span class="cm-keycap">${c}</span>`).join("")}</div>`;
  }

  renderBeginnerCourseMap() {
    if (!this.cmSections) return;
    const mode = this.getActiveEngineMode();
    const lessons = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
    const maxUnlocked = this.getUnlockedLessonMax(mode);
    const completedList = this.beginnerProgress?.completed?.[mode] || [];
    const completedCount = completedList.length;
    const pct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;
    const totalScore = completedCount * 150 + (this.history || []).reduce((s, h) => s + (h.wpm || 0) * 2, 0);

    if (this.cmCourseName) {
      this.cmCourseName.textContent = mode === "english"
        ? "English Touch Typing — Home Row to Mastery"
        : (mode === "avro" ? "বাংলা অভ্র কোর্স ম্যাপ" : "বাংলা বিজয় ৫২ কোর্স ম্যাপ");
    }
    if (this.cmScorePill) this.cmScorePill.textContent = `🏆 ${totalScore} Score`;
    if (this.cmProgressPill) this.cmProgressPill.textContent = `↗ ${pct}% (${completedCount}/${lessons.length})`;

    const groups = [];
    lessons.forEach((lesson, idx) => {
      const secName = lesson.section || "Lessons";
      let grp = groups.find(g => g.name === secName);
      if (!grp) {
        grp = { name: secName, items: [] };
        groups.push(grp);
      }
      grp.items.push({ lesson, idx });
    });

    this.cmSections.innerHTML = "";

    // Overall progress bar + quick-jump row pills
    const overviewBar = document.createElement("div");
    overviewBar.className = "cm-overview";
    overviewBar.innerHTML = `
      <div class="cm-overall-track" title="${pct}% Course Completed">
        <div class="cm-overall-fill" style="width:${pct}%"></div>
      </div>
      <div class="cm-quick-nav"></div>
    `;
    const quickNav = overviewBar.querySelector(".cm-quick-nav");
    this.cmSections.appendChild(overviewBar);

    groups.forEach((grp, gIdx) => {
      const secId = `cm-sec-${gIdx}`;
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "cm-jump-pill";
      pill.textContent = grp.name;
      pill.addEventListener("click", () => {
        const target = document.getElementById(secId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      quickNav.appendChild(pill);

      const secEl = document.createElement("div");
      secEl.className = "cm-section";
      secEl.id = secId;
      const doneInSec = grp.items.filter(({ idx }) => this.isLessonCompleted(idx, mode)).length;
      const secPct = grp.items.length ? Math.round((doneInSec / grp.items.length) * 100) : 0;
      const cleanName = grp.name.replace(/^\d+\.\s*/, "");
      secEl.innerHTML = `
        <div class="cm-section-header">
          <div class="cm-section-left">
            <span class="cm-section-num">${gIdx + 1}</span>
            <h3 class="cm-section-title">${cleanName}</h3>
          </div>
          <div class="cm-section-right">
            <div class="cm-sec-track"><div class="cm-sec-fill" style="width:${secPct}%"></div></div>
            <span class="cm-section-count">${doneInSec} / ${grp.items.length}</span>
          </div>
        </div>
      `;

      const grid = document.createElement("div");
      grid.className = "cm-grid";

      grp.items.forEach(({ lesson, idx }) => {
        const unlocked = idx <= maxUnlocked;
        const done = this.isLessonCompleted(idx, mode);
        const isCurrent = idx === this.beginnerLessonIdx && unlocked;
        const isGame = lesson.type === "game";

        const card = document.createElement("button");
        card.type = "button";
        card.className = `cm-card ${isCurrent ? "is-current" : ""} ${done ? "is-done" : ""} ${!unlocked ? "is-locked" : ""} ${isGame ? "is-game" : ""}`;
        card.disabled = false;
        const numStr = String(idx + 1).padStart(2, "0");

        let statusHtml = "";
        if (!unlocked) {
          statusHtml = `<span class="cm-status-badge is-lock">🔒</span>`;
        } else if (isCurrent) {
          statusHtml = `<span class="cm-status-badge is-next">NEXT</span>`;
        } else if (done) {
          statusHtml = `<span class="cm-status-badge is-check">✓</span>`;
        } else if (isGame) {
          statusHtml = `<span class="cm-status-badge is-game-tag">GAME</span>`;
        }

        const displayTitle = isGame ? lesson.title.replace(/^Game:\s*/i, "") : lesson.title;

        card.innerHTML = `
          <div class="cm-card-head">
            <span class="cm-card-num">${numStr}</span>
            ${statusHtml}
          </div>
          <div class="cm-card-icon ${lesson.badgeKeys ? "is-keycap" : ""}">${this.getCourseCardSvg(lesson)}</div>
          <div class="cm-card-title">${displayTitle}</div>
        `;

        card.addEventListener("click", () => {
          if (!unlocked) {
            this.soundCtrl.playErrorSound();
            this.showToast(this.getLockedLessonMessage(maxUnlocked + 1));
            return;
          }
          this.beginnerLessonIdx = idx;
          this.showCourseMap = false;
          this.renderConfigBar();
          this.startNewTest(false);
        });

        grid.appendChild(card);
      });

      secEl.appendChild(grid);
      this.cmSections.appendChild(secEl);
    });
  }

  syncCourseMapVisibility() {
    const showMap = this.level === "beginner" && this.showCourseMap;
    if (this.beginnerCourseMap) {
      if (showMap) this.renderBeginnerCourseMap();
      this.beginnerCourseMap.classList.toggle("hidden", !showMap);
    }
    if (this.configBar) {
      this.configBar.classList.toggle("hidden", showMap);
    }
    if (this.btnBackToMap) {
      this.btnBackToMap.classList.toggle("hidden", this.level !== "beginner" || showMap);
    }
    if (this.modeInfoStrip) this.modeInfoStrip.classList.toggle("hidden", showMap);
    if (this.liveHud) this.liveHud.classList.toggle("hidden", showMap);
    if (this.wordsWrapper) this.wordsWrapper.classList.toggle("hidden", showMap);
    if (this.testActionsEl) this.testActionsEl.classList.toggle("hidden", showMap);
    if (this.keyboardSection) {
      if (showMap) this.keyboardSection.classList.add("hidden");
      else this.updateKeymapVisibility();
    }
    if (showMap && this.gameArena) this.gameArena.classList.add("hidden");
  }

  renderConfigBar() {
    if (!this.configBar) return;
    this.configBar.innerHTML = "";

    const makeGroup = () => {
      const div = document.createElement("div");
      div.className = "cfg-group";
      return div;
    };
    const makeSep = () => {
      const div = document.createElement("div");
      div.className = "cfg-sep";
      return div;
    };
    const makeBtn = (label, active, onClick) => {
      const b = document.createElement("button");
      b.className = `cfg-btn ${active ? "active" : ""}`;
      b.textContent = label;
      b.addEventListener("click", () => {
        b.blur();
        onClick();
      });
      return b;
    };

    if (this.level === "beginner") {
      const mode = this.getActiveEngineMode();
      const lessons = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
      const curStep = lessons[this.beginnerLessonIdx] || lessons[0];
      const g1 = makeGroup();
      g1.appendChild(makeBtn("course map", this.showCourseMap, () => {
        this.stopTimers();
        if (this.miniGame) this.miniGame.stop();
        this.showCourseMap = true;
        this.renderConfigBar();
        this.syncCourseMapVisibility();
      }));
      if (curStep) {
        const badge = document.createElement("span");
        badge.className = "cfg-btn active";
        badge.style.cursor = "default";
        badge.textContent = `Step ${this.beginnerLessonIdx + 1}/${lessons.length}`;
        g1.appendChild(badge);
      }
      this.configBar.appendChild(g1);
    } else if (this.level === "medium") {
      const gMode = makeGroup();
      ["lessons", "words", "quote"].forEach(m => {
        gMode.appendChild(makeBtn(m, this.mediumMode === m, () => {
          this.mediumMode = m;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
      });
      this.configBar.appendChild(gMode);
      this.configBar.appendChild(makeSep());

      if (this.mediumMode === "lessons") {
        const poolLang = this.language === "english" ? "english" : "bangla";
        const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
        const maxMedUnlocked = this.getMediumUnlockedMax(poolLang);
        if (this.mediumLessonIdx > maxMedUnlocked) {
          this.mediumLessonIdx = maxMedUnlocked;
        }
        const gMed = makeGroup();
        medList.forEach((ml, idx) => {
          const unlocked = idx <= maxMedUnlocked;
          const completed = this.isMediumLessonCompleted(idx, poolLang);
          const b = document.createElement("button");
          b.className = `cfg-btn ${idx === this.mediumLessonIdx ? "active" : ""} ${completed ? "completed" : ""} ${!unlocked ? "locked" : ""}`;
          b.title = unlocked ? ml.title : `${ml.title} (Locked)`;
          b.setAttribute("aria-disabled", String(!unlocked));
          const labelHtml = `<span>${idx + 1}</span>`;
          if (!unlocked) {
            b.innerHTML = `${labelHtml}<svg class="cfg-lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
            b.addEventListener("click", () => {
              b.blur();
              this.soundCtrl.playErrorSound();
              this.showToast(this.getLockedLessonMessage(maxMedUnlocked + 1));
              this.focusInput();
            });
          } else {
            b.innerHTML = completed && idx !== this.mediumLessonIdx
              ? `${labelHtml}<span class="cfg-done-dot" aria-hidden="true"></span>`
              : labelHtml;
            b.addEventListener("click", () => {
              b.blur();
              this.mediumLessonIdx = idx;
              this.renderConfigBar();
              this.startNewTest(false);
            });
          }
          gMed.appendChild(b);
        });
        this.configBar.appendChild(gMed);
      } else if (this.mediumMode === "words") {
        const gCount = makeGroup();
        [15, 30, 60].forEach(n => {
          gCount.appendChild(makeBtn(String(n), this.mediumCount === n, () => {
            this.mediumCount = n;
            this.renderConfigBar();
            this.startNewTest(false);
          }));
        });
        this.configBar.appendChild(gCount);

        this.configBar.appendChild(makeSep());
        const gMod = makeGroup();
        gMod.appendChild(makeBtn("@ punct", this.punctuation, () => {
          this.punctuation = !this.punctuation;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
        gMod.appendChild(makeBtn("# nums", this.numbers, () => {
          this.numbers = !this.numbers;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
        this.configBar.appendChild(gMod);
      }

      // Mandatory selectable timer in Medium
      this.configBar.appendChild(makeSep());
      const gTime = makeGroup();
      [30, 45, 60, 90].forEach(sec => {
        gTime.appendChild(makeBtn(`${sec}s`, this.mediumTime === sec, () => {
          this.mediumTime = sec;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
      });
      this.configBar.appendChild(gTime);
    } else {
      // High Config: unique hardest mixed challenge + pro modes
      const gMode = makeGroup();
      ["gauntlet", "time", "words", "quote", "zen", "custom"].forEach(m => {
        gMode.appendChild(makeBtn(m, this.advMode === m, () => {
          if (m === "custom" && !this.customText) {
            this.openModal(this.modalCustom);
            return;
          }
          this.advMode = m;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
      });
      this.configBar.appendChild(gMode);

      if (this.advMode === "gauntlet" || this.advMode === "time" || this.advMode === "words" || this.advMode === "quote") {
        this.configBar.appendChild(makeSep());
        const gVals = makeGroup();
        const isWordsMode = this.advMode === "words";
        if (isWordsMode) {
          [15, 25, 50, 100].forEach(v => {
            gVals.appendChild(makeBtn(String(v), this.advWords === v, () => {
              this.advWords = v;
              this.renderConfigBar();
              this.startNewTest(false);
            }));
          });
          gVals.appendChild(makeBtn("custom", ![15, 25, 50, 100].includes(this.advWords), () => {
            this.customNumTarget = "words";
            this.customNumDesc.textContent = "Enter custom word count (5–300):";
            this.customNumInput.value = this.advWords;
            this.openModal(this.modalCustomNum);
          }));
          this.configBar.appendChild(gVals);
          this.configBar.appendChild(makeSep());
          const gTimeLimit = makeGroup();
          [30, 45, 60, 120].forEach(sec => {
            gTimeLimit.appendChild(makeBtn(`${sec}s`, this.advTime === sec, () => {
              this.advTime = sec;
              this.renderConfigBar();
              this.startNewTest(false);
            }));
          });
          this.configBar.appendChild(gTimeLimit);
        } else {
          [15, 30, 45, 60, 120].forEach(v => {
            gVals.appendChild(makeBtn(`${v}s`, this.advTime === v, () => {
              this.advTime = v;
              this.renderConfigBar();
              this.startNewTest(false);
            }));
          });
          gVals.appendChild(makeBtn("custom", ![15, 30, 45, 60, 120].includes(this.advTime), () => {
            this.customNumTarget = "time";
            this.customNumDesc.textContent = "Enter custom time in seconds (5–600):";
            this.customNumInput.value = this.advTime;
            this.openModal(this.modalCustomNum);
          }));
          this.configBar.appendChild(gVals);
        }
      } else if (this.advMode === "custom") {
        this.configBar.appendChild(makeSep());
        const gEdit = makeGroup();
        gEdit.appendChild(makeBtn("edit text", false, () => this.openModal(this.modalCustom)));
        this.configBar.appendChild(gEdit);
      }

      if (this.advMode === "gauntlet" || this.advMode === "time" || this.advMode === "words") {
        this.configBar.appendChild(makeSep());
        const gHard = makeGroup();
        if (this.advMode !== "gauntlet") {
          ["std", "hard", "extreme"].forEach(v => {
            const fullVal = v === "std" ? "standard" : v;
            gHard.appendChild(makeBtn(v, this.vocabMode === fullVal, () => {
              this.vocabMode = fullVal;
              this.renderConfigBar();
              this.startNewTest(false);
            }));
          });
        }
        if (this.language === "english") {
          gHard.appendChild(makeBtn("Aa case", this.mixedCase || this.advMode === "gauntlet", () => {
            this.mixedCase = !this.mixedCase;
            this.renderConfigBar();
            this.startNewTest(false);
          }));
        }
        gHard.appendChild(makeBtn("@ punct", this.punctuation || this.advMode === "gauntlet", () => {
          this.punctuation = !this.punctuation;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
        gHard.appendChild(makeBtn("# nums", this.numbers || this.advMode === "gauntlet", () => {
          this.numbers = !this.numbers;
          this.renderConfigBar();
          this.startNewTest(false);
        }));
        this.configBar.appendChild(gHard);
      }
    }

    // Quick Keymap toggle on all levels
    this.configBar.appendChild(makeSep());
    const gKeymap = makeGroup();
    const keymapOn = this.prefs.showKeymap === "true" || (this.prefs.showKeymap === "auto" && this.level === "beginner");
    gKeymap.appendChild(makeBtn("keymap", keymapOn, () => {
      this.prefs.showKeymap = keymapOn ? "false" : "true";
      this.savePrefs();
      this.applyAllSettings();
      this.renderConfigBar();
      this.updateFingerCue(false);
      this.focusInput();
    }));
    this.configBar.appendChild(gKeymap);
  }

  getCurrentBeginnerStep() {
    if (this.level !== "beginner") return null;
    const mode = this.getActiveEngineMode();
    const lessons = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
    const maxUnlocked = this.getUnlockedLessonMax(mode);
    if (this.beginnerLessonIdx > maxUnlocked) this.beginnerLessonIdx = maxUnlocked;
    return lessons[this.beginnerLessonIdx] || lessons[0] || null;
  }

  isBeginnerGameStep() {
    const step = this.getCurrentBeginnerStep();
    return Boolean(step && step.type === "game");
  }

  isTimedSession() {
    if (this.level === "beginner") return false;
    if (this.level === "medium") return true;
    return ["gauntlet", "time", "words", "quote"].includes(this.advMode);
  }

  isEndlessTimedMode() {
    return this.level === "advanced" && (this.advMode === "time" || this.advMode === "gauntlet");
  }

  getActiveTimerLimit() {
    if (this.level === "medium") return this.mediumTime;
    if (this.level === "advanced") return this.advTime;
    return 0;
  }

  shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  buildWordPoolForCurrentMode() {
    const isEn = this.language === "english";
    const pools = window.LESSONS_DATA.WORD_POOLS;
    if (this.level === "advanced") {
      if (this.advMode === "gauntlet" || this.vocabMode === "extreme") {
        return isEn
          ? [...pools.englishGauntlet, ...pools.englishHard, ...pools.english.slice(0, 30)]
          : [...pools.banglaGauntlet, ...pools.banglaHard, ...pools.bangla.slice(0, 25)];
      }
      if (this.vocabMode === "hard") {
        return isEn ? [...pools.englishHard, ...pools.english] : [...pools.banglaHard, ...pools.bangla];
      }
    }
    return isEn ? pools.english : pools.bangla;
  }

  transformHighConfigWord(word, forceGauntlet = false) {
    const isEn = this.language === "english";
    const usePunct = forceGauntlet || this.punctuation;
    const useNums = forceGauntlet || this.numbers;
    const useCase = forceGauntlet || (this.level === "advanced" && this.mixedCase);

    if (useNums && Math.random() < (forceGauntlet ? 0.18 : 0.14)) {
      const num = String(Math.floor(Math.random() * 989) + 10);
      if (isEn) return num;
      const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
      return num.replace(/\d/g, d => bnDigits[Number(d)]);
    }

    let out = word;
    if (isEn && useCase && /^[a-z]+$/.test(out)) {
      const r = Math.random();
      if (r < 0.25) out = out.charAt(0).toUpperCase() + out.slice(1);
      else if (r < 0.34 && out.length <= 5) out = out.toUpperCase();
    }
    if (usePunct && !/[.,!?;:)\]]$/.test(out) && Math.random() < (forceGauntlet ? 0.28 : 0.20)) {
      const pList = isEn ? [",", ".", "!", "?", ";", ":"] : [",", "।", "?", "!"];
      out += pList[Math.floor(Math.random() * pList.length)];
    }
    return out;
  }

  generateWordsForTest() {
    const mode = this.getActiveEngineMode();
    if (this.level === "beginner") {
      const lessons = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
      const step = this.getCurrentBeginnerStep();
      if (this.modeInfoTitle) {
        this.modeInfoTitle.textContent = `Step ${this.beginnerLessonIdx + 1}/${lessons.length} — ${step.title}`;
      }
      if (this.modeInfoHint) this.modeInfoHint.textContent = step.hint || "";
      if (step.type === "game") {
        return [step.words[0] || "type"];
      }
      return step.text.trim().split(/\s+/);
    }

    const poolLang = this.language === "english" ? "english" : "bangla";
    const quotes = window.LESSONS_DATA.QUOTES_POOL[poolLang];

    if (this.level === "medium" && this.mediumMode === "lessons") {
      const list = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
      const lesson = list[this.mediumLessonIdx] || list[0];
      const shuffled = this.shuffleArray(lesson.pool);
      const count = Math.min(poolLang === "bangla" ? 12 : 18, shuffled.length);
      if (this.modeInfoTitle) {
        this.modeInfoTitle.textContent = `Medium ${this.mediumLessonIdx + 1}/${list.length} — ${lesson.title}`;
      }
      if (this.modeInfoHint) {
        this.modeInfoHint.textContent = this.language === "bangla"
          ? `${this.mediumTime}s টাইমার • সময় শেষ হলে আপনার WPM দেখাবে!`
          : `${this.mediumTime}s timer • Type steadily to see your WPM when time ends!`;
      }
      return shuffled.slice(0, count);
    }

    const isQuote = (this.level === "medium" && this.mediumMode === "quote") ||
                    (this.level === "advanced" && this.advMode === "quote");
    if (isQuote) {
      const q = quotes[Math.floor(Math.random() * quotes.length)];
      if (this.modeInfoTitle) this.modeInfoTitle.textContent = `${this.language === "english" ? "English" : "Bangla"} Quote`;
      if (this.modeInfoHint) {
        const timerTxt = this.getActiveTimerLimit();
        this.modeInfoHint.textContent = `${timerTxt}s timer` + (this.language === "bangla" ? ` • ${this.banglaMethod === "avro" ? "Avro" : "Bijoy 52"}` : "");
      }
      return q.trim().split(/\s+/);
    }

    if (this.level === "advanced" && this.advMode === "zen") {
      if (this.modeInfoTitle) this.modeInfoTitle.textContent = "Zen Mode — Free Typing";
      if (this.modeInfoHint) this.modeInfoHint.textContent = "Type freely at your own pace. Press Shift+Enter to finish.";
      return [];
    }

    if (this.level === "advanced" && this.advMode === "custom") {
      if (this.modeInfoTitle) this.modeInfoTitle.textContent = "Custom Text";
      if (this.modeInfoHint) this.modeInfoHint.textContent = "";
      let arr = this.customText.trim().split(/\s+/);
      if (this.customShuffle) {
        arr = this.shuffleArray(arr);
      }
      return arr;
    }

    // Word generator (Medium words or High Config gauntlet/time/words)
    const isGauntlet = this.level === "advanced" && this.advMode === "gauntlet";
    const count = this.level === "medium"
      ? this.mediumCount
      : (this.isEndlessTimedMode() ? 85 : this.advWords);
    const wordPool = this.buildWordPoolForCurrentMode();

    if (this.modeInfoTitle) {
      if (isGauntlet) {
        this.modeInfoTitle.textContent = `High Config Gauntlet • ${this.advTime}s`;
      } else {
        const modeDesc = this.isEndlessTimedMode() ? `${this.advTime}s Speed Test` : `${count} Words (${this.getActiveTimerLimit()}s timer)`;
        this.modeInfoTitle.textContent = `${this.language === "english" ? "English" : "Bangla"} • ${modeDesc}`;
      }
    }
    if (this.modeInfoHint) {
      if (isGauntlet) {
        this.modeInfoHint.textContent = this.language === "english"
          ? "Mixed case, complex vocabulary, numbers & symbols"
          : `${this.banglaMethod === "avro" ? "Avro" : "Bijoy 52"} • যুক্তাক্ষর, সংখ্যা ও চিহ্নসহ কঠিন চ্যালেঞ্জ`;
      } else {
        this.modeInfoHint.textContent = this.language === "bangla"
          ? `Layout: ${this.banglaMethod === "avro" ? "Avro Phonetic" : "Bijoy 52"}`
          : "";
      }
    }

    const out = [];
    for (let i = 0; i < count; i++) {
      const rawW = wordPool[Math.floor(Math.random() * wordPool.length)];
      out.push(this.transformHighConfigWord(rawW, isGauntlet));
    }
    return out;
  }

  showTypingView() {
    if (this.typingView) this.typingView.classList.remove("hidden");
    if (this.resultView) this.resultView.classList.add("hidden");
    if (this.navTestBtn) this.navTestBtn.classList.add("active");
  }

  handleGameTargetWord(word) {
    this.words = [word];
    this.wordIndex = 0;
    this.typingInput.value = "";
    this.avroRoman = "";
    this.wasInErrorState = false;
    if (window.BanglaHelper) window.BanglaHelper.reset();
    this.updateBufferPill("");
    if (this.gameKeystrokeFill) {
      this.gameKeystrokeFill.style.width = "0%";
      this.gameKeystrokeFill.classList.remove("error");
    }
    this.renderWords();
    this.updateBanglaPreview();
    this.updateFingerCue(false);
    this.positionCaret();
  }

  handleGameWin() {
    this.wordIndex = Math.max(1, this.words.length);
    this.finishTest("");
  }

  handleGameLose(reason) {
    this.finishTest(reason || "Game over! Try again.");
  }

  updateGameHud(hud) {
    if (!hud) return;
    const isBn = hud.language === "bangla" || this.language === "bangla";
    if (this.gameShieldPips) {
      this.gameShieldPips.classList.toggle("hidden", Boolean(hud.hideLives));
      if (!hud.hideLives) {
        const maxLives = Math.max(1, hud.maxLives || 3);
        const lives = Math.max(0, hud.lives ?? maxLives);
        const shieldSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5L4.5 5.6v5.8c0 4.9 3.2 9.4 7.5 10.6 4.3-1.2 7.5-5.7 7.5-10.6V5.6L12 2.5z" fill="currentColor"/></svg>`;
        let html = "";
        for (let i = 0; i < maxLives; i++) {
          html += `<span class="game-shield-pip${i >= lives ? " lost" : ""}" title="Shield ${i + 1}">${shieldSvg}</span>`;
        }
        this.gameShieldPips.innerHTML = html;
      }
    }
    if (this.gameRaceGap) {
      const showGap = Boolean(hud.showDragonGap);
      this.gameRaceGap.classList.toggle("hidden", !showGap);
      if (showGap) {
        const gap = Number(hud.raceGapPct) || 0;
        const safe = gap > 0;
        this.gameRaceGap.classList.toggle("behind", !safe);
        this.gameRaceGap.textContent = isBn
          ? (safe ? `ড্রাগন দূরে (+${gap}%)` : `সাবধান! ড্রাগন কাছে`)
          : (safe ? `Dragon +${gap}% back` : `DANGER! Close`);
      }
    }
    if (this.gameModeBadge) {
      this.gameModeBadge.textContent = hud.modeLabel || "KINETIC DUEL";
    }
    if (this.gameHudMeterFill) {
      const pct = Math.max(0, Math.min(100, Number(hud.pct) || 0));
      this.gameHudMeterFill.style.width = `${pct}%`;
    }
    if (this.gameHudMeterLabel) {
      this.gameHudMeterLabel.textContent = hud.meterText || `${hud.cleared || 0}/${hud.goal || 0}`;
    }
    if (this.gameComboPill) {
      const combo = Number(hud.combo) || 0;
      this.gameComboPill.textContent = `${combo}x combo`;
      this.gameComboPill.classList.toggle("hot", combo >= 3);
      this.gameComboPill.classList.toggle("hidden", combo <= 0);
    }
  }

  updateGhostHud(hud) {
    if (!hud) return;
    if (this.ghostModeBadge) {
      this.ghostModeBadge.textContent = this.language === "bangla"
        ? "মিডিয়াম স্প্রিন্ট"
        : "MEDIUM SPRINT";
    }
    if (this.ghostGapStatus) {
      const gap = Math.max(0, Number(hud.gapPct) || 0);
      this.ghostGapStatus.textContent = this.language === "bangla"
        ? (hud.danger ? `দ্রুত টাইপ করুন! (+${gap}%)` : `পেস +${gap}% এগিয়ে`)
        : (hud.danger ? `Speed up! (+${gap}%)` : `Pace +${gap}% ahead`);
      this.ghostGapStatus.classList.toggle("danger", Boolean(hud.danger));
    }
    if (this.ghostProgressLabel) {
      const done = Number(hud.wordsDone) || 0;
      const total = Math.max(1, Number(hud.totalWords) || 1);
      this.ghostProgressLabel.textContent = `${done}/${total}`;
    }
  }

  handleGhostCaught(source = "ghost") {
    if (this.isFinished || this.level !== "medium") return;
    this.soundCtrl.playErrorSound();
    this.resetMediumToStart(this.language);
    this.renderConfigBar();
    const msg = this.language === "bangla"
      ? (source === "timer"
        ? "সময় শেষ ও ছোট ভূত ধরে ফেলেছে! মিডিয়াম লেভেল আবার ধাপ ১ থেকে শুরু করতে হবে।"
        : "সর্বনাশ! ছোট ভূতটা তোমাকে ধরে ফেলেছে — আবার ধাপ ১ থেকে শুরু করো!")
      : (source === "timer"
        ? "Time expired & the Ghost caught you! Medium reset to Step 1."
        : "Caught by the small Ghost! Finish faster — Medium reset to Step 1.");
    this.finishTest(msg);
  }

  startNewTest(repeatSameWords = false) {
    this.stopTimers();
    if (this.miniGame) this.miniGame.stop();
    if (this.ghostStage) this.ghostStage.stop();
    this.showTypingView();
    document.body.classList.remove("focus-active");

    const isGame = this.isBeginnerGameStep();
    const showGhostStage = this.level === "medium";
    if (this.typingView) this.typingView.classList.toggle("game-mode", isGame);
    if (this.gameTargetChip) {
      this.gameTargetChip.textContent = this.language === "bangla" ? "লক্ষ্য শব্দ" : "target lock";
    }
    if (this.gameKeystrokeFill) {
      this.gameKeystrokeFill.style.width = "0%";
      this.gameKeystrokeFill.classList.remove("error");
    }
    if (!repeatSameWords) {
      this.isPracticeMissed = false;
      this.words = this.generateWordsForTest();
    }

    this.wordIndex = 0;
    this.wordResults = [];
    this.zenWords = [];
    this.missedWordsList = [];
    this.avroRoman = "";
    this.lastHandledKey = null;
    this.expectedInputValue = "";
    this.wasInErrorState = false;
    this.lastFailReason = "";
    this.startTime = null;
    this.isActive = false;
    this.isFinished = false;
    this.samples = [];
    this.secErrors = 0;
    this.totalKeystrokes = 0;
    this.correctKeystrokes = 0;
    this.errorKeystrokes = 0;
    this.elapsedSec = 0;
    this.timeLeft = this.isTimedSession() ? this.getActiveTimerLimit() : 0;

    if (window.BanglaHelper) window.BanglaHelper.reset();
    if (this.typingInput) this.typingInput.value = "";
    if (this.liveBufferPill) this.liveBufferPill.classList.add("hidden");

    const isZen = this.level === "advanced" && this.advMode === "zen";
    if (this.btnZenFinish) this.btnZenFinish.classList.toggle("hidden", !isZen);
    if (this.gameArena) this.gameArena.classList.toggle("hidden", !isGame);
    if (this.mediumGhostArena) this.mediumGhostArena.classList.toggle("hidden", !showGhostStage);
    if (this.timerProgressTrack) this.timerProgressTrack.classList.toggle("hidden", !this.isTimedSession());
    if (this.timerProgressFill) this.timerProgressFill.style.width = "100%";

    if (this.banglaPreview) {
      this.banglaPreview.classList.toggle("hidden", this.language !== "bangla" || isZen);
    }

    if (isGame && this.miniGame) {
      const step = this.getCurrentBeginnerStep();
      this.miniGame.start({
        gameType: step.gameType,
        scene: step.scene || "dojo",
        words: step.words,
        goalWords: step.goalWords,
        language: this.language
      });
    } else {
      if (this.gameComboPill) this.gameComboPill.classList.add("hidden");
      this.renderWords();
    }

    if (showGhostStage && this.ghostStage) {
      this.ghostStage.start({
        totalWords: Math.max(1, this.words.length),
        timeLimitSec: this.getActiveTimerLimit(),
        language: this.language
      });
    }

    this.updateCounterDisplay();
    this.updateLiveStats();
    this.updateBanglaPreview();
    this.updateFingerCue();
    this.positionCaret();
    this.syncCourseMapVisibility();
    if (!(this.level === "beginner" && this.showCourseMap)) {
      this.focusInput();
    }
  }

  startMissedPractice() {
    if (!this.missedWordsList.length) return;
    this.isPracticeMissed = true;
    this.words = [...this.missedWordsList];
    this.startNewTest(true);
  }

  renderWords() {
    if (!this.wordsEl) return;
    this.wordsEl.innerHTML = "";
    this.wordsEl.style.marginTop = "0px";
    this.wordsEl.classList.toggle("bangla-font", this.language === "bangla");
    this.wordsEl.classList.toggle("game-target-mode", this.isBeginnerGameStep());

    const isZen = this.level === "advanced" && this.advMode === "zen";
    if (isZen) {
      const placeholder = document.createElement("span");
      placeholder.style.color = "var(--sub-color)";
      placeholder.style.opacity = "0.5";
      placeholder.textContent = "Start typing freely...";
      placeholder.id = "zen-placeholder";
      this.wordsEl.appendChild(placeholder);
      return;
    }

    this.words.forEach((word, idx) => {
      const wordDiv = document.createElement("div");
      if (this.language === "bangla") {
        // Keep Bangla word as single intact text node so ligatures & vowel signs NEVER break!
        wordDiv.className = `word bangla-word ${idx === 0 ? "active-word" : ""}`;
        wordDiv.textContent = word;
      } else {
        wordDiv.className = "word";
        Array.from(word).forEach(ch => {
          const letter = document.createElement("letter");
          letter.textContent = ch;
          wordDiv.appendChild(letter);
        });
      }
      this.wordsEl.appendChild(wordDiv);
    });
  }

  focusInput() {
    if (this.typingInput && !this.isFinished && !this.hasOpenModal() && this.isRegistered()) {
      this.typingInput.focus({ preventScroll: true });
      if (this.focusOverlay) this.focusOverlay.classList.add("hidden");
    }
  }

  handleInputKeyDown(e) {
    if (this.isFinished || !this.isRegistered()) {
      e.preventDefault();
      if (!this.isRegistered()) this.openRegisterModal(true);
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Tab" || e.key === "CapsLock") return;

    const isZen = this.level === "advanced" && this.advMode === "zen";
    if (e.key === " " || (e.key === "Enter" && isZen)) {
      e.preventDefault();
      this.commitCurrentWord();
      this.lastHandledKey = e.key;
      this.lastHandledTime = Date.now();
      this.expectedInputValue = this.typingInput.value;
      return;
    }

    const mode = this.getActiveEngineMode();
    if (mode === "english") return;

    if (e.isComposing || this.isComposing || e.key === "Process") return;

    if (mode === "bijoy") {
      if (e.key === "Backspace") {
        if (window.BanglaHelper.bijoyPreVowel) {
          e.preventDefault();
          this.typingInput.value = window.BanglaHelper.applyBijoyBackspace(this.typingInput.value);
          this.lastHandledKey = e.key;
          this.lastHandledTime = Date.now();
          this.expectedInputValue = this.typingInput.value;
          this.updateBufferPill("");
          this.onTypedValueChanged();
        }
        return;
      }

      if (e.key.length === 1 && /^[\x21-\x7E]$/.test(e.key)) {
        e.preventDefault();
        let bijoyKey = e.key;
        if (e.getModifierState && e.getModifierState("CapsLock") && !e.shiftKey && /^[A-Z]$/.test(bijoyKey)) {
          bijoyKey = bijoyKey.toLowerCase();
        }
        const targetWord = isZen ? "" : (this.words[this.wordIndex] || "");
        const nextVal = window.BanglaHelper.applyBijoyKey(this.typingInput.value, bijoyKey, targetWord);
        this.typingInput.value = nextVal;
        this.lastHandledKey = e.key;
        this.lastHandledTime = Date.now();
        this.expectedInputValue = nextVal;
        this.updateBufferPill(window.BanglaHelper.bijoyPreVowel ? `vowel: ${window.BanglaHelper.bijoyPreVowel}` : "");
        this.onTypedValueChanged();
      }
    } else if (mode === "avro") {
      if (e.key === "Backspace") {
        if (this.avroRoman.length > 0) {
          e.preventDefault();
          this.avroRoman = this.avroRoman.slice(0, -1);
          this.typingInput.value = window.BanglaHelper.convertAvroWord(this.avroRoman);
          this.lastHandledKey = e.key;
          this.lastHandledTime = Date.now();
          this.expectedInputValue = this.typingInput.value;
          this.updateBufferPill(this.avroRoman ? `avro: ${this.avroRoman}` : "");
          this.onTypedValueChanged();
        }
        return;
      }

      if (e.key.length === 1 && /^[\x21-\x7E]$/.test(e.key)) {
        e.preventDefault();
        this.avroRoman += e.key;
        this.typingInput.value = window.BanglaHelper.convertAvroWord(this.avroRoman);
        this.lastHandledKey = e.key;
        this.lastHandledTime = Date.now();
        this.expectedInputValue = this.typingInput.value;
        this.updateBufferPill(`avro: ${this.avroRoman}`);
        this.onTypedValueChanged();
      }
    }
  }

  handleVirtualKeyInput(keyData) {
    if (this.isFinished) return;
    if (keyData.code === "Space") {
      this.commitCurrentWord();
      return;
    }

    const mode = this.getActiveEngineMode();
    if (keyData.code === "Backspace") {
      if (mode === "bijoy") {
        this.typingInput.value = window.BanglaHelper.applyBijoyBackspace(this.typingInput.value);
        this.updateBufferPill("");
      } else if (mode === "avro" && this.avroRoman.length > 0) {
        this.avroRoman = this.avroRoman.slice(0, -1);
        this.typingInput.value = window.BanglaHelper.convertAvroWord(this.avroRoman);
        this.updateBufferPill(this.avroRoman ? `avro: ${this.avroRoman}` : "");
      } else {
        const chars = Array.from(this.typingInput.value);
        chars.pop();
        this.typingInput.value = chars.join("");
      }
      this.onTypedValueChanged();
      return;
    }

    const ch = keyData.typedChar || keyData.en;
    if (!ch) return;

    if (mode === "english") {
      this.typingInput.value += ch;
      this.onTypedValueChanged();
    } else if (mode === "bijoy") {
      const targetWord = this.words[this.wordIndex] || "";
      this.typingInput.value = window.BanglaHelper.applyBijoyKey(this.typingInput.value, ch, targetWord);
      this.updateBufferPill(window.BanglaHelper.bijoyPreVowel ? `vowel: ${window.BanglaHelper.bijoyPreVowel}` : "");
      this.onTypedValueChanged();
    } else if (mode === "avro") {
      this.avroRoman += ch;
      this.typingInput.value = window.BanglaHelper.convertAvroWord(this.avroRoman);
      this.updateBufferPill(`avro: ${this.avroRoman}`);
      this.onTypedValueChanged();
    }
  }

  isBijoyPrefixInProgress(typed, target) {
    if (!typed) return true;
    if (target.startsWith(typed)) return true;

    // 1. Link key 'g' ('\u09CD') typed before an independent Bangla vowel (e.g. G+F -> আ)
    if (typed.endsWith("\u09CD")) {
      const prefix = typed.slice(0, -1);
      if (target.startsWith(prefix)) {
        const exp = target.slice(prefix.length, prefix.length + 1);
        const linkVowels = new Set(["আ", "ই", "ঈ", "উ", "ঊ", "ঋ", "এ", "ঐ", "ও", "ঔ"]);
        if (linkVowels.has(exp)) return true;
      }
    }

    // 2. 'ে' ('\u09C7') typed after consonant on the way to 'ো' ('\u09CB') or 'ৌ' ('\u09CC')
    if (typed.endsWith("\u09C7")) {
      const prefix = typed.slice(0, -1);
      if (target.startsWith(prefix + "\u09CB") || target.startsWith(prefix + "\u09CC")) {
        return true;
      }
    }

    return false;
  }

  isAvroPrefixInProgress(typed, target) {
    if (!typed) return true;
    if (target.startsWith(typed)) return true;
    const tArr = Array.from(typed);
    const eArr = Array.from(target);
    if (tArr.length > eArr.length) return false;
    for (let i = 0; i < tArr.length - 1; i++) {
      if (tArr[i] !== eArr[i]) return false;
    }
    const last = tArr[tArr.length - 1];
    const exp = eArr[tArr.length - 1];
    const midCombos = {
      "ক": ["খ", "ক্ষ"], "গ": ["ঘ"], "চ": ["ছ"], "জ": ["ঝ"],
      "ট": ["ঠ"], "ড": ["ঢ"], "ত": ["থ", "ৎ"], "দ": ["ধ"],
      "প": ["ফ"], "ব": ["ভ"], "শ": ["ষ"], "স": ["শ", "ষ"],
      "ন": ["ং", "ঙ", "ণ", "ঞ"], "ণ": ["ঙ", "ঞ"],
      "অ": ["আ", "ও", "ঐ", "ঔ"], "ই": ["ঈ"], "উ": ["ঊ"], "এ": ["ঈ"],
      "র": ["ড়", "ঢ়", "ৃ"], "ড়": ["ঢ়"]
    };
    if (midCombos[last] && midCombos[last].includes(exp)) return true;
    if (this.avroRoman && this.avroRoman.endsWith("`") && exp === "ৎ") return true;
    if (exp === "\u09CD") return true;
    return false;
  }

  onTypedValueChanged() {
    if (this.isFinished) return;
    if (!this.isRegistered()) {
      if (this.typingInput) this.typingInput.value = "";
      this.openRegisterModal(true);
      return;
    }

    let typed = this.typingInput.value;
    const isZen = this.level === "advanced" && this.advMode === "zen";

    if (!this.isActive && (typed.length > 0 || (window.BanglaHelper && window.BanglaHelper.bijoyPreVowel))) {
      this.startTimers();
      if (this.isBeginnerGameStep() && this.miniGame) {
        this.miniGame.activate();
      }
      if (this.level === "medium" && this.ghostStage) {
        this.ghostStage.activate();
      }
    }

    if (isZen) {
      this.totalKeystrokes++;
      this.correctKeystrokes++;
      this.renderZenActiveWord(typed);
      this.soundCtrl.playKeyClick();
      this.updateCounterDisplay();
      this.updateLiveStats();
      this.positionCaret();
      return;
    }

    const target = this.words[this.wordIndex] || "";

    // Stop on error ('letter') enforcement for English
    if (this.language === "english" && this.prefs.stopOnError === "letter" && !target.startsWith(typed)) {
      this.typingInput.value = typed.slice(0, -1);
      this.totalKeystrokes++;
      this.secErrors++;
      this.errorKeystrokes++;
      this.soundCtrl.playErrorSound();
      this.updateLiveStats();
      this.positionCaret();
      return;
    }

    this.totalKeystrokes++;

    // Render active word feedback
    if (this.language === "english") {
      this.renderEnglishWordLetters(typed, target);
    } else {
      this.renderBanglaActiveWordState(typed, target);
    }

    const mode = this.getActiveEngineMode();
    const isCompleteMatch = typed === target && !(window.BanglaHelper && window.BanglaHelper.bijoyPreVowel);
    const isValid = target.startsWith(typed)
      || (mode === "avro" && this.isAvroPrefixInProgress(typed, target))
      || (mode === "bijoy" && this.isBijoyPrefixInProgress(typed, target));

    if (isValid) {
      this.wasInErrorState = false;
      this.correctKeystrokes++;
      this.soundCtrl.playKeyClick();
    } else {
      this.errorKeystrokes++;
      if (!this.wasInErrorState) {
        this.secErrors++;
        this.soundCtrl.playErrorSound();
        this.wasInErrorState = true;
      }
      // Master difficulty ends immediately on mistake
      if (this.prefs.difficulty === "master") {
        this.finishTest("Master difficulty failed on typo");
        return;
      }
    }

    if (this.isBeginnerGameStep() && this.miniGame) {
      if (this.gameKeystrokeFill) {
        const lenPct = target ? Math.min(100, Math.round((Array.from(typed).length / Math.max(1, Array.from(target).length)) * 100)) : 0;
        this.gameKeystrokeFill.style.width = `${lenPct}%`;
        this.gameKeystrokeFill.classList.toggle("error", Boolean(typed.length > 0 && !isValid));
      }
      this.miniGame.onKeyProgress(typed, isValid);
    } else if (this.level === "medium" && this.ghostStage) {
      this.ghostStage.onKeyProgress(typed, Math.max(1, target.length));
    }

    // In Beginner mini-games: exact word match fires immediately to strike/knock back!
    if (this.isBeginnerGameStep() && isCompleteMatch && this.miniGame) {
      this.recordWordStats(target, typed, true);
      this.typingInput.value = "";
      this.avroRoman = "";
      this.wasInErrorState = false;
      if (window.BanglaHelper) window.BanglaHelper.reset();
      this.updateBufferPill("");
      if (this.gameKeystrokeFill) {
        this.gameKeystrokeFill.style.width = "0%";
        this.gameKeystrokeFill.classList.remove("error");
      }
      this.miniGame.onWordTyped(true);
      this.updateLiveStats();
      return;
    }

    // Auto-finish on final word match (except in endless timed mode where words keep generating!)
    if (!this.isEndlessTimedMode() && !this.isBeginnerGameStep() && isCompleteMatch && this.wordIndex === this.words.length - 1) {
      this.commitCurrentWord();
      return;
    }

    this.updateBanglaPreview();
    this.updateFingerCue(isCompleteMatch);
    this.updateLiveStats();
    this.positionCaret();
  }

  renderEnglishWordLetters(typed, target) {
    const wordDiv = this.wordsEl.children[this.wordIndex];
    if (!wordDiv) return;

    const blind = this.prefs.blindMode === "true";
    // Remove previous extra letters
    wordDiv.querySelectorAll("letter.extra").forEach(el => el.remove());

    const letters = wordDiv.querySelectorAll("letter");
    const tChars = Array.from(typed);
    const eChars = Array.from(target);

    letters.forEach((l, i) => {
      l.className = "";
      if (i < tChars.length) {
        if (tChars[i] === eChars[i] || blind) {
          l.classList.add("correct");
        } else {
          l.classList.add("incorrect");
        }
      }
    });

    // Extra characters beyond target word length
    if (tChars.length > eChars.length) {
      for (let i = eChars.length; i < Math.min(tChars.length, eChars.length + 8); i++) {
        const extra = document.createElement("letter");
        extra.className = blind ? "correct extra" : "extra";
        extra.textContent = tChars[i];
        wordDiv.appendChild(extra);
      }
    }
  }

  renderBanglaActiveWordState(typed, target) {
    const wordDiv = this.wordsEl.children[this.wordIndex];
    if (!wordDiv) return;
    const blind = this.prefs.blindMode === "true";
    wordDiv.classList.remove("active-ok", "active-error");

    const mode = this.getActiveEngineMode();
    const ok = target.startsWith(typed)
      || (mode === "avro" && this.isAvroPrefixInProgress(typed, target))
      || (mode === "bijoy" && this.isBijoyPrefixInProgress(typed, target));
    if (typed.length > 0) {
      wordDiv.classList.add(ok || blind ? "active-ok" : "active-error");
    }
  }

  renderZenActiveWord(typed) {
    const ph = document.getElementById("zen-placeholder");
    if (ph) ph.remove();

    let activeDiv = this.wordsEl.querySelector(".zen-active-word");
    if (!activeDiv) {
      activeDiv = document.createElement("div");
      activeDiv.className = `word ${this.language === "bangla" ? "bangla-word active-word" : ""} zen-active-word`;
      this.wordsEl.appendChild(activeDiv);
    }
    activeDiv.textContent = typed;
  }

  commitCurrentWord() {
    if (this.isFinished) return;
    const typed = this.typingInput.value.trim();
    if (!typed) return;

    const isZen = this.level === "advanced" && this.advMode === "zen";
    if (isZen) {
      const activeDiv = this.wordsEl.querySelector(".zen-active-word");
      if (activeDiv) {
        activeDiv.classList.remove("zen-active-word");
        activeDiv.classList.add("done-correct");
        if (this.language === "english") {
          activeDiv.style.color = "var(--text-color)";
        }
      }
      this.zenWords.push(typed);
      this.wordResults.push({ target: typed, typed, correct: typed.length, incorrect: 0, extra: 0, missed: 0, isCorrect: true });
      this.typingInput.value = "";
      this.avroRoman = "";
      if (window.BanglaHelper) window.BanglaHelper.reset();
      this.updateBufferPill("");
      this.scrollLinesIfNeeded();
      this.positionCaret();
      return;
    }

    const target = this.words[this.wordIndex] || "";
    const isCorrect = typed === target;

    // Stop on error ('word') blocks advancing until fixed
    if (this.prefs.stopOnError === "word" && !isCorrect) {
      this.soundCtrl.playErrorSound();
      this.showToast("Fix the current word before continuing.");
      return;
    }

    // Expert difficulty ends test on space after wrong word
    if (this.prefs.difficulty === "expert" && !isCorrect) {
      this.recordWordStats(target, typed, false);
      this.finishTest("Expert difficulty failed on wrong word");
      return;
    }

    if (this.isBeginnerGameStep() && this.miniGame) {
      if (isCorrect) {
        this.recordWordStats(target, typed, true);
        this.typingInput.value = "";
        this.avroRoman = "";
        this.wasInErrorState = false;
        if (window.BanglaHelper) window.BanglaHelper.reset();
        this.updateBufferPill("");
        this.miniGame.onWordTyped(true);
      } else {
        this.miniGame.onWordTyped(false);
        this.typingInput.value = "";
        this.avroRoman = "";
        this.wasInErrorState = false;
        if (window.BanglaHelper) window.BanglaHelper.reset();
        this.updateBufferPill("");
        this.renderWords();
        this.updateBanglaPreview();
        this.updateFingerCue(false);
        this.positionCaret();
      }
      this.updateLiveStats();
      return;
    }

    this.recordWordStats(target, typed, isCorrect);

    const wordDiv = this.wordsEl.children[this.wordIndex];
    if (wordDiv) {
      if (this.language === "bangla") {
        wordDiv.classList.remove("active-word", "active-ok", "active-error");
        wordDiv.classList.add(isCorrect || this.prefs.blindMode === "true" ? "done-correct" : "done-error");
      } else if (!isCorrect && this.prefs.blindMode !== "true") {
        wordDiv.classList.add("error");
      }
    }

    // Clear input & buffers
    this.typingInput.value = "";
    this.avroRoman = "";
    this.wasInErrorState = false;
    if (window.BanglaHelper) window.BanglaHelper.reset();
    this.updateBufferPill("");

    this.wordIndex++;

    if (this.level === "medium" && this.ghostStage) {
      this.ghostStage.onWordCompleted(this.wordIndex);
    }

    // In endless timed modes, append more words dynamically if approaching the end
    const isEndless = this.isEndlessTimedMode();
    if (isEndless && this.wordIndex >= this.words.length - 20) {
      this.appendMoreTimedWords(40);
    }

    if (!isEndless && this.wordIndex >= this.words.length) {
      this.finishTest("");
      return;
    }

    if (this.language === "bangla" && this.wordsEl.children[this.wordIndex]) {
      this.wordsEl.children[this.wordIndex].classList.add("active-word");
    }

    this.scrollLinesIfNeeded();
    this.updateCounterDisplay();
    this.updateBanglaPreview();
    this.updateFingerCue(false);
    this.updateLiveStats();
    this.positionCaret();
  }

  recordWordStats(target, typed, isCorrect) {
    const tArr = Array.from(typed);
    const eArr = Array.from(target);
    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < Math.min(tArr.length, eArr.length); i++) {
      if (tArr[i] === eArr[i]) correct++;
      else incorrect++;
    }
    const extra = Math.max(0, tArr.length - eArr.length);
    const missed = Math.max(0, eArr.length - tArr.length);

    if (!isCorrect && !this.missedWordsList.includes(target)) {
      this.missedWordsList.push(target);
    }
    this.wordResults.push({ target, typed, correct, incorrect, extra, missed, isCorrect });
  }

  appendMoreTimedWords(count) {
    const pool = this.buildWordPoolForCurrentMode();
    const isGauntlet = this.level === "advanced" && this.advMode === "gauntlet";
    for (let i = 0; i < count; i++) {
      const rawW = pool[Math.floor(Math.random() * pool.length)];
      const w = this.transformHighConfigWord(rawW, isGauntlet);
      this.words.push(w);
      const wordDiv = document.createElement("div");
      if (this.language === "bangla") {
        wordDiv.className = "word bangla-word";
        wordDiv.textContent = w;
      } else {
        wordDiv.className = "word";
        Array.from(w).forEach(ch => {
          const letter = document.createElement("letter");
          letter.textContent = ch;
          wordDiv.appendChild(letter);
        });
      }
      this.wordsEl.appendChild(wordDiv);
    }
  }

  scrollLinesIfNeeded() {
    const activeWord = this.wordsEl.children[this.wordIndex];
    if (!activeWord) return;
    const firstWord = this.wordsEl.children[0];
    let rowStep = activeWord.offsetHeight + 4;
    if (firstWord) {
      for (let i = 1; i < this.wordsEl.children.length; i++) {
        const diff = this.wordsEl.children[i].offsetTop - firstWord.offsetTop;
        if (diff > 6) {
          rowStep = diff;
          break;
        }
      }
    }
    const top = activeWord.offsetTop;
    const currentMargin = Math.abs(parseFloat(this.wordsEl.style.marginTop) || 0);
    if (top - currentMargin > rowStep * 1.45) {
      const newOffset = Math.max(0, top - rowStep);
      this.wordsEl.style.marginTop = `-${newOffset}px`;
    }
  }

  positionCaret() {
    if (!this.caretEl || !this.wordsEl) return;
    const isZen = this.level === "advanced" && this.advMode === "zen";

    if (isZen) {
      const activeDiv = this.wordsEl.querySelector(".zen-active-word");
      if (!activeDiv) {
        this.caretEl.style.transform = `translate3d(2px, 4px, 0)`;
        return;
      }
      const x = activeDiv.offsetLeft + activeDiv.offsetWidth;
      const y = activeDiv.offsetTop + (parseFloat(this.wordsEl.style.marginTop) || 0) + 4;
      this.caretEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      return;
    }

    const activeWord = this.wordsEl.children[this.wordIndex];
    if (!activeWord) return;

    const marginY = parseFloat(this.wordsEl.style.marginTop) || 0;
    const typed = this.typingInput ? this.typingInput.value : "";

    if (this.language === "bangla") {
      const target = this.words[this.wordIndex] || "";
      let x = activeWord.offsetLeft;
      const y = activeWord.offsetTop + marginY + 5;

      if (typed.length > 0 && activeWord.firstChild && activeWord.firstChild.nodeType === 3) {
        let matchLen = 0;
        const maxLen = Math.min(typed.length, target.length);
        while (matchLen < maxLen && typed[matchLen] === target[matchLen]) {
          matchLen++;
        }
        const measLen = matchLen > 0 ? matchLen : Math.min(typed.length, target.length);
        try {
          const range = document.createRange();
          range.setStart(activeWord.firstChild, 0);
          range.setEnd(activeWord.firstChild, measLen);
          const rects = range.getClientRects();
          const lastRect = rects[rects.length - 1];
          const vpRect = this.wordsViewport.getBoundingClientRect();
          if (lastRect && vpRect) {
            x = Math.max(activeWord.offsetLeft, lastRect.right - vpRect.left);
          } else {
            const ratio = target.length ? Math.min(1, typed.length / target.length) : 0;
            x = activeWord.offsetLeft + activeWord.offsetWidth * ratio;
          }
        } catch {
          const ratio = target.length ? Math.min(1, typed.length / target.length) : 0;
          x = activeWord.offsetLeft + activeWord.offsetWidth * ratio;
        }
      }
      this.caretEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      return;
    }

    const letters = activeWord.querySelectorAll("letter");
    const idx = typed.length;
    let x = activeWord.offsetLeft;
    let y = activeWord.offsetTop + marginY + 4;

    if (idx < letters.length) {
      x = activeWord.offsetLeft + letters[idx].offsetLeft;
      y = activeWord.offsetTop + letters[idx].offsetTop + marginY + 4;
    } else if (letters.length > 0) {
      const last = letters[letters.length - 1];
      x = activeWord.offsetLeft + last.offsetLeft + last.offsetWidth;
      y = activeWord.offsetTop + last.offsetTop + marginY + 4;
    }

    this.caretEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  updateBanglaPreview() {
    if (!this.banglaPreview || this.language !== "bangla") return;
    const typed = this.typingInput ? this.typingInput.value : "";
    const target = this.words[this.wordIndex] || "";
    if (this.blpTyped) {
      this.blpTyped.textContent = typed || "...";
      const ok = target.startsWith(typed)
        || (this.banglaMethod === "avro" && this.isAvroPrefixInProgress(typed, target))
        || (this.banglaMethod === "bijoy" && this.isBijoyPrefixInProgress(typed, target));
      this.blpTyped.classList.toggle("is-err", typed.length > 0 && !ok);
    }
    if (this.blpTarget) {
      this.blpTarget.textContent = target;
    }
  }

  updateBufferPill(text) {
    if (!this.liveBufferPill) return;
    if (text) {
      this.liveBufferPill.textContent = text;
      this.liveBufferPill.classList.remove("hidden");
    } else {
      this.liveBufferPill.classList.add("hidden");
    }
  }

  updateFingerCue(expectSpace = false) {
    if (this.level === "advanced" && this.advMode === "zen") {
      this.keyboard.highlightTargetKey(null);
      if (this.cueFinger) this.cueFinger.textContent = "Zen Free Typing";
      if (this.cueKey) this.cueKey.textContent = "Any Key";
      return;
    }

    if (expectSpace) {
      const guide = this.keyboard.highlightTargetKey(" ");
      this.applyCueDisplay(guide, "Spacebar");
      return;
    }

    const typed = this.typingInput ? this.typingInput.value : "";
    const target = this.words[this.wordIndex] || "";
    const mode = this.getActiveEngineMode();
    let nextChar = "";
    if (target.startsWith(typed)) {
      const rem = Array.from(target.slice(typed.length));
      nextChar = rem[0] || "";
      if (mode === "avro" && nextChar === "\u09CD" && rem[1]) {
        nextChar = rem[1];
      }
      if (mode === "bijoy" && window.BanglaHelper && window.BanglaHelper.bijoyPreVowel) {
        // Pre-vowel already buffered; guide user to the consonant next
        if ((nextChar === "\u09BF" || nextChar === "\u09C7" || nextChar === "\u09C8") && rem[1]) {
          nextChar = rem[1];
        }
      }
    } else if (mode === "bijoy" && this.isBijoyPrefixInProgress(typed, target)) {
      if (typed.endsWith("\u09CD")) {
        const prefix = typed.slice(0, -1);
        const exp = target.slice(prefix.length, prefix.length + 1);
        const linkToKeyChar = { "আ": "া", "ই": "ি", "ঈ": "ী", "উ": "ু", "ঊ": "ূ", "ঋ": "ৃ", "এ": "ে", "ঐ": "ৈ", "ও": "ও", "ঔ": "ৌ" };
        nextChar = linkToKeyChar[exp] || "";
      } else if (typed.endsWith("\u09C7")) {
        const prefix = typed.slice(0, -1);
        if (target.startsWith(prefix + "\u09CB")) nextChar = "া";
        else if (target.startsWith(prefix + "\u09CC")) nextChar = "ৌ";
      }
    }

    if (!nextChar) {
      this.keyboard.highlightTargetKey(null);
      if (this.cueFinger) this.cueFinger.textContent = "Right Pinky (Fix typo)";
      if (this.cueKey) this.cueKey.textContent = "Backspace";
      if (this.cueDot) this.cueDot.style.background = "var(--error-color)";
      return;
    }

    const guide = this.keyboard.highlightTargetKey(nextChar);
    this.applyCueDisplay(guide, nextChar);
  }

  applyCueDisplay(guide, fallback) {
    if (guide) {
      if (this.cueFinger) this.cueFinger.textContent = guide.fingerName;
      if (this.cueKey) this.cueKey.textContent = guide.keyName;
      if (this.cueDot) this.cueDot.style.background = guide.fingerColor;
      if (this.keyboard) this.keyboard.updateHandGuide(guide.fingerCode);
    } else {
      if (this.cueFinger) this.cueFinger.textContent = "Any Finger";
      if (this.cueKey) this.cueKey.textContent = fallback || "-";
      if (this.cueDot) this.cueDot.style.background = "var(--main-color)";
      if (this.keyboard) this.keyboard.updateHandGuide(null);
    }
  }

  startTimers() {
    this.isActive = true;
    this.startTime = Date.now();
    if (this.prefs.focusMode === "true") {
      document.body.classList.add("focus-active");
    }

    const isTimed = this.isTimedSession();
    const limit = this.getActiveTimerLimit();

    this.timerInterval = setInterval(() => {
      this.elapsedSec = Math.floor((Date.now() - this.startTime) / 1000);
      if (isTimed && limit > 0) {
        const elapsedMs = Date.now() - this.startTime;
        this.timeLeft = Math.max(0, Math.ceil((limit * 1000 - elapsedMs) / 1000));
        if (this.timerProgressFill) {
          const pct = Math.max(0, Math.min(100, ((limit * 1000 - elapsedMs) / (limit * 1000)) * 100));
          this.timerProgressFill.style.width = `${pct}%`;
        }
        if (elapsedMs >= limit * 1000) {
          this.timeLeft = 0;
          if (this.isEndlessTimedMode()) {
            this.finishTest("");
          } else if (this.level === "medium") {
            this.finishTest("");
          } else {
            this.finishTest(this.language === "bangla" ? "নির্ধারিত সময় শেষ! আবার চেষ্টা করুন।" : "Time expired — try finishing inside the timer.");
          }
          return;
        }
      }
      this.updateCounterDisplay();
      this.updateLiveStats();
    }, 200);

    // Record per-second WPM chart samples
    this.sampleInterval = setInterval(() => {
      const sec = Math.max(1, Math.round((Date.now() - this.startTime) / 1000));
      const { wpm, raw } = this.computeMetrics();
      this.samples.push({ sec, wpm, raw, errors: this.secErrors });
      this.secErrors = 0;
    }, 1000);
  }

  stopTimers() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.sampleInterval) clearInterval(this.sampleInterval);
    this.timerInterval = null;
    this.sampleInterval = null;
    this.isActive = false;
    if (this.ghostStage) this.ghostStage.stop();
  }

  updateCounterDisplay() {
    if (!this.liveCounter) return;
    if (this.isTimedSession()) {
      const prefix = !this.isEndlessTimedMode() && this.words.length > 0 ? `${this.wordIndex}/${this.words.length} • ` : "";
      this.liveCounter.textContent = `${prefix}${this.timeLeft}s`;
    } else if (this.level === "advanced" && this.advMode === "zen") {
      this.liveCounter.textContent = `${this.zenWords.length} words`;
    } else if (this.isBeginnerGameStep() && this.miniGame) {
      this.liveCounter.textContent = `${this.miniGame.wordsCleared}/${this.miniGame.goalWords}`;
    } else {
      this.liveCounter.textContent = `${this.wordIndex}/${this.words.length}`;
    }
  }

  computeMetrics() {
    const elapsedMin = this.startTime ? Math.max((Date.now() - this.startTime) / 60000, 1 / 60) : 1 / 60;

    let correctChars = 0;
    let incorrectChars = 0;
    let extraChars = 0;
    let missedChars = 0;

    this.wordResults.forEach(r => {
      correctChars += r.correct + (r.isCorrect ? 1 : 0); // +1 for Space on accurate word
      incorrectChars += r.incorrect;
      extraChars += r.extra;
      missedChars += r.missed;
    });

    // Include active word typing progress
    const activeTyped = this.typingInput ? this.typingInput.value : "";
    const activeTarget = this.words[this.wordIndex] || "";
    if (activeTyped && !this.isFinished) {
      const tArr = Array.from(activeTyped);
      const eArr = Array.from(activeTarget);
      for (let i = 0; i < Math.min(tArr.length, eArr.length); i++) {
        if (tArr[i] === eArr[i]) correctChars++;
        else incorrectChars++;
      }
      extraChars += Math.max(0, tArr.length - eArr.length);
    }

    const wpm = this.startTime ? Math.max(0, Math.round((correctChars / 5) / elapsedMin)) : 0;
    const rawTotalChars = Math.max(this.totalKeystrokes, correctChars + incorrectChars + extraChars);
    const raw = this.startTime ? Math.max(wpm, Math.round((rawTotalChars / 5) / elapsedMin)) : 0;
    const totalAttempts = this.totalKeystrokes || (correctChars + incorrectChars + extraChars);
    const acc = totalAttempts > 0
      ? Math.min(100, Math.max(0, Math.round(((totalAttempts - this.errorKeystrokes) / totalAttempts) * 100)))
      : 100;

    return { wpm, raw, acc, correctChars, incorrectChars, extraChars, missedChars };
  }

  updateLiveStats() {
    const { wpm, acc } = this.computeMetrics();
    if (this.liveWpm) this.liveWpm.innerHTML = `${wpm} <small>wpm</small>`;
    if (this.liveAcc) this.liveAcc.innerHTML = `${acc}% <small>acc</small>`;
    if (this.gameWpmPill) this.gameWpmPill.textContent = `${wpm} wpm`;
  }

  finishTest(failReason = "") {
    if (this.isFinished) return;
    this.stopTimers();
    if (this.miniGame) this.miniGame.stop();
    this.isFinished = true;
    this.lastFailReason = failReason;
    document.body.classList.remove("focus-active");
    if (this.typingView) this.typingView.classList.remove("game-mode");

    // Capture any active typed word in timed or zen mode
    const activeTyped = this.typingInput ? this.typingInput.value.trim() : "";
    const isEndless = this.isEndlessTimedMode();
    const isZen = this.level === "advanced" && this.advMode === "zen";
    if (activeTyped && isEndless && this.wordIndex < this.words.length) {
      const target = this.words[this.wordIndex];
      this.recordWordStats(target, activeTyped, activeTyped === target);
    } else if (activeTyped && isZen) {
      this.zenWords.push(activeTyped);
      this.wordResults.push({ target: activeTyped, typed: activeTyped, correct: activeTyped.length, incorrect: 0, extra: 0, missed: 0, isCorrect: true });
    }

    const totalTimeSec = this.startTime ? Math.max(1, Math.round((Date.now() - this.startTime) / 1000)) : 1;
    const metrics = this.computeMetrics();

    if (this.samples.length === 0) {
      this.samples.push({ sec: totalTimeSec, wpm: metrics.wpm, raw: metrics.raw, errors: this.secErrors });
    }

    // Consistency calculation
    let consistency = 100;
    if (this.samples.length >= 2) {
      const wpms = this.samples.map(s => s.wpm);
      const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length;
      if (mean > 0) {
        const variance = wpms.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / wpms.length;
        const cv = Math.sqrt(variance) / mean;
        consistency = Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
      }
    }

    // Test label & Personal Best tracking
    const langTag = this.language === "english" ? "en" : `bn-${this.banglaMethod}`;
    const modeLabel = this.level === "beginner"
      ? `beginner ${this.beginnerLessonIdx + 1} • ${langTag}`
      : (this.level === "medium"
        ? `medium ${this.mediumMode === "lessons" ? `L${this.mediumLessonIdx + 1}` : this.mediumMode} • ${langTag}`
        : `${this.advMode} • ${langTag}`);

    const pbSub = this.level === "beginner"
      ? `lesson-${this.beginnerLessonIdx}`
      : (this.level === "medium" ? `${this.mediumMode}-${this.mediumLessonIdx}-${this.mediumTime}` : `${this.advMode}-${this.advMode === "words" ? this.advWords : this.advTime}`);
    const pbKey = `${this.level}_${langTag}_${pbSub}`;
    const prevPb = this.pbs[pbKey] || 0;
    const isNewPb = !failReason && metrics.wpm > prevPb && metrics.wpm > 0;
    if (isNewPb) {
      this.pbs[pbKey] = metrics.wpm;
      this.savePBs();
    }

    // Save history
    if (!failReason && metrics.correctChars > 0) {
      const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const wordsTyped = this.wordResults.length || Math.max(1, Math.round(metrics.correctChars / 5));
      this.history.unshift({
        wpm: metrics.wpm,
        acc: metrics.acc,
        words: wordsTyped,
        label: modeLabel,
        date: nowStr
      });
      this.saveHistory();
    }

    // Sequential unlock & Enter advance gating
    let feedbackMsg = failReason || "";
    let isUnlockNotice = false;
    this.canAdvanceFromResult = !failReason;

    if (this.level === "beginner") {
      const mode = this.getActiveEngineMode();
      const pool = window.LESSONS_DATA.BEGINNER_LESSONS[mode] || [];
      const isGame = this.isBeginnerGameStep();
      const finishedAll = this.wordIndex >= this.words.length;
      const minAcc = isGame ? 40 : 60;
      if (!failReason && finishedAll && metrics.acc >= minAcc) {
        const unlockedNext = this.markLessonCompleted(this.beginnerLessonIdx, mode);
        this.renderConfigBar();
        if (unlockedNext) {
          isUnlockNotice = true;
          feedbackMsg = this.language === "bangla"
            ? `ধাপ ${this.beginnerLessonIdx + 2} আনলক হয়েছে — এন্টার চাপুন`
            : `Step ${this.beginnerLessonIdx + 2} unlocked — press Enter`;
        } else if (this.beginnerLessonIdx === pool.length - 1) {
          isUnlockNotice = true;
          feedbackMsg = this.language === "bangla"
            ? `বিগিনার লেভেলের সব ${pool.length}টি ধাপ সম্পন্ন হয়েছে`
            : `All ${pool.length} beginner steps completed`;
        }
      } else if (!failReason && metrics.acc < minAcc) {
        this.canAdvanceFromResult = false;
        feedbackMsg = this.language === "bangla"
          ? `পরের ধাপ আনলক করতে কমপক্ষে ${minAcc}% নির্ভুলতা প্রয়োজন`
          : `Reach ${minAcc}%+ accuracy to unlock the next step`;
      }

      if (this.resBtnNext) {
        const nextIdx = this.beginnerLessonIdx + 1;
        const nextLocked = nextIdx < pool.length && !this.isLessonUnlocked(nextIdx, mode);
        if (nextLocked) this.canAdvanceFromResult = false;
        this.resBtnNext.classList.toggle("locked-next", nextLocked);
      }
    } else if (this.level === "medium" && this.mediumMode === "lessons") {
      const poolLang = this.language === "english" ? "english" : "bangla";
      const medList = window.LESSONS_DATA.MEDIUM_LESSONS[poolLang] || [];
      const finishedAll = this.wordIndex >= this.words.length;
      if (!failReason && finishedAll) {
        const unlockedNext = this.markMediumLessonCompleted(this.mediumLessonIdx, poolLang);
        this.renderConfigBar();
        if (unlockedNext) {
          isUnlockNotice = true;
          feedbackMsg = this.language === "bangla"
            ? `ভূতকে হারিয়ে মিডিয়াম ধাপ ${this.mediumLessonIdx + 2} আনলক হয়েছে — এন্টার চাপুন`
            : `Escaped the Ghost! Medium Step ${this.mediumLessonIdx + 2} unlocked — press Enter`;
        } else if (this.mediumLessonIdx === medList.length - 1) {
          isUnlockNotice = true;
          feedbackMsg = this.language === "bangla"
            ? `অভিনন্দন! মিডিয়াম লেভেলের সব ${medList.length}টি ধাপ সম্পন্ন হয়েছে`
            : `Escaped every chase! All ${medList.length} medium steps completed`;
        }
      }

      if (this.resBtnNext) {
        const nextIdx = this.mediumLessonIdx + 1;
        const nextLocked = Boolean(failReason) || (nextIdx < medList.length && !this.isMediumLessonUnlocked(nextIdx, poolLang));
        if (nextLocked) this.canAdvanceFromResult = false;
        this.resBtnNext.classList.toggle("locked-next", nextLocked);
      }
    } else if (this.resBtnNext) {
      this.resBtnNext.classList.toggle("locked-next", Boolean(failReason));
    }

    // Populate Result View
    if (this.resWpm) {
      this.resWpm.textContent = failReason ? "failed" : metrics.wpm;
      this.resWpm.classList.toggle("is-failed", Boolean(failReason));
    }
    if (this.resAcc) this.resAcc.textContent = `${metrics.acc}%`;
    if (this.resPbBadge) this.resPbBadge.classList.toggle("hidden", !isNewPb);
    if (this.resType) this.resType.textContent = modeLabel;
    if (this.resRaw) this.resRaw.textContent = metrics.raw;
    if (this.resChars) this.resChars.textContent = `${metrics.correctChars}/${metrics.incorrectChars}/${metrics.extraChars}/${metrics.missedChars}`;
    if (this.resConsistency) this.resConsistency.textContent = `${consistency}%`;
    if (this.resTime) this.resTime.textContent = `${totalTimeSec}s`;

    if (this.resBtnMissed) {
      this.resBtnMissed.classList.toggle("hidden", this.missedWordsList.length === 0);
    }

    if (this.resFeedback) {
      this.resFeedback.textContent = feedbackMsg;
      this.resFeedback.classList.toggle("is-unlock", isUnlockNotice);
      this.resFeedback.classList.toggle("hidden", !feedbackMsg);
    }

    if (this.typingView) this.typingView.classList.add("hidden");
    if (this.resultView) this.resultView.classList.remove("hidden");

    this.chart.render(this.samples);
    if (!failReason) {
      this.soundCtrl.playLevelComplete();
      this.soundCtrl.speak(`Test complete. ${metrics.wpm} words per minute with ${metrics.acc} percent accuracy.`);
    }
  }

  copyResultSummary() {
    const summary = `Neurotype Result | ${this.resType.textContent} | ${this.resWpm.textContent} WPM | ${this.resAcc.textContent} Acc | ${this.resTime.textContent}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(() => {
        this.showToast("Result summary copied!");
      }).catch(() => this.showToast(summary));
    } else {
      this.showToast(summary);
    }
  }

  showToast(msg) {
    if (!this.toastEl) return;
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove("hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add("hidden");
    }, 2600);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.shohojApp = new ShohojTypeApp();
});
