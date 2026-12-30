import os, re
from pathlib import Path

tag = os.environ.get("GITHUB_REF_NAME", "v1.4.6").strip()
clean_ver = tag.lstrip("v")
changelog_path = Path("CHANGELOG.md")
notes = ""
if changelog_path.exists():
    text = changelog_path.read_text(encoding="utf-8")
    pattern = rf"(?ms)^(?:#{{2}} \[(?:v)?{re.escape(clean_ver)}\]|#{{3}} `?(?:v)?{re.escape(clean_ver)}`?)[^\n]*\n(.*?)(?=\n## \[|\n### `?v|\n<details>|\Z)"
    m = re.search(pattern, text)
    if m:
        body_lines = []
        for raw in m.group(1).splitlines():
            s = raw.strip()
            if not s or s.startswith("### "):
                continue
            if re.search(r"verifikasi|pengujian", s, flags=re.IGNORECASE):
                continue
            s = re.sub(r"^[-*•]+\s*", "", s)
            s = re.sub(r"\s*\([^)]*(?:github|\.(?:tsx?|jsx?|java|xml|ya?ml|json|css|md|png|webp|svg)|/)[^)]*\)", "", s, flags=re.IGNORECASE)
            s = re.sub(r"https?://\S+", "", s)
            s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
            s = re.sub(r"`([^`]+)`", r"\1", s)
            s = re.sub(r"\s{2,}", " ", s).strip()
            if len(s) < 8:
                continue
            if len(s) > 112:
                cut = s[:109]
                idx = cut.rfind(" ")
                s = (cut[:idx] if idx > 48 else cut).strip() + "…"
            bullet = f"- {s}"
            if bullet not in body_lines:
                body_lines.append(bullet)
            if len(body_lines) >= 4:
                break
        if body_lines:
            notes = "### Apa yang Baru di NASHIRA " + tag + "\n\n" + "\n".join(body_lines)

if not notes:
    notes = (
        f"### Apa yang Baru di NASHIRA {tag}\n\n"
        "- Kapsul Bel Notifikasi & Toggle Light/Dark kini tampil khusus di halaman utama Home/Beranda.\n"
        "- Tombol Cari Ayat & Pengaturan pada direktori Al-Qur'an & Tafsir dipindahkan ke satu pill rapi di pojok kanan header atas.\n"
        "- Judul Al-Qur'an & Tafsir serta pill aksi header tetap responsif dan tidak meluap di layar HP sempit (360px)."
    )

Path("release-notes.md").write_text(notes.strip() + "\n", encoding="utf-8")
print(Path("release-notes.md").read_text(encoding="utf-8"))
