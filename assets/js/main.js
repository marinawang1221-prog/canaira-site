const FORM_ENDPOINT = "https://api.web3forms.com/submit";
const FORM_ACCESS_KEY = "8f87d23a-23e4-433d-98f2-4e59a2e871ca";

const translations = window.SITE_CONTENT || { zh: {}, en: {} };

const langToggle = document.getElementById("langToggle");
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const header = document.querySelector(".site-header");
const form = document.getElementById("assessForm");
const formSuccess = document.getElementById("formSuccess");
const formError = document.getElementById("formError");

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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = form.querySelector("#name").value.trim();
  const phone = form.querySelector("#phone").value.trim();
  const submitButton = form.querySelector('button[type="submit"]');

  if (!name || !phone) {
    form.querySelector("#name").focus();
    return;
  }

  formSuccess.classList.remove("show");
  formError.classList.remove("show");
  submitButton.disabled = true;

  if (!FORM_ACCESS_KEY) {
    formSuccess.classList.add("show");
    form.reset();
    submitButton.disabled = false;
    window.setTimeout(() => formSuccess.classList.remove("show"), 6000);
    return;
  }

  try {
    const data = new FormData(form);
    data.append("access_key", FORM_ACCESS_KEY);
    data.append("from_name", "CANAIRA Website");

    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    });

    if (response.ok) {
      formSuccess.classList.add("show");
      form.reset();
      window.setTimeout(() => formSuccess.classList.remove("show"), 6000);
    } else {
      formError.classList.add("show");
    }
  } catch (error) {
    formError.classList.add("show");
  } finally {
    submitButton.disabled = false;
  }
});

let saved = "zh";
try {
  saved = localStorage.getItem("canaira-lang") || "zh";
} catch (e) {}
applyLanguage(saved);
