#!/usr/bin/env bash
set -euo pipefail

SKIP_BLENDER=0
FORCE_UPDATE=0

for arg in "$@"; do
  case "$arg" in
    --skip-blender) SKIP_BLENDER=1 ;;
    --update) FORCE_UPDATE=1 ;;
    -h|--help)
      echo "Usage: $(basename "$0") [--skip-blender] [--update]"
      echo "  --skip-blender  Skip installing/checking Blender"
      echo "  --update        Reinstall/update global npm tools and workspace node_modules"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      echo "Usage: $(basename "$0") [--skip-blender] [--update]" >&2
      exit 2
      ;;
  esac
done

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Repo root: $REPO_ROOT"

# 1. System packages (Debian/Ubuntu via apt-get)
APT_PKGS=()
if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  APT_PKGS+=("ffmpeg")
fi
if [ "$SKIP_BLENDER" -eq 0 ] && ! command -v blender >/dev/null 2>&1; then
  APT_PKGS+=("blender")
fi

if [ "${#APT_PKGS[@]}" -gt 0 ]; then
  if command -v apt-get >/dev/null 2>&1; then
    echo "==> Installing system packages: ${APT_PKGS[*]}"
    sudo DEBIAN_FRONTEND=noninteractive apt-get update
    sudo DEBIAN_FRONTEND=noninteractive apt-get install -y "${APT_PKGS[@]}"
  else
    echo "NOTE: apt-get is unavailable. Please install manually (e.g., on macOS: brew install ${APT_PKGS[*]})." >&2
    if ! command -v ffmpeg >/dev/null 2>&1; then
      echo "ERROR: ffmpeg is required and was not found on PATH." >&2
      exit 1
    fi
  fi
else
  echo "==> System packages already present."
fi

# 2. Python dependencies
if ! command -v python3 >/dev/null 2>&1; then
  echo "ERROR: python3 is required and was not found on PATH." >&2
  exit 1
fi
echo "==> Installing/verifying Python packages from requirements.txt"
python3 -m pip install -r "$REPO_ROOT/requirements.txt"

# 3. Browser for Playwright
if ! command -v google-chrome >/dev/null 2>&1 \
  && ! command -v chromium >/dev/null 2>&1 \
  && ! command -v chromium-browser >/dev/null 2>&1; then
  echo "==> No system Chrome/Chromium found; installing Playwright Chromium"
  python3 -m playwright install chromium
else
  echo "==> System browser already present."
fi

# 4. Global Node.js tools
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: node and npm are required and were not found on PATH." >&2
  exit 1
fi

NPM_GLOBAL_ROOT="$(npm root -g)"
NPM_PKGS=()
if [ "$FORCE_UPDATE" -eq 1 ] || ! command -v hyperframes >/dev/null 2>&1; then
  NPM_PKGS+=("hyperframes")
fi
if [ "$FORCE_UPDATE" -eq 1 ] || ! command -v impeccable >/dev/null 2>&1; then
  NPM_PKGS+=("impeccable")
fi
if [ "$FORCE_UPDATE" -eq 1 ] || [ ! -f "$NPM_GLOBAL_ROOT/gsap/package.json" ]; then
  NPM_PKGS+=("gsap")
fi

if [ "${#NPM_PKGS[@]}" -gt 0 ]; then
  echo "==> Installing global npm packages: ${NPM_PKGS[*]}"
  npm install -g "${NPM_PKGS[@]}"
else
  echo "==> Global npm packages already present (hyperframes, impeccable, gsap)."
fi

# 5. Workspace Three.js dependencies
if [ -f "$REPO_ROOT/production/source/package-lock.json" ]; then
  if [ "$FORCE_UPDATE" -eq 1 ] || [ ! -f "$REPO_ROOT/production/source/node_modules/three/build/three.module.js" ]; then
    echo "==> Installing workspace dependencies in production/source via npm ci"
    (cd "$REPO_ROOT/production/source" && npm ci)
  else
    echo "==> Workspace Three.js dependency already present."
  fi
fi

# 6. Verification summary
echo "==> Verifying toolchain..."
ffmpeg -version | head -n 1
ffprobe -version | head -n 1
ENCODERS="$(ffmpeg -hide_banner -encoders)"
grep -q 'libx264' <<<"$ENCODERS" || { echo "ERROR: ffmpeg libx264 encoder missing" >&2; exit 1; }
grep -qE ' aac ' <<<"$ENCODERS" || { echo "ERROR: ffmpeg aac encoder missing" >&2; exit 1; }
echo "ffmpeg codecs OK: libx264, aac"

if [ "$SKIP_BLENDER" -eq 0 ]; then
  blender --background --version | head -n 1
fi

echo "hyperframes: $(hyperframes --version)"
echo "impeccable: $(impeccable --version)"
node -e "console.log('gsap:', require(process.argv[1] + '/gsap/package.json').version)" "$NPM_GLOBAL_ROOT"

if [ -f "$REPO_ROOT/production/source/node_modules/three/build/three.module.js" ]; then
  echo "three: present in production/source/node_modules"
fi

python3 - <<'PY'
import importlib.metadata as md
modules = [
    ("playwright", "playwright"),
    ("PIL", "pillow"),
    ("edge_tts", "edge-tts"),
    ("numpy", "numpy"),
    ("scipy", "scipy"),
    ("faster_whisper", "faster-whisper"),
]
for mod, dist in modules:
    __import__(mod)
    print(f"{dist}: {md.version(dist)}")
PY

cat <<'EOF'

==> Optional Antigravity agent skills (run manually on a new machine if desired):
  npx skills add https://github.com/greensock/gsap-skills --agent antigravity
  npx impeccable install

Environment setup complete.
EOF
