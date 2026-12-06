/**
 * Interactive Visual Keyboard Module
 * - Displays English QWERTY keys prominently for 1:1 physical keyboard alignment
 * - Shows Bijoy 52 / Avro Phonetic Bangla character hints in Bangla mode
 * - Subtle finger-zone bottom markers, live target key highlight, and physical key press mirroring
 */

const KEYBOARD_DATA = [
  [
    { code: "Backquote", en: "`", enShift: "~", bijoyHint: "", avroHint: "", finger: "lp" },
    { code: "Digit1", en: "1", enShift: "!", bijoyHint: "১", avroHint: "১", finger: "lp" },
    { code: "Digit2", en: "2", enShift: "@", bijoyHint: "২", avroHint: "২", finger: "lr" },
    { code: "Digit3", en: "3", enShift: "#", bijoyHint: "৩", avroHint: "৩", finger: "lm" },
    { code: "Digit4", en: "4", enShift: "$", bijoyHint: "৪ ৳", avroHint: "৪", finger: "li" },
    { code: "Digit5", en: "5", enShift: "%", bijoyHint: "৫", avroHint: "৫", finger: "li" },
    { code: "Digit6", en: "6", enShift: "^", bijoyHint: "৬", avroHint: "৬", finger: "ri" },
    { code: "Digit7", en: "7", enShift: "&", bijoyHint: "৭ ঁ", avroHint: "৭", finger: "ri" },
    { code: "Digit8", en: "8", enShift: "*", bijoyHint: "৮", avroHint: "৮", finger: "rm" },
    { code: "Digit9", en: "9", enShift: "(", bijoyHint: "৯", avroHint: "৯", finger: "rr" },
    { code: "Digit0", en: "0", enShift: ")", bijoyHint: "০", avroHint: "০", finger: "rp" },
    { code: "Minus", en: "-", enShift: "_", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "Equal", en: "=", enShift: "+", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "Backspace", label: "Bksp ⌫", width: "w-bksp", finger: "rp", isSpecial: true }
  ],
  [
    { code: "Tab", label: "Tab ⇥", width: "w-tab", finger: "lp", isSpecial: true },
    { code: "KeyQ", en: "q", enShift: "Q", bijoy: "ঙ", bijoyShift: "ং", bijoyHint: "ঙ ং", avroHint: "ং", finger: "lp" },
    { code: "KeyW", en: "w", enShift: "W", bijoy: "য", bijoyShift: "য়", bijoyHint: "য য়", avroHint: "", finger: "lr" },
    { code: "KeyE", en: "e", enShift: "E", bijoy: "ড", bijoyShift: "ঢ", bijoyHint: "ড ঢ", avroHint: "এ ে", finger: "lm" },
    { code: "KeyR", en: "r", enShift: "R", bijoy: "প", bijoyShift: "ফ", bijoyHint: "প ফ", avroHint: "র ড়", finger: "li" },
    { code: "KeyT", en: "t", enShift: "T", bijoy: "ট", bijoyShift: "ঠ", bijoyHint: "ট ঠ", avroHint: "ত ট", finger: "li" },
    { code: "KeyY", en: "y", enShift: "Y", bijoy: "চ", bijoyShift: "ছ", bijoyHint: "চ ছ", avroHint: "য়", finger: "ri" },
    { code: "KeyU", en: "u", enShift: "U", bijoy: "জ", bijoyShift: "ঝ", bijoyHint: "জ ঝ", avroHint: "উ ু", finger: "ri" },
    { code: "KeyI", en: "i", enShift: "I", bijoy: "হ", bijoyShift: "ঞ", bijoyHint: "হ ঞ", avroHint: "ই ি", finger: "rm" },
    { code: "KeyO", en: "o", enShift: "O", bijoy: "গ", bijoyShift: "ঘ", bijoyHint: "গ ঘ", avroHint: "অ ও", finger: "rr" },
    { code: "KeyP", en: "p", enShift: "P", bijoy: "ড়", bijoyShift: "ঢ়", bijoyHint: "ড় ঢ়", avroHint: "প", finger: "rp" },
    { code: "BracketLeft", en: "[", enShift: "{", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "BracketRight", en: "]", enShift: "}", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "Backslash", en: "\\", enShift: "|", bijoy: "ৎ", bijoyShift: "ঃ", bijoyHint: "ৎ ঃ", avroHint: "", finger: "rp" }
  ],
  [
    { code: "CapsLock", label: "Caps", width: "w-caps", finger: "lp", isSpecial: true },
    { code: "KeyA", en: "a", enShift: "A", bijoy: "ৃ", bijoyShift: "র্", bijoyHint: "ৃ র্", avroHint: "আ া", finger: "lp" },
    { code: "KeyS", en: "s", enShift: "S", bijoy: "ু", bijoyShift: "ূ", bijoyHint: "ু ূ", avroHint: "স শ", finger: "lr" },
    { code: "KeyD", en: "d", enShift: "D", bijoy: "ি", bijoyShift: "ী", bijoyHint: "ি ী", avroHint: "দ ড", finger: "lm" },
    { code: "KeyF", en: "f", enShift: "F", bijoy: "া", bijoyShift: "অ", bijoyHint: "া অ", avroHint: "ফ", finger: "li", hasHomingBump: true },
    { code: "KeyG", en: "g", enShift: "G", bijoy: "্", bijoyShift: "।", bijoyHint: "্ ।", avroHint: "গ", finger: "li" },
    { code: "KeyH", en: "h", enShift: "H", bijoy: "ব", bijoyShift: "ভ", bijoyHint: "ব ভ", avroHint: "হ", finger: "ri" },
    { code: "KeyJ", en: "j", enShift: "J", bijoy: "ক", bijoyShift: "খ", bijoyHint: "ক খ", avroHint: "জ", finger: "ri", hasHomingBump: true },
    { code: "KeyK", en: "k", enShift: "K", bijoy: "ত", bijoyShift: "থ", bijoyHint: "ত থ", avroHint: "ক", finger: "rm" },
    { code: "KeyL", en: "l", enShift: "L", bijoy: "দ", bijoyShift: "ধ", bijoyHint: "দ ধ", avroHint: "ল", finger: "rr" },
    { code: "Semicolon", en: ";", enShift: ":", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "Quote", en: "'", enShift: '"', bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "Enter", label: "Enter ↵", width: "w-enter", finger: "rp", isSpecial: true }
  ],
  [
    { code: "ShiftLeft", label: "Shift ⇧", width: "w-shift-l", finger: "lp", isSpecial: true },
    { code: "KeyZ", en: "z", enShift: "Z", bijoy: "্র", bijoyShift: "্য", bijoyHint: "্র ্য", avroHint: "য", finger: "lp" },
    { code: "KeyX", en: "x", enShift: "X", bijoy: "ও", bijoyShift: "ৌ", bijoyHint: "ও ৌ", avroHint: "", finger: "lr" },
    { code: "KeyC", en: "c", enShift: "C", bijoy: "ে", bijoyShift: "ৈ", bijoyHint: "ে ৈ", avroHint: "চ", finger: "lm" },
    { code: "KeyV", en: "v", enShift: "V", bijoy: "র", bijoyShift: "ল", bijoyHint: "র ল", avroHint: "ভ", finger: "li" },
    { code: "KeyB", en: "b", enShift: "B", bijoy: "ন", bijoyShift: "ণ", bijoyHint: "ন ণ", avroHint: "ব", finger: "li" },
    { code: "KeyN", en: "n", enShift: "N", bijoy: "স", bijoyShift: "ষ", bijoyHint: "স ষ", avroHint: "ন ণ", finger: "ri" },
    { code: "KeyM", en: "m", enShift: "M", bijoy: "ম", bijoyShift: "শ", bijoyHint: "ম শ", avroHint: "ম", finger: "ri" },
    { code: "Comma", en: ",", enShift: "<", bijoyHint: "", avroHint: "", finger: "rm" },
    { code: "Period", en: ".", enShift: ">", bijoyHint: "", avroHint: "।", finger: "rr" },
    { code: "Slash", en: "/", enShift: "?", bijoyHint: "", avroHint: "", finger: "rp" },
    { code: "ShiftRight", label: "Shift ⇧", width: "w-shift-r", finger: "rp", isSpecial: true }
  ],
  [
    { code: "ControlLeft", label: "Ctrl", width: "w-mod", finger: "lp", isSpecial: true },
    { code: "AltLeft", label: "Alt", width: "w-mod", finger: "thumb", isSpecial: true },
    { code: "Space", label: "Space", en: " ", width: "w-space", finger: "thumb" },
    { code: "AltRight", label: "Alt", width: "w-mod", finger: "thumb", isSpecial: true },
    { code: "ControlRight", label: "Ctrl", width: "w-mod", finger: "rp", isSpecial: true }
  ]
];

const FINGER_INFO = {
  lp: { name: "Left Pinky", class: "finger-lp", color: "#f43f5e" },
  lr: { name: "Left Ring", class: "finger-lr", color: "#ec4899" },
  lm: { name: "Left Middle", class: "finger-lm", color: "#a855f7" },
  li: { name: "Left Index", class: "finger-li", color: "#3b82f6" },
  thumb: { name: "Thumb", class: "finger-thumb", color: "#10b981" },
  ri: { name: "Right Index", class: "finger-ri", color: "#06b6d4" },
  rm: { name: "Right Middle", class: "finger-rm", color: "#14b8a6" },
  rr: { name: "Right Ring", class: "finger-rr", color: "#f59e0b" },
  rp: { name: "Right Pinky", class: "finger-rp", color: "#ef4444" }
};

class VirtualKeyboard {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentMode = "english";
    this.keyElementsMap = new Map();
    this.activeKeyTargets = [];
    this.virtualShift = false;
    this.init();
  }

  init() {
    this.render();
    this.bindPhysicalEvents();
    this.initHandOverlay();
  }

  setMode(mode) {
    this.currentMode = mode;
    this.updateKeyLabels();
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";
    this.keyElementsMap.clear();

    const keyboardWrapper = document.createElement("div");
    keyboardWrapper.className = "keyboard-frame";

    KEYBOARD_DATA.forEach((row, rowIndex) => {
      const rowElem = document.createElement("div");
      rowElem.className = `kb-row kb-row-${rowIndex + 1}`;

      row.forEach(key => {
        const keyButton = document.createElement("div");
        keyButton.className = `kb-key ${key.width || ""} ${key.finger ? FINGER_INFO[key.finger].class : ""}`;
        keyButton.dataset.code = key.code;

        if (key.hasHomingBump) {
          keyButton.classList.add("homing-key");
          const bump = document.createElement("span");
          bump.className = "homing-bump";
          keyButton.appendChild(bump);
        }

        const topOverlaySpan = document.createElement("span");
        topOverlaySpan.className = "key-top-overlay";

        const primarySpan = document.createElement("span");
        primarySpan.className = "key-primary";

        if (key.isSpecial) {
          primarySpan.textContent = key.label;
          keyButton.classList.add("kb-special");
        } else if (key.code === "Space") {
          primarySpan.textContent = key.label;
        } else {
          this.populateLabels(key, primarySpan, topOverlaySpan);
        }

        keyButton.appendChild(topOverlaySpan);
        keyButton.appendChild(primarySpan);

        keyButton.addEventListener("mousedown", (e) => {
          e.preventDefault(); // Prevent stealing focus from typing input
          this.triggerVirtualKeyPress(key);
        });

        rowElem.appendChild(keyButton);
        this.keyElementsMap.set(key.code, {
          element: keyButton,
          data: key,
          primarySpan,
          topOverlaySpan
        });
      });

      keyboardWrapper.appendChild(rowElem);
    });

    this.container.appendChild(keyboardWrapper);
  }

  populateLabels(key, primarySpan, topOverlaySpan) {
    if (key.code === "Space" || key.isSpecial) return;

    primarySpan.textContent = (key.en || "").toUpperCase();

    if (this.currentMode === "english") {
      topOverlaySpan.className = "key-top-overlay";
      const isAlpha = /^[a-z]$/i.test(key.en || "");
      topOverlaySpan.textContent = isAlpha ? "" : (key.enShift || "");
    } else if (this.currentMode === "bijoy") {
      const hint = key.bijoyHint || "";
      topOverlaySpan.className = hint ? "key-top-overlay bangla-sub-label" : "key-top-overlay";
      topOverlaySpan.textContent = hint;
    } else if (this.currentMode === "avro") {
      const hint = key.avroHint || "";
      topOverlaySpan.className = hint ? "key-top-overlay bangla-sub-label" : "key-top-overlay";
      topOverlaySpan.textContent = hint;
    }
  }

  updateKeyLabels() {
    this.keyElementsMap.forEach(item => {
      if (!item.data.isSpecial && item.data.code !== "Space") {
        this.populateLabels(item.data, item.primarySpan, item.topOverlaySpan);
      }
    });
  }

  highlightTargetKey(char) {
    this.keyElementsMap.forEach(item => {
      const el = item && (item.element || item.el);
      if (el) el.classList.remove("target-key", "target-shift", "pressed", "error-flash");
    });
    this.activeKeyTargets = [];

    if (!char) {
      this.updateHandOverlay(null, null);
      return null;
    }

    let targetCode = null;
    let needsShift = false;
    let targetDisplayKey = null;

    if (char === " ") {
      targetCode = "Space";
      targetDisplayKey = "Space";
    } else if (this.currentMode === "english") {
      for (const [, item] of this.keyElementsMap) {
        const data = item.data;
        if (data.en === char.toLowerCase()) {
          targetCode = data.code;
          needsShift = char !== char.toLowerCase();
          targetDisplayKey = needsShift ? `Shift + ${(data.en || "").toUpperCase()}` : (data.en || "").toUpperCase();
          break;
        } else if (data.enShift === char) {
          targetCode = data.code;
          needsShift = true;
          targetDisplayKey = `Shift + ${data.enShift}`;
          break;
        }
      }
    } else if (this.currentMode === "bijoy" || this.currentMode === "avro") {
      const lookup = window.BanglaHelper ? window.BanglaHelper.findKeyForChar(char, this.currentMode) : null;
      if (lookup && lookup.key) {
        const searchKey = lookup.key.toLowerCase();
        needsShift = Boolean(lookup.needsShift || (lookup.key !== lookup.key.toLowerCase() && /^[A-Z]$/.test(lookup.key)));
        for (const [, item] of this.keyElementsMap) {
          const data = item.data;
          if (data.en === searchKey) {
            targetCode = data.code;
            const keyUpper = (data.en || "").toUpperCase();
            if (lookup.comboDisplay) {
              targetDisplayKey = lookup.comboDisplay;
            } else if (needsShift) {
              targetDisplayKey = `Shift + ${keyUpper} (${char})`;
            } else {
              targetDisplayKey = `${keyUpper} (${char})`;
            }
            break;
          }
        }
      }
    }

    if (targetCode && this.keyElementsMap.has(targetCode)) {
      const targetObj = this.keyElementsMap.get(targetCode);
      targetObj.element.classList.add("target-key");
      this.activeKeyTargets.push(targetObj.element);

      let shiftObj = null;
      if (needsShift) {
        const finger = targetObj.data.finger || "li";
        const shiftCode = finger.startsWith("l") ? "ShiftRight" : "ShiftLeft";
        shiftObj = this.keyElementsMap.get(shiftCode) || null;
        if (shiftObj) {
          shiftObj.element.classList.add("target-key", "target-shift");
          this.activeKeyTargets.push(shiftObj.element);
        }
      }

      this.updateHandOverlay(targetObj, shiftObj);

      const fingerData = FINGER_INFO[targetObj.data.finger] || { name: "Finger", color: "var(--main-color)" };
      return {
        keyName: targetDisplayKey || (targetObj.data.en ? targetObj.data.en.toUpperCase() : targetObj.data.label),
        char,
        needsShift,
        fingerName: fingerData.name,
        fingerColor: fingerData.color,
        fingerCode: targetObj.data.finger   // expose raw finger code for hand guide
      };
    }

    this.updateHandOverlay(null, null);
    return null;
  }

  bindPhysicalEvents() {
    window.addEventListener("keydown", (e) => {
      const keyObj = this.keyElementsMap.get(e.code);
      if (keyObj) keyObj.element.classList.add("physically-pressed");
    });

    window.addEventListener("keyup", (e) => {
      const keyObj = this.keyElementsMap.get(e.code);
      if (keyObj) keyObj.element.classList.remove("physically-pressed");
    });
  }

  setVirtualShift(active) {
    this.virtualShift = active;
    ["ShiftLeft", "ShiftRight"].forEach(code => {
      const item = this.keyElementsMap.get(code);
      if (item) item.element.classList.toggle("shift-active", active);
    });
  }

  triggerVirtualKeyPress(keyData) {
    if (keyData.code === "ShiftLeft" || keyData.code === "ShiftRight") {
      this.setVirtualShift(!this.virtualShift);
      return;
    }

    const useShift = this.virtualShift;
    if (this.virtualShift) {
      this.setVirtualShift(false);
    }

    const detail = {
      ...keyData,
      typedChar: useShift ? (keyData.enShift || keyData.en) : keyData.en
    };
    window.dispatchEvent(new CustomEvent("virtualKeyPress", { detail }));
  }

  /**
   * Initialize translucent hand silhouette SVG overlay directly over the keyboard
   */
  initHandOverlay() {
    this.handSvg = document.getElementById("hand-overlay");
    if (!this.handSvg) return;

    const svgNS = "http://www.w3.org/2000/svg";
    this.handSvg.innerHTML = "";

    const makeEl = (tag, attrs = {}) => {
      const el = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      return el;
    };

    const defs = makeEl("defs");
    const handGrad = makeEl("linearGradient", { id: "hand3dGrad", x1: "15%", y1: "0%", x2: "85%", y2: "100%" });
    handGrad.appendChild(makeEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "0.34" }));
    handGrad.appendChild(makeEl("stop", { offset: "55%", "stop-color": "#cbd5e1", "stop-opacity": "0.14" }));
    handGrad.appendChild(makeEl("stop", { offset: "100%", "stop-color": "#94a3b8", "stop-opacity": "0.05" }));

    const activeGrad = makeEl("linearGradient", { id: "handActive3dGrad", x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    activeGrad.appendChild(makeEl("stop", { offset: "0%", "stop-color": "#38bdf8", "stop-opacity": "0.42" }));
    activeGrad.appendChild(makeEl("stop", { offset: "55%", "stop-color": "#3b82f6", "stop-opacity": "0.22" }));
    activeGrad.appendChild(makeEl("stop", { offset: "100%", "stop-color": "#3b82f6", "stop-opacity": "0.02" }));

    defs.appendChild(handGrad);
    defs.appendChild(activeGrad);
    this.handSvg.appendChild(defs);

    // Ripple rings behind fingers on active target key
    this.rippleOuterEl = makeEl("circle", { class: "hand-target-ripple-outer", r: "26" });
    this.rippleInnerEl = makeEl("circle", { class: "hand-target-ripple", r: "18" });
    this.handSvg.appendChild(this.rippleOuterEl);
    this.handSvg.appendChild(this.rippleInnerEl);

    // Unified anatomical line-art hand SVG (1 key spacing = 50 units: A=32, S=82, D=132, F=182)
    const LEFT_HAND_SILHOUETTE = [
      "M 28 310",
      "C 24 252, 17 190, 14 136",
      // Pinky (A)
      "C 12 96, 14 54, 21 38",
      "C 26 27, 42 28, 46 42",
      "C 49 58, 50 86, 51 112",
      // Ring (S)
      "C 54 74, 59 34, 67 20",
      "C 73 10, 92 11, 97 25",
      "C 101 42, 102 78, 102 106",
      // Middle (D)
      "C 106 66, 111 26, 118 14",
      "C 124 4, 144 5, 149 19",
      "C 153 38, 152 78, 151 108",
      // Index (F)
      "C 156 72, 162 34, 169 22",
      "C 175 12, 195 14, 199 29",
      "C 202 48, 199 90, 196 128",
      // Natural angled Thumb resting over Space bar
      "C 204 126, 218 118, 234 114",
      "C 247 111, 256 120, 250 134",
      "C 243 148, 224 166, 206 184",
      "C 192 198, 187 242, 188 310"
    ].join(" ");

    // Delicate anatomical details: finger overlap creases, fingernails, and knuckle arcs
    const LEFT_HAND_DETAILS = [
      // Inter-finger crease extensions into back of hand
      "M 51 112 C 52 132, 54 150, 57 166",
      "M 102 106 C 103 128, 104 148, 105 168",
      "M 151 108 C 151 130, 150 152, 148 172",
      // Thumb base crease
      "M 196 128 C 195 148, 197 166, 204 180",
      // Subtle fingernail arcs
      "M 23 42 C 26 35, 39 36, 42 44",
      "M 69 24 C 73 16, 89 17, 92 26",
      "M 120 18 C 125 10, 141 11, 145 20",
      "M 171 26 C 176 18, 191 19, 195 29",
      "M 236 118 C 244 119, 248 125, 245 132",
      // Subtle knuckle joint creases
      "M 24 78 Q 34 75 43 78",
      "M 70 64 Q 82 61 93 64",
      "M 121 58 Q 133 55 144 58",
      "M 172 66 Q 183 63 193 66"
    ].join(" ");

    // Smooth curved active finger zones (no flat rectangular bottom edge)
    const FINGER_ACTIVE_ZONES = {
      lp: "M 14 120 C 12 88, 14 54, 21 38 C 26 27, 42 28, 46 42 C 49 58, 50 86, 51 118 Q 33 130 14 120 Z",
      lr: "M 52 110 C 54 74, 59 34, 67 20 C 73 10, 92 11, 97 25 C 101 42, 102 78, 102 110 Q 77 122 52 110 Z",
      lm: "M 103 110 C 106 66, 111 26, 118 14 C 124 4, 144 5, 149 19 C 153 38, 152 78, 151 110 Q 127 122 103 110 Z",
      li: "M 152 116 C 156 72, 162 34, 169 22 C 175 12, 195 14, 199 29 C 202 48, 199 88, 196 122 Q 174 132 152 116 Z",
      thumb: "M 199 128 C 210 122, 222 117, 234 114 C 247 111, 256 120, 250 134 C 243 148, 224 166, 206 184 Q 194 156 199 128 Z"
    };

    const createHandGroup = (side, fingerIds) => {
      const g = makeEl("g", { class: `hand-group hand-group-${side}` });
      const inner = makeEl("g", { class: "hand-inner-scale" });
      const palm = makeEl("path", { class: "hand-palm-path", d: LEFT_HAND_SILHOUETTE });
      const details = makeEl("path", { class: "hand-detail-path", d: LEFT_HAND_DETAILS });
      inner.appendChild(palm);
      inner.appendChild(details);

      const fingers = {};
      fingerIds.forEach(fid => {
        const zoneKey = (fid === "lthumb" || fid === "rthumb") ? "thumb" : (fid.startsWith("r") ? "l" + fid.slice(1) : fid);
        const fg = makeEl("g", { class: "hand-finger", "data-finger": (fid === "lthumb" || fid === "rthumb") ? "thumb" : fid });
        const fPath = makeEl("path", { class: "hand-finger-path", d: FINGER_ACTIVE_ZONES[zoneKey] || "" });
        fg.appendChild(fPath);
        inner.appendChild(fg);
        fingers[fid] = { group: fg, path: fPath };
      });

      g.appendChild(inner);
      this.handSvg.appendChild(g);
      return { group: g, inner, palm, details, fingers };
    };

    this.leftHandEl = createHandGroup("left", ["lp", "lr", "lm", "li", "lthumb"]);
    this.rightHandEl = createHandGroup("right", ["rthumb", "ri", "rm", "rr", "rp"]);

    this.handAnchors = null;
    this.handCurrent = {};
    this.handTarget = {};
    this.handAnimId = null;
    this.activeFingerIds = new Set();
    this.lastTargetElement = null;
    this.lastShiftElement = null;

    const recalibrate = () => {
      this.calibrateHandAnchors();
      this.applyHandTargetPositions(this.lastTargetElement, this.lastShiftElement);
    };

    requestAnimationFrame(recalibrate);
    window.addEventListener("resize", recalibrate);
    if (typeof ResizeObserver !== "undefined" && this.container) {
      this.handResizeObs = new ResizeObserver(recalibrate);
      this.handResizeObs.observe(this.container);
    }
  }

  getKeyCenterRelative(keyCode) {
    const item = this.keyElementsMap.get(keyCode);
    if (!item || !this.handSvg) return null;
    const svgRect = this.handSvg.getBoundingClientRect();
    const keyRect = item.element.getBoundingClientRect();
    if (svgRect.width === 0 || keyRect.width === 0) return null;
    return {
      x: keyRect.left - svgRect.left + keyRect.width / 2,
      y: keyRect.top - svgRect.top + keyRect.height / 2,
      w: keyRect.width,
      h: keyRect.height
    };
  }

  getElementCenterRelative(el) {
    if (!el || !this.handSvg) return null;
    const svgRect = this.handSvg.getBoundingClientRect();
    const keyRect = el.getBoundingClientRect();
    if (svgRect.width === 0 || keyRect.width === 0) return null;
    return {
      x: keyRect.left - svgRect.left + keyRect.width / 2,
      y: keyRect.top - svgRect.top + keyRect.height / 2
    };
  }

  calibrateHandAnchors() {
    const a = this.getKeyCenterRelative("KeyA");
    const s = this.getKeyCenterRelative("KeyS");
    const d = this.getKeyCenterRelative("KeyD");
    const f = this.getKeyCenterRelative("KeyF");
    const j = this.getKeyCenterRelative("KeyJ");
    const k = this.getKeyCenterRelative("KeyK");
    const l = this.getKeyCenterRelative("KeyL");
    const semi = this.getKeyCenterRelative("Semicolon");
    const sp = this.getKeyCenterRelative("Space");

    if (!a || !s || !d || !f || !j || !k || !l || !semi || !sp) return;

    const unit = Math.max(28, f.w);
    const thumbOffsetX = Math.min(sp.w * 0.22, unit * 1.35);

    this.handAnchors = {
      unit,
      rest: {
        lp: { x: a.x, y: a.y + 2 },
        lr: { x: s.x, y: s.y - 2 },
        lm: { x: d.x, y: d.y - 5 },
        li: { x: f.x, y: f.y - 1 },
        lthumb: { x: sp.x - thumbOffsetX, y: sp.y - 3 },
        rthumb: { x: sp.x + thumbOffsetX, y: sp.y - 3 },
        ri: { x: j.x, y: j.y - 1 },
        rm: { x: k.x, y: k.y - 5 },
        rr: { x: l.x, y: l.y - 2 },
        rp: { x: semi.x, y: semi.y + 2 }
      },
      base: {
        lp: { x: a.x - unit * 0.08, y: a.y + unit * 1.42, w: unit * 0.27 },
        lr: { x: s.x - unit * 0.04, y: s.y + unit * 1.48, w: unit * 0.29 },
        lm: { x: d.x, y: d.y + unit * 1.52, w: unit * 0.30 },
        li: { x: f.x + unit * 0.04, y: f.y + unit * 1.44, w: unit * 0.30 },
        lthumb: { x: f.x + unit * 0.22, y: sp.y + unit * 0.92, w: unit * 0.33 },
        rthumb: { x: j.x - unit * 0.22, y: sp.y + unit * 0.92, w: unit * 0.33 },
        ri: { x: j.x - unit * 0.04, y: j.y + unit * 1.44, w: unit * 0.30 },
        rm: { x: k.x, y: k.y + unit * 1.52, w: unit * 0.30 },
        rr: { x: l.x + unit * 0.04, y: l.y + unit * 1.48, w: unit * 0.29 },
        rp: { x: semi.x + unit * 0.08, y: semi.y + unit * 1.42, w: unit * 0.27 }
      },
      spaceY: sp.y
    };

    if (!this.handCurrent.lp) {
      for (const fid of Object.keys(this.handAnchors.rest)) {
        this.handCurrent[fid] = { ...this.handAnchors.rest[fid] };
        this.handTarget[fid] = { ...this.handAnchors.rest[fid] };
      }
      this.handCurrent._lShift = { x: 0, y: 0 };
      this.handTarget._lShift = { x: 0, y: 0 };
      this.handCurrent._rShift = { x: 0, y: 0 };
      this.handTarget._rShift = { x: 0, y: 0 };
      this.renderHandsFrame();
    }
  }

  updateHandOverlay(targetObj, shiftObj) {
    this.lastTargetElement = targetObj ? targetObj.element : null;
    this.lastShiftElement = shiftObj ? shiftObj.element : null;

    if (!this.handSvg || !this.handAnchors) {
      this.calibrateHandAnchors();
    }
    if (!this.handAnchors) return;

    this.activeFingerIds.clear();

    // Reset all targets to rest
    for (const fid of Object.keys(this.handAnchors.rest)) {
      this.handTarget[fid] = { ...this.handAnchors.rest[fid] };
    }
    this.handTarget._lShift = { x: 0, y: 0 };
    this.handTarget._rShift = { x: 0, y: 0 };

    // Remove active classes
    this.handSvg.querySelectorAll(".hand-finger").forEach(el => el.classList.remove("is-active"));

    let ripplePos = null;
    let rippleColor = "var(--main-color)";

    if (targetObj) {
      const fCode = targetObj.data.finger || "li";
      const pos = this.getElementCenterRelative(targetObj.element);
      const fingerInfo = FINGER_INFO[fCode];
      if (fingerInfo) rippleColor = fingerInfo.color;

      if (fCode === "thumb") {
        // Spacebar: highlight thumb(s); move right or left thumb gently to target
        this.activeFingerIds.add("lthumb");
        this.activeFingerIds.add("rthumb");
        this.leftHandEl.fingers.lthumb.group.classList.add("is-active");
        this.rightHandEl.fingers.rthumb.group.classList.add("is-active");
        if (pos) {
          ripplePos = pos;
          this.handTarget.rthumb = { x: pos.x + 22, y: pos.y - 2 };
          this.handTarget.lthumb = { x: pos.x - 22, y: pos.y - 2 };
        }
      } else {
        const isLeft = fCode.startsWith("l");
        const handEl = isLeft ? this.leftHandEl : this.rightHandEl;
        if (handEl && handEl.fingers[fCode]) {
          this.activeFingerIds.add(fCode);
          handEl.fingers[fCode].group.classList.add("is-active");
          if (pos) {
            ripplePos = pos;
            const rest = this.handAnchors.rest[fCode];
            this.handTarget[fCode] = { x: pos.x, y: pos.y };
            // Subtle natural whole-hand shift toward target key
            const shiftKey = isLeft ? "_lShift" : "_rShift";
            this.handTarget[shiftKey] = {
              x: (pos.x - rest.x) * 0.2,
              y: (pos.y - rest.y) * 0.18
            };
          }
        }
      }
    }

    if (shiftObj) {
      const sfCode = shiftObj.data.finger || "lp";
      const sPos = this.getElementCenterRelative(shiftObj.element);
      const isLeftShift = sfCode.startsWith("l");
      const sHandEl = isLeftShift ? this.leftHandEl : this.rightHandEl;
      if (sHandEl && sHandEl.fingers[sfCode]) {
        this.activeFingerIds.add(sfCode);
        sHandEl.fingers[sfCode].group.classList.add("is-active");
        if (sPos) {
          this.handTarget[sfCode] = { x: sPos.x, y: sPos.y };
        }
      }
    }

    // Update target ripple rings
    if (ripplePos && this.rippleInnerEl && this.rippleOuterEl) {
      this.rippleInnerEl.setAttribute("cx", ripplePos.x.toFixed(1));
      this.rippleInnerEl.setAttribute("cy", ripplePos.y.toFixed(1));
      this.rippleInnerEl.style.color = rippleColor;
      this.rippleInnerEl.classList.add("is-visible");

      this.rippleOuterEl.setAttribute("cx", ripplePos.x.toFixed(1));
      this.rippleOuterEl.setAttribute("cy", ripplePos.y.toFixed(1));
      this.rippleOuterEl.style.color = rippleColor;
      this.rippleOuterEl.classList.add("is-visible");
    } else if (this.rippleInnerEl && this.rippleOuterEl) {
      this.rippleInnerEl.classList.remove("is-visible");
      this.rippleOuterEl.classList.remove("is-visible");
    }

    this.startHandAnimation();
  }

  applyHandTargetPositions(targetEl, shiftEl) {
    if (!this.handAnchors) return;
    if (!targetEl) {
      this.updateHandOverlay(null, null);
      return;
    }
    const targetCode = targetEl.dataset.code;
    const shiftCode = shiftEl ? shiftEl.dataset.code : null;
    const targetObj = targetCode ? this.keyElementsMap.get(targetCode) : null;
    const shiftObj = shiftCode ? this.keyElementsMap.get(shiftCode) : null;
    this.updateHandOverlay(targetObj, shiftObj);
  }

  startHandAnimation() {
    if (this.handAnimId) return;
    const step = () => {
      let moving = false;
      const ease = 0.32;

      for (const key of Object.keys(this.handTarget)) {
        const cur = this.handCurrent[key];
        const tgt = this.handTarget[key];
        if (!cur || !tgt) continue;
        const dx = tgt.x - cur.x;
        const dy = tgt.y - cur.y;
        if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
          cur.x += dx * ease;
          cur.y += dy * ease;
          moving = true;
        } else {
          cur.x = tgt.x;
          cur.y = tgt.y;
        }
      }

      this.renderHandsFrame();

      if (moving) {
        this.handAnimId = requestAnimationFrame(step);
      } else {
        this.handAnimId = null;
      }
    };
    this.handAnimId = requestAnimationFrame(step);
  }

  buildFingerPaths(bx, by, tx, ty, halfW, bendSide = 0) {
    const dx = tx - bx;
    const dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const wBase = halfW * 1.16;
    const wMid = halfW * 0.94;
    const wTip = halfW * 0.84;

    // Gentle anatomical bow (thumbs curve inward, fingers have slight natural taper)
    const bow = bendSide * len * 0.08;

    const blx = bx + nx * wBase;
    const bly = by + ny * wBase;
    const brx = bx - nx * wBase;
    const bry = by - ny * wBase;

    // Mid-joint control points (slight knuckle/phalanx taper)
    const m1x = bx + dx * 0.45 + nx * (wMid + bow);
    const m1y = by + dy * 0.45 + ny * (wMid + bow);
    const m2x = bx + dx * 0.45 - nx * (wMid - bow);
    const m2y = by + dy * 0.45 - ny * (wMid - bow);

    // Shoulder near rounded fingertip
    const capOffset = wTip * 1.05;
    const sx = tx - ux * capOffset;
    const sy = ty - uy * capOffset;

    const tlx = sx + nx * wTip;
    const tly = sy + ny * wTip;
    const trx = sx - nx * wTip;
    const try_ = sy - ny * wTip;

    const capCtrlX = tx + ux * (wTip * 0.58);
    const capCtrlY = ty + uy * (wTip * 0.58);

    const fingerD = [
      `M ${blx.toFixed(1)} ${bly.toFixed(1)}`,
      `C ${(bx + dx * 0.22 + nx * (wBase * 0.98 + bow * 0.5)).toFixed(1)} ${(by + dy * 0.22 + ny * (wBase * 0.98 + bow * 0.5)).toFixed(1)}, ${m1x.toFixed(1)} ${m1y.toFixed(1)}, ${tlx.toFixed(1)} ${tly.toFixed(1)}`,
      `Q ${(tlx + ux * wTip * 0.98).toFixed(1)} ${(tly + uy * wTip * 0.98).toFixed(1)} ${capCtrlX.toFixed(1)} ${capCtrlY.toFixed(1)}`,
      `Q ${(trx + ux * wTip * 0.98).toFixed(1)} ${(try_ + uy * wTip * 0.98).toFixed(1)} ${trx.toFixed(1)} ${try_.toFixed(1)}`,
      `C ${m2x.toFixed(1)} ${m2y.toFixed(1)}, ${(bx + dx * 0.22 - nx * (wBase * 0.98 - bow * 0.5)).toFixed(1)} ${(by + dy * 0.22 - ny * (wBase * 0.98 - bow * 0.5)).toFixed(1)}, ${brx.toFixed(1)} ${bry.toFixed(1)}`
    ].join(" ");

    // Delicate fingernail curve inside tip
    const nailBack = wTip * 0.85;
    const nailW = wTip * 0.50;
    const ncx = tx - ux * nailBack;
    const ncy = ty - uy * nailBack;
    const nlx = ncx + nx * nailW;
    const nly = ncy + ny * nailW;
    const nrx = ncx - nx * nailW;
    const nry = ncy - ny * nailW;
    const nailD = `M ${nlx.toFixed(1)} ${nly.toFixed(1)} Q ${(ncx - ux * 2.2).toFixed(1)} ${(ncy - uy * 2.2).toFixed(1)} ${nrx.toFixed(1)} ${nry.toFixed(1)}`;

    return { fingerD, nailD };
  }

  renderHandsFrame() {
    if (!this.handAnchors || !this.leftHandEl || !this.rightHandEl) return;
    const { rest } = this.handAnchors;
    const ls = this.handCurrent._lShift || { x: 0, y: 0 };
    const rs = this.handCurrent._rShift || { x: 0, y: 0 };

    // Position left unified anatomical hand over A-S-D-F (tip of index at (182, 28) -> F key)
    const lSpan = Math.max(100, rest.li.x - rest.lp.x);
    const lScaleX = lSpan / 150;
    const lScaleY = lScaleX * 1.02;
    const lx = rest.li.x - 182 * lScaleX + ls.x * 1.35;
    const ly = rest.li.y - 26 * lScaleY + ls.y * 1.35;
    this.leftHandEl.group.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) scale(${lScaleX.toFixed(3)}, ${lScaleY.toFixed(3)})`;

    // Mirror right unified anatomical hand over J-K-L-; (tip of index at (182, 28) -> J key)
    const rSpan = Math.max(100, rest.rp.x - rest.ri.x);
    const rScaleX = rSpan / 150;
    const rScaleY = rScaleX * 1.02;
    const rx = rest.ri.x + 182 * rScaleX + rs.x * 1.35;
    const ry = rest.ri.y - 26 * rScaleY + rs.y * 1.35;
    this.rightHandEl.group.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px) scale(${-rScaleX.toFixed(3)}, ${rScaleY.toFixed(3)})`;
  }

  /**
   * Backwards-compatible helper called from app.js when clearing finger guide
   */
  updateHandGuide(fingerCode) {
    if (!fingerCode) {
      this.updateHandOverlay(null, null);
    }
  }
}
