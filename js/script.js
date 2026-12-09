document.addEventListener("DOMContentLoaded", () => {
    const statusBanner = document.getElementById("status-banner");
    const sections = document.querySelectorAll("main section");

    let allProjects = [];
    let activeCategory = "All";
    let searchQuery = "";

    // Theme Toggle
    const themeToggle = document.getElementById("theme-toggle");
    const savedTheme = localStorage.getItem("portfolio-theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
        themeToggle.textContent = "Dark Mode";
    }

    themeToggle?.addEventListener("click", () => {
        const isLight = document.body.classList.toggle("light-theme");
        themeToggle.textContent = isLight ? "Dark Mode" : "Light Mode";
        localStorage.setItem("portfolio-theme", isLight ? "light" : "dark");
    });

    // Mobile Menu Toggle
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    menuToggle?.addEventListener("click", () => {
        const expanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!expanded));
        navLinks?.classList.toggle("open");
    });

    navLinks?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle?.setAttribute("aria-expanded", "false");
        });
    });

    // Back to Top
    document.getElementById("back-to-top")?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Fetch Portfolio Data
    fetch("data/portfolio.json")
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} while loading data/portfolio.json`);
            }
            return response.json();
        })
        .then((data) => {
            renderPortfolio(data);
            statusBanner?.classList.add("hidden");
            sections.forEach((sec) => sec.classList.remove("hidden"));
        })
        .catch((err) => {
            console.error("Portfolio load error:", err);
            if (statusBanner) {
                statusBanner.textContent = `Error loading portfolio: ${err.message}`;
                statusBanner.classList.add("error");
            }
        });

    function renderPortfolio(data) {
        const info = data?.personalInfo || {};

        // Hero & Nav
        const fullName = info.fullName || "Portfolio";
        document.title = `${fullName} | Portfolio`;
        setText("nav-brand", fullName);
        setText("hero-name", fullName);
        setText("hero-role", info.role || "");
        setText("hero-tagline", info.tagline || "");

        const cta = document.getElementById("hero-cta");
        if (cta) {
            cta.textContent = info.ctaText || "Explore Projects";
            cta.href = info.ctaLink || "#projects";
        }

        const profileImg = document.getElementById("profile-image");
        if (profileImg && info.profileImage) {
            profileImg.src = info.profileImage;
            profileImg.alt = info.profileAlt || fullName;
        }

        // About
        const aboutContainer = document.getElementById("about-content");
        if (aboutContainer) {
            const paragraphs = Array.isArray(info.about) ? info.about : [];
            aboutContainer.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
        }

        // Skills
        const skillsGrid = document.getElementById("skills-grid");
        if (skillsGrid && Array.isArray(data?.skills)) {
            skillsGrid.innerHTML = data.skills
                .map(
                    (group) => `
          <article class="card">
            <h3>${escapeHtml(group.category || "Skills")}</h3>
            <ul class="tag-list">
              ${(group.items || []).map((item) => `<li class="tag">${escapeHtml(item)}</li>`).join("")}
            </ul>
          </article>
        `
                )
                .join("");
        }

        // Projects & Filters
        allProjects = Array.isArray(data?.projects) ? data.projects : [];
        setupCategoryFilters(allProjects);
        renderProjects();

        document.getElementById("project-search")?.addEventListener("input", (e) => {
            searchQuery = e.target.value.trim().toLowerCase();
            renderProjects();
        });

        // Education
        const eduList = document.getElementById("education-list");
        if (eduList && Array.isArray(data?.education)) {
            eduList.innerHTML = data.education
                .map(
                    (edu) => `
          <article class="card">
            <h3>${escapeHtml(edu.degree || "")}</h3>
            <p class="muted">${escapeHtml(edu.institution || "")} • ${escapeHtml(edu.location || "")} (${escapeHtml(edu.period || "")})</p>
            <ul class="bullet-list">
              ${(edu.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
          </article>
        `
                )
                .join("");
        }

        // Contact & Footer (supports either info.email or data.contact.email)
        const email = info.email || data?.contact?.email || "";
        const emailEl = document.getElementById("contact-email");
        if (emailEl) {
            emailEl.textContent = email || "Not provided";
            emailEl.href = email ? `mailto:${email}` : "#";
        }

        setText("contact-location", info.location || data?.contact?.location || "");
        setText("footer-copyright", info.copyright || `© 2026 ${fullName}`);

        const socialContainer = document.getElementById("social-links");
        if (socialContainer && Array.isArray(data?.socialLinks)) {
            socialContainer.innerHTML = data.socialLinks
                .map(
                    (link) => `
          <a class="btn btn-secondary" href="${escapeHtml(link.url || "#")}" target="_blank" rel="noopener noreferrer">
            ${escapeHtml(link.platform || "Link")}
          </a>
        `
                )
                .join("");
        }
    }

    function setupCategoryFilters(projects) {
        const filterContainer = document.getElementById("category-filters");
        if (!filterContainer) return;

        const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
        filterContainer.innerHTML = categories
            .map(
                (cat) => `
        <button
          type="button"
          class="filter-btn ${cat === activeCategory ? "active" : ""}"
          data-category="${escapeHtml(cat)}"
        >
          ${escapeHtml(cat)}
        </button>
      `
            )
            .join("");

        filterContainer.querySelectorAll(".filter-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                activeCategory = btn.dataset.category || "All";
                filterContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                renderProjects();
            });
        });
    }

    function renderProjects() {
        const projectsGrid = document.getElementById("projects-grid");
        if (!projectsGrid) return;

        const filtered = allProjects.filter((project) => {
            const matchesCategory = activeCategory === "All" || project.category === activeCategory;
            const haystack = [
                project.title,
                project.description,
                project.category,
                ...(project.technologies || [])
            ]
                .join(" ")
                .toLowerCase();
            const matchesSearch = !searchQuery || haystack.includes(searchQuery);
            return matchesCategory && matchesSearch;
        });

        if (filtered.length === 0) {
            projectsGrid.innerHTML = `<p class="muted">No matching projects found.</p>`;
            return;
        }

        projectsGrid.innerHTML = filtered
            .map(
                (project) => `
        <article class="card project-card">
          ${
                    project.image
                        ? `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.imageAlt || project.title || "")}" class="project-img" onerror="this.style.display='none'" />`
                        : ""
                }
          <div class="project-meta">
            <span class="badge">${escapeHtml(project.category || "Project")}</span>
            <span class="muted">${escapeHtml(project.year || "")}</span>
          </div>
          <h3>${escapeHtml(project.title || "")}</h3>
          <p>${escapeHtml(project.description || "")}</p>
          <ul class="tag-list">
            ${(project.technologies || []).map((t) => `<li class="tag">${escapeHtml(t)}</li>`).join("")}
          </ul>
          <div class="project-links">
            ${
                    project.liveUrl && project.liveUrl !== "#"
                        ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo</a>`
                        : ""
                }
            ${
                    project.repoUrl && project.repoUrl !== "#"
                        ? `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code</a>`
                        : ""
                }
          </div>
        </article>
      `
            )
            .join("");
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
});
