# Chrome DevTools – Developer Tools Practical Lab

A beginner-friendly, responsive learning website for exploring Chrome DevTools and essential developer tools through short lessons and interactive exercises.

## Features

- Dashboard with module shortcuts and task progress.
- Lessons and working demos for Elements, Console, Sources, Network, Performance, Memory, Application, Security, and Lighthouse.
- Five live GET requests to JSONPlaceholder, with actual HTTP status, response data, loading states, and per-request error handling.
- Practical checklist with progress saved in browser storage.
- Documentation form with locally saved notes, screenshot uploads, and Markdown export.
- Local Storage, Session Storage, cookie, style editing, JavaScript error, debugging, and CPU workload exercises.
- Responsive layout and keyboard-accessible navigation.

## Run locally

1. Clone or download this repository.
2. Open `index.html` in a current browser.
3. For the live Network module, use a local web server and allow network access to `jsonplaceholder.typicode.com`. For example, with Python installed:

   ```sh
   python -m http.server 8000
   ```

   Then visit `http://localhost:8000`.

No build step, package installation, or framework is required. Browser storage and cookies are origin-scoped; using a local server gives the most consistent storage behavior.

## Tools used

- HTML5 for semantic page structure.
- CSS3 for the responsive dashboard and component styling.
- Vanilla JavaScript for navigation, interactive examples, persistence, and API requests.
- JSONPlaceholder REST API for real sample data (`posts`, `users`, `comments`, `albums`, and `todos`).
- Chrome DevTools for the real-world activities described in the lessons.

## Practical tasks

1. Inspect a live website.
2. Identify and debug a JavaScript error.
3. Analyse at least 5 API requests.
4. Debug using breakpoints.
5. Record a performance trace.
6. Inspect cookies and browser storage.
7. Run a Lighthouse audit.
8. Capture screenshots of findings.

Mark tasks complete in the checklist. The checklist and documentation are saved in this browser, not uploaded to a server. Screenshots are limited to five images and saved locally in browser storage.

## Project files

- `index.html` — page structure and learning content.
- `styles.css` — responsive layout and visual styles.
- `script.js` — navigation, demos, API requests, and browser persistence.
- `README.md` — setup and project guide.

## Performance Analysis

**Tool:** Chrome DevTools – Performance

### Practical Steps

1. Opened the Performance tab.
2. Started performance recording.
3. Interacted with the website.
4. Stopped the recording.
5. Analysed the performance timeline.

### What I Learned

- How to record website performance.
- How to inspect JavaScript execution.
- How to understand browser rendering.
- How to identify performance bottlenecks.

### Screenshot

![Performance Analysis](performance.png)
