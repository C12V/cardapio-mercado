import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "index.html",
    "vercel.json",
    "css/cardapio.css",
    "js/presets.js",
    "js/aggregator.js",
    "js/storage.js",
    "js/app.js",
    "README.md",
    "LICENSE",
    ".gitignore",
]

FORBIDDEN_PATTERNS = [
    r"\.innerHTML\b",
    r"\.outerHTML\b",
    r"\.insertAdjacentHTML\b",
    r"\beval\s*\(",
    r"new\s+Function\s*\(",
    r"document\.write\s*\(",
    r"javascript:",
    r"http://",
]


def check_files_exist():
    for rel in REQUIRED_FILES:
        assert (ROOT / rel).is_file(), f"Arquivo ausente: {rel}"


def check_vercel_headers():
    data = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    keys = {h["key"] for h in data["headers"][0]["headers"]}
    for expected in [
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "Cross-Origin-Opener-Policy",
        "Cross-Origin-Resource-Policy",
    ]:
        assert expected in keys, f"Header ausente: {expected}"


def check_html_csp_and_refs():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert not re.search(r"<script(?![^>]*\bsrc=)[^>]*>", html, re.I), "Script inline encontrado"
    assert not re.search(r"\bon[a-z]+\s*=", html, re.I), "Handler inline encontrado"
    for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
        assert (ROOT / ref).is_file(), f"Referencia quebrada: {ref}"


def check_security_patterns():
    for path in ROOT.rglob("*"):
        if path.suffix in {".html", ".js", ".css"}:
            text = path.read_text(encoding="utf-8")
            for pat in FORBIDDEN_PATTERNS:
                assert not re.search(pat, text), f"Padrao proibido {pat} em {path.name}"


def check_twelve_presets():
    presets = (ROOT / "js/presets.js").read_text(encoding="utf-8")
    count = len(re.findall(r'\bid:\s*"[^"]+"', presets))
    assert count == 12, f"Esperado 12 refeicoes, encontrado {count}"


def check_aisles():
    presets = (ROOT / "js/presets.js").read_text(encoding="utf-8")
    for aisle in ["Hortifruti", "Açougue", "Laticínios", "Mercearia", "Padaria", "Limpeza"]:
        assert aisle in presets, f"Corredor ausente: {aisle}"


def check_aggregator_logic():
    agg = (ROOT / "js/aggregator.js").read_text(encoding="utf-8")
    assert "bucket.get(key).qty += qty" in agg, "Soma de ingredientes ausente"
    assert "formatWhatsAppText" in agg, "Formatacao WhatsApp ausente"


def check_print_css():
    css = (ROOT / "css/cardapio.css").read_text(encoding="utf-8")
    assert "@media print" in css, "Estilo de impressao ausente"


def check_readme_no_emoji():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    assert "vercel.json" in readme, "README deve mencionar vercel.json"
    assert not re.search(r"[\U0001F300-\U0001FAFF]", readme), "Emoji encontrado no README"


def check_no_todo_markers():
    for path in ROOT.rglob("*"):
        if path.suffix in {".html", ".js", ".css", ".md"}:
            text = path.read_text(encoding="utf-8")
            assert not re.search(r"\b(TODO|FIXME|XXX)\b", text), f"Marcador pendente em {path.name}"


def check_local_storage():
    storage = (ROOT / "js/storage.js").read_text(encoding="utf-8")
    assert "localStorage" in storage, "Persistencia localStorage ausente"


def check_license_and_gitignore():
    lic = (ROOT / "LICENSE").read_text(encoding="utf-8")
    assert "MIT License" in lic and "2026 Carlos" in lic, "LICENSE invalida"
    gi = (ROOT / ".gitignore").read_text(encoding="utf-8")
    assert "__pycache__/" in gi, ".gitignore incompleto"


CHECKS = [
    check_files_exist,
    check_vercel_headers,
    check_html_csp_and_refs,
    check_security_patterns,
    check_twelve_presets,
    check_aisles,
    check_aggregator_logic,
    check_print_css,
    check_readme_no_emoji,
    check_no_todo_markers,
    check_local_storage,
    check_license_and_gitignore,
]


def main():
    for fn in CHECKS:
        fn()
        print(f"OK: {fn.__name__}")
    print(f"\n{len(CHECKS)} verificacoes aprovadas.")


if __name__ == "__main__":
    main()
