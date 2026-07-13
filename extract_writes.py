#!/usr/bin/env python3
"""Extract all Write tool call contents from a JSONL transcript file."""
import json
import sys
from pathlib import Path

transcript_path = Path(r"C:\Users\trant\.cursor\projects\c-Users-trant-Downloads-EProject3\agent-transcripts\67e983b6-311b-42a4-b804-fda922259033\67e983b6-311b-42a4-b804-fda922259033.jsonl")
output_path = Path(r"C:\Users\trant\Downloads\EProject3\extracted_writes.json")

write_calls = []

with open(transcript_path, "r", encoding="utf-8") as f:
    for line_num, line in enumerate(f, 1):
        line = line.strip()
        if not line:
            continue
        try:
            entry = json.loads(line)
        except json.JSONDecodeError as e:
            print(f"Line {line_num}: JSON decode error: {e}", file=sys.stderr)
            continue

        if entry.get("role") != "assistant":
            continue

        message = entry.get("message", {})
        content = message.get("content", [])

        if not isinstance(content, list):
            continue

        for item in content:
            if isinstance(item, dict) and item.get("type") == "tool_use" and item.get("name") == "Write":
                write_calls.append({
                    "line": line_num,
                    "input": item.get("input", {})
                })

print(f"Found {len(write_calls)} Write tool calls")

with open(output_path, "w", encoding="utf-8") as f:
    json.dump(write_calls, f, indent=2, ensure_ascii=False)

print(f"Saved to {output_path}")

# Also print a summary
for i, call in enumerate(write_calls, 1):
    path = call["input"].get("path", "UNKNOWN")
    contents = call["input"].get("contents", "")
    print(f"{i}. line={call['line']} path={path} length={len(contents)}")