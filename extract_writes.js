const fs = require("fs");
const path = require("path");
const readline = require("readline");

const transcriptPath = path.join(
  "C:\\Users\\trant\\.cursor\\projects\\c-Users-trant-Downloads-EProject3\\agent-transcripts\\67e983b6-311b-42a4-b804-fda922259033",
  "67e983b6-311b-42a4-b804-fda922259033.jsonl"
);

const outDir = path.join("c:\\Users\\trant\\Downloads\\EProject3", "extracted_writes");
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const lines = fs.readFileSync(transcriptPath, "utf8").split(/\r?\n/);
const writes = [];
let count = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;
  let entry;
  try {
    entry = JSON.parse(line);
  } catch (e) {
    continue;
  }
  if (entry.role !== "assistant") continue;
  const message = entry.message || {};
  const content = message.content;
  if (!Array.isArray(content)) continue;
  for (const item of content) {
    if (item && item.type === "tool_use" && item.name === "Write") {
      count++;
      const input = item.input || {};
      const p = input.path || `unknown_${count}`;
      const safeName = p.replace(/[\\/:*?"<>|]/g, "_");
      const outFile = path.join(outDir, `${String(count).padStart(2, "0")}_${safeName}.txt`);
      const header = `=== Write tool call #${count} ===\nLine: ${i + 1}\nPath: ${p}\nContent length: ${(input.contents || "").length}\n=== CONTENT START ===\n`;
      const footer = `\n=== CONTENT END ===\n`;
      fs.writeFileSync(outFile, header + (input.contents || "") + footer, "utf8");
      writes.push({ n: count, line: i + 1, path: p, length: (input.contents || "").length });
    }
  }
}

console.log("Total Write tool calls:", count);
const summaryPath = path.join(outDir, "_summary.json");
fs.writeFileSync(summaryPath, JSON.stringify(writes, null, 2), "utf8");
console.log("Summary:", summaryPath);
console.log("Files saved in:", outDir);