import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");

export function readContent(relativePath: string): string {
  return fs.readFileSync(path.join(CONTENT_DIR, relativePath), "utf8");
}

export type Section = { title: string; body: string };

export function splitSections(
  markdown: string,
  level = 2,
): { intro: string; sections: Section[] } {
  const prefix = `${"#".repeat(level)} `;
  const intro: string[] = [];
  const sections: Section[] = [];
  let current: { title: string; lines: string[] } | null = null;

  const flush = () => {
    if (current) {
      sections.push({
        title: current.title,
        body: current.lines.join("\n").trim(),
      });
    }
  };

  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith(prefix)) {
      flush();
      current = { title: line.slice(prefix.length).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  flush();

  return { intro: intro.join("\n").trim(), sections };
}

export function findSection(sections: Section[], pattern: RegExp): Section {
  const match = sections.find((section) => pattern.test(section.title));
  if (!match) {
    throw new Error(`Content section not found: ${pattern}`);
  }
  return match;
}

export type Action = { label: string; href: string };

const ACTION_PATTERN = /([^|()]+?)\s*\((\/[^)\s]*)\)/g;
const ACTION_LINE = /^(?:Actions:\s*)?[^|()]+\(\/[^)\s]*\)(?:\s*\|\s*[^|()]+\(\/[^)\s]*\))*$/;

export type Block = {
  paragraphs: string[];
  bullets: string[];
  actions: Action[];
  fields: Record<string, string>;
};

export function parseBlock(body: string): Block {
  const block: Block = { paragraphs: [], bullets: [], actions: [], fields: {} };
  let buffer: string[] = [];

  const flush = () => {
    if (buffer.length) {
      block.paragraphs.push(buffer.join(" "));
      buffer = [];
    }
  };

  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (/^[-*]\s+/.test(line)) {
      flush();
      block.bullets.push(line.replace(/^[-*]\s+/, ""));
    } else if (ACTION_LINE.test(line)) {
      flush();
      const text = line.replace(/^Actions:\s*/, "");
      for (const match of text.matchAll(ACTION_PATTERN)) {
        block.actions.push({
          label: match[1].replace(/^\|\s*/, "").trim(),
          href: match[2],
        });
      }
    } else if (/^(Category|Route):\s+/.test(line)) {
      flush();
      const [key, ...rest] = line.split(":");
      block.fields[key.toLowerCase()] = rest.join(":").trim();
    } else {
      buffer.push(line);
    }
  }
  flush();
  return block;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function stripEmphasis(value: string): string {
  return value.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1");
}
