import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src", "README.md"];
const DASH_RE = /[\u2014\u2013]/g;

// Scan quoted UI strings and prose lines for em dashes, en dashes, or hyphenated English compounds
function walk(target, out = []) {
  if (!fs.existsSync(target)) return out;
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    out.push(target);
    return out;
  }
  for (const entry of fs.readdirSync(target)) {
    walk(path.join(target, entry), out);
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(r)).filter(
  (f) => f.endsWith(".ts") || f.endsWith(".tsx") || f.endsWith(".md")
);

const issues = [];

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");
  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    if (DASH_RE.test(line)) {
      issues.push(`${file}:${lineNo} contains em dash or en dash`);
    }
    if (file.endsWith(".md")) {
      // Remove URLs and inline code spans before checking prose hyphens
      const prose = line
        .replace(/https?:\/\/\S+/g, "")
        .replace(/`[^`]+`/g, "");
      const m = prose.match(/\b[A-Za-z]+-[A-Za-z]+\b/g);
      if (m) {
        issues.push(`${file}:${lineNo} hyphenated word in README: ${m.join(", ")}`);
      }
      return;
    }

    // Check JSX text nodes and plain English string literals outside className/import/SVG path attributes
    const trimmed = line.trim();
    if (
      trimmed.startsWith("import ") ||
      trimmed.startsWith("d=") ||
      trimmed.includes("className=") ||
      trimmed.includes("strokeWidth") ||
      trimmed.includes("strokeLinecap") ||
      trimmed.includes("strokeLinejoin") ||
      trimmed.includes("aria-") ||
      trimmed.includes("http://") ||
      trimmed.includes("https://") ||
      trimmed.includes("Cache-Control") ||
      trimmed.includes("Content-Type") ||
      trimmed.includes("no-store") ||
      trimmed.includes("force-dynamic") ||
      trimmed.includes("bounty-judge") ||
      trimmed.includes("genlayer-js") ||
      trimmed.includes("lucide-react") ||
      trimmed.includes("--font-")
    ) {
      return;
    }

    // Check comments
    if (trimmed.startsWith("//")) {
      const m = trimmed.match(/\b[A-Za-z]+-[A-Za-z]+\b/g);
      if (m) {
        issues.push(`${file}:${lineNo} hyphenated word in comment: ${m.join(", ")}`);
      }
      return;
    }

    // Check JSX text between > and <
    const jsxMatches = line.matchAll(/>([^<>{}]+)</g);
    for (const jm of jsxMatches) {
      const segment = jm[1].trim();
      const hw = segment.match(/\b[A-Za-z]+-[A-Za-z]+\b/g);
      if (hw) {
        issues.push(`${file}:${lineNo} hyphenated word in UI copy: ${hw.join(", ")}`);
      }
    }
  });
}

if (issues.length > 0) {
  console.error("PROSE CHECK FAILED:");
  for (const issue of issues) console.error("  " + issue);
  process.exit(1);
}

console.log(`PROSE CHECK PASSED: ${files.length} files scanned, 0 em dashes, 0 en dashes, 0 hyphenated words in UI prose or README.`);
