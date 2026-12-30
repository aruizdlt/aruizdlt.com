#!/usr/bin/env python3
import argparse
import ast
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import ClassVar

import yaml
from pygments.lexer import RegexLexer
from pygments.lexers import (
    BashLexer,
    CssLexer,
    HtmlLexer,
    JavascriptLexer,
    PythonLexer,
    TOMLLexer,
    TypeScriptLexer,
    YamlLexer,
)
from pygments.token import Comment, Text


class HashLexer(RegexLexer):
    tokens: ClassVar = {"root": [(r"(?<!\S)#.*", Comment), (r"[^#\n]+|[#\n]", Text)]}


LEXERS = {
    ".cjs": JavascriptLexer,
    ".css": CssLexer,
    ".html": HtmlLexer,
    ".in": HashLexer,
    ".js": JavascriptLexer,
    ".jsonc": JavascriptLexer,
    ".mjs": JavascriptLexer,
    ".py": PythonLexer,
    ".sh": BashLexer,
    ".svg": HtmlLexer,
    ".toml": TOMLLexer,
    ".ts": TypeScriptLexer,
    ".txt": HashLexer,
    ".yaml": YamlLexer,
    ".yml": YamlLexer,
}
NAMES = {".gitignore": HashLexer, ".semgrepignore": HashLexer}
SHEBANGS = {"bash": BashLexer, "node": JavascriptLexer, "python": PythonLexer, "sh": BashLexer}
WITHOUT_COMMENTS = {".json", ".md"}
GENERATED = {Path("ci/requirements.txt")}
ALLOWED = re.compile(
    r"# shellcheck (disable|shell|source)=\S+"
    r"|# noqa: [A-Z]+\d+"
    r"|/\* biome-ignore lint/\S+: .+ \*/"
    r"|<!-- /?cv:[a-z]+ -->"
    r"|# v\d+(\.\d+)*"
)


def lexer_for(path, text):
    shebang = re.match(r"#!.*\b(bash|node|python|sh)", text)
    return NAMES.get(path.name) or LEXERS.get(path.suffix) or (shebang and SHEBANGS.get(shebang[1]))


def comments(lexer, text):
    found = []
    for start, kind, value in lexer(stripnl=False, ensurenl=False).get_tokens_unprocessed(text):
        if kind not in Comment or kind in Comment.Preproc:
            continue
        if lexer is BashLexer and text[max(start - 1, 0):start].strip(" \t\n;&|()`"):
            continue
        if found and found[-1][1] == start and not value.startswith("#"):
            found[-1][1] = start + len(value)
        else:
            found.append([start, start + len(value)])
    return [
        (text.count("\n", 0, start) + 1, text[start:end].strip())
        for start, end in found
        if text[start:end].strip()
        and not ALLOWED.fullmatch(text[start:end].strip())
        and not (start == 0 and re.fullmatch(r"#!.*\n?", text[start:end]))
    ]


def loose_strings(text):
    for node in ast.walk(ast.parse(text)):
        if not isinstance(node, ast.Expr):
            continue
        if isinstance(node.value, ast.JoinedStr) or isinstance(getattr(node.value, "value", None), (str, bytes)):
            yield node.lineno, ast.get_source_segment(text, node)


def scripts(node):
    if isinstance(node, yaml.MappingNode):
        for key, value in node.value:
            if key.value == "run" and isinstance(value, yaml.ScalarNode):
                yield value.start_mark.line + (value.style in ("|", ">")), value.value
            else:
                yield from scripts(value)
    elif isinstance(node, yaml.SequenceNode):
        for value in node.value:
            yield from scripts(value)


class Attributes(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.found = []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            lexer = CssLexer if name == "style" else JavascriptLexer if name.startswith("on") else None
            if lexer and value:
                code = f"a{{{value}}}" if name == "style" else value
                self.found += [(self.getpos()[0], comment) for _, comment in comments(lexer, code)]


def check(path):
    text = path.read_text(encoding="utf-8")
    if not text.strip() or path.suffix in WITHOUT_COMMENTS or path in GENERATED:
        return None
    lexer = lexer_for(path, text)
    if not lexer:
        return [(1, "unknown kind of file: add it to ci/comments.py")]
    found = comments(lexer, text)
    if lexer is PythonLexer:
        found += loose_strings(text)
    if lexer is HtmlLexer:
        found += Attributes(text).found
    if lexer is YamlLexer:
        for document in yaml.compose_all(text, yaml.SafeLoader):
            for at, script in scripts(document):
                found += [(at + line, comment) for line, comment in comments(BashLexer, script)]
    return sorted(set(found))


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
