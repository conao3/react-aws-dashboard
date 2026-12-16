<p align="center"><img src="docs/assets/banner.png" alt="react-aws-dashboard: A desktop app template with a Python backend and a React frontend" width="880"></p>

<p align="center"><strong>A desktop app template with a Python backend and a React frontend</strong></p>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/react-aws-dashboard" alt="License"></a> <a href="https://github.com/conao3/react-aws-dashboard/stargazers"><img src="https://img.shields.io/github/stars/conao3/react-aws-dashboard?style=flat" alt="GitHub stars"></a></p>

<p align="center"><a href="#installation">Installation</a> | <a href="#development">Development</a> | <a href="#how-it-works">How It Works</a> | <a href="#license">License</a></p>

<h1>react-aws-dashboard</h1>

A desktop application template combining a Python backend with a React frontend using Eel.

## Overview

This project provides a starting point for building cross-platform desktop applications with:

- **Backend**: Python with Eel for native desktop integration
- **Frontend**: React 19 with TypeScript and Vite
- **Packaging**: PyInstaller for creating standalone executables

Eel acts as a bridge between Python and the browser-based UI, allowing seamless communication between the two layers.

## Requirements

- Python 3.15
- Node.js 22.12 or later (Node.js 24 LTS recommended)
- Poetry (Python package manager) and the pnpm version pinned in `web-src/package.json`
- Chrome or Chromium for the Eel desktop window

## Installation

### Backend Setup

```bash
poetry install
```

### Frontend Setup

```bash
cd web-src
pnpm install --frozen-lockfile
```

## Development

### Build the Frontend

```bash
cd web-src
pnpm build
```

The build replaces the generated `web/` directory at the repository root, which Eel serves to the desktop window.

### Run the Application

From the repository root after building the frontend:

```bash
poetry run python py-src/app.py
```

<img src="images/main-window.png" width="836" alt="Main window of the app">

The screenshot shows the original starter window. In the current app, enter a name in **Python bridge demo** to see a greeting returned by Python. **Click me** still prints a hello message in the Python terminal.

Run `pnpm dev` from `web-src/` to preview the frontend without Python. The counter stays usable, but the Python controls are disabled. When the desktop app serves the page, the bridge comes from that same server; no frontend host or port configuration is needed.

### Test Offline

After the project dependencies have been installed, these checks do not require a network connection:

```bash
poetry run python -m unittest discover -s tests -v
cd web-src
pnpm test
pnpm lint
pnpm build
```

The Python tests launch the real entry point with fixture assets and a stand-in Eel module. The JavaScript tests exercise the two-step Eel call interface without a server.

## Project Structure

```
react-aws-dashboard/
├── py-src/           # Python backend source
│   └── app.py        # Main application entry point
├── web-src/          # React frontend source
│   ├── src/          # TypeScript source files
│   └── package.json  # Frontend dependencies
├── tests/            # Offline Python entry-point tests
├── web/              # Built frontend (generated)
├── pyproject.toml    # Python project configuration
└── poetry.lock       # Python dependency lock file
```

## How It Works

The Python entry point registers functions with `eel.expose` before it starts Eel. The frontend can call them through the global `eel` object provided by `/eel.js`.

Example Python function:

```python
def get_greeting(name):
    return f"hello {name}"

# During startup, before eel.init() and eel.start():
eel.expose(get_greeting)
```

Example TypeScript call:

```typescript
const greeting = await eel.get_greeting("world")()
```

## Building for Distribution

Build the frontend first, then run PyInstaller from the repository root. Include both the generated frontend and Eel’s JavaScript resources:

```bash
poetry run pyinstaller py-src/app.py --onefile --windowed --add-data "web:web" --collect-data eel
```

The bundled app looks for its frontend inside the executable’s extraction directory, regardless of where it is launched from. A compatible browser is still required on the target machine.

## License

Apache License 2.0
