import { anugrahProfile } from "../data/anugrah.js";

export function runExperiencePreloader() {
  const preloader = document.getElementById("experience-preloader");
  const progressBar = document.getElementById("exp-progress-bar");
  const statusText = document.getElementById("exp-status-text");
  const statusPct = document.getElementById("exp-status-pct");

  if (!preloader) return Promise.resolve();

  return new Promise((resolve) => {
    let currentPct = 0;
    let targetPct = 20;
    let isFinished = false;
    let completedOnce = false;
    let safetyTimer = null;

    const setStatus = (pct) => {
      if (statusText) {
        if (pct < 34) statusText.textContent = "Blowing up sunny balloons 🎈…";
        else if (pct < 68) statusText.textContent = "Stacking chocolates & teddies 🍫🧸…";
        else if (pct < 96) statusText.textContent = "Lighting Candle #1 🎂…";
        else statusText.textContent = "Party time is ready! ✨";
      }
      if (statusPct) statusPct.textContent = `${Math.min(100, Math.round(pct))}%`;
      if (progressBar) progressBar.style.width = `${Math.min(100, pct)}%`;
    };

    const completeLoading = () => {
      if (completedOnce) return;
      completedOnce = true;
      isFinished = true;
      targetPct = 100;
      if (safetyTimer) clearTimeout(safetyTimer);
    };

    let rafId = null;
    const animate = () => {
      if (currentPct < targetPct) {
        const delta = Math.max(1.2, (targetPct - currentPct) * 0.22);
        currentPct = Math.min(targetPct, currentPct + delta);
        setStatus(currentPct);
      }
      if (currentPct >= 99.5 && isFinished) {
        setStatus(100);
        cancelAnimationFrame(rafId);
        setTimeout(() => {
          preloader.classList.add("fade-out");
          setTimeout(() => {
            preloader.remove();
            resolve();
          }, 600);
        }, 240);
        return;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const imagesToPreload = [
      ...(anugrahProfile.memories || []).map(m => m.image),
      anugrahProfile.showcase?.image
    ].filter(Boolean);

    let loadedItems = 0;
    const totalItems = imagesToPreload.length + 2;

    const onItemDone = () => {
      loadedItems++;
      targetPct = Math.max(targetPct, Math.min(97, (loadedItems / totalItems) * 100));
      if (loadedItems >= totalItems) completeLoading();
    };

    safetyTimer = setTimeout(completeLoading, 2400);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onItemDone).catch(onItemDone);
    } else {
      onItemDone();
    }

    if (document.readyState === "complete") onItemDone();
    else window.addEventListener("load", onItemDone, { once: true });

    imagesToPreload.forEach(src => {
      const img = new Image();
      img.onload = () => {
        if (img.decode) img.decode().then(onItemDone).catch(onItemDone);
        else onItemDone();
      };
      img.onerror = onItemDone;
      img.src = src;
    });
  });
}
