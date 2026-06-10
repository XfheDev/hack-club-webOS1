# xfheOS

A personal web-based operating system built for the [Hack Club WebOS Jam](https://jams.hackclub.com/batch/webOS).

## Features

- **Window Manager** — Draggable, resizable windows with minimize, maximize, and close controls
- **Calculator** — Fully functional calculator with basic arithmetic operations
- **Notes** — Text editor that auto-saves to browser local storage
- **Browser** — Inline web browser powered by iframe
- **Paint** — Canvas drawing tool with color picker and brush size control
- **Live Clock** — Real-time clock displayed in the top navigation bar
- **macOS-style Dock** — Animated bottom dock for launching applications

## Tech Stack

- HTML5
- CSS3 (Vanilla, no frameworks)
- JavaScript (Vanilla, no frameworks)

## Getting Started

No build step required. Just open `index.html` in your browser.

```bash
git clone https://github.com/XfheDev/hack-club-webOS1.git
cd hack-club-webOS1
# Open index.html in your browser or serve with any static server
```

Or run locally with Python:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deployment

This project is a static site and can be deployed instantly to:

- **Vercel** — Import the repo, no configuration needed
- **GitHub Pages** — Enable Pages from the repo settings
- **Netlify** — Drag and drop the project folder

## License

MIT
