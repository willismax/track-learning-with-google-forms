from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "SKILL.md"


def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    required = [
        SKILL,
        ROOT / "agents" / "openai.yaml",
        ROOT / "assets" / "course-config.example.js",
        ROOT / "references" / "system-contract.md",
    ]
    missing = [str(path.relative_to(ROOT)) for path in required if not path.is_file()]
    if missing:
        fail("missing required files: " + ", ".join(missing))

    text = SKILL.read_text(encoding="utf-8")
    match = re.match(r"^---\n(.*?)\n---\n", text, re.DOTALL)
    if not match:
        fail("SKILL.md must start with YAML frontmatter")

    frontmatter = match.group(1)
    name_match = re.search(r"^name:\s*(.+)$", frontmatter, re.MULTILINE)
    description_match = re.search(r"^description:\s*(.+)$", frontmatter, re.MULTILINE)
    if not name_match or not description_match:
        fail("frontmatter must include name and description")

    name = name_match.group(1).strip()
    if name != "track-learning-with-google-forms":
        fail(f"unexpected skill name: {name}")
    if not re.fullmatch(r"[a-z0-9-]{1,64}", name):
        fail("skill name must use lowercase letters, digits, and hyphens")

    combined = "\n".join(
        path.read_text(encoding="utf-8", errors="replace")
        for path in ROOT.rglob("*")
        if path.is_file() and ".git" not in path.parts
    )
    secret_patterns = [
        r"AIza[0-9A-Za-z_-]{30,}",
        r"gh[pousr]_[0-9A-Za-z]{30,}",
        r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    ]
    for pattern in secret_patterns:
        if re.search(pattern, combined):
            fail(f"possible secret detected: {pattern}")

    print("Skill structure and secret scan: OK")


if __name__ == "__main__":
    main()
