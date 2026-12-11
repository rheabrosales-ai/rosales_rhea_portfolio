# JSON-Driven Personal Portfolio Website

**Author:** Rhea Bajao Rosales — Section: AIRBR1
**Course:** IT 110 – Final Project

- **Repository:** https://github.com/rheabrosales-ai/rosales_rhea_portfolio.git
 
- **Live Site:** https://rheabrosales-ai.github.io/rosales_rhea_portfolio/

## Description

A personal portfolio website that presents my profile, skills, projects, education, and contact links. All portfolio content is stored in `data/portfolio.json`. JavaScript loads the file with `fetch()`, parses it with `response.json()`, and builds every section in the DOM. The HTML file only holds the semantic page structure and empty containers.

## Technologies

- HTML5 (semantic elements: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- CSS3 (Flexbox, CSS Grid, custom properties, media queries)
- Vanilla JavaScript (ES6+, `fetch`, `async/await`, DOM methods)
- JSON (static data file)
- GitHub Pages (hosting)

## Features

**Core (data-driven)**
- Loads all content from `data/portfolio.json` using `fetch()`
- Checks `response.ok` before parsing, uses `try/catch` for errors
- Loading spinner while data is retrieved; readable error message with a "Try again" button if loading fails
- Skills, projects, education, social links, interests, and about paragraphs are rendered from arrays with `forEach` / `map`
- Adding a new object to any array in the JSON shows it on the site after refresh — no HTML or JS changes needed

**Interactive features**
1. **Mobile menu** — hamburger button opens/closes the navigation on small screens (Esc closes it)
2. **Dark / light mode** — theme toggle, remembered with `localStorage`
3. **Project filter** — technology buttons are generated automatically from the projects' `technologies` arrays
4. **Project search** — live text search across project titles, descriptions, and technologies
5. **Back-to-top button** — appears after scrolling down
6. **Active navigation** — highlights the menu link of the section currently on screen (`IntersectionObserver`)
7. **Copy email** — copies the email address to the clipboard and shows a toast message

**Design and accessibility**
- Responsive layout for desktop, tablet (≤ 860px), and mobile (≤ 480px)
- Visible keyboard focus styles, skip-to-content link, descriptive `alt` text, ARIA labels on icon buttons
- All interactive elements are real `<button>` or `<a>` elements

## Folder Structure

```
Lastname_Firstname_Section/
├── index.html
├── README.md
├── data/
│   └── portfolio.json
├── css/
│   └── style.css
├── js/
│   └── script.js
└── images/
    ├── profile.jpg
    ├── project1.jpg
    ├── project2.jpg
    └── project3.jpg
```

## How It Works (JSON → fetch → DOM)

1. The page opens and shows the loading state.
2. `loadPortfolio()` calls `fetch("data/portfolio.json")`.
3. If `response.ok` is false, an error is thrown and the error state is shown.
4. Otherwise `response.json()` turns the text into a JavaScript object.
5. `renderPortfolio(data)` passes each part of the object to its own render function (`renderSkills`, `renderProjects`, etc.).
6. Each render function loops over its array and creates elements with `document.createElement`, then appends them to the empty containers in `index.html`.

## Adding a New Project (Data Test)

Open `data/portfolio.json` and add a new object at the end of the `projects` array (remember the comma after the previous `}`):

```json
{
  "title": "New Project",
  "description": "Short description of the project.",
  "image": "images/project4.jpg",
  "imageAlt": "Screenshot of the new project",
  "technologies": ["HTML", "CSS"],
  "link": "https://github.com/USERNAME/new-project"
}
```

Save and refresh the page. The new card appears automatically, and any new technology gets its own filter button.

## Running Locally

`fetch()` does not work when opening `index.html` directly with `file://`. Use a local server instead, for example the **Live Server** extension in VS Code, or:

```
python -m http.server 8000
```

then open http://localhost:8000.

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop view of the deployed portfolio](screenshots/desktop.png) | ![Mobile view of the deployed portfolio](screenshots/mobile.png) |

## Acknowledgments

- Social icons are simple inline SVGs drawn for this project.
- No frameworks or external libraries were used.

