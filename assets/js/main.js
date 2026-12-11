const translations = window.SITE_CONTENT || { zh: {}, en: {} };

const langToggle = document.getElementById("langToggle");
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const header = document.querySelector(".site-header");
const form = document.getElementById("assessForm");
const formSuccess = document.getElementById("formSuccess");

function applyLanguage(lang) {
  const dict = translations[lang];
  if (!dict) return;

  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  if (dict.page_title) document.title = dict.page_title;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const key = el.dataset.i18nPh;
    if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
  });

  langToggle.querySelectorAll("[data-lang]").forEach((span) => {
    span.classList.toggle("active", span.dataset.lang === lang);
  });

  try {
    localStorage.setItem("canaira-lang", lang);
  } catch (e) {}
}

langToggle.addEventListener("click", () => {
  const current = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
  applyLanguage(current === "zh" ? "en" : "zh");
});

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.classList.toggle("open", open);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.classList.remove("open");
  });
});

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = form.querySelector("#name").value.trim();
  const phone = form.querySelector("#phone").value.trim();

  if (!name || !phone) {
    form.querySelector("#name").focus();
    return;
  }

  formSuccess.classList.add("show");
  form.reset();
  window.setTimeout(() => formSuccess.classList.remove("show"), 6000);
});

let saved = "zh";
try {
  saved = localStorage.getItem("canaira-lang") || "zh";
} catch (e) {}
applyLanguage(saved);
