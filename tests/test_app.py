from contextlib import redirect_stdout
import io
import os
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch


APP = Path(__file__).resolve().parents[1] / "py-src" / "app.py"


class DesktopEntryTests(unittest.TestCase):
    def setUp(self):
        self.temp_directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_directory.cleanup)
        self.root = Path(self.temp_directory.name) / "project"
        self.entry = self.root / "py-src" / "app.py"
        self.entry.parent.mkdir(parents=True)
        shutil.copyfile(APP, self.entry)

        cwd = Path.cwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.temp_directory.name)

        self.eel = Mock()
        eel_patch = patch.dict(sys.modules, eel=self.eel)
        eel_patch.start()
        self.addCleanup(eel_patch.stop)

    def write_fixture(self, root):
        web = root / "web"
        web.mkdir(parents=True)
        (web / "index.html").write_text("<title>Offline fixture</title>", encoding="utf-8")
        return web

    def launch(self):
        return runpy.run_path(str(self.entry), run_name="__main__")

    def test_source_launch_independent_of_working_directory(self):
        web = self.write_fixture(self.root)
        self.launch()
        exposed = [call.args[0] for call in self.eel.expose.call_args_list]
        self.assertEqual([function.__name__ for function in exposed],
                         ["hello_world", "get_greeting"])
        self.assertEqual(exposed[1]("世界"), "hello 世界")
        with redirect_stdout(io.StringIO()) as stdout:
            self.assertIsNone(exposed[0]())
        self.assertEqual(stdout.getvalue(), "Hello from python\n")
        self.eel.init.assert_called_once_with(str(web))
        self.eel.start.assert_called_once_with("index.html")

    def test_frozen_launch_uses_bundle_assets(self):
        self.write_fixture(self.root)
        bundle = self.root / "bundle"
        web = self.write_fixture(bundle)
        with patch.object(sys, "_MEIPASS", str(bundle), create=True):
            self.launch()
        self.eel.init.assert_called_once_with(str(web))

    def test_missing_build_exits_before_eel_startup(self):
        with self.assertRaisesRegex(SystemExit, "Frontend build not found.*pnpm build"):
            self.launch()
        self.eel.expose.assert_not_called()
        self.eel.init.assert_not_called()
        self.eel.start.assert_not_called()

    def test_import_has_no_startup_side_effects(self):
        app = runpy.run_path(str(self.entry))
        self.assertEqual(app["get_greeting"]("world"), "hello world")
        self.assertEqual(self.eel.mock_calls, [])


if __name__ == "__main__":
    unittest.main()
