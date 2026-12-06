/**
 * Curated Color Themes for shohojtype
 * Default theme ('abyssal-mint') uses an original deep slate & electric mint palette
 * distinct from Monkeytype's default yellow/grey look, plus additional switchable themes.
 */

const THEMES = [
  {
    id: "abyssal-mint",
    name: "Abyssal Mint",
    tag: "Default",
    vars: {
      "--bg-color": "#0d1520",
      "--sub-alt-color": "#14202e",
      "--sub-color": "#52687f",
      "--text-color": "#e6f1ff",
      "--main-color": "#2dd4bf",
      "--caret-color": "#2dd4bf",
      "--error-color": "#fb7185",
      "--error-extra-color": "#be123c",
      "--border-color": "rgba(148, 163, 184, 0.12)"
    }
  },
  {
    id: "royal-amethyst",
    name: "Royal Amethyst",
    tag: "Dark",
    vars: {
      "--bg-color": "#13111c",
      "--sub-alt-color": "#1c1829",
      "--sub-color": "#6c638a",
      "--text-color": "#f3effa",
      "--main-color": "#c084fc",
      "--caret-color": "#f472b6",
      "--error-color": "#fb7185",
      "--error-extra-color": "#9f1239",
      "--border-color": "rgba(192, 132, 252, 0.14)"
    }
  },
  {
    id: "sunset-ember",
    name: "Sunset Ember",
    tag: "Warm",
    vars: {
      "--bg-color": "#181316",
      "--sub-alt-color": "#231c20",
      "--sub-color": "#7c656c",
      "--text-color": "#fdf2f0",
      "--main-color": "#fb923c",
      "--caret-color": "#fb923c",
      "--error-color": "#f43f5e",
      "--error-extra-color": "#9f1239",
      "--border-color": "rgba(251, 146, 60, 0.15)"
    }
  },
  {
    id: "arctic-daylight",
    name: "Arctic Daylight",
    tag: "Light",
    vars: {
      "--bg-color": "#f1f5f9",
      "--sub-alt-color": "#e2e8f0",
      "--sub-color": "#94a3b8",
      "--text-color": "#0f172a",
      "--main-color": "#0284c7",
      "--caret-color": "#0284c7",
      "--error-color": "#e11d48",
      "--error-extra-color": "#9f1239",
      "--border-color": "rgba(15, 23, 42, 0.1)"
    }
  },
  {
    id: "cyber-sakura",
    name: "Cyber Sakura",
    tag: "Neon",
    vars: {
      "--bg-color": "#120e17",
      "--sub-alt-color": "#1d1626",
      "--sub-color": "#745c82",
      "--text-color": "#fae8ff",
      "--main-color": "#f472b6",
      "--caret-color": "#22d3ee",
      "--error-color": "#ef4444",
      "--error-extra-color": "#991b1b",
      "--border-color": "rgba(244, 114, 182, 0.15)"
    }
  },
  {
    id: "forest-jade",
    name: "Forest Jade",
    tag: "Calm",
    vars: {
      "--bg-color": "#0e1713",
      "--sub-alt-color": "#16241e",
      "--sub-color": "#557063",
      "--text-color": "#ecfdf5",
      "--main-color": "#34d399",
      "--caret-color": "#a7f3d0",
      "--error-color": "#f87171",
      "--error-extra-color": "#b91c1c",
      "--border-color": "rgba(52, 211, 153, 0.14)"
    }
  },
  {
    id: "paper-ink",
    name: "Paper & Ink",
    tag: "Light",
    vars: {
      "--bg-color": "#f7f3e9",
      "--sub-alt-color": "#ebe4d4",
      "--sub-color": "#9b927f",
      "--text-color": "#2b2620",
      "--main-color": "#0f766e",
      "--caret-color": "#0f766e",
      "--error-color": "#dc2626",
      "--error-extra-color": "#991b1b",
      "--border-color": "rgba(43, 38, 32, 0.1)"
    }
  },
  {
    id: "cobalt-ice",
    name: "Cobalt Ice",
    tag: "Dark",
    vars: {
      "--bg-color": "#0b1120",
      "--sub-alt-color": "#131c31",
      "--sub-color": "#586b8f",
      "--text-color": "#e2e8f0",
      "--main-color": "#38bdf8",
      "--caret-color": "#38bdf8",
      "--error-color": "#fb7185",
      "--error-extra-color": "#be123c",
      "--border-color": "rgba(56, 189, 248, 0.15)"
    }
  }
];

function applyTheme(themeId) {
  const theme = THEMES.find(t => t.id === themeId) || THEMES[0];
  const root = document.documentElement;
  root.setAttribute("data-theme", theme.id);
  for (const [key, val] of Object.entries(theme.vars)) {
    root.style.setProperty(key, val);
  }
  const nameEl = document.getElementById("footer-theme-name");
  if (nameEl) nameEl.textContent = theme.name;
  return theme;
}

window.ThemeManager = { THEMES, applyTheme };
