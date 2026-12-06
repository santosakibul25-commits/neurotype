/**
 * Realistic 3D Sprite & Cinematic Scene Compositor for novatype
 * Powered by UE5-style 3D transparent character/vehicle cutouts & atmospheric 3D backdrops:
 *  1. knockback - Fighter Duel (Human vs Aggressive Challenger in Twilight Dojo)
 *  2. meteor    - Cliff Train Rescue (Express Locomotive climbing up mountain chasm rails)
 *  3. sprint    - Dragon Chase Escape (Adventurer sprinting away from Giant Winged Dragon)
 *  4. boss      - Final Boss: Dragon Slayer Showdown (Hero vs Towering Citadel Dragon)
 */

(function () {
  "use strict";

  function parseColorRgb(str, fallback = [45, 212, 191]) {
    if (!str || typeof str !== "string") return fallback;
    const s = str.trim();
    if (s.startsWith("#")) {
      let hex = s.slice(1);
      if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
      if (hex.length >= 6) {
        const n = parseInt(hex.slice(0, 6), 16);
        if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    }
    const m = s.match(/rgba?\s*\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
    return fallback;
  }

  class TypingMiniGame {
    constructor(canvasId, callbacks) {
      this.canvas = document.getElementById(canvasId);
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.onWin = callbacks.onWin;
      this.onLose = callbacks.onLose;
      this.onTargetChange = callbacks.onTargetChange;
      this.onHudUpdate = callbacks.onHudUpdate;
      this.onHitSound = callbacks.onHitSound;
      this.onDamageSound = callbacks.onDamageSound;

      this.rafId = null;
      this.lastTs = 0;
      this.running = false;
      this.active = false;
      this.clock = 0;
      this.idleTime = 0;

      this.gameType = "knockback";
      this.language = "english";
      this.pool = [];
      this.currentWord = "";
      this.typedPrefix = "";
      this.wordsCleared = 0;
      this.goalWords = 15;
      this.lives = 3;
      this.maxLives = 3;
      this.combo = 0;

      // Mode 1: Fighter Duel
      this.heroX = 0.25;
      this.enemyX = 0.63;
      this.enemyVel = 0;
      this.heroAnim = "stance";
      this.heroAnimTimer = 0;
      this.enemyAnim = "stalk";
      this.enemyAnimTimer = 0;
      this.heroLungePx = 0;
      this.enemyLungePx = 0;
      this.attackCooldown = 0.6;

      // Mode 2: Cliffside Train Rescue
      this.trainPos = 0.34;
      this.trainVel = 0;
      this.wheelPhase = 0;
      this.steamPuffs = [];
      this.steamTimer = 0;

      // Mode 3: Dragon Chase Escape
      this.escapeProgress = 0.08;
      this.dragonGap = 0.56;
      this.runCycle = 0;
      this.runSpeedBoost = 0;
      this.scrollX = 0;
      this.fireEmbers = [];

      // Mode 4: Dragon Boss Showdown
      this.bossHp = 100;
      this.dragonRecoil = 0;
      this.bossFireCooldown = 2.6;
      this.fireballs = [];
      this.bladeCharge = 0;

      // Classic Snake Arcade state
      this.snakeBody = [
        { x: 0.28, y: 0.52 },
        { x: 0.24, y: 0.52 },
        { x: 0.20, y: 0.52 },
        { x: 0.16, y: 0.52 }
      ];
      this.applePos = { x: 0.68, y: 0.48 };
      this.snakeAngle = 0;

      // Fire Rescue Blaster state
      this.fireTargets = [
        { x: 0.68, y: 0.62, size: 1.0 },
        { x: 0.78, y: 0.46, size: 0.9 }
      ];
      this.waterSpray = 0;

      // 3D Cube Dash state
      this.cubeX = 0.24;
      this.cubeY = 0;
      this.cubeVy = 0;
      this.cubeRot = 0;
      this.cubeScroll = 0;
      this.cubeSpikes = [0.58, 0.84];

      // Shared FX
      this.slashes = [];
      this.rings = [];
      this.particles = [];
      this.floatingText = null;
      this.shakeTime = 0;
      this.flashTime = 0;

      this.assets = this.preloadAssets();
    }

    preloadAssets() {
      const manifest = {
        bgDojo: "assets/bg_dojo.jpg?v=8.0",
        bgCanyon: "assets/bg_canyon.jpg?v=8.0",
        bgRoad: "assets/bg_road.jpg?v=8.0",
        bgBridge: "assets/bg_bridge.jpg?v=8.0",
        bgSnake: "assets/bg_snake.jpg?v=10.8",
        bgFire: "assets/bg_fire.jpg?v=10.8",
        bgCube: "assets/bg_cube.jpg?v=10.8",
        heroFighter: "assets/hero_fighter.png?v=8.0",
        rivalFighter: "assets/rival_fighter.png?v=8.0",
        train: "assets/train.png?v=8.0",
        runner: "assets/runner.png?v=8.0",
        dragon: "assets/dragon.png?v=8.0"
      };
      const out = {};
      Object.entries(manifest).forEach(([key, src]) => {
        const img = new Image();
        img.onload = () => {
          if (key === "dragon") {
            out.dragonClean = this.cleanWhiteArtifact(img);
          }
        };
        img.src = src;
        out[key] = img;
      });
      return out;
    }

    cleanWhiteArtifact(img) {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) return img;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const data = g.getImageData(0, 0, w, h);
        const d = data.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], gr = d[i + 1], b = d[i + 2], a = d[i + 3];
          if (a > 160 && r > 228 && gr > 228 && b > 228 && Math.max(r, gr, b) - Math.min(r, gr, b) < 22) {
            d[i + 3] = 0;
          }
        }
        g.putImageData(data, 0, 0);
        return c;
      } catch (e) {
        return img;
      }
    }

    isReady(img) {
      if (!img) return false;
      if (img instanceof HTMLCanvasElement) return img.width > 0 && img.height > 0;
      return img.complete && img.naturalWidth > 0;
    }

    getThemePalette() {
      const cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue("--bg-color").trim() || "#0d1520";
      const surface = cs.getPropertyValue("--sub-alt-color").trim() || "#14202e";
      const main = cs.getPropertyValue("--main-color").trim() || "#2dd4bf";
      const err = cs.getPropertyValue("--error-color").trim() || "#fb7185";
      return {
        bg, surface, main, err,
        mainRgb: parseColorRgb(main, [45, 212, 191]),
        errRgb: parseColorRgb(err, [251, 113, 133])
      };
    }

    start(config) {
      this.stop();
      if (!this.canvas || !this.ctx) return;

      this.gameType = config.gameType || "knockback";
      this.scene = config.scene || "dojo";
      this.language = config.language || "english";
      this.pool = Array.isArray(config.words) && config.words.length ? [...config.words] : ["type", "fast"];
      this.goalWords = config.goalWords || 15;
      this.wordsCleared = 0;
      this.lives = 3;
      this.maxLives = 3;
      this.combo = 0;
      this.typedPrefix = "";
      this._lastErrLen = 0;
      this._lastLifeLostAt = 0;
      this.active = false;
      this.running = true;
      this.clock = 0;
      this.idleTime = 0;

      this.heroX = 0.34;
      this.enemyX = 0.58;
      this.enemyVel = 0;
      this.heroAnim = "stance";
      this.heroAnimTimer = 0;
      this.enemyAnim = "stalk";
      this.enemyAnimTimer = 0;
      this.heroLungePx = 0;
      this.enemyLungePx = 0;
      this.attackCooldown = 0.6;

      this.trainPos = 0.34;
      this.trainVel = 0;
      this.wheelPhase = 0;
      this.steamPuffs = [];
      this.steamTimer = 0;

      this.escapeProgress = 0.08;
      this.dragonGap = 0.56;
      this.runCycle = 0;
      this.runSpeedBoost = 0;
      this.scrollX = 0;
      this.fireEmbers = [];

      this.bossHp = 100;
      this.dragonRecoil = 0;
      this.bossFireCooldown = 2.6;
      this.fireballs = [];
      this.bladeCharge = 0;

      // Classic Snake Arcade state
      this.snakeBody = [
        { x: 0.28, y: 0.52 },
        { x: 0.24, y: 0.52 },
        { x: 0.20, y: 0.52 },
        { x: 0.16, y: 0.52 }
      ];
      this.applePos = { x: 0.68, y: 0.48 };
      this.snakeAngle = 0;

      // Fire Rescue Blaster state
      this.fireTargets = [
        { x: 0.68, y: 0.62, size: 1.0 },
        { x: 0.78, y: 0.46, size: 0.9 }
      ];
      this.waterSpray = 0;

      // 3D Cube Dash state
      this.cubeX = 0.24;
      this.cubeY = 0;
      this.cubeVy = 0;
      this.cubeRot = 0;
      this.cubeScroll = 0;
      this.cubeSpikes = [0.58, 0.84];

      this.slashes = [];
      this.rings = [];
      this.particles = [];
      this.floatingText = null;
      this.shakeTime = 0;
      this.flashTime = 0;

      this.currentWord = this.pickNextWord();
      if (this.onTargetChange) this.onTargetChange(this.currentWord);
      this.emitHud();

      this.resizeCanvas();
      this.lastTs = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    activate() {
      this.active = true;
      this.idleTime = 0;
    }

    emitHud() {
      if (!this.onHudUpdate) return;
      const isBn = this.language === "bangla";
      const labels = isBn ? {
        snake: "স্নেক গেম",
        fire: "ফায়ার রেসকিউ",
        cube: "কিউব ড্যাশ",
        knockback: "ফাইট যুদ্ধ",
        meteor: "ট্রেন উদ্ধার",
        sprint: "ড্রাগন তাড়া",
        boss: "ড্রাগন বস"
      } : {
        snake: "SNAKE ARCADE",
        fire: "FIRE RESCUE",
        cube: "CUBE DASH",
        knockback: "FIGHTER DUEL",
        meteor: "TRAIN RESCUE",
        sprint: "DRAGON CHASE",
        boss: "DRAGON BOSS"
      };

      let pct = (this.wordsCleared / Math.max(1, this.goalWords)) * 100;
      let meterText = `${this.wordsCleared} / ${this.goalWords}`;
      if (this.gameType === "snake") {
        meterText = isBn ? `${this.wordsCleared}/${this.goalWords} আপেল` : `${this.wordsCleared}/${this.goalWords} apples`;
      } else if (this.gameType === "fire") {
        meterText = isBn ? `${this.wordsCleared}/${this.goalWords} আগুন` : `${this.wordsCleared}/${this.goalWords} fires`;
      } else if (this.gameType === "cube") {
        meterText = isBn ? `${this.wordsCleared}/${this.goalWords} জাম্প` : `${this.wordsCleared}/${this.goalWords} jumps`;
      } else if (this.gameType === "meteor") {
        pct = Math.round(Math.max(0, Math.min(1, this.trainPos)) * 100);
        meterText = isBn ? `${pct}% উপরে` : `${pct}% safe`;
      } else if (this.gameType === "sprint") {
        pct = Math.round(Math.max(0, Math.min(1, this.escapeProgress)) * 100);
        meterText = isBn ? `${pct}% গেট` : `${pct}% gate`;
      } else if (this.gameType === "boss") {
        pct = 100 - this.bossHp;
        meterText = `${this.bossHp}% hp`;
      }

      const gapPct = Math.round((this.dragonGap - 0.25) * 100);

      this.onHudUpdate({
        gameType: this.gameType,
        lives: this.lives,
        maxLives: this.maxLives,
        cleared: this.wordsCleared,
        goal: this.goalWords,
        pct: Math.max(0, Math.min(100, pct)),
        meterText,
        combo: this.combo,
        modeLabel: labels[this.gameType] || "GAME",
        hideLives: false,
        showDragonGap: this.gameType === "sprint",
        raceGapPct: gapPct,
        language: this.language
      });
    }

    resizeCanvas() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(520, rect.width || 920);
      const h = Math.max(185, rect.height || 204);
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
    }

    pickNextWord(exclude = "") {
      if (this.pool.length === 1) return this.pool[0];
      let w = this.pool[Math.floor(Math.random() * this.pool.length)];
      let guard = 0;
      while (w === exclude && guard < 8) {
        w = this.pool[Math.floor(Math.random() * this.pool.length)];
        guard++;
      }
      return w;
    }

    spawnSparks(px, py, color, count = 14) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 175;
        this.particles.push({
          x: px, y: py,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          gravity: 260,
          life: 0.34 + Math.random() * 0.30,
          maxLife: 0.64,
          color,
          size: 2.5 + Math.random() * 4
        });
      }
    }

    loseOneLife(w, h, pal) {
      const now = performance.now();
      if (now - (this._lastLifeLostAt || 0) < 900) {
        return false;
      }
      this._lastLifeLostAt = now;
      this.lives = Math.max(0, this.lives - 1);
      this.combo = 0;
      this.shakeTime = 0.24;
      this.floatingText = {
        text: this.language === "bangla" ? "-১ লাইফ!" : "-1 LIFE!",
        x: w * 0.5, y: h * 0.36, life: 0.65, color: pal.err
      };
      this.emitHud();
      if (this.onDamageSound) this.onDamageSound();
      if (this.lives <= 0) {
        this.stop();
        const msg = this.language === "bangla"
          ? "৩টি লাইফ শেষ হয়ে গেছে! গেম ওভার — আবার চেষ্টা করুন।"
          : "Out of all 3 lives! Game Over — try again.";
        if (this.onLose) this.onLose(msg);
        return true;
      }
      return false;
    }

    onKeyProgress(typed, isValid) {
      if (!this.running) return;
      this.typedPrefix = typed || "";
      const w = this.viewW || 920;
      const h = this.viewH || 204;
      const pal = this.getThemePalette();

      if (!isValid && typed.length > 0) {
        this.bladeCharge = 0;
        if (typed.length > (this._lastErrLen || 0)) {
          this._lastErrLen = typed.length;
          this.loseOneLife(w, h, pal);
        }
        return;
      }
      this._lastErrLen = 0;

      if (typed.length > 0) {
        this.idleTime = 0;
        this.bladeCharge = Math.min(1, typed.length / Math.max(1, this.currentWord.length));

        if (this.gameType === "snake") {
          const head = this.snakeBody[0];
          head.x += (this.applePos.x - head.x) * 0.14;
          head.y += (this.applePos.y - head.y) * 0.14;
          this.snakeAngle = Math.atan2(this.applePos.y - head.y, this.applePos.x - head.x);
        } else if (this.gameType === "fire") {
          this.waterSpray = Math.min(1.0, this.waterSpray + 0.5);
        } else if (this.gameType === "cube") {
          this.cubeScroll += 8;
        } else if (this.gameType === "knockback") {
          this.heroAnim = "jab";
          this.heroAnimTimer = 0.22;
          const distPx = Math.max(24, (this.enemyX - this.heroX) * w - 68);
          this.heroLungePx = Math.min(distPx, Math.max(24, distPx * 0.72));
          this.enemyX = Math.min(0.84, this.enemyX + 0.006);
          const punchX = w * this.heroX + this.heroLungePx + 42;
          this.slashes.push({
            x0: w * this.heroX + 34, y0: h * 0.48,
            x1: punchX, y1: h * 0.46,
            life: 0.12, color: pal.main
          });
          this.spawnSparks(punchX, h * 0.46, "#fbbf24", 6);
        } else if (this.gameType === "meteor") {
          this.trainPos = Math.min(0.90, this.trainPos + 0.007);
          this.trainVel = Math.max(0.03, this.trainVel + 0.018);
          this.emitTrainSteam(w, h, 3, true);
          this.emitHud();
        } else if (this.gameType === "sprint") {
          this.runSpeedBoost = Math.min(1.4, this.runSpeedBoost + 0.36);
          this.dragonGap = Math.min(0.95, this.dragonGap + 0.022);
          this.escapeProgress = Math.min(0.94, this.escapeProgress + 0.004);
          const runnerX = w * (0.48 + this.dragonGap * 0.24);
          this.spawnSparks(runnerX - 24, h * 0.80, "#eab308", 5);
          this.emitHud();
        } else if (this.gameType === "boss") {
          this.heroAnim = "jab";
          this.heroAnimTimer = 0.18;
          this.heroLungePx = 14;
          this.spawnSparks(w * 0.28, h * 0.50, pal.main, 5);
        }
      }
    }

    onWordTyped(correct) {
      if (!this.running) return;
      this.active = true;
      this.idleTime = 0;
      this.typedPrefix = "";
      this.bladeCharge = 0;
      const w = this.viewW || 920;
      const h = this.viewH || 204;
      const pal = this.getThemePalette();

      if (!correct) {
        if (this.gameType === "knockback") {
          this.enemyX = Math.max(this.heroX + 0.09, this.enemyX - 0.045);
        } else if (this.gameType === "meteor") {
          this.trainPos = Math.max(0.06, this.trainPos - 0.035);
        } else if (this.gameType === "sprint") {
          this.dragonGap = Math.max(0.04, this.dragonGap - 0.07);
        }
        this.loseOneLife(w, h, pal);
        return;
      }

      this.wordsCleared++;
      this.combo++;
      if (this.onHitSound) this.onHitSound();

      if (this.gameType === "snake") {
        const ax = w * this.applePos.x;
        const ay = h * this.applePos.y;
        this.snakeBody[0].x = this.applePos.x;
        this.snakeBody[0].y = this.applePos.y;
        const tail = this.snakeBody[this.snakeBody.length - 1];
        this.snakeBody.push({ x: tail.x, y: tail.y });
        this.spawnSparks(ax, ay, "#ef4444", 18);
        this.floatingText = { text: this.combo >= 3 ? `YUM x${this.combo}!` : "+1 LENGTH!", x: ax, y: ay - 22, life: 0.55, color: "#4ade80" };
        this.applePos = { x: 0.25 + Math.random() * 0.62, y: 0.24 + Math.random() * 0.52 };
        if (this.wordsCleared >= this.goalWords) {
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "fire") {
        const ft = this.fireTargets[0];
        const fx = w * ft.x;
        const fy = h * ft.y;
        this.waterSpray = 1.0;
        this.spawnSparks(fx, fy, "#bae6fd", 20);
        this.floatingText = { text: this.combo >= 3 ? `EXTINGUISHED x${this.combo}!` : "FIRE OUT!", x: fx, y: fy - 28, life: 0.6, color: "#7dd3fc" };
        ft.x = 0.52 + Math.random() * 0.34;
        ft.y = 0.34 + Math.random() * 0.38;
        if (this.wordsCleared >= this.goalWords) {
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "cube") {
        this.cubeVy = 320;
        this.cubeRot += Math.PI * 0.5;
        this.spawnSparks(w * this.cubeX, h * 0.72, "#38bdf8", 16);
        this.floatingText = { text: this.combo >= 3 ? `DASH x${this.combo}!` : "CLEAR!", x: w * this.cubeX + 20, y: h * 0.42, life: 0.55, color: "#a5f3fc" };
        if (this.wordsCleared >= this.goalWords) {
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "knockback") {
        this.heroAnim = "power";
        this.heroAnimTimer = 0.36;
        const contactLunge = Math.max(38, (this.enemyX - this.heroX) * w - 62);
        this.heroLungePx = contactLunge;
        this.enemyAnim = "hurt";
        this.enemyAnimTimer = 0.36;
        this.enemyVel = 0.28;
        this.flashTime = 0.16;
        const hitX = w * this.enemyX;
        const hitY = h * 0.49;
        this.slashes.push({ x0: w * this.heroX + contactLunge + 10, y0: hitY, x1: hitX - 6, y1: hitY - 4, life: 0.22, color: "#facc15" });
        this.rings.push({ x: hitX, y: h * 0.84, r: 10, maxR: 62, life: 0.34, color: "#fbbf24" });
        this.spawnSparks(hitX - 12, hitY, "#fde047", 22);
        this.floatingText = {
          text: this.combo >= 3 ? `KO STRIKE x${this.combo}!` : "POW!",
          x: hitX, y: hitY - 52, life: 0.62, color: "#fde047"
        };

        if (this.wordsCleared < this.goalWords) {
          this.enemyX = Math.min(0.84, this.enemyX);
        }
        if (this.wordsCleared >= this.goalWords) {
          this.enemyX = 0.89;
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "meteor") {
        this.trainVel = 0.14;
        const cap = this.wordsCleared >= this.goalWords ? 0.96 : 0.90;
        this.trainPos = Math.min(cap, this.trainPos + Math.max(0.035, 0.58 / this.goalWords));
        this.emitTrainSteam(w, h, 8, true);
        const tp = this.getTrainPoint(w, h, this.trainPos);
        this.rings.push({ x: tp.x, y: tp.y, r: 10, maxR: 54, life: 0.34, color: pal.main });
        this.floatingText = {
          text: this.language === "bangla" ? "উপরে উঠছে!" : "FULL STEAM!",
          x: tp.x, y: tp.y - 46, life: 0.6, color: pal.main
        };

        if (this.wordsCleared >= this.goalWords) {
          this.trainPos = 0.96;
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "sprint") {
        this.runSpeedBoost = 1.6;
        this.dragonGap = Math.min(0.96, this.dragonGap + 0.15);
        const cap = this.wordsCleared >= this.goalWords ? 1.0 : 0.95;
        this.escapeProgress = Math.min(cap, this.escapeProgress + 0.86 / this.goalWords);
        const runnerScreenX = w * (0.48 + this.dragonGap * 0.24);
        this.spawnSparks(runnerScreenX, h * 0.78, "#fef08a", 16);
        this.rings.push({ x: runnerScreenX, y: h * 0.84, r: 8, maxR: 50, life: 0.32, color: pal.main });
        this.floatingText = {
          text: this.language === "bangla" ? `দ্রুত দৌড় x${this.combo}!` : `SPRINT x${this.combo}!`,
          x: runnerScreenX, y: h * 0.42, life: 0.56, color: pal.main
        };

        if (this.wordsCleared >= this.goalWords) {
          this.escapeProgress = 1.0;
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      } else if (this.gameType === "boss") {
        this.heroAnim = "power";
        this.heroAnimTimer = 0.35;
        this.heroLungePx = 38;
        this.dragonRecoil = 1.0;
        this.flashTime = 0.18;
        const dmg = Math.ceil(100 / this.goalWords);
        this.bossHp = Math.max(0, this.bossHp - dmg);
        const bossX = w * 0.72;
        const bossY = h * 0.48;
        this.slashes.push({ x0: w * 0.27, y0: h * 0.54, x1: bossX - 28, y1: bossY, life: 0.24, color: pal.main });
        this.rings.push({ x: bossX - 24, y: bossY, r: 10, maxR: 56, life: 0.34, color: pal.main, isVertical: true });
        this.spawnSparks(bossX - 24, bossY, "#fb923c", 26);
        this.floatingText = { text: `-${dmg}% DRAGON HP`, x: bossX - 10, y: bossY - 52, life: 0.68, color: pal.main };

        if (this.bossHp <= 0 || this.wordsCleared >= this.goalWords) {
          this.bossHp = 0;
          this.emitHud();
          this.stop();
          if (this.onWin) this.onWin();
          return;
        }
        this.currentWord = this.pickNextWord(this.currentWord);
      }

      this.emitHud();
      if (this.onTargetChange) this.onTargetChange(this.currentWord);
    }

    getTrainPoint(w, h, t) {
      const p0x = w * 0.16, p0y = h * 0.86;
      const p1x = w * 0.85, p1y = h * 0.25;
      return {
        x: p0x + (p1x - p0x) * t,
        y: p0y + (p1y - p0y) * t,
        ang: Math.atan2(p1y - p0y, p1x - p0x)
      };
    }

    emitTrainSteam(w, h, count = 1, bright = false) {
      const tp = this.getTrainPoint(w, h, this.trainPos);
      const localX = 42;
      const localY = -56;
      const sx = tp.x + Math.cos(tp.ang) * localX - Math.sin(tp.ang) * localY;
      const sy = tp.y + Math.sin(tp.ang) * localX + Math.cos(tp.ang) * localY;
      for (let i = 0; i < count; i++) {
        this.steamPuffs.push({
          x: sx,
          y: sy,
          vx: -32 - Math.random() * 24,
          vy: -32 - Math.random() * 22,
          r: 6 + Math.random() * 5,
          life: 0.85 + Math.random() * 0.45,
          maxLife: 1.3,
          bright
        });
      }
    }

    update(dt) {
      const w = this.viewW || 920;
      const h = this.viewH || 204;
      const pal = this.getThemePalette();

      this.clock += dt;
      this.idleTime += dt;
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.flashTime > 0) this.flashTime = Math.max(0, this.flashTime - dt);
      if (this.heroLungePx > 0) this.heroLungePx = Math.max(0, this.heroLungePx - dt * 160);
      if (this.enemyLungePx > 0) this.enemyLungePx = Math.max(0, this.enemyLungePx - dt * 150);
      if (this.heroAnimTimer > 0 && (this.heroAnimTimer -= dt) <= 0) this.heroAnim = "stance";
      if (this.enemyAnimTimer > 0 && (this.enemyAnimTimer -= dt) <= 0) this.enemyAnim = "stalk";
      if (this.dragonRecoil > 0) this.dragonRecoil = Math.max(0, this.dragonRecoil - dt * 3.5);
      if (this.runSpeedBoost > 0) this.runSpeedBoost = Math.max(0, this.runSpeedBoost - dt * 2.2);
      if (this.floatingText && (this.floatingText.life -= dt) <= 0) this.floatingText = null;

      if (this.enemyVel > 0) {
        this.enemyX = Math.min(0.89, this.enemyX + this.enemyVel * dt);
        this.enemyVel = Math.max(0, this.enemyVel - 2.2 * dt);
      }

      this.slashes = this.slashes.filter(s => (s.life -= dt) > 0);
      this.rings = this.rings.filter(r => {
        r.life -= dt;
        r.r += (r.maxR - r.r) * Math.min(1, dt * 10);
        return r.life > 0;
      });
      this.particles = this.particles.filter(p => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        return p.life > 0;
      });
      this.steamPuffs = this.steamPuffs.filter(s => {
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += dt * 12;
        return s.life > 0;
      });
      this.fireEmbers = this.fireEmbers.filter(e => {
        e.life -= dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        return e.life > 0;
      });

      if (this.gameType === "meteor") {
        this.steamTimer -= dt;
        if (this.steamTimer <= 0) {
          this.emitTrainSteam(w, h, 1, false);
          this.steamTimer = 0.22;
        }
        if (this.trainVel > 0) {
          this.trainPos = Math.min(0.96, this.trainPos + this.trainVel * dt);
          this.trainVel = Math.max(0, this.trainVel - 0.55 * dt);
        }
        this.wheelPhase += (this.trainVel > 0.02 ? 12 : -3) * dt;
      } else if (this.gameType === "sprint") {
        const pace = (this.active ? 1.0 : 0.45) + this.runSpeedBoost;
        this.runCycle += dt * 10 * pace;
        this.scrollX += dt * 210 * pace;
        if (Math.random() < 0.45) {
          const runnerX = w * (0.48 + this.dragonGap * 0.24);
          const dragonX = Math.max(105, runnerX - (86 + this.dragonGap * w * 0.29));
          this.fireEmbers.push({
            x: dragonX + 82,
            y: h * 0.49 + (Math.random() - 0.5) * 14,
            vx: 145 + Math.random() * 95,
            vy: (Math.random() - 0.5) * 28,
            life: 0.26 + Math.random() * 0.24,
            maxLife: 0.5,
            size: 3 + Math.random() * 4.5
          });
        }
      }

      if (!this.active) return;

      if (this.gameType === "snake") {
        // Smooth slithering orbit/glide toward a safe distance from the apple until word is completed
        const head = this.snakeBody[0];
        const dx = this.applePos.x - head.x;
        const dy = this.applePos.y - head.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        this.snakeAngle = Math.atan2(dy, dx);
        if (dist > 0.14) {
          const step = Math.min(dist - 0.14, dt * 0.18);
          head.x += (dx / dist) * step;
          head.y += (dy / dist) * step + Math.sin(this.clock * 6) * 0.0015;
        } else {
          // Gentle coiled hover ready to strike
          head.y += Math.sin(this.clock * 5) * 0.0012;
        }
        for (let i = 1; i < this.snakeBody.length; i++) {
          const prev = this.snakeBody[i - 1];
          const cur = this.snakeBody[i];
          const sdx = prev.x - cur.x;
          const sdy = prev.y - cur.y;
          const sdist = Math.hypot(sdx, sdy) || 0.001;
          const segGap = 0.026;
          if (sdist > segGap) {
            cur.x += (sdx / sdist) * (sdist - segGap) * 0.65;
            cur.y += (sdy / sdist) * (sdist - segGap) * 0.65;
          }
        }
        this.emitHud();
      } else if (this.gameType === "fire") {
        this.waterSpray = Math.max(0, this.waterSpray - dt * 2.2);
        this.emitHud();
      } else if (this.gameType === "cube") {
        this.cubeScroll += dt * 130;
        if (this.cubeY > 0 || this.cubeVy > 0) {
          this.cubeY += this.cubeVy * dt;
          this.cubeVy -= 980 * dt;
          this.cubeRot += dt * 5.2;
          if (this.cubeY <= 0) {
            this.cubeY = 0;
            this.cubeVy = 0;
          }
        }
        for (let i = 0; i < this.cubeSpikes.length; i++) {
          this.cubeSpikes[i] -= dt * 0.16;
          if (this.cubeSpikes[i] < -0.05) {
            this.cubeSpikes[i] = 1.05;
          }
        }
        this.emitHud();
      } else if (this.gameType === "knockback") {
        const rushSpeed = this.idleTime > 0.50 ? 0.062 : 0.016;
        if (this.enemyVel <= 0.02 && this.enemyAnim !== "hurt") {
          this.enemyX -= rushSpeed * dt;
        }
        this.attackCooldown = Math.max(0, this.attackCooldown - dt);
        if (this.enemyX <= this.heroX + 0.11 && this.attackCooldown <= 0) {
          this.enemyAnim = "swing";
          this.enemyAnimTimer = 0.34;
          this.enemyLungePx = 28;
          this.heroAnim = "hit";
          this.heroAnimTimer = 0.34;
          this.attackCooldown = 1.05;
          this.lives--;
          this.combo = 0;
          this.shakeTime = 0.28;
          this.spawnSparks(w * (this.heroX + 0.04), h * 0.52, pal.err, 18);
          this.floatingText = { text: "HIT!", x: w * this.heroX, y: h * 0.32, life: 0.55, color: pal.err };
          this.emitHud();
          if (this.onDamageSound) this.onDamageSound();
          if (this.lives <= 0) {
            this.stop();
            const msg = this.language === "bangla"
              ? "প্রতিপক্ষ আপনাকে হারিয়ে দিয়েছে! দ্রুত টাইপ করে আগে আঘাত করুন।"
              : "The challenger overwhelmed you! Type faster to strike first.";
            if (this.onLose) this.onLose(msg);
            return;
          }
          this.enemyX = Math.min(0.62, this.enemyX + 0.18);
        }
      } else if (this.gameType === "meteor") {
        const gravityPull = this.idleTime > 0.42 ? 0.040 : 0.012;
        if (this.trainVel <= 0.02) {
          this.trainPos -= gravityPull * dt;
        }
        this.emitHud();
        if (this.trainPos <= 0.08) {
          this.lives--;
          this.combo = 0;
          this.shakeTime = 0.32;
          const edge = this.getTrainPoint(w, h, 0.08);
          this.spawnSparks(edge.x, edge.y, pal.err, 22);
          this.floatingText = {
            text: this.language === "bangla" ? "খাদে নামছে!" : "CLIFF EDGE!",
            x: edge.x + 30, y: edge.y - 38, life: 0.65, color: pal.err
          };
          this.emitHud();
          if (this.onDamageSound) this.onDamageSound();
          if (this.lives <= 0) {
            this.stop();
            const msg = this.language === "bangla"
              ? "ট্রেনটি খাদে পড়ে গেছে! আবার চেষ্টা করুন এবং দ্রুত টাইপ করে উপরে তুলুন।"
              : "The train slipped into the abyss! Type steadily to pull it up the cliff.";
            if (this.onLose) this.onLose(msg);
            return;
          }
          this.trainPos = 0.28;
          this.trainVel = 0.10;
        }
      } else if (this.gameType === "sprint") {
        const dragonGain = this.idleTime > 0.42 ? 0.14 : 0.045;
        this.dragonGap -= dragonGain * dt;
        this.escapeProgress += 0.003 * dt;
        this.emitHud();
        if (this.dragonGap <= 0.04) {
          this.lives--;
          this.combo = 0;
          this.shakeTime = 0.32;
          const runnerX = w * 0.48;
          this.spawnSparks(runnerX, h * 0.62, pal.err, 22);
          this.floatingText = {
            text: this.language === "bangla" ? "ড্রাগন ধরে ফেলেছে!" : "DRAGON SNAP!",
            x: runnerX, y: h * 0.40, life: 0.6, color: pal.err
          };
          this.emitHud();
          if (this.onDamageSound) this.onDamageSound();
          if (this.lives <= 0) {
            this.stop();
            const msg = this.language === "bangla"
              ? "ড্রাগন আপনাকে ধরে ফেলেছে! আরও দ্রুত টাইপ করে দৌড়ে পালান।"
              : "The dragon caught up! Keep typing continuously to outrun its jaws.";
            if (this.onLose) this.onLose(msg);
            return;
          }
          this.dragonGap = 0.34;
        }
      } else if (this.gameType === "boss") {
        this.bossFireCooldown -= dt;
        if (this.bossFireCooldown <= 0) {
          this.bossFireCooldown = 2.8;
          this.fireballs.push({ x: w * 0.60, y: h * 0.50, vx: -w * 0.22 });
        }
        for (let i = this.fireballs.length - 1; i >= 0; i--) {
          const fb = this.fireballs[i];
          fb.x += fb.vx * dt;
          if (fb.x <= w * 0.24) {
            this.fireballs.splice(i, 1);
            this.heroAnim = "hit";
            this.heroAnimTimer = 0.30;
            this.lives--;
            this.combo = 0;
            this.shakeTime = 0.26;
            this.spawnSparks(w * 0.24, h * 0.54, pal.err, 18);
            this.emitHud();
            if (this.onDamageSound) this.onDamageSound();
            if (this.lives <= 0) {
              this.stop();
              const msg = this.language === "bangla"
                ? "ড্রাগনের আগুনে পরাজিত হয়েছেন! দ্রুত শব্দ সম্পন্ন করে বসের ওপর আঘাত হানুন।"
                : "Overwhelmed by Dragon fire! Complete words faster to slash the Boss.";
              if (this.onLose) this.onLose(msg);
              return;
            }
          }
        }
      }
    }

    drawCoverBackdrop(ctx, img, w, h, alignY = 0.55) {
      if (!this.isReady(img)) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#14202e");
        g.addColorStop(1, "#0d1520");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        return;
      }
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * alignY;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    drawSceneBackdrop(ctx, w, h, defaultImg, alignY = 0.58) {
      const sc = this.scene || "dojo";
      if (sc === "dojo") {
        this.drawCoverBackdrop(ctx, defaultImg, w, h, alignY);
        return;
      }

      if (sc === "sky") {
        // 2. Top Row: Golden Sunset Canyon & Cloud Peaks
        this.drawCoverBackdrop(ctx, this.assets.bgCanyon, w, h, 0.52);
        const skyTint = ctx.createLinearGradient(0, 0, 0, h);
        skyTint.addColorStop(0, "rgba(251, 146, 60, 0.24)");
        skyTint.addColorStop(0.55, "rgba(245, 158, 11, 0.14)");
        skyTint.addColorStop(1, "rgba(120, 53, 15, 0.35)");
        ctx.fillStyle = skyTint;
        ctx.fillRect(0, 0, w, h);

        // Warm setting sun glow
        const sun = ctx.createRadialGradient(w * 0.78, h * 0.24, 6, w * 0.78, h * 0.24, 140);
        sun.addColorStop(0, "rgba(254, 240, 138, 0.75)");
        sun.addColorStop(0.35, "rgba(251, 146, 60, 0.32)");
        sun.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);
        return;
      }

      if (sc === "ocean") {
        // 3. Bottom Row: Moonlight Emerald Forest & Fireflies
        this.drawCoverBackdrop(ctx, this.assets.bgBridge, w, h, 0.65);
        const moonTint = ctx.createLinearGradient(0, 0, 0, h);
        moonTint.addColorStop(0, "rgba(6, 78, 59, 0.42)");
        moonTint.addColorStop(0.6, "rgba(15, 118, 110, 0.26)");
        moonTint.addColorStop(1, "rgba(4, 47, 46, 0.52)");
        ctx.fillStyle = moonTint;
        ctx.fillRect(0, 0, w, h);

        // Glowing moon + drifting fireflies
        const moon = ctx.createRadialGradient(w * 0.22, h * 0.22, 8, w * 0.22, h * 0.22, 90);
        moon.addColorStop(0, "rgba(204, 251, 241, 0.65)");
        moon.addColorStop(0.4, "rgba(45, 212, 191, 0.22)");
        moon.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.fillStyle = moon;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        for (let i = 0; i < 12; i++) {
          const fx = ((i * 89 + this.clock * (12 + (i % 4) * 5)) % w);
          const fy = h * 0.25 + Math.sin(this.clock * 1.4 + i) * (h * 0.28) + (i % 3) * 22;
          ctx.fillStyle = "rgba(110, 231, 183, 0.55)";
          ctx.beginPath();
          ctx.arc(fx, Math.min(h - 14, Math.max(14, fy)), 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        return;
      }

      if (sc === "cyber") {
        // 4. Number Row: Neon Cyber City Grid
        this.drawCoverBackdrop(ctx, this.assets.bgCube, w, h, 0.58);
        const cyberTint = ctx.createLinearGradient(0, 0, 0, h);
        cyberTint.addColorStop(0, "rgba(49, 46, 129, 0.48)");
        cyberTint.addColorStop(0.55, "rgba(88, 28, 135, 0.28)");
        cyberTint.addColorStop(1, "rgba(15, 23, 42, 0.62)");
        ctx.fillStyle = cyberTint;
        ctx.fillRect(0, 0, w, h);

        // Neon perspective horizon grid
        ctx.save();
        ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
        ctx.lineWidth = 1;
        const horizon = h * 0.68;
        for (let gy = horizon; gy < h; gy += 16) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
        for (let gx = -4; gx <= 4; gx++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + gx * 45, horizon);
          ctx.lineTo(w * 0.5 + gx * 145, h);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // 5. Symbols & Punctuation: Magma Volcano Fortress
      this.drawCoverBackdrop(ctx, this.assets.bgDojo, w, h, 0.58);
      const lavaTint = ctx.createLinearGradient(0, 0, 0, h);
      lavaTint.addColorStop(0, "rgba(69, 10, 10, 0.52)");
      lavaTint.addColorStop(0.6, "rgba(153, 27, 27, 0.28)");
      lavaTint.addColorStop(1, "rgba(234, 88, 12, 0.42)");
      ctx.fillStyle = lavaTint;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      for (let i = 0; i < 16; i++) {
        const ex = (i * 67 + Math.sin(this.clock + i) * 20) % w;
        const ey = h - (((this.clock * (38 + (i % 5) * 10) + i * 33) % h));
        ctx.fillStyle = i % 2 === 0 ? "rgba(251, 146, 60, 0.72)" : "rgba(253, 224, 71, 0.65)";
        ctx.beginPath();
        ctx.arc(ex, ey, 1.8 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawSeamlessScrollBackdrop(ctx, img, w, h, scrollPx, alignY = 0.78) {
      if (!this.isReady(img)) {
        this.drawCoverBackdrop(ctx, null, w, h, alignY);
        return;
      }
      const scale = Math.max((w * 0.72) / img.naturalWidth, h / img.naturalHeight);
      const tileW = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dy = (h - dh) * alignY;
      const offset = ((scrollPx % tileW) + tileW) % tileW;

      for (let x = -offset; x < w + tileW; x += tileW) {
        ctx.drawImage(img, x, dy, tileW + 1.5, dh);
      }
    }

    drawSpriteGrounded(ctx, img, cx, groundY, targetH, opts = {}) {
      if (!this.isReady(img)) return;
      const ratio = img.naturalWidth / img.naturalHeight;
      const dh = targetH * (opts.scaleY || 1);
      const dw = targetH * ratio * (opts.scaleX || 1);
      const tilt = opts.tilt || 0;

      // Ground contact shadow
      if (opts.shadow !== false) {
        ctx.save();
        ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
        ctx.beginPath();
        ctx.ellipse(cx, groundY + 2, dw * 0.42, Math.max(4, dw * 0.09), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Optional speed afterimage ghost during punch / lunge / dash
      if (opts.afterimageOffset) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.translate(cx - opts.afterimageOffset, groundY);
        if (opts.flipX) ctx.scale(-1, 1);
        ctx.rotate(tilt * 0.6);
        ctx.drawImage(img, -dw / 2, -dh, dw, dh);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, groundY);
      if (opts.flipX) ctx.scale(-1, 1);
      ctx.rotate(tilt);
      if (opts.flash) {
        ctx.filter = "brightness(1.75) contrast(1.15)";
      }
      ctx.drawImage(img, -dw / 2, -dh, dw, dh);
      ctx.restore();
    }

    draw() {
      if (!this.ctx) return;
      this.resizeCanvas();
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const pal = this.getThemePalette();

      ctx.save();
      if (this.shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * 6.5, (Math.random() - 0.5) * 6.5);
      }

      if (this.gameType === "snake") {
        this.drawSnakeScene(ctx, w, h, pal);
      } else if (this.gameType === "fire") {
        this.drawFireRescueScene(ctx, w, h, pal);
      } else if (this.gameType === "cube") {
        this.drawCubeDashScene(ctx, w, h, pal);
      } else if (this.gameType === "knockback") {
        this.drawDojoFightScene(ctx, w, h, pal);
      } else if (this.gameType === "meteor") {
        this.drawCliffTrainScene(ctx, w, h, pal);
      } else if (this.gameType === "sprint") {
        this.drawDragonChaseScene(ctx, w, h, pal);
      } else if (this.gameType === "boss") {
        this.drawDragonBossScene(ctx, w, h, pal);
      }

      this.drawSharedFX(ctx);
      ctx.restore();
    }

    /* =====================================================================
       MODE 0A: REALISTIC 3D FOREST SNAKE ARCADE
       ===================================================================== */
    drawSnakeScene(ctx, w, h, pal) {
      this.drawSceneBackdrop(ctx, w, h, this.assets.bgSnake, 0.55);

      // Soft warm forest vignette
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.18, w * 0.5, h * 0.5, w * 0.7);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2, 18, 10, 0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Shiny 3D-shaded Red Apple with ground shadow & specular highlight
      const ax = w * this.applePos.x;
      const ay = h * this.applePos.y + Math.sin(this.clock * 4) * 2.5;
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath(); ctx.ellipse(ax, ay + 14, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      const ag = ctx.createRadialGradient(ax - 5, ay - 5, 2, ax, ay, 15);
      ag.addColorStop(0, "#ffffff");
      ag.addColorStop(0.18, "#fca5a5");
      ag.addColorStop(0.5, "#dc2626");
      ag.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(ax, ay, 14, 0, Math.PI * 2); ctx.fill();
      // Stem & Leaf
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ax, ay - 12); ctx.lineTo(ax + 2, ay - 19); ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.ellipse(ax + 7, ay - 15, 7, 3.2, -0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Continuous Smooth Tapered Realistic Python Body + Dorsal Pattern
      if (this.snakeBody.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        // Ground shadow under snake
        ctx.strokeStyle = "rgba(0, 0, 0, 0.38)";
        ctx.lineWidth = 22;
        ctx.beginPath();
        this.snakeBody.forEach((s, idx) => {
          const sx = w * s.x;
          const sy = h * s.y + 8 + Math.sin(this.clock * 5 + idx * 0.8) * 2;
          if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        });
        ctx.stroke();

        // Dark outer scale border
        ctx.strokeStyle = "#064e3b";
        ctx.lineWidth = 22;
        ctx.beginPath();
        this.snakeBody.forEach((s, idx) => {
          const sx = w * s.x;
          const sy = h * s.y + Math.sin(this.clock * 5 + idx * 0.8) * 2;
          if (idx === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        });
        ctx.stroke();

        // Glossy emerald body
        ctx.strokeStyle = "#16a34a";
        ctx.lineWidth = 17;
        ctx.stroke();

        // Dorsal highlight stripe
        ctx.strokeStyle = "#86efac";
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
      }

      // Realistic Sculpted Snake Head
      const head = this.snakeBody[0];
      if (head) {
        const hx = w * head.x;
        const hy = h * head.y;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(this.snakeAngle);
        const hg = ctx.createRadialGradient(-2, -3, 2, 0, 0, 17);
        hg.addColorStop(0, "#86efac");
        hg.addColorStop(0.6, "#15803d");
        hg.addColorStop(1, "#052e16");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.ellipse(2, 0, 16, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = "#fef08a";
        ctx.beginPath(); ctx.arc(5, -6, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(5, 6, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#090d16";
        ctx.beginPath(); ctx.ellipse(6.2, -6, 1.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(6.2, 6, 1.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
        // Forked Tongue
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 1.8;
        const tLen = 17 + Math.sin(this.clock * 14) * 3;
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(tLen + 5, 0);
        ctx.lineTo(tLen + 9, -3); ctx.moveTo(tLen + 5, 0); ctx.lineTo(tLen + 9, 3);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* =====================================================================
       MODE 0B: REALISTIC TWILIGHT CITY FIRE RESCUE
       ===================================================================== */
    drawFireRescueScene(ctx, w, h, pal) {
      this.drawSceneBackdrop(ctx, w, h, this.assets.bgFire, 0.65);

      const ft = this.fireTargets[0];
      const fx = w * ft.x;
      const fy = h * ft.y;

      // Ambient warm firelight glow on the street & buildings
      const amb = ctx.createRadialGradient(fx, fy, 10, fx, fy, 160);
      amb.addColorStop(0, "rgba(251, 146, 60, 0.36)");
      amb.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, w, h);

      // Detailed Realistic Fire Engine at left
      const tx = w * 0.18;
      const ty = h * 0.72;
      ctx.save();
      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
      ctx.beginPath(); ctx.ellipse(tx, ty + 23, 56, 8, 0, 0, Math.PI * 2); ctx.fill();
      // Headlight beam cone
      const beam = ctx.createLinearGradient(tx + 46, ty + 6, tx + 190, ty + 14);
      beam.addColorStop(0, "rgba(254, 249, 195, 0.45)");
      beam.addColorStop(1, "rgba(254, 249, 195, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(tx + 46, ty + 2);
      ctx.lineTo(tx + 195, ty - 14);
      ctx.lineTo(tx + 195, ty + 24);
      ctx.lineTo(tx + 46, ty + 10);
      ctx.closePath();
      ctx.fill();

      // Glossy 3D Fire Truck Body
      const truckGrad = ctx.createLinearGradient(tx - 48, ty - 22, tx + 48, ty + 18);
      truckGrad.addColorStop(0, "#ef4444");
      truckGrad.addColorStop(0.55, "#b91c1c");
      truckGrad.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = truckGrad;
      ctx.beginPath(); ctx.roundRect(tx - 48, ty - 18, 96, 36, 6); ctx.fill();
      // Chrome stripe & ladder rack
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(tx - 44, ty + 2, 88, 4);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(tx - 42, ty - 23, 52, 4);
      // Cab windshield
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.roundRect(tx + 18, ty - 13, 24, 14, 3); ctx.fill();
      // Flashing emergency lightbar
      const sirenOn = Math.sin(this.clock * 14) > 0;
      ctx.fillStyle = sirenOn ? "#ef4444" : "#38bdf8";
      ctx.shadowColor = sirenOn ? "#ef4444" : "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(tx + 24, ty - 21, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      // Wheels with rims
      [tx - 26, tx + 24].forEach(wx => {
        ctx.fillStyle = "#090d16";
        ctx.beginPath(); ctx.arc(wx, ty + 19, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath(); ctx.arc(wx, ty + 19, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Pressurized Foaming Water Cannon Stream
      if (this.waterSpray > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.waterSpray);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.shadowColor = "#7dd3fc";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(tx + 12, ty - 22);
        ctx.quadraticCurveTo((tx + fx) * 0.5, Math.min(ty, fy) - 34, fx, fy);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();
      }

      // Multi-layered Realistic Volumetric Fire
      const flicker = Math.sin(this.clock * 16) * 4;
      const flicker2 = Math.cos(this.clock * 12) * 3;
      const og = ctx.createRadialGradient(fx, fy + 4, 3, fx, fy - 14, 38);
      og.addColorStop(0, "#ffffff");
      og.addColorStop(0.25, "#fef08a");
      og.addColorStop(0.55, "#f97316");
      og.addColorStop(1, "rgba(185, 28, 28, 0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.moveTo(fx - 24, fy + 18);
      ctx.quadraticCurveTo(fx - 26, fy - 20, fx + flicker, fy - 42);
      ctx.quadraticCurveTo(fx + 26, fy - 20, fx + 24, fy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
      ctx.beginPath();
      ctx.moveTo(fx - 10, fy + 14);
      ctx.quadraticCurveTo(fx - 12, fy - 10, fx + flicker2, fy - 24);
      ctx.quadraticCurveTo(fx + 12, fy - 10, fx + 10, fy + 14);
      ctx.closePath();
      ctx.fill();
    }

    /* =====================================================================
       MODE 0C: REALISTIC 3D CYBER CUBE DASH
       ===================================================================== */
    drawCubeDashScene(ctx, w, h, pal) {
      this.drawCoverBackdrop(ctx, this.assets.bgCube, w, h, 0.60);

      const groundY = h * 0.79;
      // Glowing Neon Cyber Floor Reflection Line
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();
      ctx.restore();

      // Scrolling Cyber Grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
      ctx.lineWidth = 1.2;
      const offset = this.cubeScroll % 48;
      for (let gx = -offset; gx < w + 48; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, groundY); ctx.lineTo(gx - 24, h); ctx.stroke();
      }

      // 3D-Shaded Metallic Spikes with Neon Rim
      (this.cubeSpikes || []).forEach(sxNorm => {
        const sx = w * sxNorm;
        const sg = ctx.createLinearGradient(sx - 13, groundY - 24, sx + 13, groundY);
        sg.addColorStop(0, "#fda4af");
        sg.addColorStop(0.5, "#e11d48");
        sg.addColorStop(1, "#4c0519");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx - 13, groundY);
        ctx.lineTo(sx, groundY - 24);
        ctx.lineTo(sx + 13, groundY);
        ctx.closePath();
        ctx.fill();
      });

      // Realistic 3D-Beveled Glowing Cube + Floor Reflection
      const cx = w * this.cubeX;
      const cy = groundY - 19 - this.cubeY;
      // Floor reflection
      ctx.save();
      ctx.globalAlpha = Math.max(0.08, 0.34 - this.cubeY * 0.002);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(cx, groundY + 7, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.cubeRot);
      // Outer neon aura
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 16;
      const cg = ctx.createLinearGradient(-17, -17, 17, 17);
      cg.addColorStop(0, "#a5f3fc");
      cg.addColorStop(0.45, "#0284c7");
      cg.addColorStop(1, "#0f172a");
      ctx.fillStyle = cg;
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-17, -17, 34, 34, 5); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      // 3D bevel highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-12, -12, 24, 24);
      // Glowing cyber core
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    /* =====================================================================
       MODE 1: REALISTIC 3D DOJO FIGHTER DUEL
    drawBalloonScene(ctx, w, h, pal) {
      // Rich atmospheric sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#0b2447");
      sky.addColorStop(0.45, "#194a82");
      sky.addColorStop(0.85, "#3b82c4");
      sky.addColorStop(1, "#93c5fd");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Warm glowing sun
      const sunX = w * 0.82;
      const sunY = h * 0.24;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 76);
      sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      sunGlow.addColorStop(0.3, "rgba(253, 224, 71, 0.42)");
      sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 76, 0, Math.PI * 2);
      ctx.fill();

      // Distant layered cartoon-realistic mountain silhouettes
      ctx.fillStyle = "rgba(15, 38, 72, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.lineTo(w * 0.14, h * 0.56);
      ctx.lineTo(w * 0.28, h * 0.70);
      ctx.lineTo(w * 0.46, h * 0.50);
      ctx.lineTo(w * 0.64, h * 0.68);
      ctx.lineTo(w * 0.82, h * 0.48);
      ctx.lineTo(w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Drifting 3D-shaded fluffy clouds
      (this.balloonClouds || []).forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, c.s);
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.arc(18, -6, 22, 0, Math.PI * 2);
        ctx.arc(38, 0, 16, 0, Math.PI * 2);
        ctx.arc(-16, 4, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Goal Sky Island Banner at top-right
      const goalX = w * 0.84;
      const goalY = h * 0.34;
      ctx.save();
      ctx.fillStyle = "rgba(16, 185, 129, 0.24)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(goalX - 36, goalY - 14, 72, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ecfdf5";
      ctx.font = "700 11px Outfit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SKY GOAL", goalX, goalY + 3);
      ctx.restore();

      // Balloon position & gentle bobbing
      const bx = w * (0.20 + this.balloonAlt * 0.56);
      const by = h * (0.72 - this.balloonAlt * 0.34) + Math.sin(this.clock * 2.5) * 4;
      const tilt = Math.sin(this.clock * 1.8) * 0.04;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);

      // Suspension ropes
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -2); ctx.lineTo(-6, 14);
      ctx.moveTo(10, -2); ctx.lineTo(6, 14);
      ctx.stroke();

      // Burner flame glow
      const flameScale = 0.6 + this.balloonBurner * 1.1;
      const fg = ctx.createRadialGradient(0, 6, 1, 0, 6, 12 * flameScale);
      fg.addColorStop(0, "#ffffff");
      fg.addColorStop(0.4, "#fbbf24");
      fg.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 6, 12 * flameScale, 0, Math.PI * 2);
      ctx.fill();

      // Woven Wicker Basket
      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-9, 13, 18, 12, 3);
      ctx.fill();
      ctx.stroke();

      // 3D-shaded Hot-Air Balloon Envelope
      const envGrad = ctx.createRadialGradient(-8, -32, 4, 0, -24, 34);
      envGrad.addColorStop(0, "#fef08a");
      envGrad.addColorStop(0.45, "#f97316");
      envGrad.addColorStop(1, "#dc2626");
      ctx.fillStyle = envGrad;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.bezierCurveTo(-30, -14, -30, -48, 0, -52);
      ctx.bezierCurveTo(30, -48, 30, -14, 10, -2);
      ctx.closePath();
      ctx.fill();

      // Decorative vertical stripe & specular highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-12, -26, 0, -52);
      ctx.moveTo(4, -2);
      ctx.quadraticCurveTo(12, -26, 0, -52);
      ctx.stroke();

      ctx.restore();
    }

    /* =====================================================================
       MODE 0B: CARTOON-REALISTIC SPACE ASTEROID LASER DEFENSE
       ===================================================================== */
    drawSpaceLaserScene(ctx, w, h, pal) {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#050a1e");
      bg.addColorStop(0.5, "#0d1a42");
      bg.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Twinkling background stars
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 97 + this.clock * (6 + (i % 3) * 4)) % (w + 20)) - 10;
        const sy = ((i * 53) % (h - 20)) + 10;
        ctx.fillStyle = `rgba(224, 242, 254, ${(0.3 + (i % 4) * 0.16).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing planet horizon on bottom-left
      const pg = ctx.createRadialGradient(w * 0.12, h * 1.18, 20, w * 0.12, h * 1.18, 165);
      pg.addColorStop(0, "#38bdf8");
      pg.addColorStop(0.5, "#1d4ed8");
      pg.addColorStop(1, "rgba(30, 58, 138, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(w * 0.12, h * 1.18, 165, 0, Math.PI * 2);
      ctx.fill();

      // Cartoon-realistic Spaceship at left
      const shipX = w * 0.18;
      const shipY = h * 0.54 + Math.sin(this.clock * 4) * 4;
      ctx.save();
      ctx.translate(shipX, shipY);
      // Thruster flame
      const tg = ctx.createRadialGradient(-26, 0, 2, -26, 0, 18);
      tg.addColorStop(0, "#ffffff");
      tg.addColorStop(0.4, "#38bdf8");
      tg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(-26, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      // Ship hull
      const hullGrad = ctx.createLinearGradient(-20, -16, 26, 16);
      hullGrad.addColorStop(0, "#e2e8f0");
      hullGrad.addColorStop(0.55, "#64748b");
      hullGrad.addColorStop(1, "#334155");
      ctx.fillStyle = hullGrad;
      ctx.beginPath();
      ctx.moveTo(30, 0);
      ctx.lineTo(-14, -15);
      ctx.lineTo(-22, -6);
      ctx.lineTo(-22, 6);
      ctx.lineTo(-14, 15);
      ctx.closePath();
      ctx.fill();
      // Cockpit canopy
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(4, 0, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Laser beams
      (this.laserBeams || []).forEach(b => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.life * 5);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 4;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(b.x0, b.y0);
        ctx.lineTo(b.x1, b.y1);
        ctx.stroke();
        ctx.restore();
      });

      // Incoming 3D-shaded Meteor / Asteroid
      const ax = w * this.asteroidX;
      const ay = h * this.asteroidY;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(this.clock * 1.4);
      const ag = ctx.createRadialGradient(-6, -6, 3, 0, 0, 24);
      ag.addColorStop(0, "#fdba74");
      ag.addColorStop(0.45, "#c2410c");
      ag.addColorStop(1, "#431407");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(22, -4);
      ctx.lineTo(14, -18);
      ctx.lineTo(-6, -21);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-18, 14);
      ctx.lineTo(4, 21);
      ctx.lineTo(19, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(67, 20, 7, 0.55)";
      ctx.beginPath(); ctx.arc(-6, -5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, 6, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    /* =====================================================================
       MODE 0C: CARTOON-REALISTIC OCEAN TURBO SPEEDBOAT RACE
       ===================================================================== */
    drawOceanTurboScene(ctx, w, h, pal) {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      sky.addColorStop(0, "#0284c7");
      sky.addColorStop(1, "#bae6fd");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sun & reflection
      const sunX = w * 0.78;
      const sg = ctx.createRadialGradient(sunX, h * 0.24, 4, sunX, h * 0.24, 52);
      sg.addColorStop(0, "#fef9c3");
      sg.addColorStop(0.4, "rgba(253, 224, 71, 0.45)");
      sg.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, h * 0.24, 52, 0, Math.PI * 2);
      ctx.fill();

      // Animated Ocean Waves
      const waterY = h * 0.62;
      const wg = ctx.createLinearGradient(0, waterY, 0, h);
      wg.addColorStop(0, "#0ea5e9");
      wg.addColorStop(1, "#0369a1");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 24) {
        const wy = waterY + Math.sin(x * 0.03 + this.wavePhase) * 4;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Trailing Shark Fin
      const boatX = w * (0.48 + this.sharkGap * 0.22);
      const sharkX = Math.max(54, boatX - (70 + this.sharkGap * w * 0.26));
      const sharkY = waterY + 6 + Math.sin(this.wavePhase + 1) * 3;
      ctx.save();
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(sharkX - 14, sharkY + 6);
      ctx.quadraticCurveTo(sharkX + 2, sharkY - 22, sharkX + 12, sharkY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Cartoon-realistic Turbo Speedboat
      const by = waterY + 2 + Math.sin(this.wavePhase * 1.4) * 3;
      ctx.save();
      ctx.translate(boatX, by);
      // Water wake spray
      ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-26, 6); ctx.lineTo(-52, 10);
      ctx.moveTo(-24, 2); ctx.lineTo(-44, 0);
      ctx.stroke();
      // Boat hull
      const bgGrad = ctx.createLinearGradient(-28, -10, 28, 12);
      bgGrad.addColorStop(0, "#f97316");
      bgGrad.addColorStop(0.6, "#ef4444");
      bgGrad.addColorStop(1, "#991b1b");
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.moveTo(-28, 8);
      ctx.lineTo(24, 8);
      ctx.lineTo(36, -3);
      ctx.lineTo(-22, -4);
      ctx.closePath();
      ctx.fill();
      // Windshield
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(10, -12);
      ctx.lineTo(18, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* =====================================================================
       MODE 1: REALISTIC 3D DOJO FIGHTER DUEL
       ===================================================================== */
    drawDojoFightScene(ctx, w, h, pal) {
      this.drawSceneBackdrop(ctx, w, h, this.assets.bgDojo, 0.58);

      // Subtle painted dojo boundary flare on the wooden planks at right
      ctx.save();
      const edgeX = w * 0.86;
      const ringGlow = ctx.createLinearGradient(edgeX - 18, 0, edgeX + 12, 0);
      ringGlow.addColorStop(0, "transparent");
      ringGlow.addColorStop(0.5, "rgba(251, 191, 36, 0.26)");
      ringGlow.addColorStop(1, "transparent");
      ctx.fillStyle = ringGlow;
      ctx.beginPath();
      ctx.moveTo(edgeX - 18, h * 0.64);
      ctx.lineTo(edgeX + 12, h * 0.64);
      ctx.lineTo(edgeX + 32, h);
      ctx.lineTo(edgeX - 4, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const groundY = h * 0.89;
      const breathHero = Math.sin(this.clock * 4.8) * 0.022;
      const breathRival = Math.sin(this.clock * 4.4 + 1.5) * 0.022;
      const swayHero = Math.sin(this.clock * 3.2) * 3;
      const swayRival = Math.sin(this.clock * 3.0 + 1.1) * 3;

      let heroTilt = 0.02;
      let heroLift = 0;
      if (this.heroAnim === "jab") { heroTilt = 0.16; heroLift = 3; }
      else if (this.heroAnim === "power") { heroTilt = 0.23; heroLift = 11; }
      else if (this.heroAnim === "hit") { heroTilt = -0.18; }

      let enemyTilt = -0.02;
      if (this.enemyAnim === "swing") enemyTilt = -0.17;
      else if (this.enemyAnim === "hurt") enemyTilt = 0.25;

      const hx = w * this.heroX + this.heroLungePx + swayHero;
      const ex = w * this.enemyX - this.enemyLungePx + swayRival;

      this.drawSpriteGrounded(
        ctx,
        this.assets.heroFighter,
        hx,
        groundY - heroLift,
        h * 0.70,
        {
          tilt: heroTilt,
          scaleY: 1 + breathHero,
          afterimageOffset: this.heroLungePx > 10 ? 22 : 0,
          flash: this.heroAnim === "hit"
        }
      );

      this.drawSpriteGrounded(
        ctx,
        this.assets.rivalFighter,
        ex,
        groundY,
        h * 0.71,
        {
          tilt: enemyTilt,
          scaleY: 1 + breathRival,
          afterimageOffset: this.enemyLungePx > 10 ? -18 : 0,
          flash: this.flashTime > 0
        }
      );

      // Kinetic martial impact cone when striking!
      if (this.heroAnim === "jab" || this.heroAnim === "power") {
        ctx.save();
        const impactX = Math.min(ex - 16, hx + 68);
        const impactY = h * 0.48;
        const cone = ctx.createRadialGradient(impactX, impactY, 2, impactX, impactY, this.heroAnim === "power" ? 42 : 26);
        cone.addColorStop(0, "rgba(255, 255, 255, 0.85)");
        cone.addColorStop(0.4, "rgba(251, 191, 36, 0.45)");
        cone.addColorStop(1, "transparent");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.arc(impactX, impactY, this.heroAnim === "power" ? 42 : 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    /* =====================================================================
       MODE 2: REALISTIC 3D CLIFFSIDE TRAIN RESCUE
       ===================================================================== */
    drawCliffTrainScene(ctx, w, h, pal) {
      this.drawSceneBackdrop(ctx, w, h, this.assets.bgCanyon, 0.52);

      // Drifting layered natural canyon mist rising out of the bottom-left chasm
      ctx.save();
      for (let m = 0; m < 4; m++) {
        const mx = w * (0.08 + m * 0.08) + Math.sin(this.clock * 0.6 + m * 1.4) * 18;
        const my = h * (0.86 - m * 0.04);
        const fog = ctx.createRadialGradient(mx, my, 4, mx, my, 95);
        fog.addColorStop(0, "rgba(203, 213, 225, 0.22)");
        fog.addColorStop(0.6, "rgba(148, 163, 184, 0.09)");
        fog.addColorStop(1, "transparent");
        ctx.fillStyle = fog;
        ctx.beginPath();
        ctx.ellipse(mx, my, 105, 34, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const p0 = this.getTrainPoint(w, h, 0.06);
      const p1 = this.getTrainPoint(w, h, 0.94);

      // 3D Shaded Timber & Steel Viaduct Trestle Bridge spanning out over the chasm
      ctx.save();
      for (let t = 0.14; t <= 0.88; t += 0.14) {
        const pt = this.getTrainPoint(w, h, t);
        const pierGrad = ctx.createLinearGradient(pt.x, pt.y + 6, pt.x, h);
        pierGrad.addColorStop(0, "rgba(30, 41, 59, 0.92)");
        pierGrad.addColorStop(0.75, "rgba(15, 23, 42, 0.65)");
        pierGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.strokeStyle = pierGrad;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y + 6);
        ctx.lineTo(pt.x, h);
        ctx.stroke();

        // Diagonal trestle cross-brace
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pt.x - 14, pt.y + 34);
        ctx.lineTo(pt.x + 14, pt.y + 12);
        ctx.stroke();
      }

      // Shadowed bridge deck beam beneath rails
      ctx.strokeStyle = "#1c120c";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(p0.x - 8, p0.y + 6);
      ctx.lineTo(p1.x, p1.y + 6);
      ctx.stroke();

      // Sunlit timber sleepers (with highlight + shadow)
      for (let t = 0.07; t <= 0.94; t += 0.025) {
        const pt = this.getTrainPoint(w, h, t);
        ctx.strokeStyle = "#7c5338";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(pt.x - 4, pt.y);
        ctx.lineTo(pt.x + 5, pt.y + 7);
        ctx.stroke();
      }

      // Snapped broken bridge planks & collapsed steel girder plunging over cliff drop!
      ctx.strokeStyle = "#473121";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y + 4);
      ctx.lineTo(p0.x - 16, p0.y + 22);
      ctx.moveTo(p0.x - 4, p0.y + 1);
      ctx.lineTo(p0.x - 24, p0.y + 16);
      ctx.moveTo(p0.x - 10, p0.y + 7);
      ctx.lineTo(p0.x - 14, p0.y + 34);
      ctx.stroke();

      // Parallel shaded steel rail + bright metallic gleam highlight
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(p0.x - 10, p0.y + 1);
      ctx.lineTo(p1.x, p1.y + 1);
      ctx.stroke();

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p0.x - 10, p0.y - 0.5);
      ctx.lineTo(p1.x, p1.y - 0.5);
      ctx.stroke();

      // Subtle recessed stone mountain tunnel arch nestled into the real UE5 cliff rock
      const st = this.getTrainPoint(w, h, 0.91);
      const tCx = st.x + 30;
      const tCy = st.y + 4;
      const rockBlend = ctx.createRadialGradient(tCx + 4, tCy, 24, tCx + 4, tCy, 54);
      rockBlend.addColorStop(0, "rgba(15, 20, 30, 0.88)");
      rockBlend.addColorStop(0.65, "rgba(18, 24, 34, 0.45)");
      rockBlend.addColorStop(1, "rgba(18, 24, 34, 0)");
      ctx.fillStyle = rockBlend;
      ctx.beginPath();
      ctx.arc(tCx + 4, tCy, 54, 0, Math.PI * 2);
      ctx.fill();

      // Shaded stone masonry arch ring & dark recessed tunnel depth
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(tCx, tCy + 2, 26, Math.PI, Math.PI * 2);
      ctx.stroke();

      const archGrad = ctx.createRadialGradient(tCx, tCy + 4, 2, tCx, tCy + 4, 26);
      archGrad.addColorStop(0, "#030508");
      archGrad.addColorStop(0.85, "#0b1019");
      archGrad.addColorStop(1, "rgba(25, 34, 48, 0.92)");
      ctx.fillStyle = archGrad;
      ctx.beginPath();
      ctx.arc(tCx, tCy + 2, 24, Math.PI, Math.PI * 2);
      ctx.lineTo(tCx + 24, tCy + 22);
      ctx.lineTo(tCx - 24, tCy + 22);
      ctx.closePath();
      ctx.fill();

      // Warm safety trackside lantern glow at tunnel entrance
      const lamp = ctx.createRadialGradient(tCx - 27, tCy - 4, 1, tCx - 27, tCy - 4, 14);
      lamp.addColorStop(0, "rgba(253, 224, 71, 0.85)");
      lamp.addColorStop(1, "transparent");
      ctx.fillStyle = lamp;
      ctx.beginPath();
      ctx.arc(tCx - 27, tCy - 4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Soft Volumetric Smoke / Steam Plumes
      this.steamPuffs.forEach(s => {
        ctx.save();
        const a = Math.max(0, s.life / s.maxLife) * (s.bright ? 0.62 : 0.36);
        const sg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r);
        sg.addColorStop(0, `rgba(248, 250, 252, ${a})`);
        sg.addColorStop(1, "rgba(203, 213, 225, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Realistic 3D Crimson Express Steam Locomotive mounted cleanly on the rails!
      const tp = this.getTrainPoint(w, h, this.trainPos);
      const locoImg = this.assets.train;
      if (this.isReady(locoImg)) {
        const trainH = h * 0.36;
        const trainW = trainH * (locoImg.naturalWidth / locoImg.naturalHeight);
        const chug = this.trainVel > 0.02 ? Math.sin(this.clock * 32) * 1.1 : 0;

        ctx.save();
        ctx.translate(tp.x, tp.y + chug);
        ctx.rotate(tp.ang);

        // Soft diffused golden headlight wash ahead along tracks
        const beam = ctx.createLinearGradient(trainW * 0.42, -trainH * 0.65, trainW * 1.25, -trainH * 0.65);
        beam.addColorStop(0, "rgba(253, 224, 71, 0.28)");
        beam.addColorStop(0.55, "rgba(253, 224, 71, 0.08)");
        beam.addColorStop(1, "transparent");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(trainW * 0.40, -trainH * 0.72);
        ctx.lineTo(trainW * 1.25, -trainH * 1.05);
        ctx.lineTo(trainW * 1.25, -trainH * 0.25);
        ctx.closePath();
        ctx.fill();

        ctx.drawImage(locoImg, -trainW * 0.55, -trainH, trainW, trainH);
        ctx.restore();

        // Friction danger sparks under wheels if slipping near cliff brink
        if (this.trainPos < 0.24 && this.active && this.idleTime > 0.4) {
          this.spawnSparks(tp.x - 16, tp.y + 6, "#fb923c", 2);
        }
      }
    }

    drawAnimatedDragon(ctx, dragonX, dragonHoverY, targetH, opts = {}) {
      const dImg = this.assets.dragonClean || this.assets.dragon;
      if (!this.isReady(dImg)) return;

      const iw = dImg.naturalWidth || dImg.width;
      const ih = dImg.naturalHeight || dImg.height;
      const ratio = iw / ih;
      const dw = targetH * ratio;
      const dh = targetH;

      const flapSpeed = opts.flapSpeed || 9.2;
      const flapPhase = this.clock * flapSpeed;
      const flap = Math.sin(flapPhase);
      const flapBack = Math.sin(flapPhase - 0.35);

      ctx.save();
      ctx.translate(dragonX, dragonHoverY);
      if (opts.flipX) ctx.scale(-1, 1);
      if (opts.recoil) ctx.rotate(opts.recoil * 0.14);
      if (opts.flash) ctx.filter = "brightness(1.75) saturate(1.3)";

      const dx = -dw * 0.5;
      const dy = -dh;
      const shoulderX = dx + dw * 0.54;
      const shoulderY = dy + dh * 0.42;

      // 1) Far wing (behind body, flapping slightly out of phase)
      ctx.save();
      ctx.translate(shoulderX + dw * 0.04, shoulderY - dh * 0.02);
      ctx.rotate(flapBack * 0.34 - 0.08);
      ctx.scale(1, 0.76 - flapBack * 0.34);
      ctx.beginPath();
      ctx.rect(-dw * 0.12, -dh * 0.48, dw * 0.52, dh * 0.46);
      ctx.clip();
      ctx.drawImage(dImg, dx - (shoulderX + dw * 0.04), dy - (shoulderY - dh * 0.02), dw, dh);
      ctx.restore();

      // 2a) Dragon Tail (seamless joint tucked behind hip/hind leg, gentle natural swish)
      const tailWave = Math.sin(this.clock * (flapSpeed * 0.85) - 1.1) * 0.065;
      const tailPivX = dx + dw * 0.29;
      const tailPivY = dy + dh * 0.74;
      ctx.save();
      ctx.translate(tailPivX, tailPivY);
      ctx.rotate(tailWave);
      ctx.beginPath();
      ctx.rect(-dw * 0.34, -dh * 0.26, dw * 0.38, dh * 0.52);
      ctx.clip();
      ctx.drawImage(dImg, dx - tailPivX, dy - tailPivY, dw, dh);
      ctx.restore();

      // 2b) Dragon Core Torso, Neck & Head (overlaps tail root cleanly)
      ctx.save();
      ctx.rotate(0.03 + flap * 0.025);
      ctx.beginPath();
      ctx.rect(-dw * 0.25, -dh * 0.64, dw * 0.78, dh * 0.44);
      ctx.clip();
      ctx.drawImage(dImg, dx, dy, dw, dh);
      ctx.restore();

      // 2c) Dragon Hind Legs / Claws (covers tail-hip junction, pumping stride)
      const legSwing = Math.sin(flapPhase + 0.9) * 0.14;
      const hipPivX = dx + dw * 0.42;
      const hipPivY = dy + dh * 0.70;
      ctx.save();
      ctx.translate(hipPivX, hipPivY);
      ctx.rotate(legSwing);
      ctx.beginPath();
      ctx.rect(-dw * 0.15, -dh * 0.04, dw * 0.28, dh * 0.34);
      ctx.clip();
      ctx.drawImage(dImg, dx - hipPivX, dy - hipPivY, dw, dh);
      ctx.restore();

      // 2d) Dragon Front Arms / Claws (reaching & slashing forward)
      const armSlash = Math.sin(flapPhase) * 0.18;
      const armPivX = dx + dw * 0.62;
      const armPivY = dy + dh * 0.66;
      ctx.save();
      ctx.translate(armPivX, armPivY);
      ctx.rotate(armSlash);
      ctx.beginPath();
      ctx.rect(-dw * 0.08, -dh * 0.06, dw * 0.34, dh * 0.34);
      ctx.clip();
      ctx.drawImage(dImg, dx - armPivX, dy - armPivY, dw, dh);
      ctx.restore();

      // 3) Near wing (sweeping down & up with 3D foreshortening)
      ctx.save();
      ctx.translate(shoulderX - dw * 0.08, shoulderY);
      ctx.rotate(flap * 0.44 - 0.10);
      ctx.scale(1 + flap * 0.04, 0.78 - flap * 0.42);
      ctx.beginPath();
      ctx.rect(-dw * 0.48, -dh * 0.46, dw * 0.56, dh * 0.46);
      ctx.clip();
      ctx.drawImage(dImg, dx - (shoulderX - dw * 0.08), dy - shoulderY, dw, dh);
      ctx.restore();

      // Subtle wing-beat air gust arc on strong downstroke
      if (flap > 0.35) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 237, 213, ${(flap - 0.35) * 0.35})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-dw * 0.08, -dh * 0.36, dw * 0.24, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    /* =====================================================================
       MODE 3: REALISTIC 3D DRAGON CHASE ESCAPE (PANNING FOREST TRAIL)
       ===================================================================== */
    drawDragonChaseScene(ctx, w, h, pal) {
      // Smooth continuous scrolling road & parallax side scenery as the runner sprints!
      const roadImg = this.assets.bgRoad;
      if (this.scene && this.scene !== "dojo") {
        this.drawSceneBackdrop(ctx, w, h, roadImg, 0.85);
      } else {
        this.drawSeamlessScrollBackdrop(ctx, roadImg, w, h, this.scrollX * 0.55, 0.85);
      }

      // Parallax roadside scenery (trees / canyon pillars / neon towers / volcano spires) rushing past!
      ctx.save();
      const sc = this.scene || "dojo";
      for (let i = 0; i < 6; i++) {
        const sx = w + 120 - (((this.scrollX * 1.15 + i * 210) % (w + 240)));
        const baseY = h * 0.78;
        if (sc === "cyber") {
          ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
          ctx.fillRect(sx - 18, baseY - 95 - (i % 3) * 28, 36, 95 + (i % 3) * 28);
          ctx.strokeStyle = "rgba(34, 211, 238, 0.45)";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx - 18, baseY - 95 - (i % 3) * 28, 36, 95 + (i % 3) * 28);
        } else if (sc === "volcano") {
          ctx.fillStyle = "rgba(45, 10, 10, 0.58)";
          ctx.beginPath();
          ctx.moveTo(sx - 24, baseY);
          ctx.lineTo(sx, baseY - 75 - (i % 2) * 30);
          ctx.lineTo(sx + 24, baseY);
          ctx.closePath();
          ctx.fill();
        } else if (sc === "sky") {
          ctx.fillStyle = "rgba(120, 53, 15, 0.42)";
          ctx.beginPath();
          ctx.moveTo(sx - 28, baseY);
          ctx.lineTo(sx - 8, baseY - 68 - (i % 3) * 20);
          ctx.lineTo(sx + 12, baseY - 62 - (i % 2) * 18);
          ctx.lineTo(sx + 28, baseY);
          ctx.closePath();
          ctx.fill();
        } else {
          // Dojo / Moonlight Forest pine trees rushing past on the side
          ctx.fillStyle = sc === "ocean" ? "rgba(6, 78, 59, 0.48)" : "rgba(20, 35, 22, 0.45)";
          ctx.fillRect(sx - 4, baseY - 38, 8, 38);
          ctx.beginPath();
          ctx.moveTo(sx, baseY - 98 - (i % 2) * 22);
          ctx.lineTo(sx - 24, baseY - 34);
          ctx.lineTo(sx + 24, baseY - 34);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();

      // Fast rushing ground motion streaks & cobble dust along the trail road!
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const rx = w - (((this.scrollX * (1.2 + (i % 3) * 0.2) + i * 135) % (w + 90)));
        const ry = h * (0.81 + (i % 4) * 0.042);
        ctx.strokeStyle = "rgba(253, 224, 71, 0.24)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - (24 + (i % 3) * 14), ry);
        ctx.stroke();
      }
      ctx.restore();

      // Warm Golden Sanctuary Sunbeam on Right Horizon as runner nears freedom!
      if (this.escapeProgress > 0.55) {
        const lightAlpha = Math.min(0.7, (this.escapeProgress - 0.55) * 1.5);
        ctx.save();
        const beam = ctx.createRadialGradient(w * 0.96, h * 0.52, 10, w * 0.94, h * 0.52, 160);
        beam.addColorStop(0, `rgba(253, 224, 71, ${lightAlpha})`);
        beam.addColorStop(0.55, `rgba(${pal.mainRgb.join(",")}, ${lightAlpha * 0.35})`);
        beam.addColorStop(1, "transparent");
        ctx.fillStyle = beam;
        ctx.fillRect(w * 0.65, 0, w * 0.35, h);
        ctx.restore();
      }

      const runnerX = w * (0.48 + this.dragonGap * 0.24);
      const dragonX = Math.max(108, runnerX - (86 + this.dragonGap * w * 0.29));
      const groundY = h * 0.88;

      // Organic Multi-Tongue Dragon Fire Burst ahead of fanged jaws
      ctx.save();
      const mouthX = dragonX + 76;
      const mouthY = h * 0.49;
      const flameLen = 64 + Math.sin(this.clock * 16) * 14;
      const glow = ctx.createRadialGradient(mouthX + 12, mouthY, 2, mouthX + flameLen * 0.45, mouthY + 2, flameLen * 0.85);
      glow.addColorStop(0, "rgba(254, 240, 138, 0.72)");
      glow.addColorStop(0.35, "rgba(249, 115, 22, 0.36)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(mouthX - 4, mouthY - 6);
      ctx.quadraticCurveTo(mouthX + flameLen * 0.4, mouthY - 16 + Math.sin(this.clock * 22) * 5, mouthX + flameLen, mouthY - 3);
      ctx.quadraticCurveTo(mouthX + flameLen * 0.65, mouthY + 4, mouthX + flameLen * 0.82, mouthY + 12 + Math.cos(this.clock * 19) * 4);
      ctx.quadraticCurveTo(mouthX + flameLen * 0.3, mouthY + 14, mouthX - 4, mouthY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Blazing Fire Embers swirling forward
      this.fireEmbers.forEach(e => {
        ctx.save();
        ctx.fillStyle = e.life > 0.22 ? "#fb923c" : "#fde047";
        ctx.globalAlpha = Math.max(0, e.life / e.maxLife);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Giant Hovering Winged Red Dragon chasing rightward with real flapping wings, arms, legs & tail!
      const flap = Math.sin(this.clock * 9.2);
      const dragonHoverY = h * 0.77 - flap * 9 + Math.sin(this.clock * 4.2) * 4;
      this.drawAnimatedDragon(ctx, dragonX, dragonHoverY, h * 0.67, { flapSpeed: 9.2 });

      // Real Articulated Human Adventurer Sprinting Rightward (alternating legs, arms & fluttering scarf)
      this.drawRealisticHumanRunner(ctx, runnerX, groundY, h * 0.60, this.runSpeedBoost);
    }

    drawRealisticHumanRunner(ctx, x, groundY, heightPx, speedBoost = 0) {
      const s = heightPx / 120;
      const phase = this.runCycle * 1.35;
      const stride = Math.sin(phase);
      const strideOpp = Math.sin(phase + Math.PI);
      const bounce = Math.abs(Math.cos(phase)) * 7.5 * s;
      const bodyLean = 0.24 + Math.min(0.14, speedBoost * 0.12);

      // Ground contact shadow
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(x, groundY + 3 * s, (18 + Math.abs(stride) * 6) * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const drawLimb = (x1, y1, x2, y2, w1, w2, color1, color2) => {
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, color1);
        g.addColorStop(1, color2);
        ctx.strokeStyle = g;
        ctx.lineCap = "round";
        ctx.lineWidth = (w1 + w2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };

      const drawLeg = (hipX, hipY, p, isBack) => {
        const thighLen = 23 * s;
        const calfLen = 22 * s;
        const thighAngle = 0.15 + Math.sin(p) * 0.78;
        const kneeBend = Math.max(0.18, 0.72 - Math.cos(p) * 0.68);
        const kneeX = hipX + Math.sin(thighAngle) * thighLen;
        const kneeY = hipY + Math.cos(thighAngle) * thighLen;
        const calfAngle = thighAngle - kneeBend;
        const footX = kneeX + Math.sin(calfAngle) * calfLen;
        const footY = kneeY + Math.cos(calfAngle) * calfLen;

        const pantA = isBack ? "#1f242d" : "#2d3442";
        const pantB = isBack ? "#161a21" : "#222834";
        const bootA = isBack ? "#3f2c21" : "#5c4030";
        const bootB = isBack ? "#2a1c15" : "#3d291e";

        drawLimb(hipX, hipY, kneeX, kneeY, 10 * s, 8 * s, pantA, pantB);
        drawLimb(kneeX, kneeY, footX, footY, 7.5 * s, 6 * s, bootA, bootB);

        // Boot sole & toe pointing forward
        ctx.save();
        ctx.translate(footX, footY);
        ctx.rotate(-calfAngle * 0.35);
        ctx.fillStyle = bootB;
        ctx.beginPath();
        ctx.ellipse(3.5 * s, 1.5 * s, 6.5 * s, 3.2 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      const drawArm = (shX, shY, p, isBack) => {
        const upperLen = 17 * s;
        const foreLen = 16 * s;
        const upperAngle = -0.1 + Math.sin(p) * 0.75;
        const elbowX = shX + Math.sin(upperAngle) * upperLen;
        const elbowY = shY + Math.cos(upperAngle) * upperLen;
        const foreAngle = upperAngle + 1.15 + Math.cos(p) * 0.3;
        const handX = elbowX + Math.sin(foreAngle) * foreLen;
        const handY = elbowY + Math.cos(foreAngle) * foreLen;

        const sleeveA = isBack ? "#1e3a4c" : "#2a556e";
        const sleeveB = isBack ? "#172d3b" : "#22465b";
        drawLimb(shX, shY, elbowX, elbowY, 7 * s, 6 * s, sleeveA, sleeveB);
        drawLimb(elbowX, elbowY, handX, handY, 5.5 * s, 4.5 * s, "#c89b7b", "#b08263");

        ctx.fillStyle = isBack ? "#b08263" : "#eab896";
        ctx.beginPath();
        ctx.arc(handX, handY, 3.2 * s, 0, Math.PI * 2);
        ctx.fill();
      };

      ctx.save();
      const hipX = x;
      const hipY = groundY - 43 * s - bounce;
      const shX = hipX + Math.sin(bodyLean) * 28 * s;
      const shY = hipY - Math.cos(bodyLean) * 28 * s;
      const headX = shX + Math.sin(bodyLean * 0.7) * 14 * s;
      const headY = shY - Math.cos(bodyLean * 0.7) * 14 * s;

      // 1) Back leg & back arm
      drawLeg(hipX, hipY, phase + Math.PI, true);
      drawArm(shX, shY, phase, true);

      // 2) Flowing animated red scarf trailing behind shoulders
      ctx.save();
      const w1 = Math.sin(this.clock * 14) * 5 * s;
      const w2 = Math.cos(this.clock * 11) * 7 * s;
      const scarfGrad = ctx.createLinearGradient(shX, shY, shX - 42 * s, shY);
      scarfGrad.addColorStop(0, "#dc2626");
      scarfGrad.addColorStop(1, "#991b1b");
      ctx.strokeStyle = scarfGrad;
      ctx.lineWidth = 5.5 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(shX - 2 * s, shY + 2 * s);
      ctx.quadraticCurveTo(shX - 18 * s, shY - 3 * s + w1, shX - 38 * s, shY + 3 * s + w2);
      ctx.stroke();
      ctx.restore();

      // 3) Torso (3D-shaded teal adventurer tunic + leather belt)
      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(bodyLean);
      const tunicG = ctx.createLinearGradient(-10 * s, -28 * s, 10 * s, 4 * s);
      tunicG.addColorStop(0, "#386f8c");
      tunicG.addColorStop(0.6, "#254e66");
      tunicG.addColorStop(1, "#183344");
      ctx.fillStyle = tunicG;
      ctx.beginPath();
      ctx.roundRect(-8 * s, -29 * s, 17 * s, 32 * s, 6 * s);
      ctx.fill();
      // Warm rim light from dragon fire behind
      ctx.strokeStyle = "rgba(251, 146, 60, 0.45)";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-7.5 * s, -26 * s);
      ctx.lineTo(-7.5 * s, 1 * s);
      ctx.stroke();
      // Belt
      ctx.fillStyle = "#5c3d28";
      ctx.fillRect(-8.5 * s, -5 * s, 18 * s, 4 * s);
      ctx.restore();

      // 4) Head, face & dark hair + red collar
      ctx.save();
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.ellipse(shX + 1 * s, shY - 1 * s, 7 * s, 4 * s, bodyLean, 0, Math.PI * 2);
      ctx.fill();

      const faceG = ctx.createRadialGradient(headX + 2 * s, headY - 1 * s, 1, headX, headY, 9 * s);
      faceG.addColorStop(0, "#f5cba7");
      faceG.addColorStop(1, "#c89572");
      ctx.fillStyle = faceG;
      ctx.beginPath();
      ctx.arc(headX, headY, 8 * s, 0, Math.PI * 2);
      ctx.fill();

      // Dark hair
      ctx.fillStyle = "#181a20";
      ctx.beginPath();
      ctx.arc(headX - 1.2 * s, headY - 2 * s, 8.2 * s, Math.PI * 0.85, Math.PI * 2.08);
      ctx.lineTo(headX + 4 * s, headY - 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 5) Front leg & front arm
      drawLeg(hipX, hipY, phase, false);
      drawArm(shX, shY, phase + Math.PI, false);

      ctx.restore();
    }

    /* =====================================================================
       MODE 4: REALISTIC 3D FINAL BOSS - DRAGON SLAYER SHOWDOWN
       ===================================================================== */
    drawDragonBossScene(ctx, w, h, pal) {
      this.drawSceneBackdrop(ctx, w, h, this.assets.bgBridge, 0.70);

      // Left Hero Fighter defending Citadel Bridge
      const groundY = h * 0.89;
      let heroTilt = 0.02;
      if (this.heroAnim === "jab") heroTilt = 0.15;
      else if (this.heroAnim === "power") heroTilt = 0.24;
      else if (this.heroAnim === "hit") heroTilt = -0.18;

      if (this.bladeCharge > 0.05) {
        ctx.save();
        const aura = ctx.createRadialGradient(w * 0.23, h * 0.56, 4, w * 0.23, h * 0.56, 48 + this.bladeCharge * 18);
        aura.addColorStop(0, `rgba(${pal.mainRgb.join(",")}, ${0.32 + this.bladeCharge * 0.42})`);
        aura.addColorStop(1, "transparent");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(w * 0.23, h * 0.56, 66, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      this.drawSpriteGrounded(
        ctx,
        this.assets.heroFighter,
        w * 0.22 + this.heroLungePx,
        groundY,
        h * 0.67,
        {
          tilt: heroTilt,
          afterimageOffset: this.heroLungePx > 12 ? 18 : 0,
          flash: this.heroAnim === "hit"
        }
      );

      // Giant Mirrored Boss Dragon towering on the right facing Hero (animated wings, arms, legs & tail)!
      const flap = Math.sin(this.clock * 6.4);
      const bossHoverY = h * 0.85 - flap * 7 + Math.sin(this.clock * 3.2) * 5;
      this.drawAnimatedDragon(
        ctx,
        w * 0.74 + this.dragonRecoil * 24,
        bossHoverY,
        h * 0.83,
        {
          flipX: true,
          flapSpeed: 6.4,
          recoil: this.dragonRecoil,
          flash: this.flashTime > 0
        }
      );

      // Magma Dragon Comet Fireballs with glowing tails
      this.fireballs.forEach(fb => {
        ctx.save();
        const tail = ctx.createLinearGradient(fb.x - 14, fb.y, fb.x + 34, fb.y);
        tail.addColorStop(0, "rgba(254, 240, 138, 0.92)");
        tail.addColorStop(0.45, "rgba(249, 115, 22, 0.55)");
        tail.addColorStop(1, "transparent");
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.ellipse(fb.x + 10, fb.y, 24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    drawSharedFX(ctx) {
      this.slashes.forEach(s => {
        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5;
        ctx.globalAlpha = Math.min(1, s.life * 5);
        ctx.beginPath();
        ctx.moveTo(s.x0, s.y0);
        ctx.lineTo(s.x1, s.y1);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      this.rings.forEach(r => {
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = Math.max(0, r.life * 2.5);
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.isVertical ? r.r * 0.85 : r.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      this.particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      if (this.floatingText) {
        ctx.save();
        ctx.font = "700 14px 'JetBrains Mono', 'Hind Siliguri', sans-serif";
        ctx.fillStyle = this.floatingText.color;
        ctx.globalAlpha = Math.min(1, this.floatingText.life * 2);
        ctx.textAlign = "center";
        ctx.fillText(this.floatingText.text, this.floatingText.x, this.floatingText.y - (0.65 - this.floatingText.life) * 26);
        ctx.restore();
      }
    }
  }

  window.TypingMiniGame = TypingMiniGame;

  /**
   * Medium Level Small Ghost Chaser Stage
   * A floating 3D Ghost chases the typing Runner across the track;
   * pausing or typing too slowly allows the Ghost to catch the Runner!
   */
  class MediumGhostStage {
    constructor(canvasId, callbacks) {
      this.canvas = document.getElementById(canvasId);
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      this.onCaught = callbacks?.onCaught;
      this.onHudUpdate = callbacks?.onHudUpdate;

      this.rafId = null;
      this.lastTs = 0;
      this.running = false;
      this.active = false;
      this.clock = 0;
      this.idleTime = 0;

      this.totalWords = 18;
      this.wordsDone = 0;
      this.limitSec = 60;
      this.language = "english";

      this.runnerPos = 0.22;
      this.targetRunnerPos = 0.22;
      this.ghostPos = 0.04;
      this.runCycle = 0;
      this.wisps = [];

      this.ghostImg = new Image();
      this.ghostImg.src = "assets/ghost.png?v=8.0";
      this.runnerImg = new Image();
      this.runnerImg.src = "assets/runner.png?v=8.0";
    }

    start(config = {}) {
      this.stop();
      if (!this.canvas || !this.ctx) return;
      this.totalWords = Math.max(1, config.totalWords || 18);
      this.limitSec = Math.max(15, config.timeLimitSec || 60);
      this.language = config.language || "english";
      this.wordsDone = 0;
      this.runnerPos = 0.22;
      this.targetRunnerPos = 0.22;
      this.ghostPos = 0.04;
      this.active = false;
      this.running = true;
      this.clock = 0;
      this.idleTime = 0;
      this.runCycle = 0;
      this.wisps = [];

      this.resizeCanvas();
      this.emitHud();
      this.lastTs = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    activate() {
      this.active = true;
      this.idleTime = 0;
    }

    onKeyProgress(typed, totalTargetLen) {
      if (!this.running) return;
      this.idleTime = 0;
      this.runCycle += 0.9;
      const frac = totalTargetLen > 0 ? Math.min(0.95, typed.length / totalTargetLen) : 0;
      this.targetRunnerPos = Math.min(1.0, 0.22 + ((this.wordsDone + frac) / this.totalWords) * 0.78);
    }

    onWordCompleted(doneCount) {
      if (!this.running) return;
      this.wordsDone = Math.max(0, doneCount);
      this.idleTime = 0;
      this.targetRunnerPos = Math.min(1.0, 0.22 + (this.wordsDone / this.totalWords) * 0.78);
      this.emitHud();
    }

    resizeCanvas() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(460, rect.width || 900);
      const h = Math.max(54, rect.height || 62);
      if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
    }

    emitHud() {
      if (!this.onHudUpdate) return;
      const gap = this.runnerPos - this.ghostPos;
      const danger = gap < 0.14;
      this.onHudUpdate({
        gapPct: Math.max(0, Math.round(gap * 100)),
        danger,
        wordsDone: this.wordsDone,
        totalWords: this.totalWords
      });
    }

    update(dt) {
      this.clock += dt;
      this.runnerPos += (this.targetRunnerPos - this.runnerPos) * Math.min(1, dt * 10);
      this.wisps = this.wisps.filter(p => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.life > 0;
      });

      const w = this.viewW || 900;
      const h = this.viewH || 62;
      const startX = 48;
      const span = w - 102;
      if (Math.random() < 0.45) {
        this.wisps.push({
          x: startX + this.ghostPos * span - 14,
          y: h * 0.48 + (Math.random() - 0.5) * 14,
          vx: -24 - Math.random() * 20,
          vy: (Math.random() - 0.5) * 10,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          r: 2 + Math.random() * 2.5
        });
      }

      if (!this.active) return;

      this.idleTime += dt;
      this.runCycle += dt * 7;

      // Time-based ghost pace: smoothly glides behind across the timer limit (no sudden stall-kill)
      const baseSpeed = 0.92 / Math.max(1, this.limitSec);
      this.ghostPos = Math.min(0.98, this.ghostPos + baseSpeed * dt);

      this.emitHud();
    }

    draw() {
      if (!this.ctx) return;
      this.resizeCanvas();
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const cs = getComputedStyle(document.documentElement);
      const bg = cs.getPropertyValue("--bg-color").trim() || "#0d1520";
      const surface = cs.getPropertyValue("--sub-alt-color").trim() || "#14202e";
      const main = cs.getPropertyValue("--main-color").trim() || "#2dd4bf";
      const err = cs.getPropertyValue("--error-color").trim() || "#fb7185";
      const sub = cs.getPropertyValue("--sub-color").trim() || "#52687f";

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, bg);
      grad.addColorStop(0.5, surface);
      grad.addColorStop(1, bg);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const startX = 48;
      const endX = w - 54;
      const span = endX - startX;
      const groundY = h - 9;
      const runnerX = startX + this.runnerPos * span;
      const ghostX = startX + this.ghostPos * span;
      const danger = (this.runnerPos - this.ghostPos) < 0.14;

      // Track path & milestones
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX - 18, groundY);
      ctx.lineTo(endX + 12, groundY);
      ctx.stroke();

      // Glowing completed runner trail along path
      ctx.strokeStyle = main;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(startX, groundY);
      ctx.lineTo(runnerX, groundY);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Finish Flag Portal at endX
      ctx.save();
      ctx.strokeStyle = main;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(endX, groundY);
      ctx.lineTo(endX, 12);
      ctx.stroke();
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.moveTo(endX, 12);
      ctx.lineTo(endX + 16, 17);
      ctx.lineTo(endX, 23);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Subtle Target Pace Marker on track (no ghost)
      ctx.save();
      ctx.strokeStyle = danger ? err : "rgba(148, 163, 184, 0.5)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ghostX, 16);
      ctx.lineTo(ghostX, groundY);
      ctx.stroke();
      ctx.restore();

      // Real Articulated Human Sprinter (shared realistic running gait)
      TypingMiniGame.prototype.drawRealisticHumanRunner.call(
        { runCycle: this.runCycle, clock: this.clock },
        ctx,
        runnerX,
        groundY,
        46,
        0
      );
    }
  }

  window.MediumGhostStage = MediumGhostStage;
})();
