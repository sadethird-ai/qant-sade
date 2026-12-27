const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const drawerClose = document.getElementById("drawerClose");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const mobileDrawer = document.getElementById("mobileDrawer");
const scrollProgress = document.getElementById("scrollProgress");
const hero = document.getElementById("hero");
const heroBg = document.getElementById("heroBg");
const heroSpotlight = document.getElementById("heroSpotlight");
const form = document.getElementById("contactForm");
const toast = document.getElementById("toast");

document.getElementById("year").textContent = new Date().getFullYear();

// Disable text selection, dragging & long-press menus outside inputs
document.addEventListener("selectstart", (e) => {
  if (!e.target.closest("input, textarea")) e.preventDefault();
});
document.addEventListener("dragstart", (e) => {
  if (!e.target.closest("input, textarea")) e.preventDefault();
});
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("input, textarea")) e.preventDefault();
});

// Theme persistence (icon-only Sun / Moon)
function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("grix-theme", theme);
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
}

const savedTheme = localStorage.getItem("grix-theme");
applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark");

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// Right-side drawer controls
function openDrawer() {
  mobileDrawer.hidden = false;
  drawerBackdrop.hidden = false;
  requestAnimationFrame(() => mobileDrawer.classList.add("open"));
  document.body.classList.add("drawer-open");
  menuToggle.setAttribute("aria-expanded", "true");
}

function closeDrawer() {
  mobileDrawer.classList.remove("open");
  document.body.classList.remove("drawer-open");
  menuToggle.setAttribute("aria-expanded", "false");
  drawerBackdrop.hidden = true;
  setTimeout(() => {
    if (!mobileDrawer.classList.contains("open")) {
      mobileDrawer.hidden = true;
    }
  }, 280);
}

menuToggle.addEventListener("click", openDrawer);
drawerClose.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

mobileDrawer.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeDrawer);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
    closeDrawer();
  }
});

// Scroll progress, hero parallax, active nav link
const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav-links a")];
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function onScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgress.style.width = `${pct}%`;

  if (!prefersReduced && heroBg) {
    heroBg.style.setProperty("--parallax-y", `${Math.min(scrollTop * 0.22, 120)}px`);
  }

  let currentId = "";
  for (const sec of sections) {
    if (scrollTop >= sec.offsetTop - 160) {
      currentId = sec.id;
    }
  }
  navLinks.forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === currentId);
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Hero cursor spotlight
if (hero && heroSpotlight && !prefersReduced) {
  hero.addEventListener("pointermove", (e) => {
    const rect = hero.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    heroSpotlight.style.setProperty("--mx", `${x}%`);
    heroSpotlight.style.setProperty("--my", `${y}%`);
  });
}

// IntersectionObserver reveals
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// Animated metric counters
const metricObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";

      if (prefersReduced || target === 0) {
        el.textContent = `${target}${suffix}`;
        metricObserver.unobserve(el);
        return;
      }

      const duration = 1100;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
      metricObserver.unobserve(el);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll(".metric-value").forEach((el) => metricObserver.observe(el));

// Interactive 3D card tilt + glow
if (!prefersReduced) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 9;
      const ry = (px - 0.5) * 9;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}

// Contact form + toast
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function setError(field, msg) {
  const el = document.querySelector(`.error[data-for="${field}"]`);
  if (el) el.textContent = msg;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();

  setError("name", "");
  setError("email", "");
  setError("message", "");

  let valid = true;
  if (!name) {
    setError("name", "Please enter your name.");
    valid = false;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("email", "Please enter a valid email.");
    valid = false;
  }
  if (message.length < 5) {
    setError("message", "Message must be at least 5 characters.");
    valid = false;
  }

  if (!valid) return;

  showToast(`Message ready for GRIX — thanks, ${name}!`);
  form.reset();
});
