/* ==========================================================================
   Portfolio Interactive Engine
   - Particle constellation canvas (theme-aware, respects reduced motion)
   - Scroll progress bar & sticky navbar state
   - Dark / Light theme toggle persisted in localStorage
   - Mobile navigation drawer
   - Scroll reveal observer + animated counters + skill bars + SVG rings
   - Typewriter role cycler
   - Interactive quote carousel (Work & Consistency theme)
   - Code tab switcher + clipboard copy
   - Filterable project cards + detail modal
   - Subtle 3D tilt hover on cards
   - Contact form validation + simulated submission feedback + toast
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Toast Helper ---------- */
  function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  /* ---------- Theme Toggle ---------- */
  const themeBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  function updateThemeIcon() {
    if (!themeBtn) return;
    const isLight = root.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.innerHTML = isLight
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  }

  updateThemeIcon();
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    updateThemeIcon();
  });

  /* ---------- Mobile Menu ---------- */
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  menuToggle?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (e) => {
    if (!navLinks || !menuToggle) return;
    if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Scroll Progress & Header ---------- */
  const scrollBar = document.querySelector(".scroll-progress");
  const header = document.querySelector(".site-header");

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollBar) {
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollBar.style.width = pct + "%";
    }
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 20);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Particle Constellation Background ---------- */
  const canvas = document.getElementById("bg-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(72, Math.max(28, Math.floor((width * height) / 24000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.9 + 0.8
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";
      const dotColor = isLight ? "rgba(2, 132, 199, 0.35)" : "rgba(56, 189, 248, 0.42)";
      const lineRGB = isLight ? "79, 70, 229" : "56, 189, 248";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const distMouse = Math.hypot(dxm, dym);
        if (distMouse < 130 && distMouse > 0) {
          p.x += (dxm / distMouse) * 0.65;
          p.y += (dym / distMouse) * 0.65;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${(1 - dist / 135) * (isLight ? 0.14 : 0.17)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    resize();
    draw();
  }

  /* ---------- Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated Counters ---------- */
  const counterEls = document.querySelectorAll("[data-count]");
  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    if (isNaN(target)) return;
    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && counterEls.length) {
    const cio = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counterEls.forEach((el) => cio.observe(el));
  } else {
    counterEls.forEach(animateCounter);
  }

  /* ---------- Skill Bars & SVG Rings ---------- */
  const skillFills = document.querySelectorAll(".skill-fill[data-width]");
  if ("IntersectionObserver" in window && skillFills.length) {
    const sio = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.width = entry.target.dataset.width + "%";
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    skillFills.forEach((el) => sio.observe(el));
  } else {
    skillFills.forEach((el) => (el.style.width = el.dataset.width + "%"));
  }

  const rings = document.querySelectorAll(".ring-progress[data-percent]");
  rings.forEach((ring) => {
    const r = parseFloat(ring.getAttribute("r")) || 46;
    const circ = 2 * Math.PI * r;
    ring.style.strokeDasharray = `${circ}`;
    ring.style.strokeDashoffset = `${circ}`;
  });

  if ("IntersectionObserver" in window && rings.length) {
    const rio = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const r = parseFloat(entry.target.getAttribute("r")) || 46;
          const circ = 2 * Math.PI * r;
          const pct = parseFloat(entry.target.dataset.percent) || 0;
          entry.target.style.strokeDashoffset = `${circ - (pct / 100) * circ}`;
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    rings.forEach((el) => rio.observe(el));
  }

  /* ---------- Typewriter Role Cycler ---------- */
  const typedEl = document.getElementById("typed-role");
  if (typedEl) {
    const phrases = [
      "First-Year Engineering Student",
      "Learning C Programming & Logic",
      "Building Projects with Python",
      "Driven by Work & Consistency",
      "D. Y. Patil Innovation & Engineering, Varale"
    ];
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    function typeLoop() {
      const current = phrases[pIdx];
      if (!deleting) {
        typedEl.textContent = current.slice(0, cIdx + 1);
        cIdx++;
        if (cIdx === current.length) {
          deleting = true;
          return setTimeout(typeLoop, 1800);
        }
        return setTimeout(typeLoop, 52);
      } else {
        typedEl.textContent = current.slice(0, cIdx - 1);
        cIdx--;
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          return setTimeout(typeLoop, 320);
        }
        return setTimeout(typeLoop, 26);
      }
    }

    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      typeLoop();
    }
  }

  /* ---------- Interactive Quote Spotlight ---------- */
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteDotsWrap = document.getElementById("quote-dots");
  if (quoteText && quoteAuthor) {
    const quotes = [
      {
        text: "Small daily improvements over time lead to stunning results. Consistency beats intensity every single time.",
        author: "— Daily Discipline Principle"
      },
      {
        text: "Hard work opens the door, but consistency is what keeps you growing until you master the craft.",
        author: "— Engineering Mindset"
      },
      {
        text: "Success isn't always about greatness. It's about consistency. Consistent hard work leads to success.",
        author: "— Dwayne Johnson"
      },
      {
        text: "First solve the problem, then write the code — and show up every day to write it a little better.",
        author: "— Inspired by John Johnson"
      },
      {
        text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
        author: "— Will Durant"
      }
    ];

    let qIndex = 0;
    let quoteTimer = null;

    if (quoteDotsWrap) {
      quotes.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.className = "quote-dot" + (idx === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Show quote ${idx + 1}`);
        dot.addEventListener("click", () => showQuote(idx));
        quoteDotsWrap.appendChild(dot);
      });
    }

    function showQuote(idx) {
      qIndex = (idx + quotes.length) % quotes.length;
      quoteText.classList.add("fade");
      setTimeout(() => {
        quoteText.textContent = `"${quotes[qIndex].text}"`;
        quoteAuthor.textContent = quotes[qIndex].author;
        quoteText.classList.remove("fade");
      }, 240);
      quoteDotsWrap?.querySelectorAll(".quote-dot").forEach((d, i) => {
        d.classList.toggle("active", i === qIndex);
      });
      restartQuoteTimer();
    }

    function restartQuoteTimer() {
      clearInterval(quoteTimer);
      if (!prefersReducedMotion) {
        quoteTimer = setInterval(() => showQuote(qIndex + 1), 5800);
      }
    }

    document.getElementById("quote-prev")?.addEventListener("click", () => showQuote(qIndex - 1));
    document.getElementById("quote-next")?.addEventListener("click", () => showQuote(qIndex + 1));
    quoteText.textContent = `"${quotes[0].text}"`;
    quoteAuthor.textContent = quotes[0].author;
    restartQuoteTimer();
  }

  /* ---------- Interactive Code Tabs & Copy ---------- */
  document.querySelectorAll("[data-code-window]").forEach((win) => {
    const tabs = win.querySelectorAll(".code-tab");
    const panels = win.querySelectorAll(".code-panel");
    const copyBtn = win.querySelector(".code-copy-btn");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.target;
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panels.forEach((p) => p.classList.toggle("active", p.id === target));
      });
    });

    copyBtn?.addEventListener("click", () => {
      const activePanel = win.querySelector(".code-panel.active");
      const text = activePanel ? activePanel.innerText : "";
      if (!text) return;
      navigator.clipboard?.writeText(text).then(() => {
        showToast("Code snippet copied to clipboard!");
      }).catch(() => {
        showToast("Select and copy the snippet manually.");
      });
    });
  });

  /* ---------- Copy Email / Data Buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      if (!value) return;
      navigator.clipboard?.writeText(value).then(() => {
        showToast(`Copied: ${value}`);
      }).catch(() => {
        showToast(`Value: ${value}`);
      });
    });
  });

  /* ---------- Project Filter ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const projectCards = document.querySelectorAll(".project-card[data-category]");
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        projectCards.forEach((card) => {
          const cats = (card.dataset.category || "").split(/\s+/);
          const show = filter === "all" || cats.includes(filter);
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  /* ---------- Project Detail Modal ---------- */
  const modal = document.getElementById("project-modal");
  if (modal) {
    const mTitle = modal.querySelector("#modal-title");
    const mBadge = modal.querySelector("#modal-badge");
    const mDesc = modal.querySelector("#modal-desc");
    const mPoints = modal.querySelector("#modal-points");
    const mTags = modal.querySelector("#modal-tags");
    const mLink = modal.querySelector("#modal-github");

    document.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".project-card");
        if (!card) return;
        mTitle.textContent = card.dataset.title || "Project Details";
        mBadge.textContent = card.dataset.badge || "Academic Build";
        mDesc.textContent = card.dataset.desc || "";
        mLink.href = card.dataset.github || "https://github.com/shreyash-0311";

        const points = (card.dataset.points || "").split("|").filter(Boolean);
        mPoints.innerHTML = points.map((p) => `<li>${p}</li>`).join("");

        const tags = (card.dataset.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
        mTags.innerHTML = tags.map((t) => `<span class="tag">${t}</span>`).join("");

        modal.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });

    function closeModal() {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }

    modal.querySelector("#modal-close")?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });
  }

  /* ---------- Subtle 3D Tilt Hover ---------- */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card-interactive").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Print Resume Button ---------- */
  document.querySelectorAll("[data-print-resume]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.print();
    });
  });

  if (window.location.hash === "#print" && document.getElementById("resume-sheet")) {
    const printBtn = document.querySelector("[data-print-resume]");
    printBtn?.focus();
    setTimeout(() => showToast("Click \"Download / Print PDF\" to save your resume."), 450);
  }

  /* ---------- Contact Form Handling ---------- */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = contactForm.querySelector("#name").value.trim();
      const email = contactForm.querySelector("#email").value.trim();
      const subject = contactForm.querySelector("#subject").value.trim();
      const message = contactForm.querySelector("#message").value.trim();

      if (!name || !email || !message) {
        formStatus.style.color = "#fbbf24";
        formStatus.textContent = "Please fill in your name, email, and message.";
        return;
      }

      formStatus.style.color = "var(--accent-emerald)";
      formStatus.textContent = `Thanks, ${name}! Your message has been prepared. Connect directly via Email, GitHub, or LinkedIn for instant replies.`;
      showToast("Message validated — ready to send!");

      const mailtoBtn = document.getElementById("open-mailto-btn");
      if (mailtoBtn) {
        const encodedSubject = encodeURIComponent(subject || `Portfolio Inquiry from ${name}`);
        const encodedBody = encodeURIComponent(`Hi,\n\n${message}\n\nBest regards,\n${name}\n(${email})`);
        mailtoBtn.href = `mailto:shreyashpotne@gmail.com?subject=${encodedSubject}&body=${encodedBody}`;
        mailtoBtn.style.display = "inline-flex";
      }
      contactForm.reset();
    });
  }

  /* ---------- Dynamic Year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
