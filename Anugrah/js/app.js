import { anugrahProfile } from "../data/anugrah.js";
import { SceneEngine } from "./scene-engine.js";
import { Anim } from "./animation-engine.js";
import { AudioEngine } from "./audio-engine.js";
import { InteractionEngine } from "./interaction-engine.js";
import { runExperiencePreloader } from "./preloader.js";
import { el, button, sleep } from "./utils.js";

const app = document.querySelector("#app");
const starsContainer = document.querySelector("#stars");
const particlesContainer = document.querySelector("#particles");
const balloonsLayer = document.querySelector("#balloons-layer");
const skyMood = document.querySelector("#sky-mood");
const entryScreen = document.querySelector("#entry-screen");
const enterBtn = document.querySelector("#enter-btn");
const audioToggleBtn = document.querySelector("#audio-toggle");
const audioIcon = document.querySelector("#audio-icon");
const progressFill = document.querySelector("#story-progress-fill");
const hudLeft = document.querySelector("#hud-left");
const hudBackBtn = document.querySelector("#hud-back-btn");
const hudPill = document.querySelector("#hud-pill");

const audio = new AudioEngine();
audio.setup();

let userInteracted = false;
function onFirstInteraction() {
  if (userInteracted) return;
  userInteracted = true;
  audio.unlock();
}

audioToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  onFirstInteraction();
  const muted = audio.toggleMute();
  audioIcon.textContent = muted ? "🔇" : "♪";
  audioToggleBtn.setAttribute("aria-label", muted ? "Unmute Sound" : "Mute Sound");
});

/* =========================================================================
   STORYBOOK ATMOSPHERE: STARS, FLOATING TOYS/CHOCOLATES & POPPABLE BALLOONS
   ========================================================================= */

function generateStars(count = 56) {
  starsContainer.innerHTML = "";
  const colors = ["#fff8d6", "#ffd84d", "#ff9ec4", "#7cd8ff", "#7ef2c2"];
  for (let i = 0; i < count; i++) {
    const s = el("span", "star");
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.setProperty("--sz", `${(1.8 + Math.random() * 2.8).toFixed(1)}px`);
    s.style.setProperty("--op", (0.28 + Math.random() * 0.7).toFixed(2));
    s.style.setProperty("--dur", `${2.2 + Math.random() * 3.2}s`);
    s.style.setProperty("--del", `${(Math.random() * 2.5).toFixed(2)}s`);
    s.style.setProperty("--col", colors[i % colors.length]);
    starsContainer.appendChild(s);
  }
}

function generateFloatingCharms(count = 16) {
  particlesContainer.innerHTML = "";
  const charms = ["🍫", "🍬", "🧸", "⭐", "🦋", "🍼", "🌈", "✨", "🍭", "👑"];
  for (let i = 0; i < count; i++) {
    const c = el("div", "float-charm", charms[i % charms.length]);
    c.style.left = `${4 + Math.random() * 92}%`;
    c.style.setProperty("--fs", `${18 + Math.random() * 12}px`);
    c.style.setProperty("--speed", `${13 + Math.random() * 12}s`);
    c.style.setProperty("--drift", `${(Math.random() * 54 - 27).toFixed(0)}px`);
    c.style.setProperty("--rot", `${(Math.random() * 44 - 22).toFixed(0)}deg`);
    c.style.setProperty("--del", `${(Math.random() * 12).toFixed(2)}s`);
    particlesContainer.appendChild(c);
  }
}

function generateBalloons(count = 9) {
  if (!balloonsLayer) return;
  balloonsLayer.innerHTML = "";
  const palettes = [
    ["#ffd84d", "#f59e0b"], // sunny yellow
    ["#ff9ec4", "#ec4899"], // cotton-candy pink
    ["#7cd8ff", "#0ea5e9"], // baby sky blue
    ["#7ef2c2", "#10b981"], // mint green
    ["#d9b8ff", "#8b5cf6"]  // dreamy lavender
  ];

  for (let i = 0; i < count; i++) {
    const b = el("div", "sky-balloon");
    b.setAttribute("role", "button");
    b.setAttribute("aria-label", "Pop balloon");
    const [c1, c2] = palettes[i % palettes.length];
    const w = 36 + Math.random() * 16;
    b.style.left = `${4 + (i * (90 / count)) + Math.random() * 4}%`;
    b.style.setProperty("--bw", `${w.toFixed(0)}px`);
    b.style.setProperty("--bh", `${(w * 1.24).toFixed(0)}px`);
    b.style.setProperty("--bcol", c1);
    b.style.setProperty("--bcol2", c2);
    b.style.setProperty("--bdur", `${15 + Math.random() * 10}s`);
    b.style.setProperty("--bdel", `${(Math.random() * 11).toFixed(1)}s`);
    b.style.setProperty("--bdrift", `${(Math.random() * 40 - 20).toFixed(0)}px`);

    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onFirstInteraction();
      audio.playPop();
      Anim.spawnSparkles(e.clientX, e.clientY, 16);
      Anim.spawnEmojiBurst(e.clientX, e.clientY, ["🍫", "⭐", "🍬", "✨"], 5);
      b.classList.add("popped");
      setTimeout(() => b.classList.remove("popped"), 4500);
    });
    balloonsLayer.appendChild(b);
  }
}

const SKY_MOODS = [
  "radial-gradient(circle at 50% 24%, #4f3391 0%, #2c1e66 52%, #19113b 100%)",
  "radial-gradient(circle at 50% 22%, #59358c 0%, #321f6e 52%, #1b1240 100%)",
  "radial-gradient(circle at 50% 24%, #633488 0%, #341e6b 54%, #1a113c 100%)",
  "radial-gradient(circle at 50% 26%, #6e397e 0%, #3b206c 52%, #1c123f 100%)",
  "radial-gradient(circle at 50% 24%, #523b8f 0%, #2d2169 52%, #18113a 100%)",
  "radial-gradient(circle at 50% 24%, #5c3a85 0%, #312168 52%, #1a123d 100%)",
  "radial-gradient(circle at 50% 24%, #483287 0%, #271b5e 54%, #160f36 100%)",
  "radial-gradient(circle at 50% 26%, #663d7a 0%, #372166 52%, #1b113c 100%)",
  "radial-gradient(circle at 50% 22%, #5c3180 0%, #2d1a5c 54%, #160e33 100%)",
  "radial-gradient(circle at 50% 26%, #6b3878 0%, #381e63 52%, #1a103b 100%)",
  "radial-gradient(circle at 50% 22%, #3a2673 0%, #20154d 54%, #120c2d 100%)"
];

const CHAPTER_NAMES = [
  "1 December",
  "Toybox Prep",
  "Cute Clues",
  "Turns ONE!",
  "Family Wishes",
  "Photo Album",
  "Starry Collage",
  "I ♥ AM ONE",
  "Magic Gift",
  "Cake Time!",
  "Little Star"
];

function wrapScene(children, additionalClass = "") {
  const scene = el("section", `scene ${additionalClass}`.trim());
  const inner = el("div", "scene-inner");
  children.forEach(c => { if (c) inner.appendChild(c); });
  scene.appendChild(inner);
  return scene;
}

/* =========================================================================
   SHARED FULLSCREEN LIGHTBOX MODAL
   ========================================================================= */
const lightbox = el("div", "expanded-modal");
const lbClose = button("✕", "close-expanded", "Close photograph");
const lbContent = el("div", "expanded-content");
const lbImgWrap = el("div", "expanded-image-wrap");
const lbImg = document.createElement("img");
lbImg.alt = "Anugrah photo";
lbImgWrap.appendChild(lbImg);
const lbTitle = el("h2", "expanded-title");
const lbCaption = el("p", "expanded-caption");
lbContent.append(lbImgWrap, lbTitle, lbCaption);
lightbox.append(lbClose, lbContent);
document.body.appendChild(lightbox);

const closeLightbox = () => lightbox.classList.remove("open");
lbClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox || e.target === lbContent) closeLightbox();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

function openLightbox(src, title, caption) {
  lbImg.src = src;
  lbTitle.textContent = title;
  lbCaption.textContent = caption;
  lightbox.classList.add("open");
}

/* =========================================================================
   SCENE 00: STORYBOOK BOOT TERMINAL
   ========================================================================= */
async function showInitialization() {
  const overlay = el("div", "init-screen");
  const box = el("div", "terminal-box");
  const topBar = el("div", "terminal-top-bar");
  topBar.innerHTML = `
    <span class="t-dot pink"></span>
    <span class="t-dot yellow"></span>
    <span class="t-dot mint"></span>
    <span class="t-title">anugrah_turns_one.magic</span>
  `;
  box.appendChild(topBar);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  const lines = anugrahProfile.bootLines;
  await sleep(260);
  for (let i = 0; i < lines.length; i++) {
    const p = el("p", `terminal-line ${i === lines.length - 1 ? "last-line" : ""}`);
    box.appendChild(p);
    await Anim.type(p, `✦ ${lines[i]}`, 20);
    if (i < lines.length - 1) await sleep(240);
  }
  const cursor = el("span", "cursor-blink");
  box.lastElementChild.appendChild(cursor);
  audio.playSparkleRun();
  await sleep(720);
  overlay.classList.add("fade-out");
  await sleep(760);
  overlay.remove();
}

/* =========================================================================
   SCENES 01 THROUGH 11
   ========================================================================= */

// SCENE 01: ONCE UPON A DECEMBER
function buildScene01() {
  const icon = el("div", "storybook-crown-icon", "👑");
  const eyebrow = el("div", "eyebrow", "1 DECEMBER • CHAPTER ONE");
  const title = el("h1", "title beat", "One whole year ago…");
  title.style.setProperty("--delay", "0.2s");

  const singleLines = el("div", "single-lines");
  const lines = [
    "our smallest bro arrived and stole every heart. 💛",
    "365 days of giggles, cuddles & tiny footsteps.",
    "Countless chocolates, balloons & sunny smiles.",
    "Today belongs to our little prince!"
  ];

  lines.forEach((txt, idx) => {
    const p = el("p", "stagger-line", txt);
    p.style.setProperty("--delay", `${0.55 + idx * 0.45}s`);
    singleLines.appendChild(p);
  });

  const nextBtn = button("Start the Adventure 🎈 →", "action-tap");
  nextBtn.style.setProperty("--delay", "2.4s");
  nextBtn.addEventListener("click", () => {
    audio.playBell(587.33, 1.4, 0.1, "sine");
    engine.next();
  });

  return wrapScene([icon, eyebrow, title, singleLines, nextBtn]);
}

// SCENE 02: THE BIRTHDAY PREP PARADE
function buildScene02() {
  const eyebrow = el("div", "eyebrow", "PARTY PREP PARADE");

  const floating = el("div", "floating-elements");
  const items = [
    { icon: "🍼", delay: "0.15s" },
    { icon: "🧸", delay: "0.35s" },
    { icon: "🍫", delay: "0.55s" },
    { icon: "🎈", delay: "0.75s" },
    { icon: "🦋", delay: "0.95s" }
  ];
  items.forEach(item => {
    const elItem = el("div", "ambient-item");
    elItem.style.setProperty("--delay", item.delay);
    elItem.innerHTML = `<span>${item.icon}</span>`;
    floating.appendChild(elItem);
  });

  const title = el("h1", "title beat", "We packed a toybox of magic!");
  title.style.setProperty("--delay", "0.25s");

  const subtitle = el("p", "subtitle beat", "Balloons to pop, chocolates to sneak, teddy hugs, and the cutest photos ever.");
  subtitle.style.setProperty("--delay", "0.6s");

  const punchline = el("p", "subtitle beat gold-accent", "All for ONE super special little boy! 👑");
  punchline.style.setProperty("--delay", "1.0s");

  const nextBtn = button("Play the Clue Game 🧸 →", "action-tap");
  nextBtn.style.setProperty("--delay", "1.25s");
  nextBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, floating, title, subtitle, punchline, nextBtn]);
}

// SCENE 03: INTERACTIVE TOYBOX CLUES
function buildScene03() {
  const eyebrow = el("div", "eyebrow", "GUESS WHO!");
  const title = el("h1", "title beat", "Who is turning ONE today?");
  title.style.setProperty("--delay", "0.18s");

  const clueStage = el("div", "clue-stage");
  const whisperBox = el("div", "whisper-modal");
  const clues = anugrahProfile.clues;

  clues.forEach((c, i) => {
    const card = button("", `clue-card clue-pos-${i + 1}`, `Clue: ${c.label}`);
    card.innerHTML = `<span class="clue-icon">${c.icon}</span><span class="clue-label">${c.label}</span>`;

    card.addEventListener("click", (e) => {
      onFirstInteraction();
      card.classList.add("tapped");
      Anim.spawnSparkles(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 18);
      Anim.spawnEmojiBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, [c.icon, "⭐", "✨"], 6);
      audio.playBell(440 + i * 95, 1.5, 0.13, "sine");
      whisperBox.innerHTML = `<div class="whisper-pill">${c.whisper}</div>`;

      if (c.id === "ribbon") {
        setTimeout(() => {
          if (engine.index === 2) engine.next();
        }, 950);
      }
    });
    clueStage.appendChild(card);
  });

  const nextBtn = button("Reveal the Birthday Boy! ✨ →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.75s");
  nextBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, title, clueStage, whisperBox, nextBtn]);
}

// SCENE 04: THE BIG REVEAL — ANUGRAH TURNS ONE!
function buildScene04() {
  const badgeStage = el("div", "one-badge-stage beat");
  badgeStage.style.setProperty("--delay", "0.15s");
  badgeStage.innerHTML = `
    <div class="one-halo"></div>
    <span class="butterfly-orbit b-left" aria-hidden="true">🦋</span>
    <span class="butterfly-orbit b-right" aria-hidden="true">🦋</span>
    <div class="one-circle">
      <span class="one-crown" aria-hidden="true">👑</span>
      <span class="one-number">1</span>
    </div>
  `;

  const eyebrow = el("div", "eyebrow", "1 DECEMBER • TURNING ONE");
  const title = el("h1", "title huge beat", anugrahProfile.displayName);
  title.style.setProperty("--delay", "0.35s");

  const subtitle = el("p", "subtitle beat gold-accent", "Happy 1st Birthday, Little Bro! 🎂🎈🍫");
  subtitle.style.setProperty("--delay", "0.65s");

  const nextBtn = button("Read Hugs & Wishes 💛 →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.95s");
  nextBtn.addEventListener("click", () => engine.next());

  const scene = wrapScene([badgeStage, eyebrow, title, subtitle, nextBtn]);
  scene._onEnter = () => {
    Anim.spawnEmojiBurst(window.innerWidth / 2, window.innerHeight * 0.38, ["🎈", "👑", "🍫", "🧸", "⭐", "🦋"], 14);
  };
  return scene;
}

// SCENE 05: HUGS & WISHES CAROUSEL
function buildScene05() {
  const eyebrow = el("div", "eyebrow", "HUGS & WISHES");
  const title = el("h1", "title beat", "Love From Everyone 💛");
  title.style.setProperty("--delay", "0.18s");

  const messageStage = el("div", "message-stage beat");
  messageStage.style.setProperty("--delay", "0.38s");
  const dotsContainer = el("div", "message-dots");

  const messages = anugrahProfile.messages;
  let activeIdx = 0;
  const cards = [];
  const dots = [];
  const tilts = [-1.8, 1.5, -1.2, 1.6];

  messages.forEach((m, idx) => {
    const card = el("article", `message-card ${idx === 0 ? "active-message" : ""}`);
    card.style.setProperty("--tilt", `${tilts[idx % tilts.length]}deg`);
    card.innerHTML = `
      <span class="message-emoji" aria-hidden="true">${m.emoji}</span>
      <p class="message-quote">“${m.text}”</p>
      <small class="message-author">— ${m.author}</small>
    `;
    messageStage.appendChild(card);
    cards.push(card);

    const dot = button("", `msg-dot ${idx === 0 ? "active" : ""}`, `Show wish ${idx + 1}`);
    dot.addEventListener("click", (e) => { e.stopPropagation(); showMsg(idx); });
    dotsContainer.appendChild(dot);
    dots.push(dot);
  });

  function showMsg(targetIdx) {
    const prev = activeIdx;
    activeIdx = targetIdx;
    cards.forEach((c, i) => {
      c.classList.toggle("active-message", i === activeIdx);
      c.classList.toggle("prev-message", i === prev && prev !== activeIdx);
    });
    dots.forEach((d, i) => d.classList.toggle("active", i === activeIdx));
    audio.playBell(440 + targetIdx * 55, 1.4, 0.09, "sine");
  }

  messageStage.addEventListener("click", () => showMsg((activeIdx + 1) % messages.length));
  new InteractionEngine({
    onSwipeLeft: () => showMsg((activeIdx + 1) % messages.length),
    onSwipeRight: () => showMsg((activeIdx - 1 + messages.length) % messages.length)
  }).attachTouch(messageStage);

  const hint = el("p", "subtitle", "Tap or swipe cards to read more wishes ✨");
  hint.style.fontSize = "12.5px";
  hint.style.marginTop = "4px";

  const nextBtn = button("Open Cute Photo Album 📷 →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.75s");
  nextBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, title, messageStage, dotsContainer, hint, nextBtn]);
}

// SCENE 06: ANUGRAH'S CUTE PHOTO ALBUM (4 EDITED POLAROIDS)
function buildScene06() {
  const eyebrow = el("div", "eyebrow", "CUTEST MOMENTS ALBUM");
  const title = el("h1", "title beat", "Little Prince Gallery 📸");
  title.style.setProperty("--delay", "0.18s");

  const memoryStage = el("div", "memory-stage beat");
  memoryStage.style.setProperty("--delay", "0.35s");

  const photoFrame = el("div", "photo-frame");
  const sticker = el("div", "photo-sticker", "👑 1 December");
  const photoInner = el("div", "photo-inner");
  const img = document.createElement("img");
  img.className = "photo-image";
  img.alt = "Anugrah 1st birthday memory";
  photoInner.appendChild(img);

  const lip = el("div", "photo-caption-lip");
  const lipTitle = el("span", "", "");
  const lipHint = el("span", "photo-caption-hint", "Tap to zoom 🔍");
  lip.append(lipTitle, lipHint);

  photoFrame.append(sticker, photoInner, lip);
  memoryStage.appendChild(photoFrame);

  const controls = el("div", "memory-controls");
  const prevBtn = button("←", "nav-arrow", "Previous photo");
  const counter = el("span", "memory-counter", "01 / 04");
  const nextBtn = button("→", "nav-arrow", "Next photo");
  controls.append(prevBtn, counter, nextBtn);
  memoryStage.appendChild(controls);

  const memories = anugrahProfile.memories;
  let currentIndex = 0;

  function renderMemory() {
    const mem = memories[currentIndex];
    counter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(memories.length).padStart(2, "0")}`;
    sticker.textContent = mem.badge;
    lipTitle.textContent = mem.title;
    img.src = mem.image;
  }

  prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex - 1 + memories.length) % memories.length;
    renderMemory();
    audio.playBell(493.88, 1.3, 0.09, "sine");
  });

  nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex + 1) % memories.length;
    renderMemory();
    audio.playBell(587.33, 1.3, 0.09, "sine");
  });

  photoFrame.addEventListener("click", () => {
    const mem = memories[currentIndex];
    openLightbox(mem.image, mem.title, mem.caption);
  });

  const interaction = new InteractionEngine({
    onSwipeLeft: () => nextBtn.click(),
    onSwipeRight: () => prevBtn.click()
  });
  interaction.attachTouch(photoFrame);
  interaction.attachParallax(photoFrame, 6);
  renderMemory();

  const nextSceneBtn = button("See Them Together ⭐ →", "action-tap");
  nextSceneBtn.style.setProperty("--delay", "0.7s");
  nextSceneBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, title, memoryStage, nextSceneBtn]);
}

// SCENE 07: CONSTELLATION OF CUTEST MOMENTS
function buildScene07() {
  const eyebrow = el("div", "eyebrow", "STARRY MEMORIES");
  const constellation = el("div", "constellation-wrapper beat");
  constellation.style.setProperty("--delay", "0.22s");

  anugrahProfile.memories.forEach((mem, i) => {
    const photo = el("div", `mini-photo const-${i + 1}`);
    const img = document.createElement("img");
    img.src = mem.image;
    img.alt = mem.title;
    photo.appendChild(img);
    photo.addEventListener("click", () => openLightbox(mem.image, mem.title, mem.caption));
    constellation.appendChild(photo);
  });

  const title = el("h1", "title beat", "Every giggle is pure gold.");
  title.style.setProperty("--delay", "0.4s");

  const subtitle = el("p", "subtitle beat", "Four adorable snapshots — and this is only Chapter ONE of Anugrah's story! 🌈");
  subtitle.style.setProperty("--delay", "0.7s");

  const nextBtn = button("See His Big Day Poster 👑 →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.95s");
  nextBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, constellation, title, subtitle, nextBtn]);
}

// SCENE 08: GRAND 1ST BIRTHDAY SHOWCASE ("I ♥ AM ONE — 1 DECEMBER")
function buildScene08() {
  const data = anugrahProfile.showcase;
  const eyebrow = el("div", "eyebrow", data.eyebrow);
  const title = el("h1", "title beat", data.title);
  title.style.setProperty("--delay", "0.18s");

  const stage = el("div", "collage-stage");

  const noteBox = el("div", "collage-note-box beat");
  noteBox.style.setProperty("--delay", "0.35s");
  noteBox.append(
    el("p", "collage-note-text", `“${data.note}”`),
    el("p", "collage-subnote-text", data.subnote)
  );

  const banner = el("div", "letter-banner");
  data.bannerLetters.forEach(ch => {
    if (ch === " ") banner.appendChild(el("span", "letter-badge space"));
    else banner.appendChild(el("span", "letter-badge", ch));
  });
  noteBox.appendChild(banner);

  const frame = el("div", "collage-photo-frame beat");
  frame.style.setProperty("--delay", "0.6s");
  const inner = el("div", "collage-inner");
  const img = document.createElement("img");
  img.className = "collage-img";
  img.src = data.image;
  img.alt = "Anugrah 1st Birthday Studio Portrait";
  inner.appendChild(img);

  const lip = el("div", "collage-caption-lip");
  lip.append(
    el("span", "", "My 1st Birthday • 1 December 🧸"),
    el("span", "photo-caption-hint", "Tap to enlarge 🔍")
  );
  frame.append(inner, lip);

  frame.addEventListener("click", () => openLightbox(data.image, data.title, data.caption));
  stage.append(noteBox, frame);

  const nextBtn = button("Open the Magic Gift 🎁 →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.85s");
  nextBtn.addEventListener("click", () => engine.next());

  return wrapScene([eyebrow, title, stage, nextBtn]);
}

// SCENE 09: THE MAGIC TOYBOX GIFT
function buildScene09() {
  const g = anugrahProfile.gift;
  const eyebrow = el("div", "eyebrow", g.eyebrow);
  const title = el("h1", "title beat", g.title);
  title.style.setProperty("--delay", "0.18s");

  const subtitle = el("p", "subtitle beat", g.message);
  subtitle.style.setProperty("--delay", "0.4s");

  const spotlightWrap = el("div", "gift-spotlight beat");
  spotlightWrap.style.setProperty("--delay", "0.55s");
  const beam = el("div", "spotlight-beam");

  const gift = el("div", "gift-container");
  gift.setAttribute("role", "button");
  gift.setAttribute("tabindex", "0");
  gift.setAttribute("aria-label", "Open Anugrah's birthday gift");
  gift.innerHTML = `
    <div class="gift-body">
      <div class="gift-ribbon-vertical"></div>
      <div class="gift-ribbon-horizontal"></div>
      <div class="gift-inner-glow"></div>
    </div>
    <div class="gift-lid-wrapper">
      <div class="gift-bow-mesh"></div>
    </div>
  `;

  const revealText = el("p", "gift-reveal-text", g.revealText);
  spotlightWrap.append(beam, gift, revealText);

  const hintBtn = button(g.instruction, "action-tap");
  hintBtn.style.setProperty("--delay", "0.8s");

  let opened = false;
  const triggerGift = (e) => {
    if (opened) return;
    opened = true;
    onFirstInteraction();
    gift.classList.add("opened");
    hintBtn.style.opacity = "0";
    hintBtn.style.pointerEvents = "none";
    audio.playSparkleRun();
    const x = (e && e.clientX) || window.innerWidth / 2;
    const y = (e && e.clientY) || window.innerHeight / 2;
    Anim.spawnSparkles(x, y, 36);
    Anim.spawnEmojiBurst(x, y, ["🍫", "🍬", "🧸", "🎈", "👑", "🦋", "🎂"], 18);

    const curIdx = engine.index;
    setTimeout(() => {
      if (engine.index === curIdx) engine.next();
    }, 2000);
  };

  gift.addEventListener("click", triggerGift);
  hintBtn.addEventListener("click", triggerGift);

  const scene = wrapScene([eyebrow, title, subtitle, spotlightWrap, hintBtn]);
  scene._reset = () => {
    opened = false;
    gift.classList.remove("opened");
    hintBtn.style.opacity = "";
    hintBtn.style.pointerEvents = "";
  };
  return scene;
}

// SCENE 10: THE BIG 1ST BIRTHDAY CAKE CELEBRATION PEAK
function buildScene10() {
  const c = anugrahProfile.celebration;
  const eyebrow = el("div", "eyebrow", c.eyebrow);
  const title = el("h1", "title beat", c.titlePrefix);
  title.style.setProperty("--delay", "0.16s");

  const hugeName = el("h2", "title huge beat", c.titleName);
  hugeName.style.setProperty("--delay", "0.32s");

  const cakeWrap = el("div", "cake-wrapper beat");
  cakeWrap.style.setProperty("--delay", "0.48s");
  cakeWrap.setAttribute("role", "button");
  cakeWrap.setAttribute("tabindex", "0");
  cakeWrap.setAttribute("aria-label", "Tap cake to blow out Candle 1");

  const candlesRow = el("div", "candles-row");
  candlesRow.innerHTML = `
    <div class="candle-one-wrap">
      <div class="candle-flame"></div>
      <span class="candle-one-num">1</span>
    </div>
  `;

  cakeWrap.append(
    el("div", "cake-halo"),
    el("div", "cake-plate"),
    el("div", "cake-tier-bottom"),
    el("div", "cake-tier-top"),
    candlesRow
  );

  const wishSubtitle = el("p", "subtitle beat", c.tapHint);
  wishSubtitle.style.setProperty("--delay", "0.65s");

  const msgCard = el("div", "full-birthday-message");
  msgCard.appendChild(el("p", "birthday-card-text", c.cardText));

  const nextBtn = button("Our Final Birthday Blessing ⭐ →", "action-tap");
  nextBtn.style.setProperty("--delay", "0.95s");
  nextBtn.addEventListener("click", () => engine.next());

  const scene = wrapScene([eyebrow, title, hugeName, cakeWrap, wishSubtitle, msgCard, nextBtn]);

  let blownOut = false;
  const blowCandle = (e) => {
    if (blownOut) return;
    blownOut = true;
    onFirstInteraction();
    candlesRow.classList.add("flames-out");
    scene.classList.add("celebration-active");
    wishSubtitle.textContent = c.wishedText;
    wishSubtitle.classList.add("gold-accent");

    audio.setMode("celebration");
    const x = (e && e.clientX) || window.innerWidth / 2;
    const y = (e && e.clientY) || window.innerHeight / 2;
    Anim.spawnSparkles(x, y, 42);
    Anim.spawnEmojiBurst(x, y, ["🎂", "🎈", "🍫", "🧸", "🎉", "🌈", "👑"], 20);
    Anim.launchConfetti(120);
    setTimeout(() => Anim.launchFireworks(9), 380);
  };

  cakeWrap.addEventListener("click", blowCandle);
  cakeWrap.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blowCandle(); }
  });

  scene._reset = () => {
    blownOut = false;
    candlesRow.classList.remove("flames-out");
    scene.classList.remove("celebration-active");
    wishSubtitle.textContent = c.tapHint;
    wishSubtitle.classList.remove("gold-accent");
  };
  return scene;
}

// SCENE 11: COZY STARRY BEDTIME FINALE
function buildScene11() {
  const f = anugrahProfile.finale;
  const starsPill = el("div", "quiet-stars", "🧸 ⭐ 👑 ⭐ 🎈");
  const eyebrow = el("div", "eyebrow", f.eyebrow);

  const closingSeq = el("div", "closing-sequence");
  const lines = [f.line1, f.line2, f.title, f.line3, f.closing];

  lines.forEach((l, idx) => {
    const p = el("p", `closing-line ${idx === 2 ? "gold-accent" : ""}`, l);
    p.style.setProperty("--delay", `${0.35 + idx * 0.5}s`);
    closingSeq.appendChild(p);
  });

  const skyHint = el("p", "subtitle beat", "Tap anywhere on the sky for birthday shooting stars & chocolates! ✨🍫");
  skyHint.style.setProperty("--delay", "2.6s");
  skyHint.style.fontSize = "12.5px";

  const actions = el("div", "finale-actions beat");
  actions.style.setProperty("--delay", "2.8s");

  const photosBtn = button("📷 Revisit Cute Photos", "replay-btn");
  photosBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    engine.goTo(5);
  });

  const replayBtn = button("↺ Replay Storybook", "replay-btn");
  replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    engine.scenes.forEach(s => { if (s._reset) s._reset(); });
    audio.setMode("quiet");
    engine.goTo(0);
  });

  actions.append(photosBtn, replayBtn);

  const scene = wrapScene([starsPill, eyebrow, closingSeq, skyHint, actions]);
  scene.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    Anim.spawnShootingStar(e.clientX, e.clientY);
    Anim.spawnEmojiBurst(e.clientX, e.clientY, ["⭐", "🍫", "🎈", "✨"], 6);
    audio.playBell(587.33 + Math.random() * 200, 1.4, 0.08, "sine");
  });
  return scene;
}

/* =========================================================================
   ENGINE BOOTSTRAP
   ========================================================================= */

const engine = new SceneEngine({
  root: app,
  onSceneChange: (index) => {
    if (skyMood) skyMood.style.background = SKY_MOODS[index] || SKY_MOODS[0];
    if (progressFill) progressFill.style.width = `${((index + 1) / engine.scenes.length) * 100}%`;
    if (hudLeft) hudLeft.classList.add("visible");
    if (hudBackBtn) hudBackBtn.classList.toggle("hidden-btn", index <= 0);
    if (hudPill) hudPill.textContent = `${String(index + 1).padStart(2, "0")}/${engine.scenes.length} • ${CHAPTER_NAMES[index] || ""}`;

    const activeScene = engine.getCurrentScene();
    if (activeScene && typeof activeScene._onEnter === "function") {
      activeScene._onEnter();
    }

    if (index === 3) audio.setMode("reveal");
    else if (index === 10) audio.setMode("finale");
    else if (index !== 9) audio.setMode("quiet");
  }
});

generateStars(56);
generateFloatingCharms(16);
generateBalloons(9);

engine.mount([
  buildScene01,
  buildScene02,
  buildScene03,
  buildScene04,
  buildScene05,
  buildScene06,
  buildScene07,
  buildScene08,
  buildScene09,
  buildScene10,
  buildScene11
], false);

if (hudBackBtn) {
  hudBackBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    engine.prev();
  });
}

window.addEventListener("keydown", (e) => {
  if (lightbox.classList.contains("open") || engine.index < 0) return;
  if (e.key === "ArrowRight") engine.next();
  else if (e.key === "ArrowLeft") engine.prev();
});

let started = false;
async function startStorybook(e) {
  if (started) return;
  started = true;
  onFirstInteraction();
  audio.playSparkleRun();

  const x = (e && e.clientX) || window.innerWidth / 2;
  const y = (e && e.clientY) || window.innerHeight / 2;
  Anim.spawnSparkles(x, y, 24);
  Anim.spawnEmojiBurst(x, y, ["🎈", "🧸", "🍫", "👑", "⭐"], 10);

  if (entryScreen) {
    entryScreen.classList.add("fade-out");
    setTimeout(() => entryScreen.remove(), 700);
  }

  await runExperiencePreloader();
  await showInitialization();

  if (app) {
    app.style.visibility = "visible";
    app.style.opacity = "1";
  }
  engine.goTo(0);
}

if (enterBtn) {
  enterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startStorybook(e);
  });
}
if (entryScreen) {
  entryScreen.addEventListener("click", startStorybook);
}
