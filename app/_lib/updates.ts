// Reads the changelog: one Markdown file per update in content/updates.
// Server only (uses the file system); next.config.mjs ships the folder with
// the server build so pages rendered on request can read it too.

import fs from "node:fs";
import path from "node:path";

export type ChangeType = "new" | "changed" | "fixed";

export type Update = {
  number: string;
  // ISO date, e.g. 2025-05-21
  date: string;
  title: string;
  summary: string;
  // The tagged "- new: …" lines at the top of the file
  changes: { type: ChangeType; text: string }[];
  // Any other text before the first "## " heading
  notes: string;
  // Each "## Heading" becomes a collapsible "Read more" section
  sections: { heading: string; body: string }[];
};

const UPDATES_DIR = path.join(process.cwd(), "content", "updates");
const CHANGE_LINE = /^-\s+(new|changed|fixed):\s+(.*)$/i;

function parseUpdate(source: string): Update {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error("Update file is missing its --- header.");

  const [, header, body] = match;

  // Flat "key: value" pairs are all the header needs
  const meta = Object.fromEntries(
    header
      .split(/\r?\n/)
      .map((line) => line.match(/^(\w+):\s*(.*)$/))
      .filter((pair): pair is RegExpMatchArray => Boolean(pair))
      .map(([, key, value]) => [key, value.trim()])
  );

  const [intro, ...sectionChunks] = body.split(/^## /m);

  // Tagged change lines; an indented line continues the change above it
  const changes: Update["changes"] = [];
  const noteLines: string[] = [];
  for (const line of intro.split(/\r?\n/)) {
    const change = line.match(CHANGE_LINE);
    if (change) {
      changes.push({ type: change[1].toLowerCase() as ChangeType, text: change[2] });
    } else if (/^\s+\S/.test(line) && changes.length && !noteLines.length) {
      changes[changes.length - 1].text += ` ${line.trim()}`;
    } else {
      noteLines.push(line);
    }
  }

  return {
    number: meta.number ?? "",
    date: meta.date ?? "",
    title: meta.title ?? "",
    summary: meta.summary ?? "",
    changes,
    notes: noteLines.join("\n").trim(),
    sections: sectionChunks.map((chunk) => {
      const [heading, ...rest] = chunk.split(/\r?\n/);
      return { heading: heading.trim(), body: rest.join("\n").trim() };
    }),
  };
}

// Newest first
export function getUpdates(): Update[] {
  return fs
    .readdirSync(UPDATES_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parseUpdate(fs.readFileSync(path.join(UPDATES_DIR, file), "utf8")))
    .sort((a, b) => Number(b.number) - Number(a.number));
}

export function getLatestUpdateNumber(): string | undefined {
  return getUpdates()[0]?.number;
}
