<p align="center"><img src="docs/assets/banner.png" alt="react-aws-dashboard: A desktop app template with a Python backend and a React frontend" width="880"></p>

<p align="center"><strong>A desktop app template with a Python backend and a React frontend</strong></p>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/react-aws-dashboard" alt="License"></a> <a href="https://github.com/conao3/react-aws-dashboard/stargazers"><img src="https://img.shields.io/github/stars/conao3/react-aws-dashboard?style=flat" alt="GitHub stars"></a></p>

<p align="center"><a href="#quick-start">Quick Start</a> | <a href="#example">Example</a> | <a href="#architecture">Architecture</a> | <a href="#license">License</a></p>

# react-aws-dashboard

Combining Python logic with a React desktop interface requires a reliable bridge between Python functions and a compiled web frontend. `react-aws-dashboard` is a desktop app template that pairs a Python Eel backend (`py-src/app.py`) with a React 19, TypeScript, and Vite 8 frontend (`web-src/`), ready for standalone packaging via PyInstaller.

## Quick start

Build the React frontend into `web/` and launch the Python Eel desktop window:

```bash
# 1. Build the React 19 + TypeScript + Vite 8 frontend (outputs to web/)
cd web-src
pnpm install
pnpm build

# 2. Launch the Python Eel backend from the repository root
cd ..
python py-src/app.py
```

## Example

`py-src/app.py` exposes `hello_world` and `get_greeting` to the frontend over Eel. Call them from React components via `window.eel`:

```ts
// Invoke Python functions exposed by py-src/app.py
window.eel.hello_world()();
const message = await window.eel.get_greeting("conao3")();
console.log(message);
```

## Architecture

- **Python backend (`py-src/app.py`):** Runs the Eel server, opens the desktop window pointing at `web/`, and exposes `hello_world` and `get_greeting` to JavaScript.
- **React frontend (`web-src/`):** Uses React 19, TypeScript, and Vite 8; running `pnpm build` writes production assets into `web/`.
- **Packaging:** Bundle `py-src/app.py` together with the compiled `web/` directory into a standalone executable using PyInstaller.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) for details.
