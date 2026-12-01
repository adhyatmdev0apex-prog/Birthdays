const SPARKLE_COLORS = ["#ffd84d", "#ff9ec4", "#7cd8ff", "#7ef2c2", "#fff4b8", "#d9b8ff"];

export const Anim = {
  wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  type(element, text, speed = 24) {
    return new Promise(resolve => {
      let i = 0;
      element.textContent = "";
      let lastTime = performance.now();
      const tick = (now) => {
        if (now - lastTime >= speed) {
          i++;
          element.textContent = text.slice(0, i);
          lastTime = now;
        }
        if (i < text.length) {
          requestAnimationFrame(tick);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  },

  spawnSparkles(x, y, count = 24, container = document.body) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "sparkle-particle";
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.45 - 0.22);
      const dist = 36 + Math.random() * 88;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty("--ty", `${(Math.sin(angle) * dist).toFixed(1)}px`);
      spark.style.setProperty("--size", `${(4 + Math.random() * 5).toFixed(1)}px`);
      spark.style.setProperty("--dur", `${(560 + Math.random() * 520).toFixed(0)}ms`);
      spark.style.setProperty("--scol", SPARKLE_COLORS[i % SPARKLE_COLORS.length]);
      frag.appendChild(spark);
      setTimeout(() => spark.remove(), 1150);
    }
    container.appendChild(frag);
  },

  spawnEmojiBurst(x, y, emojis = ["🍫", "🍬", "🧸", "🎈", "⭐", "🦋"], count = 12) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "emoji-burst";
      el.textContent = emojis[i % emojis.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.4 - 0.2);
      const dist = 52 + Math.random() * 96;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--tx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      el.style.setProperty("--ty", `${(Math.sin(angle) * dist - 22).toFixed(1)}px`);
      el.style.setProperty("--esz", `${(18 + Math.random() * 10).toFixed(0)}px`);
      el.style.setProperty("--dur", `${(750 + Math.random() * 420).toFixed(0)}ms`);
      frag.appendChild(el);
      setTimeout(() => el.remove(), 1250);
    }
    document.body.appendChild(frag);
  },

  spawnShootingStar(x, y) {
    const star = document.createElement("div");
    star.className = "shooting-star";
    star.style.left = x !== undefined ? `${x}px` : `${32 + Math.random() * 60}vw`;
    star.style.top = y !== undefined ? `${y}px` : `${10 + Math.random() * 32}vh`;
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 1000);
  },

  launchConfetti(count = 110) {
    const layer = document.getElementById("confetti-layer");
    if (!layer) return;
    layer.innerHTML = "";
    const colors = ["#ffd84d", "#ff9ec4", "#7cd8ff", "#7ef2c2", "#d9b8ff", "#ff8c5a", "#ffffff"];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty("--w", `${6 + Math.random() * 6}px`);
      p.style.setProperty("--h", `${10 + Math.random() * 9}px`);
      p.style.setProperty("--c", colors[i % colors.length]);
      p.style.setProperty("--dur", `${2.8 + Math.random() * 2.5}s`);
      p.style.setProperty("--del", `${(Math.random() * 1.4).toFixed(2)}s`);
      frag.appendChild(p);
    }
    layer.appendChild(frag);
    setTimeout(() => { layer.innerHTML = ""; }, 6500);
  },

  launchFireworks(bursts = 8) {
    const layer = document.getElementById("fireworks-layer");
    if (!layer) return;
    let count = 0;

    const spawnBurst = () => {
      const x = 14 + Math.random() * 72;
      const y = 12 + Math.random() * 44;
      const color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 16; i++) {
        const s = document.createElement("div");
        s.className = "firework-spark";
        const angle = (i / 16) * Math.PI * 2;
        const dist = 40 + Math.random() * 58;
        s.style.left = `${x}vw`;
        s.style.top = `${y}vh`;
        s.style.background = color;
        s.style.color = color;
        s.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
        s.style.setProperty("--dy", `${(Math.sin(angle) * dist).toFixed(1)}px`);
        frag.appendChild(s);
        setTimeout(() => s.remove(), 1050);
      }
      layer.appendChild(frag);
    };

    spawnBurst();
    const iv = setInterval(() => {
      count++;
      if (count >= bursts) { clearInterval(iv); return; }
      spawnBurst();
    }, 520);
  }
};
