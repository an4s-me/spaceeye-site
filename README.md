# SPACE EYE website: source

`main` holds the published files only. This branch holds what they are built from.

    python3 tools/build.py web        # -> dist/  (stops if a file, an anchor or a translation is missing)
    python3 tests/serve.py "$PWD/dist" 8780
    python3 tests/func.py             # behaviour; also sw.py, matrix.py, axe.py, wk.py, perf.py
    python3 tools/og.py http://localhost:8780/   # share pictures, after a change to a page header

To publish: copy `dist/` over `main`, commit, push. Render deploys `main` by itself.
