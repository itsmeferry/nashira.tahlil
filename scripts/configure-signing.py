import os, re
from pathlib import Path

tag = os.environ.get("GITHUB_REF_NAME") or "v1.4.6"
clean_ver = tag.lstrip("v")
version_code_overrides = {
    "1.4.18": 104185,
    "1.4.17": 104175,
    "1.4.16": 104165,
    "1.4.15": 104155,
    "1.4.14": 104145,
    "1.4.13": 104135,
    "1.4.12": 104125,
    "1.4.11": 104115,
    "1.4.10": 104105,
    "1.4.9": 104095,
    "1.4.8": 104085,
    "1.4.7": 104075,
    "1.4.6": 104065,
    "1.4.5": 104055,
    "1.4.4": 104045,
    "1.4.3": 104035,
    "1.4.2": 104025,
    "1.4.1": 104015,
    "1.4.0": 104005,
    "1.3.1": 103015,
    "1.3.0": 103005,
    "1.2.1": 102015,
    "1.2.0": 102005,
    "1.1.5": 101055,
    "1.1.4": 101045,
    "1.1.3": 101035,
    "1.1.2": 101025,
    "1.1.1": 101015,
    "1.1.0": 101005,
    "1.0.17-rc": 100173,
}
m = re.match(r"^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$", clean_ver)
if clean_ver in version_code_overrides:
    version_code = version_code_overrides[clean_ver]
elif m:
    major, minor, patch = int(m.group(1)), int(m.group(2)), int(m.group(3))
    pre = (m.group(4) or "").lower()
    if not pre:
        stage_offset = 5
    elif "rc" in pre:
        stage_offset = 3
    elif "beta" in pre:
        stage_offset = 2
    elif "alpha" in pre:
        stage_offset = 1
    else:
        stage_offset = 1
    version_code = major * 100000 + minor * 1000 + patch * 10 + stage_offset
else:
    version_code = 104065

gradle_path = Path("android/app/build.gradle")
text = gradle_path.read_text(encoding="utf-8")
text = re.sub(r"versionCode\s+\d+", f"versionCode {version_code}", text, count=1)
text = re.sub(r'versionName\s+"[^"]*"', f'versionName "{clean_ver}"', text, count=1)

has_persistent = Path("android/app/nashira-signing.p12").exists()
if has_persistent and "nashiraPersistent" not in text:
    signing_block = (
        "\n    signingConfigs {\n"
        "        nashiraPersistent {\n"
        '            storeFile file("nashira-signing.p12")\n'
        '            storeType "PKCS12"\n'
        '            storePassword System.getenv("SIGN_STORE_PASS")\n'
        '            keyAlias System.getenv("SIGN_KEY_ALIAS")\n'
        '            keyPassword System.getenv("SIGN_KEY_PASS")\n'
        "        }\n"
        "    }\n"
    )
    text = text.replace("buildTypes {", signing_block + "\n    buildTypes {", 1)
    text = re.sub(
        r"(buildTypes\s*\{[\s\S]*?release\s*\{)",
        r"\1\n            signingConfig signingConfigs.nashiraPersistent",
        text,
        count=1,
    )
    if "debug {" in text:
        text = re.sub(
            r"(buildTypes\s*\{[\s\S]*?debug\s*\{)",
            r"\1\n            signingConfig signingConfigs.nashiraPersistent",
            text,
            count=1,
        )
    else:
        text = text.replace(
            "buildTypes {",
            "buildTypes {\n        debug {\n            signingConfig signingConfigs.nashiraPersistent\n        }",
            1,
        )
gradle_path.write_text(text, encoding="utf-8")
print(f"Configured build.gradle -> versionCode={version_code}, versionName={clean_ver}, persistentSigning={has_persistent}")
