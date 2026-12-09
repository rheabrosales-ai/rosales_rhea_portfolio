/* =========================================================
   JSON-Driven Portfolio — script.js
   Flow: fetch data/portfolio.json → check response → response.json()
         → render each section into the DOM → set up interactions
   ========================================================= */

const DATA_URL = "data/portfolio.json"; // relative path (works on GitHub Pages subpath)

// Cached DOM references
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const errorMessage = document.getElementById("errorMessage");
const mainContent = document.getElementById("main");

let allProjects = [];      
let activeFilter = "All";   
/* ---------------------------------------------------------
   Helper: create an element with optional class and text
   (textContent is used so JSON text is never run as HTML)
   --------------------------------------------------------- */
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/* =========================================================
   1. LOAD JSON (fetch + response check + parse + try/catch)
   ========================================================= */
async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });

    // Check that the request succeeded before parsing
    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status} (${response.statusText}).`);
    }

    const data = await response.json(); // parse JSON text into a JS object
    renderPortfolio(data);
    showContent();
  } catch (error) {
    console.warn("Portfolio load failed:", error);
    let message = "Please check your internet connection and try again.";
    if (error instanceof SyntaxError) {
      message = "The portfolio data file contains invalid JSON.";
    } else if (error.message) {
      message = error.message;
    }
    showError(message);
  }
}

function showLoading() {
  loadingState.hidden = false;
  errorState.hidden = true;
  mainContent.hidden = true;
}

function showContent() {
  loadingState.hidden = true;
  errorState.hidden = true;
  mainContent.hidden = false;
  setupActiveNav(); 
}

function showError(message) {
  loadingState.hidden = true;
  mainContent.hidden = true;
  errorState.hidden = false;
  errorMessage.textContent = message;
}

/* =========================================================
   2. RENDER — one function per section
   ========================================================= */
function renderPortfolio(data) {
  renderHero(data.personalInfo);
  renderAbout(data.personalInfo);
  renderSkills(data.skills);
  allProjects = data.projects || [];
  renderProjectFilters(allProjects);
  renderProjects();
  renderEducation(data.education);
  renderContact(data.socialLinks);
  renderFooter(data.personalInfo, data.footer);
}

function renderHero(info) {
  document.title = `${info.fullName} | Portfolio`;

  // Brand in the navbar: first name + accent dot
  const brand = document.getElementById("brand");
  brand.textContent = info.firstName || info.fullName;
  brand.appendChild(createEl("span", "", "."));

  document.getElementById("heroGreeting").textContent = "Hello, I'm";
  document.getElementById("heroName").textContent = info.fullName;
  document.getElementById("heroTitle").textContent = info.title;
  document.getElementById("heroTagline").textContent = info.tagline;

  const img = document.getElementById("profileImage");
  img.src = info.profileImage;
  img.alt = info.profileAlt || `Photo of ${info.fullName}`;

  const actions = document.getElementById("heroActions");
  actions.innerHTML = "";
  const cta = createEl("a", "btn", info.cta.label);
  cta.href = info.cta.link;
  const contactBtn = createEl("a", "btn btn-outline", "Contact Me");
  contactBtn.href = "#contact";
  actions.append(cta, contactBtn);
}

function renderAbout(info) {
  const aboutText = document.getElementById("aboutText");
  aboutText.innerHTML = "";
  info.about.forEach((paragraph) => {
    aboutText.appendChild(createEl("p", "", paragraph));
  });

  const interestList = document.getElementById("interestList");
  interestList.innerHTML = "";
  info.interests.forEach((interest) => {
    interestList.appendChild(createEl("li", "tag", interest));
  });
}

function renderSkills(skills) {
  const container = document.getElementById("skillsContainer");
  container.innerHTML = "";

  skills.forEach((group) => {
    const card = createEl("article", "skill-card");
    card.appendChild(createEl("h3", "", group.category));

    const list = document.createElement("ul");
    group.items.forEach((item) => list.appendChild(createEl("li", "", item)));

    card.appendChild(list);
    container.appendChild(card);
  });
}

/* Build filter buttons from every technology found in the projects */
function renderProjectFilters(projects) {
  const container = document.getElementById("projectFilters");
  container.innerHTML = "";

  const techs = new Set();
  projects.forEach((p) => p.technologies.forEach((t) => techs.add(t)));
  const options = ["All", ...techs];

  options.forEach((tech) => {
    const btn = createEl("button", "filter-btn", tech);
    btn.type = "button";
    btn.dataset.filter = tech;
    btn.setAttribute("aria-pressed", String(tech === activeFilter));
    container.appendChild(btn);
  });
}

/* Render project cards that match the current filter + search text */
function renderProjects() {
  const container = document.getElementById("projectsContainer");
  const searchText = document.getElementById("projectSearch").value.trim().toLowerCase();
  container.innerHTML = "";

  const visible = allProjects.filter((project) => {
    const matchesFilter = activeFilter === "All" || project.technologies.includes(activeFilter);
    const haystack = `${project.title} ${project.description} ${project.technologies.join(" ")}`.toLowerCase();
    return matchesFilter && haystack.includes(searchText);
  });

  visible.map(createProjectCard).forEach((card) => container.appendChild(card));

  if (visible.length === 0) {
    container.appendChild(createEl("p", "empty-msg", "No projects match your search."));
  }

  document.getElementById("projectCount").textContent =
    `Showing ${visible.length} of ${allProjects.length} project${allProjects.length === 1 ? "" : "s"}`;
}

function createProjectCard(project) {
  const card = createEl("article", "project-card");

  const img = document.createElement("img");
  img.src = project.image;
  img.alt = project.imageAlt || `Screenshot of ${project.title}`;
  img.loading = "lazy";
  img.width = 640;
  img.height = 400;

  const body = createEl("div", "project-body");
  body.appendChild(createEl("h3", "", project.title));
  body.appendChild(createEl("p", "", project.description));

  const techList = createEl("ul", "tag-list");
  techList.setAttribute("aria-label", "Technologies used");
  project.technologies.forEach((t) => techList.appendChild(createEl("li", "tag", t)));
  body.appendChild(techList);

  const link = createEl("a", "project-link", "View project →");
  link.href = project.link;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `View project: ${project.title} (opens in new tab)`);
  body.appendChild(link);

  card.append(img, body);
  return card;
}

function renderEducation(education) {
  const container = document.getElementById("educationContainer");
  container.innerHTML = "";

  education.forEach((edu) => {
    const item = createEl("li", "timeline-item");
    const head = createEl("div", "timeline-head");
    head.appendChild(createEl("h3", "", edu.institution));
    head.appendChild(createEl("span", "timeline-years", edu.years));

    item.appendChild(head);
    item.appendChild(createEl("p", "timeline-program", edu.program));
    item.appendChild(createEl("p", "", edu.description));
    container.appendChild(item);
  });
}

/* Simple inline SVG icons keyed by the "icon" value in JSON */
const ICONS = {
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm7 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75V21h-4V9.5Z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3c-2.76 0-5 2.24-5 5v2H7v4h2v7h4v-7h3l1-4h-4V9c0-.55.45-1 1-1Z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1 1"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1-1"/></svg>'
};

function renderContact(links) {
  const container = document.getElementById("contactContainer");
  container.innerHTML = "";

  links.forEach((link) => {
    const item = createEl("li", "contact-item");

    const icon = createEl("span", "contact-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = ICONS[link.icon] || ICONS.link; // icons come from our own code, not JSON

    const info = createEl("div", "contact-info");
    info.appendChild(createEl("strong", "", link.platform));
    const a = createEl("a", "", link.label);
    a.href = link.url;
    if (!link.url.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    info.appendChild(a);

    item.append(icon, info);

    // Email entries get a "Copy" button
    if (link.url.startsWith("mailto:")) {
      const copyBtn = createEl("button", "copy-btn", "Copy");
      copyBtn.type = "button";
      copyBtn.dataset.copy = link.url.replace("mailto:", "");
      copyBtn.setAttribute("aria-label", `Copy email address ${copyBtn.dataset.copy}`);
      item.appendChild(copyBtn);
    }

    container.appendChild(item);
  });
}

function renderFooter(info, footer) {
  document.getElementById("footerText").textContent =
    (footer && footer.text) || `Portfolio of ${info.fullName}`;
  document.getElementById("copyright").textContent =
    `© ${new Date().getFullYear()} ${info.fullName}. All rights reserved.`;
}

/* =========================================================
   3. INTERACTIVE FEATURES
   ========================================================= */

/* Feature 1: Mobile navigation menu */
function setupMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks.addEventListener("click", (e) => { if (e.target.matches("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });
}

/* Feature 2: Dark / light mode (remembered in localStorage) */
function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");
  const icon = btn.querySelector(".theme-icon");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    icon.textContent = theme === "dark" ? "☀" : "☾";
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }

  applyTheme(document.documentElement.getAttribute("data-theme") || "light");

  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
  });
}

/* Feature 3: Project filter by technology + live search */
function setupProjectFilterAndSearch() {
  document.getElementById("projectFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn)));
    renderProjects();
  });

  document.getElementById("projectSearch").addEventListener("input", renderProjects);
}

/* Feature 4: Back-to-top button */
function setupBackToTop() {
  const btn = document.getElementById("backToTop");
  window.addEventListener("scroll", () => { btn.hidden = window.scrollY < 400; }, { passive: true });
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0 });
    document.getElementById("brand").focus();
  });
}

/* Feature 5: Highlight the nav link of the section in view */
let navObserver = null;
function setupActiveNav() {
  if (navObserver) navObserver.disconnect();
  const links = document.querySelectorAll(".nav-link");

  navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isCurrent);
          if (isCurrent) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  document.querySelectorAll("main section[id]").forEach((section) => navObserver.observe(section));
}

/* Feature 6: Copy email to clipboard with a toast message */
function setupCopyEmail() {
  const toast = document.getElementById("toast");
  let timer;

  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  document.getElementById("contactContainer").addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      showToast("Email copied to clipboard!");
    } catch (err) {
      showToast("Couldn't copy — please copy it manually.");
    }
  });
}

/* =========================================================
   4. START
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupThemeToggle();
  setupProjectFilterAndSearch();
  setupBackToTop();
  setupCopyEmail();
  document.getElementById("retryBtn").addEventListener("click", loadPortfolio);
  loadPortfolio();
});
