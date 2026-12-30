import Link from "next/link";
import type { ReactNode } from "react";

const INLINE = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((.+?)\))/;

function resolveHref(href: string): string | null {
  const projectMatch = href.match(/(?:^|\/)([a-z0-9-]+)\.md$/);
  if (projectMatch) return `/projects/${projectMatch[1]}`;
  if (href.startsWith("/") || href.startsWith("#") || href.startsWith("https://")) return href;
  return null;
}

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const nodes: ReactNode[] = [];
  let rest = text;
  let index = 0;

  while (rest) {
    const match = INLINE.exec(rest);
    if (!match) {
      nodes.push(rest);
      break;
    }
    if (match.index > 0) nodes.push(rest.slice(0, match.index));
    const key = `${keyPrefix}-${index++}`;

    if (match[2]) {
      nodes.push(<strong key={key} className="font-semibold text-foreground">{renderInline(match[2], key)}</strong>);
    } else if (match[3]) {
      nodes.push(<em key={key}>{renderInline(match[3], key)}</em>);
    } else if (match[4]) {
      nodes.push(<code key={key} className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em]">{match[4]}</code>);
    } else {
      const href = resolveHref(match[6]);
      if (!href) {
        nodes.push(match[5]);
      } else if (href.startsWith("https://")) {
        nodes.push(
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4">
            {match[5]}
          </a>,
        );
      } else {
        nodes.push(
          <Link key={key} href={href} prefetch={false} className="font-medium text-primary underline underline-offset-4">
            {match[5]}
          </Link>,
        );
      }
    }
    rest = rest.slice(match.index + match[0].length);
  }
  return nodes;
}

type Block =
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "h"; level: number; text: string }
  | { type: "quote"; text: string };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: "p", text: paragraph.join(" ") });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push(list);
      list = null;
    }
  };

  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^(#{2,4})\s+(.+)$/);
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+\.\s+(.+)$/);

    if (!line) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h", level: heading[1].length, text: heading[2] });
    } else if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      if (list && list.type !== type) flushList();
      list ??= { type, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else if (line.startsWith(">")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "quote", text: line.replace(/^>\s?/, "") });
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const blocks = parseBlocks(source);

  return (
    <div className={`flex flex-col gap-5 text-[1.0625rem] leading-relaxed text-muted-foreground ${className}`}>
      {blocks.map((block, i) => {
        const key = `b-${i}`;
        switch (block.type) {
          case "h":
            return (
              <h3 key={key} className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
                {renderInline(block.text, key)}
              </h3>
            );
          case "ul":
            return (
              <ul key={key} className="flex flex-col gap-2.5">
                {block.items.map((item, j) => (
                  <li key={`${key}-${j}`} className="relative pl-6">
                    <span aria-hidden="true" className="absolute left-0 top-[0.7em] size-1.5 rounded-full bg-primary" />
                    {renderInline(item, `${key}-${j}`)}
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={key} className="flex list-decimal flex-col gap-2.5 pl-6 marker:font-semibold marker:text-primary">
                {block.items.map((item, j) => (
                  <li key={`${key}-${j}`} className="pl-1">
                    {renderInline(item, `${key}-${j}`)}
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={key} className="border-l-2 border-primary pl-4 italic">
                {renderInline(block.text, key)}
              </blockquote>
            );
          default:
            return <p key={key}>{renderInline(block.text, key)}</p>;
        }
      })}
    </div>
  );
}
