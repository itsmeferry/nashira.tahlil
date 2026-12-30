#!/usr/bin/env python3
"""Build the offline Qur'an bundle in public/quran/ (audit tahap 8).

Source: EQuran.id API v2 (https://equran.id/api/v2), whose Al-Qur'an data is
sourced from Kementerian Agama Republik Indonesia (Mushaf Standar Indonesia,
terjemahan & tafsir Kemenag/LPMQ). This is the same source the app already
used online; bundling only changes delivery from network to local assets.

Output (compact JSON, lazy-loaded per surah by onlineContentService):
  public/quran/index.json      114 surah summaries
  public/quran/surah-<n>.json  meta + ayat [nomor, arab, latin, indonesia]
  public/quran/tafsir-<n>.json [[ayat, teks], ...]

Audio is NOT bundled: per-ayah audio URLs are derivable
(cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/SSSAAA.mp3) and stay
streaming. Run manually when the source data needs refreshing:
  python3 scripts/build-quran-bundle.py
"""
import concurrent.futures
import json
import os
import re
import urllib.request

BASE = "https://equran.id/api/v2"
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "quran")


def get(path):
    req = urllib.request.Request(
        f"{BASE}{path}", headers={"User-Agent": "Nashira-offline-bundle/1.0"}
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return json.load(resp)


def strip_html(text):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text or "")).strip()


def dump(name, payload):
    path = os.path.join(OUT, name)
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
    return os.path.getsize(path)


def build_surah(nomor):
    detail = get(f"/surat/{nomor}")["data"]
    ayat = [
        [
            a["nomorAyat"],
            a["teksArab"],
            (a.get("teksLatin") or "").strip(),
            (a.get("teksIndonesia") or "").strip(),
        ]
        for a in detail["ayat"]
    ]
    size = dump(
        f"surah-{nomor}.json",
        {
            "nomor": detail["nomor"],
            "nama": detail["nama"],
            "namaLatin": detail["namaLatin"],
            "jumlahAyat": detail["jumlahAyat"],
            "tempatTurun": detail["tempatTurun"],
            "arti": detail["arti"],
            "deskripsi": strip_html(detail.get("deskripsi")),
            "ayat": ayat,
        },
    )
    tafsir = get(f"/tafsir/{nomor}")["data"]["tafsir"]
    tsize = dump(
        f"tafsir-{nomor}.json",
        [[t["ayat"], strip_html(t["teks"])] for t in tafsir],
    )
    return nomor, len(ayat), len(tafsir), size, tsize


def main():
    os.makedirs(OUT, exist_ok=True)
    listing = get("/surat")["data"]
    index = [
        {
            "nomor": s["nomor"],
            "nama": s["nama"],
            "namaLatin": s["namaLatin"],
            "jumlahAyat": s["jumlahAyat"],
            "tempatTurun": s["tempatTurun"],
            "arti": s["arti"],
            "deskripsi": strip_html(s.get("deskripsi")),
        }
        for s in listing
    ]
    total = dump("index.json", index)
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        results = list(pool.map(build_surah, range(1, 115)))
    ayat = sum(r[1] for r in results)
    tafsir = sum(r[2] for r in results)
    total += sum(r[3] + r[4] for r in results)
    assert len(index) == 114, len(index)
    assert ayat == 6236, ayat
    assert tafsir == 6236, tafsir
    print(f"surah=114 ayat={ayat} tafsir={tafsir} bundle_bytes={total}")


if __name__ == "__main__":
    main()
