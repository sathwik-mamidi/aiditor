// Aiditor landing and legal pages. No framework, no build step.

function track(event) {
  if (typeof posthog !== "undefined") {
    posthog.capture(event);
  }
}

// ---------- Demo video modal ----------

function openDemoModal() {
  const modal = document.getElementById("demoModal");
  if (!modal) return;

  // The landing page defers the embed until someone asks for it.
  const iframe = modal.querySelector("iframe");
  if (iframe && iframe.dataset.src && !iframe.getAttribute("src")) {
    iframe.src = iframe.dataset.src;
  }

  modal.classList.add("show");
  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
  const close = modal.querySelector(".close-button");
  if (close) close.focus();
  track("demo_video_opened");
}

function closeDemoModal() {
  const modal = document.getElementById("demoModal");
  if (!modal) return;

  modal.classList.remove("show");
  modal.style.display = "none";
  document.body.style.overflow = "";

  // Stop playback.
  const iframe = modal.querySelector("iframe");
  if (iframe) {
    if (iframe.dataset.src) {
      iframe.removeAttribute("src");
    } else {
      const src = iframe.src;
      iframe.src = "";
      iframe.src = src;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("demoModal");

  document.querySelectorAll("[data-open-demo]").forEach((el) => {
    el.addEventListener("click", openDemoModal);
  });

  if (modal) {
    const closeButton = modal.querySelector(".close-button");
    if (closeButton) {
      closeButton.addEventListener("click", closeDemoModal);
      closeButton.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          closeDemoModal();
        }
      });
    }
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeDemoModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("show")) closeDemoModal();
    });
  }
});

// ---------- Cookie consent ----------

document.addEventListener("DOMContentLoaded", () => {
  const banner = document.getElementById("cookieConsentBanner");
  const accept = document.getElementById("acceptCookieConsent");
  if (!banner || !accept) return;

  let accepted = false;
  try {
    accepted = localStorage.getItem("cookieConsent") === "accepted";
  } catch (e) {
    /* storage unavailable */
  }

  if (!accepted) {
    setTimeout(() => banner.classList.remove("hidden"), 500);
  }

  accept.addEventListener("click", () => {
    try {
      localStorage.setItem("cookieConsent", "accepted");
    } catch (e) {
      /* storage unavailable */
    }
    banner.classList.add("hidden");
  });
});

// ---------- Mobile navigation ----------

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (!navToggle || !mobileNav) return;

  const setOpen = (open) => {
    mobileNav.classList.toggle("open", open);
    mobileNav.classList.toggle("hidden", !open);
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  navToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!mobileNav.classList.contains("open"));
  });

  document.addEventListener("click", (e) => {
    if (
      mobileNav.classList.contains("open") &&
      !mobileNav.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      setOpen(false);
    }
  });

  mobileNav.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
});

// ---------- Outbound source clicks ----------

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('a[href*="github.com/sathwik-mamidi/aiditor"]').forEach((link) => {
    link.addEventListener("click", () => track("source_link_clicked"));
  });
});

// ---------- Reveal on scroll ----------

document.addEventListener("DOMContentLoaded", () => {
  const targets = document.querySelectorAll(
    ".section-head, .steps, .caps, .asks, .stack-copy, .diagram, .pricing-grid, .selfhost > *, .faq-list, .cta-section, .demo-poster"
  );
  if (!("IntersectionObserver" in window) || !targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  targets.forEach((target) => {
    target.classList.add("reveal");
    observer.observe(target);
  });
});
