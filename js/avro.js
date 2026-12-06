/**
 * Unified Live Bangla Typing Engine (Bijoy 52 & Avro Phonetic)
 * - Full in-browser Bijoy 52 composition (pre-base vowels, o-kar, link vowels, phalas, reph)
 * - Full in-browser Avro Phonetic live conversion from Roman input
 * - Compatible with native OS IMEs (Bijoy Bayanno / Avro Keyboard)
 */

const BIJOY_MAP = {
  "q": "ঙ", "Q": "ং",
  "w": "য", "W": "য়",
  "e": "ড", "E": "ঢ",
  "r": "প", "R": "ফ",
  "t": "ট", "T": "ঠ",
  "y": "চ", "Y": "ছ",
  "u": "জ", "U": "ঝ",
  "i": "হ", "I": "ঞ",
  "o": "গ", "O": "ঘ",
  "p": "ড়", "P": "ঢ়",

  "a": "ৃ", // 'A' is Reph (র্)
  "s": "ু", "S": "ূ",
  "d": "ি", "D": "ী",
  "f": "া", "F": "অ",
  "g": "্", "G": "।",
  "h": "ব", "H": "ভ",
  "j": "ক", "J": "খ",
  "k": "ত", "K": "থ",
  "l": "দ", "L": "ধ",

  "z": "্র", "Z": "্য",
  "x": "ও", "X": "ৌ",
  "c": "ে", "C": "ৈ",
  "v": "র", "V": "ল",
  "b": "ন", "B": "ণ",
  "n": "স", "N": "ষ",
  "m": "ম", "M": "শ",

  "\\": "ৎ", "|": "ঃ",
  "&": "ঁ", "$": "৳",
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯"
};

const BIJOY_LINK_VOWELS = {
  "f": "আ", "d": "ই", "D": "ঈ", "s": "উ", "S": "ঊ",
  "a": "ঋ", "c": "এ", "C": "ঐ", "x": "ও", "X": "ঔ"
};

const BIJOY_PRE_VOWELS = new Set(["ি", "ে", "ৈ"]);
const BANGLA_CONSONANT_RE = /[\u0995-\u09B9\u09DC-\u09DF]/;
const BANGLA_VOWEL_SIGN_RE = /[\u09BE-\u09CC\u09D7]/;

const UNICODE_TO_BIJOY_KEY = {};
for (const [k, v] of Object.entries(BIJOY_MAP)) {
  if (!UNICODE_TO_BIJOY_KEY[v]) UNICODE_TO_BIJOY_KEY[v] = k;
}

const AVRO_CHAR_HINT = {
  "অ": "o", "আ": "a", "ই": "i", "ঈ": "I", "উ": "u", "ঊ": "U",
  "ঋ": "rri", "এ": "e", "ঐ": "oi", "ও": "O", "ঔ": "ou",
  "া": "a", "ি": "i", "ী": "I", "ু": "u", "ূ": "U",
  "ৃ": "rri", "ে": "e", "ৈ": "oi", "ো": "O", "ৌ": "ou",
  "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "Ng",
  "চ": "c", "ছ": "ch", "জ": "j", "ঝ": "jh", "ঞ": "NG",
  "ট": "T", "ঠ": "Th", "ড": "D", "ঢ": "Dh", "ণ": "N",
  "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n",
  "প": "p", "ফ": "f", "ব": "b", "ভ": "v", "ম": "m",
  "য": "z", "র": "r", "ল": "l", "শ": "sh", "ষ": "Sh",
  "স": "s", "হ": "h", "ড়": "R", "ঢ়": "Rh", "য়": "y",
  "ৎ": "t``", "ং": "ng", "ঃ": ":", "ঁ": "^", "।": ".",
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9"
};

const AVRO_RULES = [
  { en: "kkh", type: "c", bn: "ক্ষ" },
  { en: "kSh", type: "c", bn: "ক্ষ" },
  { en: "rri", type: "v", indep: "ঋ", dep: "ৃ" },
  { en: "rrh", type: "c", bn: "ঢ়" },
  { en: "chh", type: "c", bn: "ছ" },
  { en: "cch", type: "c", bn: "চ্ছ" },
  { en: "kh", type: "c", bn: "খ" },
  { en: "gh", type: "c", bn: "ঘ" },
  { en: "Ng", type: "c", bn: "ঙ" },
  { en: "ng", type: "s", bn: "ং" },
  { en: "NG", type: "c", bn: "ঞ" },
  { en: "ch", type: "c", bn: "ছ" },
  { en: "jh", type: "c", bn: "ঝ" },
  { en: "Th", type: "c", bn: "ঠ" },
  { en: "Dh", type: "c", bn: "ঢ" },
  { en: "th", type: "c", bn: "থ" },
  { en: "dh", type: "c", bn: "ধ" },
  { en: "ph", type: "c", bn: "ফ" },
  { en: "bh", type: "c", bn: "ভ" },
  { en: "sh", type: "c", bn: "শ" },
  { en: "Sh", type: "c", bn: "ষ" },
  { en: "Rh", type: "c", bn: "ঢ়" },
  { en: "rr", type: "c", bn: "ড়" },
  { en: "t``", type: "s", bn: "ৎ" },
  { en: "..", type: "s", bn: "." },

  { en: "aa", type: "v", indep: "আ", dep: "া" },
  { en: "ee", type: "v", indep: "ঈ", dep: "ী" },
  { en: "ii", type: "v", indep: "ঈ", dep: "ী" },
  { en: "oo", type: "v", indep: "ঊ", dep: "ূ" },
  { en: "oi", type: "v", indep: "ঐ", dep: "ৈ" },
  { en: "ou", type: "v", indep: "ঔ", dep: "ৌ" },

  { en: "k", type: "c", bn: "ক" },
  { en: "g", type: "c", bn: "গ" },
  { en: "c", type: "c", bn: "চ" },
  { en: "j", type: "c", bn: "জ" },
  { en: "T", type: "c", bn: "ট" },
  { en: "D", type: "c", bn: "ড" },
  { en: "N", type: "c", bn: "ণ" },
  { en: "t", type: "c", bn: "ত" },
  { en: "d", type: "c", bn: "দ" },
  { en: "n", type: "c", bn: "ন" },
  { en: "p", type: "c", bn: "প" },
  { en: "f", type: "c", bn: "ফ" },
  { en: "b", type: "c", bn: "ব" },
  { en: "v", type: "c", bn: "ভ" },
  { en: "m", type: "c", bn: "ম" },
  { en: "z", type: "c", bn: "য" },
  { en: "r", type: "c", bn: "র" },
  { en: "l", type: "c", bn: "ল" },
  { en: "S", type: "c", bn: "শ" },
  { en: "s", type: "c", bn: "স" },
  { en: "h", type: "c", bn: "হ" },
  { en: "R", type: "c", bn: "ড়" },
  { en: "Y", type: "phala", bn: "\u09CD\u09AF" },
  { en: "y", type: "y" },
  { en: "w", type: "w" },

  { en: "o", type: "o" },
  { en: "O", type: "v", indep: "ও", dep: "ো" },
  { en: "a", type: "v", indep: "আ", dep: "া" },
  { en: "i", type: "v", indep: "ই", dep: "ি" },
  { en: "I", type: "v", indep: "ঈ", dep: "ী" },
  { en: "u", type: "v", indep: "উ", dep: "ু" },
  { en: "U", type: "v", indep: "ঊ", dep: "ূ" },
  { en: "e", type: "v", indep: "এ", dep: "ে" },

  { en: ".", type: "s", bn: "।" },
  { en: ":", type: "s", bn: "ঃ" },
  { en: "^", type: "s", bn: "ঁ" },
  { en: "0", type: "s", bn: "০" }, { en: "1", type: "s", bn: "১" },
  { en: "2", type: "s", bn: "২" }, { en: "3", type: "s", bn: "৩" },
  { en: "4", type: "s", bn: "৪" }, { en: "5", type: "s", bn: "৫" },
  { en: "6", type: "s", bn: "৬" }, { en: "7", type: "s", bn: "৭" },
  { en: "8", type: "s", bn: "৮" }, { en: "9", type: "s", bn: "৯" }
];

class BanglaComposer {
  constructor() {
    this.reset();
  }

  reset() {
    this.bijoyPreVowel = "";
    this.avroRomanBuffer = "";
  }

  applyBijoyKey(currentText, keyChar, targetWord = "") {
    // 1. Reph (Shift + A): insert 'র্' before trailing consonant cluster
    if (keyChar === "A") {
      this.bijoyPreVowel = "";
      const chars = Array.from(currentText);
      let idx = chars.length - 1;
      while (idx >= 0 && BANGLA_VOWEL_SIGN_RE.test(chars[idx])) {
        idx--;
      }
      if (idx >= 0 && BANGLA_CONSONANT_RE.test(chars[idx])) {
        idx--;
        while (idx >= 1 && chars[idx] === "\u09CD" && BANGLA_CONSONANT_RE.test(chars[idx - 1])) {
          idx -= 2;
        }
        chars.splice(idx + 1, 0, "র", "\u09CD");
        return chars.join("");
      }
      return currentText + "র\u09CD";
    }

    // 2. Link ('g') followed by vowel key -> independent Bangla vowel
    if (currentText.endsWith("\u09CD") && BIJOY_LINK_VOWELS[keyChar]) {
      this.bijoyPreVowel = "";
      return currentText.slice(0, -1) + BIJOY_LINK_VOWELS[keyChar];
    }

    const mapped = BIJOY_MAP[keyChar];
    if (!mapped) {
      return currentText + keyChar;
    }

    // 3. 'ে' + 'া' => 'ো', 'ে' + 'ৌ' => 'ৌ'
    if (currentText.endsWith("\u09C7") && mapped === "া") {
      return currentText.slice(0, -1) + "\u09CB";
    }
    if (currentText.endsWith("\u09C7") && mapped === "ৌ") {
      return currentText.slice(0, -1) + "\u09CC";
    }

    // Also allow buffered 'ে' + 'া' after consonant -> 'ো'
    if (this.bijoyPreVowel === "\u09C7" && mapped === "া" && currentText.length > 0 && BANGLA_CONSONANT_RE.test(currentText[currentText.length - 1])) {
      this.bijoyPreVowel = "";
      return currentText + "\u09CB";
    }

    // 4. Pre-base vowel sign ('ি', 'ে', 'ৈ')
    if (BIJOY_PRE_VOWELS.has(mapped)) {
      const endsWithConsonant = currentText.length > 0 && BANGLA_CONSONANT_RE.test(currentText[currentText.length - 1]);
      const matchesTargetDirectly = targetWord && (
        targetWord.startsWith(currentText + mapped) ||
        (mapped === "\u09C7" && (targetWord.startsWith(currentText + "\u09CB") || targetWord.startsWith(currentText + "\u09CC")))
      );
      if (endsWithConsonant && matchesTargetDirectly) {
        this.bijoyPreVowel = "";
        return currentText + mapped;
      }
      this.bijoyPreVowel = mapped;
      return currentText;
    }

    // 5. Attach pending pre-base vowel after consonant
    if (this.bijoyPreVowel && BANGLA_CONSONANT_RE.test(mapped)) {
      const pv = this.bijoyPreVowel;
      this.bijoyPreVowel = "";
      return currentText + mapped + pv;
    }

    // 6. Conjuncts / phalas inserted after vowel sign
    if (
      (mapped === "\u09CD" || mapped === "্র" || mapped === "্য") &&
      currentText.length >= 2 &&
      BANGLA_VOWEL_SIGN_RE.test(currentText[currentText.length - 1])
    ) {
      const lastVowel = currentText[currentText.length - 1];
      const basePart = currentText.slice(0, -1);
      if (BANGLA_CONSONANT_RE.test(basePart[basePart.length - 1])) {
        if (mapped === "\u09CD") {
          this.bijoyPreVowel = lastVowel;
          return basePart + "\u09CD";
        }
        return basePart + mapped + lastVowel;
      }
    }

    // 7. Re-attach held pre-vowel after conjunct second consonant
    if (this.bijoyPreVowel && currentText.endsWith("\u09CD") && BANGLA_CONSONANT_RE.test(mapped)) {
      const pv = this.bijoyPreVowel;
      this.bijoyPreVowel = "";
      return currentText + mapped + pv;
    }

    return currentText + mapped;
  }

  applyBijoyBackspace(currentText) {
    if (this.bijoyPreVowel) {
      this.bijoyPreVowel = "";
      return currentText;
    }
    const chars = Array.from(currentText);
    chars.pop();
    return chars.join("");
  }

  convertAvroWord(roman) {
    if (!roman) return "";

    let out = "";
    let i = 0;
    let prevType = "none";

    while (i < roman.length) {
      let matched = null;
      for (const rule of AVRO_RULES) {
        if (roman.startsWith(rule.en, i)) {
          matched = rule;
          break;
        }
      }

      if (!matched) {
        out += roman[i];
        prevType = "s";
        i++;
        continue;
      }

      if (matched.type === "c") {
        if (prevType === "c") {
          out += "\u09CD";
        }
        out += matched.bn;
        prevType = "c";
      } else if (matched.type === "phala") {
        out += matched.bn;
        prevType = "c";
      } else if (matched.type === "y") {
        if (prevType === "c") {
          out += "\u09CD\u09AF";
          prevType = "c";
        } else {
          out += "য়";
          prevType = "c";
        }
      } else if (matched.type === "w") {
        if (prevType === "c") {
          out += "\u09CD\u09AC";
          prevType = "c";
        } else {
          out += "ও";
          prevType = "v";
        }
      } else if (matched.type === "o") {
        if (prevType === "c") {
          prevType = "o";
        } else if (prevType === "v" || prevType === "o") {
          out += "ও";
          prevType = "v";
        } else {
          out += "অ";
          prevType = "v";
        }
      } else if (matched.type === "v") {
        out += prevType === "c" ? matched.dep : matched.indep;
        prevType = "v";
      } else if (matched.type === "s") {
        out += matched.bn;
        prevType = "s";
      }

      i += matched.en.length;
    }

    return out;
  }

  findKeyForChar(char, mode = "bijoy") {
    if (!char) return null;

    if (mode === "bijoy") {
      if (char === "র্" || char === "\u09B0\u09CD") {
        return { key: "A", needsShift: true };
      }
      if (char === "্র") {
        return { key: "z", needsShift: false };
      }
      if (char === "্য") {
        return { key: "Z", needsShift: true };
      }
      if (char === "ো") {
        return { key: "c", needsShift: false, comboDisplay: "C + F (ো)" };
      }
      for (const [k, v] of Object.entries(BIJOY_LINK_VOWELS)) {
        if (v === char && char !== "ও") {
          const kLabel = k !== k.toLowerCase() ? `Shift+${k.toUpperCase()}` : k.toUpperCase();
          return { key: "g", needsShift: false, comboDisplay: `G + ${kLabel} (${char})` };
        }
      }
      const key = UNICODE_TO_BIJOY_KEY[char];
      if (key) {
        return { key, needsShift: key !== key.toLowerCase() && /^[A-Z|&~!$%^*()_+{}:"<>?]$/.test(key) };
      }
    } else if (mode === "avro") {
      if (char === "\u09CD") return null;
      const seq = AVRO_CHAR_HINT[char];
      if (seq) {
        const firstKey = seq[0];
        return {
          key: firstKey,
          needsShift: firstKey !== firstKey.toLowerCase() && /^[A-Z]$/.test(firstKey),
          comboDisplay: seq.length > 1 ? `${seq} (${char})` : null
        };
      }
    }
    return null;
  }
}

window.BanglaHelper = new BanglaComposer();
