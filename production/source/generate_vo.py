import asyncio
import json
import re
from pathlib import Path
import edge_tts

ROOT = Path("/home/antigravity/NitheshaK/Videogeneration")
SCRIPT_PATH = ROOT / "production" / "script.md"
OUT_AUDIO = ROOT / "production" / "inputs" / "voiceover.mp3"
OUT_TRANSCRIPT = ROOT / "production" / "transcript.json"

VOICE = "en-US-AndrewNeural"
RATE = "+12%"

def load_narration() -> str:
    text = SCRIPT_PATH.read_text(encoding="utf-8")
    marker = "## Narration Script"
    idx = text.find(marker)
    if idx != -1:
        text = text[idx + len(marker):]
    lines = [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.strip().startswith("#")]
    return " ".join(lines)

async def main():
    narration = load_narration()
    OUT_AUDIO.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(narration, VOICE, rate=RATE)
    words = []
    sentences = []
    with open(OUT_AUDIO, "wb") as f:
        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                f.write(chunk["data"])
            elif ctype == "WordBoundary":
                start = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                words.append({
                    "word": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + dur, 3),
                    "duration": round(dur, 3),
                })
            elif ctype == "SentenceBoundary":
                start = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                sentences.append({
                    "text": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + dur, 3),
                    "duration": round(dur, 3),
                })

    data = {
        "source": "edge-tts",
        "voice": VOICE,
        "rate": RATE,
        "audio_path": "production/inputs/voiceover.mp3",
        "narration": narration,
        "word_count": len(narration.split()),
        "words": words,
        "sentences": sentences,
    }
    OUT_TRANSCRIPT.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Saved {OUT_AUDIO} and {OUT_TRANSCRIPT} ({len(words)} words, {len(sentences)} sentences)")

if __name__ == "__main__":
    asyncio.run(main())
