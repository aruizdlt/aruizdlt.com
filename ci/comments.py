#!/usr/bin/env python3
import argparse
import ast
import re
import subprocess
import sys
from pathlib import Path

import yaml
from pygments.lexers import (
    BashLexer,
    CssLexer,
    HtmlLexer,
    JavascriptLexer,
    PythonLexer,
    YamlLexer,
)
from pygments.token import Comment

LEXERS = {
    ".css": CssLexer,
    ".html": HtmlLexer,
    ".js": JavascriptLexer,
    ".jsonc": JavascriptLexer,
    ".mjs": JavascriptLexer,
    ".py": PythonLexer,
    ".sh": BashLexer,
    ".svg": HtmlLexer,
    ".yaml": YamlLexer,
    ".yml": YamlLexer,
}
ALLOWED = re.compile(
    r"#!.*"
    r"|# shellcheck (disable|shell|source)=\S+"
    r"|# noqa: [A-Z]+\d+"
    r"|/\* biome-ignore lint/\S+: .+ \*/"
    r"|<!-- /?cv:[a-z]+ -->"
    r"|# v\d+(\.\d+)*"
)


def lexer_for(path, text):
    if path.suffix in LEXERS:
        return LEXERS[path.suffix]
    if re.match(r"#!.*\b(ba)?sh\b", text):
        return BashLexer
    return None


def comments(lexer, text):
    found = []
    for start, kind, value in lexer(stripnl=False, ensurenl=False).get_tokens_unprocessed(text):
        if kind not in Comment or kind in Comment.Preproc:
            continue
        if lexer is BashLexer and text[max(start - 1, 0):start].strip(" \t\n;&|()"):
            continue
        if found and found[-1][1] == start and not value.startswith("#"):
            found[-1][1] = start + len(value)
        else:
            found.append([start, start + len(value)])
    return [
        (text.count("\n", 0, start) + 1, text[start:end].strip())
        for start, end in found
        if text[start:end].strip() and not ALLOWED.fullmatch(text[start:end].strip())
    ]


def docstrings(text):
    kinds = (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)
    for node in ast.walk(ast.parse(text)):
        if isinstance(node, kinds) and ast.get_docstring(node):
            yield node.body[0].lineno, ast.get_docstring(node)


def scripts(node):
    if isinstance(node, dict):
        for key, value in node.items():
            if key == "run" and isinstance(value, str):
                yield value
            else:
                yield from scripts(value)
    elif isinstance(node, list):
        for value in node:
            yield from scripts(value)


def check(path):
    text = path.read_text(encoding="utf-8")
    lexer = lexer_for(path, text)
    if not lexer:
        return None
    found = comments(lexer, text)
    if lexer is PythonLexer:
        found += docstrings(text)
    if lexer is YamlLexer:
        for script in scripts(yaml.safe_load(text)):
            at = text.count("\n", 0, max(text.find(script.splitlines()[0]), 0))
            found += [(at + line, comment) for line, comment in comments(BashLexer, script)]
    return sorted(found)


def main():
    parser = argparse.ArgumentParser(description="Refuse comments in the code.")
    parser.add_argument("files", nargs="*", type=Path, help="default: every file in git")
    files = parser.parse_args().files
    if not files:
        listed = subprocess.run(["git", "ls-files", "-z"], capture_output=True, text=True, check=True)
        files = [Path(name) for name in listed.stdout.split("\0") if name]

    checked = total = 0
    for path in files:
        if path.is_symlink() or not path.is_file():
            continue
        try:
            found = check(path)
        except UnicodeDecodeError:
            continue
        if found is None:
            continue
        checked += 1
        total += len(found)
        for line, comment in found:
            print(f"{path}:{line}: {comment.splitlines()[0][:100]}")
    print(f"{total} comments in {checked} files")
    return bool(total)


if __name__ == "__main__":
    sys.exit(main())
