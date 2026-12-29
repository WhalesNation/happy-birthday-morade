const SITE_CONFIG = window.SITE_CONFIG;

// Apply hero text & letter
document.getElementById("friendName").textContent = SITE_CONFIG.name;
document.getElementById("heroBadge").textContent = SITE_CONFIG.badgeText;
document.getElementById("heroSubtitle").textContent = SITE_CONFIG.subtitle;
document.title = `Happy Birthday, ${SITE_CONFIG.name} ✨`;

const letterEl = document.getElementById("letterContent");
if (SITE_CONFIG.letterGreeting) {
  const greeting = document.createElement("p");
  greeting.className = "letter-greeting";
  greeting.textContent = SITE_CONFIG.letterGreeting;
  letterEl.appendChild(greeting);
}

SITE_CONFIG.letterParagraphs.forEach((entry) => {
  const p = document.createElement("p");
  if (typeof entry === "string") {
    p.textContent = entry;
  } else {
    p.textContent = entry.text;
    if (entry.highlight) p.classList.add("letter-highlight");
  }
  letterEl.appendChild(p);
});

const sign = document.createElement("div");
sign.className = "letter-sign";
sign.textContent = SITE_CONFIG.letterSignature;
letterEl.appendChild(sign);

// ARC 02: Gentle Note For Missing Home
const heartNoteEl = document.getElementById("heartNoteContent");
if (SITE_CONFIG.heartNote) {
  if (SITE_CONFIG.heartNote.heading) {
    const heading = document.createElement("h3");
    heading.className = "heart-note-heading";
    heading.textContent = SITE_CONFIG.heartNote.heading;
    heartNoteEl.appendChild(heading);
  }

  SITE_CONFIG.heartNote.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    heartNoteEl.appendChild(p);
  });
}

// Background Music Setup
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const musicCfg = SITE_CONFIG.music || {};

let isMusicPlaying = false;
let userPausedMusic = false;
let resumeAfterVideo = false;

if (musicCfg.src) {
  bgMusic.src = musicCfg.src;
  bgMusic.volume = typeof musicCfg.volume === "number" ? musicCfg.volume : 0.45;
}

function syncMusicUI(playing) {
  isMusicPlaying = playing;
  musicToggle.classList.toggle("playing", playing);
  musicToggle.setAttribute("aria-pressed", String(playing));
  const title = musicCfg.title || "OST";
  musicLabel.textContent = playing ? `${title} · On` : `Play ${title}`;
}

async function playMusic() {
  if (!musicCfg.src) return;
  try {
    await bgMusic.play();
    userPausedMusic = false;
    syncMusicUI(true);
  } catch {
    syncMusicUI(false);
  }
}

function pauseMusic(byUser = false) {
  bgMusic.pause();
  if (byUser) userPausedMusic = true;
  syncMusicUI(false);
}

syncMusicUI(false);

musicToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!musicCfg.src) {
    musicLabel.textContent = "Add mp3 in data.js";
    return;
  }
  if (isMusicPlaying) {
    pauseMusic(true);
  } else {
    playMusic();
  }
});

if (musicCfg.startOnFirstTap !== false && musicCfg.src) {
  const unlockAudio = () => {
    if (!userPausedMusic && !isMusicPlaying) {
      playMusic();
    }
    document.removeEventListener("pointerdown", unlockAudio);
  };
  document.addEventListener("pointerdown", unlockAudio, { once: true });
}

document.getElementById("startEpisodeBtn").addEventListener("click", () => {
  if (!userPausedMusic && !isMusicPlaying && musicCfg.src) {
    playMusic();
  }
});

// Floating background sparkles
const sparklesLayer = document.getElementById("sparklesLayer");
for (let i = 0; i < 22; i++) {
  const s = document.createElement("span");
  s.className = "floating-sparkle";
  s.style.left = `${Math.random() * 100}%`;
  s.style.animationDuration = `${8 + Math.random() * 10}s`;
  s.style.animationDelay = `-${Math.random() * 14}s`;
  const size = 4 + Math.random() * 7;
  s.style.width = `${size}px`;
  s.style.height = `${size}px`;
  sparklesLayer.appendChild(s);
}

// Tap/Click Sparkle Burst
document.addEventListener("click", (e) => {
  if (e.target.closest("input, textarea, button, a")) return;
  for (let i = 0; i < 6; i++) {
    const star = document.createElement("span");
    star.className = "tap-star";
    star.textContent = i % 2 === 0 ? "✦" : "★";
    const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
    const dist = 26 + Math.random() * 34;
    star.style.left = `${e.clientX}px`;
    star.style.top = `${e.clientY}px`;
    star.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    star.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 750);
  }
});

// Gallery Rendering & Filtering
const galleryGrid = document.getElementById("galleryGrid");
function renderGallery(filter = "all") {
  galleryGrid.innerHTML = "";
  const items = SITE_CONFIG.memories.filter((m) => filter === "all" || m.type === filter);
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "memory-card";

    let mediaHtml = "";
    if (item.src && item.type === "photo") {
      mediaHtml = `<img src="${item.src}" alt="${item.caption}" loading="lazy" />`;
    } else if (item.src && item.type === "video") {
      mediaHtml = `<video src="${item.src}" muted playsinline></video>`;
    } else {
      const icon = item.type === "video" ? "🎬" : "📸";
      mediaHtml = `<div class="media-placeholder"><span>${icon}</span>Add ${item.type} in data.js</div>`;
    }

    card.innerHTML = `
      <div class="media-wrap">
        ${mediaHtml}
        <span class="type-pill">${item.type}</span>
      </div>
      <div class="memory-body">
        <div class="memory-date">${item.date}</div>
        <div class="memory-caption">${item.caption}</div>
      </div>
    `;
    card.addEventListener("click", () => openLightbox(item));
    galleryGrid.appendChild(card);
  });
}
renderGallery();

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGallery(btn.dataset.filter);
  });
});

// Lightbox
const lightbox = document.getElementById("lightbox");
const lightboxMedia = document.getElementById("lightboxMedia");

function closeLightbox() {
  const video = lightboxMedia.querySelector("video");
  if (video) video.pause();
  lightbox.classList.remove("open");
  lightboxMedia.innerHTML = "";
  if (resumeAfterVideo && !userPausedMusic) {
    resumeAfterVideo = false;
    playMusic();
  }
}

function openLightbox(item) {
  lightboxMedia.innerHTML = "";
  if (item.src && item.type === "photo") {
    lightboxMedia.innerHTML = `<img src="${item.src}" alt="${item.caption}" />`;
  } else if (item.src && item.type === "video") {
    if (isMusicPlaying) {
      resumeAfterVideo = true;
      pauseMusic(false);
    }
    lightboxMedia.innerHTML = `<video src="${item.src}" controls autoplay playsinline></video>`;
  } else {
    lightboxMedia.innerHTML = `<div style="padding:48px;color:#e0f2fe;text-align:center;">Add your ${item.type} file path in <strong>data.js</strong> to preview it here.</div>`;
  }
  document.getElementById("lightboxDate").textContent = item.date;
  document.getElementById("lightboxCaption").textContent = item.caption;
  lightbox.classList.add("open");
}

document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Make a Wish (Saved privately on her device via localStorage)
const wishInput = document.getElementById("wishInput");
const wishStatus = document.getElementById("wishStatus");
const shootingStar = document.getElementById("shootingStar");
const savedWish = localStorage.getItem("birthday_sealed_wish");

if (savedWish) {
  wishInput.value = savedWish;
  wishStatus.textContent = "Wish sealed. May the universe answer you in ways even better than you imagined ✨";
  wishStatus.classList.add("show");
}

document.getElementById("sealWishBtn").addEventListener("click", () => {
  const wish = wishInput.value.trim();
  if (!wish) {
    wishStatus.textContent = "Write a wish first before releasing it to the sky!";
    wishStatus.classList.add("show");
    return;
  }
  localStorage.setItem("birthday_sealed_wish", wish);
  shootingStar.classList.remove("fly");
  void shootingStar.offsetWidth;
  shootingStar.classList.add("fly");
  wishStatus.textContent = "Wish sealed. May the universe answer you in ways even better than you imagined ✨";
  wishStatus.classList.add("show");
});

// Scroll Reveal Observer
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, { threshold: 0.14 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
