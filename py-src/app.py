from pathlib import Path
import sys


def hello_world() -> None:
    print("Hello from python")


def get_greeting(string) -> str:
    return f"hello {string}"


def main() -> None:
    # PyInstaller extracts bundled data to _MEIPASS; source builds live
    # next to py-src. Neither case depends on the launch directory.
    app_root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1]))
    web_root = app_root / "web"
    if not (web_root / "index.html").is_file():
        raise SystemExit(
            f"Frontend build not found: {web_root / 'index.html'}. "
            "Run 'pnpm build' in web-src, or bundle the web directory."
        )

    import eel

    eel.expose(hello_world)
    eel.expose(get_greeting)
    eel.init(str(web_root))
    eel.start("index.html")


if __name__ == "__main__":
    main()
