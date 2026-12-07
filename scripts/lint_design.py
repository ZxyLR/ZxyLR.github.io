#!/usr/bin/env python3
"""Chroma design gate.

This intentionally uses only the Python standard library. It checks the
mechanically verifiable parts of DESIGN.md; it is a smoke alarm, not a visual
regression suite.
"""

from __future__ import annotations

import argparse
import bisect
import re
import sys
from collections import Counter
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[1]
EDITORIAL_SIZES = {12, 13, 15, 20, 28}
EDITORIAL_SCOPE = re.compile(r"""^html\[\s*data-ui\s*=\s*["']editorial["']\s*\]""")
NATIVE_SCOPE = re.compile(r"""^html\[\s*data-ui\s*=\s*["']native["']\s*\]""")
RAW_HEX = re.compile(r"#[0-9a-fA-F]{3,8}\b")
MONO_SERIF = re.compile(
    r"(?<!sans-)\bserif\b|\bmonospace\b|ui-monospace|"
    r"Georgia|Times|Consolas|SFMono|Cascadia|Minecraft",
    re.IGNORECASE,
)
WHITE = re.compile(
    r"(?:#fff(?:fff)?\b|\bwhite\b|rgba?\(\s*255\s*,\s*255\s*,\s*255)",
    re.IGNORECASE,
)
GLOW = re.compile(r"#F2C97A|#F3CB84|var\(\s*--nt-glow", re.IGNORECASE)
CARD_HINT = re.compile(
    r"\.panel|\.card|\.preset|\.layer|\.preview|dialog|\.sheet|\.tile",
    re.IGNORECASE,
)


@dataclass
class Rule:
    selector: str
    declarations: list[tuple[str, str]]
    line: int
    context: str = ""

    def values(self, prop: str) -> list[str]:
        return [v for p, v in self.declarations if p == prop]


@dataclass
class Frame:
    prelude: str
    body_start: int
    kind: str
    collect: bool
    line: int


def strip_comments(text: str) -> str:
    """Replace comments with whitespace while preserving newlines."""
    out: list[str] = []
    i = 0
    quote: str | None = None
    n = len(text)
    while i < n:
        ch = text[i]
        if quote:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(text[i + 1])
                i += 2
                continue
            if ch == quote:
                quote = None
            i += 1
            continue
        if ch in "\"'":
            quote = ch
            out.append(ch)
            i += 1
            continue
        if text.startswith("/*", i):
            end = text.find("*/", i + 2)
            if end < 0:
                end = n
            else:
                end += 2
            out.append("\n" * text[i:end].count("\n"))
            i = end
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def find_matching_brace(text: str, start: int) -> int:
    """Return the closing brace index, respecting quoted strings."""
    depth = 0
    quote: str | None = None
    i = start
    while i < len(text):
        ch = text[i]
        if quote:
            if ch == "\\":
                i += 2
                continue
            if ch == quote:
                quote = None
        else:
            if ch in "\"'":
                quote = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                if depth == 0:
                    return i
                depth -= 1
        i += 1
    return -1


def split_top_level(text: str, sep: str) -> list[str]:
    """Split on a delimiter outside parentheses/brackets and quoted strings."""
    out: list[str] = []
    depth = 0
    quote: str | None = None
    start = 0
    i = 0
    while i < len(text):
        ch = text[i]
        if quote:
            if ch == "\\":
                i += 2
                continue
            if ch == quote:
                quote = None
        else:
            if ch in "\"'":
                quote = ch
            elif ch in "([":
                depth += 1
            elif ch in ")]":
                depth = max(0, depth - 1)
            elif ch == sep and depth == 0:
                out.append(text[start:i])
                start = i + 1
        i += 1
    out.append(text[start:])
    return out


def split_selector(selector: str) -> list[str]:
    return [s.strip() for s in split_top_level(selector, ",") if s.strip()]


def parse_declarations(body: str) -> list[tuple[str, str]]:
    declarations: list[tuple[str, str]] = []
    for part in split_top_level(body, ";"):
        part = part.strip()
        if not part:
            continue
        pieces = split_top_level(part, ":")
        if len(pieces) < 2:
            continue
        prop = pieces[0].strip().lower()
        value = ":".join(pieces[1:]).strip()
        if prop and value:
            declarations.append((prop, value))
    return declarations


def parse_css(text: str) -> tuple[list[Rule], list[str]]:
    """Small CSS block parser for the project's plain CSS files.

    It does not try to be a browser parser. It does handle comments, quoted
    strings, @media/@supports/@layer blocks and balanced braces, which is
    enough for design linting and syntax smoke checks.
    """
    clean = strip_comments(text)
    newlines = [i for i, ch in enumerate(clean) if ch == "\n"]
    rules: list[Rule] = []
    errors: list[str] = []
    stack: list[Frame] = []
    i = 0
    boundary = 0
    n = len(clean)

    while i < n:
        ch = clean[i]
        if ch == "{":
            prelude = clean[boundary:i].strip()
            line = bisect.bisect_left(newlines, i) + 1
            if not prelude:
                errors.append(f"line {line}: empty rule prelude")
                boundary = i + 1
                i += 1
                continue
            lower = prelude.lower()
            parent_collect = stack[-1].collect if stack else True
            if lower.startswith("@"):
                if lower.startswith(("@media", "@supports", "@layer", "@container")):
                    kind, collect = "group", parent_collect
                else:
                    kind, collect = "skip", False
            else:
                kind, collect = "style", parent_collect
            stack.append(Frame(prelude, i + 1, kind, collect, line))
            boundary = i + 1
            i += 1
            continue

        if ch == "}":
            line = bisect.bisect_left(newlines, i) + 1
            if not stack:
                errors.append(f"line {line}: unexpected closing brace")
                boundary = i + 1
                i += 1
                continue
            frame = stack.pop()
            if frame.kind == "style" and frame.collect:
                body = clean[frame.body_start:i]
                rules.append(
                    Rule(
                        frame.prelude,
                        parse_declarations(body),
                        frame.line,
                        context=stack[-1].prelude if stack else "",
                    )
                )
            boundary = i + 1
            i += 1
            continue

        i += 1

    if stack:
        frame = stack[-1]
        errors.append(f"line {frame.line}: unclosed block: {frame.prelude[:80]}")
    return rules, errors


def values_of(rules: Iterable[Rule], prop: str) -> list[str]:
    return [value for rule in rules for value in rule.values(prop)]


def custom_props(rules: Iterable[Rule]) -> dict[str, str]:
    props: dict[str, str] = {}
    for rule in rules:
        for prop, value in rule.declarations:
            if prop.startswith("--"):
                props[prop] = value
    return props


def px_values(value: str) -> list[float]:
    return [float(x) for x in re.findall(r"(-?\d+(?:\.\d+)?)px", value)]


def is_white(value: str) -> bool:
    return bool(WHITE.search(value.replace("!important", "")))


def is_glow(value: str) -> bool:
    return bool(GLOW.search(value))


def has_raw_color(value: str) -> bool:
    clean = re.sub(r"url\([^)]*\)", "", value)
    return bool(RAW_HEX.search(clean)) or bool(
        re.search(r"\b(?:white|black)\b", clean, re.IGNORECASE)
    )


def is_scoped(selector: str) -> bool:
    parts = split_selector(selector)
    return bool(parts) and all(EDITORIAL_SCOPE.match(part) for part in parts)


def split_font_size(value: str) -> str | None:
    value = value.replace("!important", "").strip()
    return value or None


def validate_native(tokens_text: str, ui_text: str) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    for filename, text in (("tokens-native.css", tokens_text), ("ui-native.css", ui_text)):
        rules, parse_errors = parse_css(text)
        errors.extend(f"{filename}: {e}" for e in parse_errors)
        for rule in rules:
            for prop, value in rule.declarations:
                if prop.startswith("--nt-radius-"):
                    if any(12 <= n <= 16 for n in px_values(value)):
                        errors.append(
                            f"{filename}:{rule.line}: Native radius token {prop} uses 12–16px: {value}"
                        )
                if prop == "border-radius" and CARD_HINT.search(rule.selector):
                    if any(12 <= n <= 16 for n in px_values(value)):
                        errors.append(
                            f"{filename}:{rule.line}: Native card {rule.selector!r} uses 12–16px radius: {value}"
                        )
                if prop in ("font-family", "font"):
                    if MONO_SERIF.search(value):
                        errors.append(
                            f"{filename}:{rule.line}: Native {prop} uses serif/mono: {value}"
                        )
                if prop in ("background", "background-color") and is_glow(value):
                    colors = [v for p, v in rule.declarations if p == "color"]
                    if any(is_white(c) for c in colors):
                        errors.append(
                            f"{filename}:{rule.line}: Native glow is paired with white text: {rule.selector!r}"
                        )
    return errors, warnings


def validate_editorial(tokens_text: str, ui_text: str) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    token_rules, token_parse_errors = parse_css(tokens_text)
    ui_rules, ui_parse_errors = parse_css(ui_text)
    errors.extend(f"tokens-editorial.css: {e}" for e in token_parse_errors)
    errors.extend(f"ui-editorial.css: {e}" for e in ui_parse_errors)

    props = custom_props(token_rules)
    font = props.get("--ed-font", "")
    if not font:
        errors.append("tokens-editorial.css: missing --ed-font")
    elif MONO_SERIF.search(font):
        errors.append("tokens-editorial.css: --ed-font must be a single sans stack")
    elif "sans-serif" not in font.lower() and "system-ui" not in font.lower():
        warnings.append("tokens-editorial.css: --ed-font has no sans-serif fallback")

    size_props: dict[str, int] = {}
    for prop, value in props.items():
        if not prop.startswith("--ed-t-"):
            continue
        values = px_values(value)
        if len(values) != 1 or values[0] not in EDITORIAL_SIZES:
            errors.append(
                f"tokens-editorial.css: {prop} must be one of 12/13/15/20/28px, got {value!r}"
            )
        elif values[0].is_integer():
            size_props[prop] = int(values[0])

    required_sizes = {
        "--ed-t-meta": 12,
        "--ed-t-body": 13,
        "--ed-t-item": 13,
        "--ed-t-section": 15,
        "--ed-t-dialog": 20,
        "--ed-t-display": 28,
    }
    for prop, expected in required_sizes.items():
        if prop not in size_props:
            errors.append(f"tokens-editorial.css: missing {prop}")
        elif size_props[prop] != expected:
            errors.append(
                f"tokens-editorial.css: {prop} should be {expected}px, got {size_props[prop]}px"
            )
    if all(k in size_props for k in ("--ed-t-item", "--ed-t-section", "--ed-t-dialog", "--ed-t-display")):
        if not (
            size_props["--ed-t-item"]
            < size_props["--ed-t-section"]
            < size_props["--ed-t-dialog"]
            < size_props["--ed-t-display"]
        ):
            errors.append("tokens-editorial.css: role sizes must satisfy item < section < dialog < display")

    for prop, expected in (
        ("--ed-space-section", 28),
        ("--ed-space-section-mobile", 24),
        ("--ed-space-panel", 22),
    ):
        value = props.get(prop, "")
        values = px_values(value)
        if len(values) != 1 or int(values[0]) != expected:
            errors.append(f"tokens-editorial.css: {prop} should be {expected}px, got {value!r}")

    tracking = props.get("--ed-tracking-display", "")
    leading = props.get("--ed-leading-display", "")
    try:
        if not tracking.endswith("em") or float(tracking[:-2]) > -0.015:
            errors.append("tokens-editorial.css: --ed-tracking-display must be <= -0.015em")
    except ValueError:
        errors.append("tokens-editorial.css: --ed-tracking-display must be a negative em value")
    try:
        if float(leading) > 1.2:
            errors.append("tokens-editorial.css: --ed-leading-display must be <= 1.2")
    except ValueError:
        errors.append("tokens-editorial.css: --ed-leading-display must be a number")

    if not any(
        rule.selector.strip().startswith("html[data-ui")
        and "[data-theme=\"dark\"]" in rule.selector
        for rule in token_rules
    ):
        errors.append("tokens-editorial.css: missing dark scoped token block")

    for rule in token_rules:
        for selector in split_selector(rule.selector):
            if not re.match(r"""^html\[\s*data-ui\s*=\s*["']editorial["']\s*\]""", selector):
                errors.append(f"tokens-editorial.css:{rule.line}: token rule is not editorial-scoped: {selector}")
        if any(prop == "font-style" and "italic" in value for prop, value in rule.declarations):
            errors.append(f"tokens-editorial.css:{rule.line}: italic is forbidden")

    for rule in ui_rules:
        if not is_scoped(rule.selector):
            errors.append(f"ui-editorial.css:{rule.line}: unscoped selector: {rule.selector}")
        for prop, value in rule.declarations:
            low = value.lower()
            if prop == "font-style" and "italic" in low:
                errors.append(f"ui-editorial.css:{rule.line}: italic is forbidden")
            if prop == "font":
                errors.append(f"ui-editorial.css:{rule.line}: use font longhands, not font shorthand")
            if prop == "font-family":
                if "var(--ed-font)" not in value.lower() and value.strip().lower() not in ("inherit",):
                    errors.append(f"ui-editorial.css:{rule.line}: font-family must use --ed-font")
            if prop == "font-size":
                if "var(--ed-t-" not in value.lower() and value.strip().lower() not in (
                    "inherit",
                    "initial",
                    "unset",
                    "revert",
                ):
                    errors.append(f"ui-editorial.css:{rule.line}: font-size must use --ed-t-*")
            if prop == "font-weight":
                normalized = value.replace("!important", "").strip().lower()
                allowed = {"400", "500", "normal", "medium", "inherit"}
                if normalized not in allowed and "var(--ed-weight-" not in normalized:
                    errors.append(f"ui-editorial.css:{rule.line}: font-weight must be 400/500 or token")
            if prop in ("color", "background", "background-color", "border-color"):
                if has_raw_color(value):
                    errors.append(f"ui-editorial.css:{rule.line}: raw color must move to tokens: {value}")
            if "!important" in low:
                errors.append(f"ui-editorial.css:{rule.line}: !important is forbidden in the main UI")
    if not any(
        prop == "text-wrap" and value.strip().lower() == "balance"
        for rule in ui_rules
        for prop, value in rule.declarations
    ):
        errors.append("ui-editorial.css: missing text-wrap: balance for headings")

    return errors, warnings


def local_asset(value: str) -> str | None:
    value = value.strip()
    if not value or value.startswith(("#", "data:", "http:", "https:", "//")):
        return None
    value = value.split("?", 1)[0].split("#", 1)[0]
    while value.startswith("./"):
        value = value[2:]
    if not value or value == "./":
        return None
    return value


def check_assets(root: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    index_path = root / "index.html"
    sw_path = root / "sw.js"
    if not index_path.exists():
        return ["index.html is missing"], warnings
    index_text = index_path.read_text(encoding="utf-8")
    local_refs: set[str] = set()
    for match in re.finditer(r"""(?:href|src)\s*=\s*["']([^"']+)["']""", index_text):
        asset = local_asset(match.group(1))
        if asset:
            local_refs.add(asset)
            if not (root / asset).exists():
                errors.append(f"index.html references missing asset: {asset}")

    css_links = re.findall(
        r"""<link\b[^>]*href\s*=\s*["']([^"']+\.css(?:\?[^"']*)?)["']""",
        index_text,
        re.IGNORECASE,
    )
    css_links = [local_asset(x) for x in css_links]
    css_links = [x for x in css_links if x]
    if "styles/tokens-editorial.css" in css_links or "styles/ui-editorial.css" in css_links:
        for required in ("styles/tokens-editorial.css", "styles/ui-editorial.css"):
            if required not in css_links:
                errors.append(f"index.html: editorial CSS missing {required}")
        if (
            "styles/tokens-editorial.css" in css_links
            and "styles/ui-editorial.css" in css_links
            and css_links.index("styles/tokens-editorial.css") > css_links.index("styles/ui-editorial.css")
        ):
            errors.append("index.html: tokens-editorial.css must load before ui-editorial.css")

    theme_text = ""
    themes = root / "scripts/ui-themes.js"
    if themes.exists():
        theme_text = themes.read_text(encoding="utf-8")
    # Non-active skins are injected on demand; accept either static links or
    # the runtime map used by ui-themes.js/index.html.
    editorial_refs = index_text + "\n" + theme_text

    sw_text = sw_path.read_text(encoding="utf-8") if sw_path.exists() else ""
    core_block = re.search(r"const\s+CORE_ASSETS\s*=\s*\[(.*?)\];", sw_text, re.S)
    core_assets: list[str] = []
    if core_block:
        for asset in re.findall(r"""["']([^"']+)["']""", core_block.group(1)):
            asset = local_asset(asset)
            if asset:
                core_assets.append(asset)
                if not (root / asset).exists():
                    errors.append(f"sw.js CORE_ASSETS references missing asset: {asset}")
    else:
        errors.append("sw.js: CORE_ASSETS array not found")

    # Every CSS/JS loaded by the main page must be available to the offline shell,
    # except assets that are inlined in production or cached on first use.
    runtime_cached = {
        "styles/chroma.css",  # inlined into index.html by the Pages build
        "styles/tokens-native.css",
        "styles/ui-native.css",
        "styles/tokens-btd6.css",
        "styles/ui-btd6.css",
        "styles/tokens-editorial.css",
        "styles/ui-editorial.css",
    }
    for asset in sorted(local_refs):
        if asset.endswith((".css", ".js")) and asset not in core_assets and asset not in runtime_cached:
            errors.append(f"sw.js CORE_ASSETS missing main-page asset: {asset}")

    editorial_files = (root / "styles/tokens-editorial.css", root / "styles/ui-editorial.css")
    editorial_exists = all(p.exists() for p in editorial_files)
    if any(p.exists() for p in editorial_files) and not editorial_exists:
        errors.append("Editorial CSS is only partially present")
    if not editorial_exists:
        warnings.append("Editorial CSS is not present yet; skipping Editorial registration checks")
        return errors, warnings

    for required in ("styles/tokens-editorial.css", "styles/ui-editorial.css"):
        if required not in css_links and required not in editorial_refs:
            errors.append(f"index.html: missing editorial CSS link {required}")
        # Theme sheets are injected on demand and cached when first requested.

    if not themes.exists():
        errors.append("scripts/ui-themes.js is missing")
    else:
        if not re.search(r"""id\s*:\s*["']editorial["']""", theme_text):
            errors.append("ui-themes.js: editorial is not registered")
        if theme_text.count("editorial") < 2:
            errors.append("ui-themes.js: editorial needs registration and theme-color handling")
    if not re.search(r"""value\s*=\s*["']editorial["']""", index_text):
        errors.append("index.html: static editorial option is missing")
    text_studio = root / "assets/text-studio-coral.css"
    if not text_studio.exists():
        errors.append("assets/text-studio-coral.css is missing")
    elif 'html[data-ui="editorial"]' not in text_studio.read_text(encoding="utf-8"):
        errors.append("text-studio-coral.css: editorial Text Studio section is missing")
    return errors, warnings


def parse_hex_color(value: str) -> tuple[int, int, int] | None:
    value = value.strip()
    match = re.fullmatch(r"#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})", value)
    if not match:
        return None
    raw = match.group(1)
    if len(raw) == 3:
        raw = "".join(ch * 2 for ch in raw)
    return tuple(int(raw[i : i + 2], 16) for i in (0, 2, 4))


def relative_luminance(rgb: tuple[int, int, int]) -> float:
    channels = []
    for value in rgb:
        channel = value / 255
        channels.append(channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4)
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def contrast_ratio(foreground: tuple[int, int, int], background: tuple[int, int, int]) -> float:
    light, dark = sorted((relative_luminance(foreground), relative_luminance(background)), reverse=True)
    return (light + 0.05) / (dark + 0.05)


# Base light-theme pairs that are visible in the crop dialog. The checker is
# deliberately narrow: it guards the accessibility regressions we have actually
# hit, instead of pretending to solve arbitrary CSS background composition.
TEXT_CONTRAST_TARGETS = {
    "#ptStudio .ptMeta span": "#ffffff",
    "#ptCropSourceSize": "#ffffff",
    "#ptCropDialog p": "#ffffff",
    ".ptCropValues label": "#ffffff",
    "#ptCropDialog footer #ptCropAll": "#ffffff",
    ".ptCropSizes .lbl": "#ffffff",
    "#ptCropGrid": "#f7f4fc",
}
FOCUS_TARGETS = (
    ".jitter-toggle:focus-visible",
    ".jitter-val select:focus-visible",
    ".brush-size select:focus-visible",
)


def check_accessibility(root: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    css_path = root / "styles/chroma.css"
    if not css_path.exists():
        return ["styles/chroma.css is missing"], warnings
    rules, _ = parse_css(css_path.read_text(encoding="utf-8"))

    for selector, background in TEXT_CONTRAST_TARGETS.items():
        candidates = [item for item in rules if item.selector.strip() == selector]
        rule = next(
            (item for item in candidates if any(prop == "color" for prop, _ in item.declarations)),
            None,
        )
        if rule is None:
            errors.append(f"{selector}: text contrast target is missing")
            continue
        color = next((value for prop, value in rule.declarations if prop == "color"), None)
        foreground = parse_hex_color(color) if color else None
        backdrop = parse_hex_color(background)
        if foreground is None or backdrop is None:
            errors.append(f"{selector}: cannot evaluate text contrast ({color or 'no color'})")
            continue
        ratio = contrast_ratio(foreground, backdrop)
        if ratio < 4.5:
            errors.append(f"{selector}: contrast {ratio:.2f}:1 is below 4.5:1")

    for selector in FOCUS_TARGETS:
        candidates = [item for item in rules if item.selector.strip() == selector]
        rule = next(
            (item for item in candidates if any(prop == "outline" for prop, _ in item.declarations)),
            None,
        )
        outline = next((value for prop, value in (rule.declarations if rule else []) if prop == "outline"), None)
        if not outline or outline.strip().lower() in {"none", "0"}:
            errors.append(f"{selector}: focus outline is missing or disabled")

    return errors, warnings


class HtmlIndex(HTMLParser):
    """Collect ids and id references without third-party HTML dependencies."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.refs: list[tuple[str, str, int]] = []

    def _record(self, attrs: list[tuple[str, str | None]]) -> None:
        values = {name.lower(): value for name, value in attrs}
        element_id = values.get("id")
        if element_id:
            self.ids.append(element_id)
        line = self.getpos()[0]
        for attr in ("aria-controls", "aria-labelledby", "aria-describedby", "for"):
            value = values.get(attr)
            if value:
                for target in value.split():
                    self.refs.append((attr, target, line))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._record(attrs)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._record(attrs)


def check_html_structure(root: Path) -> tuple[list[str], list[str]]:
    """Catch duplicate ids and dangling ARIA/label references in index.html."""
    errors: list[str] = []
    warnings: list[str] = []
    index_path = root / "index.html"
    if not index_path.exists():
        return ["index.html is missing"], warnings
    parser = HtmlIndex()
    parser.feed(index_path.read_text(encoding="utf-8"))
    duplicates = sorted(
        element_id for element_id, count in Counter(parser.ids).items() if count > 1
    )
    for element_id in duplicates:
        errors.append(f"index.html: duplicate id {element_id!r}")
    known = set(parser.ids)
    for attr, target, line in parser.refs:
        if target not in known:
            errors.append(f"index.html:{line}: {attr} references missing id {target!r}")
    return errors, warnings


def check_global(root: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    index_path = root / "index.html"
    if index_path.exists():
        html = index_path.read_text(encoding="utf-8")
        for match in re.finditer(r"<button\b[^>]*>", html, re.IGNORECASE):
            tag = match.group(0)
            if not re.search(r"""\btype\s*=\s*["'](?:button|submit|reset)["']""", tag, re.IGNORECASE):
                line = html.count("\n", 0, match.start()) + 1
                errors.append(f"index.html:{line}: <button> must declare type=button/submit/reset")
    for css_path in sorted((root / "styles").glob("*.css")):
        text = css_path.read_text(encoding="utf-8")
        rules, parse_errors = parse_css(text)
        errors.extend(f"{css_path.name}: {e}" for e in parse_errors)
        for rule in rules:
            if not rule.declarations:
                warnings.append(f"{css_path.name}:{rule.line}: empty rule: {rule.selector[:80]}")
    return errors, warnings


def normalized_text_size(data: bytes) -> int:
    """Count UTF-8 bytes after normalizing CRLF/lone-CR to LF.

    Git stores LF in the repository, but Windows checkouts commonly materialize
    CRLF. The contract is about document content, not checkout line endings.
    """
    return len(data.replace(b"\r\n", b"\n").replace(b"\r", b"\n"))


def check_design_size(root: Path) -> tuple[list[str], list[str]]:
    path = root / "DESIGN.md"
    if not path.exists():
        return ["DESIGN.md is missing"], []
    size = normalized_text_size(path.read_bytes())
    if size > 1536:
        return [f"DESIGN.md is {size} bytes; contract limit is 1536 bytes"], []
    return [], []


def run(root: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    for check in (check_design_size, check_html_structure, check_global, check_assets, check_accessibility):
        e, w = check(root)
        errors.extend(e)
        warnings.extend(w)

    tokens_native = root / "styles/tokens-native.css"
    ui_native = root / "styles/ui-native.css"
    if tokens_native.exists() and ui_native.exists():
        e, w = validate_native(
            tokens_native.read_text(encoding="utf-8"),
            ui_native.read_text(encoding="utf-8"),
        )
        errors.extend(e)
        warnings.extend(w)
    else:
        errors.append("Native CSS files are missing")

    tokens_editorial = root / "styles/tokens-editorial.css"
    ui_editorial = root / "styles/ui-editorial.css"
    if tokens_editorial.exists() and ui_editorial.exists():
        e, w = validate_editorial(
            tokens_editorial.read_text(encoding="utf-8"),
            ui_editorial.read_text(encoding="utf-8"),
        )
        errors.extend(e)
        warnings.extend(w)
    return errors, warnings


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Chroma design gate")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--quiet", action="store_true")
    args = parser.parse_args(argv)
    errors, warnings = run(args.root.resolve())
    if not args.quiet:
        for warning in warnings:
            print(f"WARN  {warning}")
        for error in errors:
            print(f"ERROR {error}")
        if not errors:
            print("Design gate: OK")
    if errors:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
