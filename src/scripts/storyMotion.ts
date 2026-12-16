export function initStoryMotion(): void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  const show = (el: HTMLElement) => {
    el.classList.add("is-visible");
    el.style.setProperty("--settle", "1");
  };

  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(show);
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show(entry.target as HTMLElement);
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -28px 0px" }
    );

    const revealAboveViewport = () => {
      const vh = window.innerHeight || 900;
      for (const el of reveals) {
        if (el.classList.contains("is-visible")) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.96) {
          show(el);
          revealObserver.unobserve(el);
        }
      }
    };

    for (const el of reveals) {
      revealObserver.observe(el);
    }
    revealAboveViewport();
    window.addEventListener("scroll", revealAboveViewport, { passive: true });
  }

  // Video play/pause optimization based on viewport visibility
  const videos = Array.from(document.querySelectorAll<HTMLVideoElement>("video[data-auto-pause]"));
  if (videos.length > 0 && "IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const vid = entry.target as HTMLVideoElement;
          if (reducedMotion) {
            vid.pause();
            continue;
          }
          if (entry.isIntersecting) {
            if (vid.dataset.userPaused !== "true") {
              vid.play().catch(() => {});
            }
          } else {
            vid.pause();
          }
        }
      },
      { threshold: 0.15 }
    );
    for (const vid of videos) {
      videoObserver.observe(vid);
    }
  }

  const progressBar = document.getElementById("story-progress-bar");
  const parallaxEls = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax], [data-orb]"));
  const stageEls = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
  const connectorPaths = Array.from(document.querySelectorAll<SVGPathElement>(".story-connector-path"));
  const floatingCta = document.getElementById("floating-cta");
  const heroEl = document.getElementById("hero");
  const contactEl = document.getElementById("contact");

  let rafPending = false;

  const updateScroll = () => {
    rafPending = false;
    const scrollY = window.scrollY;
    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, scrollY / docMax));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${pct})`;
    }

    if (!reducedMotion) {
      const vh = window.innerHeight || 900;
      for (const el of parallaxEls) {
        const rect = el.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        el.style.setProperty("--p", p.toFixed(3));
      }

      for (const el of stageEls) {
        const rect = el.getBoundingClientRect();
        const settle = Math.max(0, Math.min(1, (vh * 0.9 - rect.top) / (vh * 0.45)));
        el.style.setProperty("--settle", settle.toFixed(3));
      }

      for (const pathEl of connectorPaths) {
        const svg = pathEl.closest("svg");
        if (!svg) continue;
        const rect = svg.getBoundingClientRect();
        const draw = Math.max(0, Math.min(1, (vh * 0.88 - rect.top) / (vh * 0.42)));
        pathEl.style.setProperty("--draw", draw.toFixed(3));
      }
    } else {
      for (const el of stageEls) el.style.setProperty("--settle", "1");
      for (const pathEl of connectorPaths) pathEl.style.setProperty("--draw", "1");
    }

    if (floatingCta && heroEl && contactEl) {
      const heroRect = heroEl.getBoundingClientRect();
      const contactRect = contactEl.getBoundingClientRect();
      const pastHero = heroRect.bottom < 160;
      const nearContact = contactRect.top < window.innerHeight * 0.85;
      floatingCta.setAttribute("data-visible", pastHero && !nearContact ? "true" : "false");
    }

    root.style.setProperty("--story-scroll", pct.toFixed(3));
  };

  const onScroll = () => {
    if (!rafPending) {
      rafPending = true;
      window.requestAnimationFrame(updateScroll);
    }
  };

  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}
