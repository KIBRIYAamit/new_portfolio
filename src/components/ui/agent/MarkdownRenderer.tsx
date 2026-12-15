"use client";

import React from "react";

function renderInlineSegments(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-primary font-mono text-[11.5px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      const isExternal = href.startsWith("http");
      return (
        <a
          key={i}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-primary hover:bg-primary/20 transition-colors no-underline text-[12px] font-medium"
        >
          <span>{label}</span>
          {isExternal ? (
            <span className="material-symbols-outlined text-[12px]">open_in_new</span>
          ) : null}
        </a>
      );
    }

    if (/^https?:\/\/[^\s)]+$/.test(part)) {
      const label = part.includes("github.com")
        ? "GitHub Repo"
        : part.replace(/^https?:\/\//, "").replace(/\/$/, "");
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-primary hover:bg-primary/20 transition-colors no-underline text-[12px] font-medium align-middle"
        >
          <span>{label}</span>
          <span className="material-symbols-outlined text-[12px]">open_in_new</span>
        </a>
      );
    }

    return <span key={i}>{part}</span>;
  });
}

function renderTableBlock(lines: string[], keyPrefix: string) {
  const rows = lines
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"))
    .filter((l) => !/^\|[\s:-]+\|$/.test(l.replace(/\|/g, "|")));

  if (rows.length === 0) return null;

  const parseRow = (row: string) =>
    row
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());

  const header = parseRow(rows[0]);
  const body = rows.slice(1).map(parseRow);

  return (
    <div key={keyPrefix} className="overflow-x-auto rounded-lg border border-primary/15 my-2">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-primary/10 text-on-surface">
          <tr>
            {header.map((col, idx) => (
              <th key={idx} className="px-2.5 py-1.5 font-semibold border-b border-primary/15">
                {renderInlineSegments(col)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-primary/10">
          {body.map((r, rIdx) => (
            <tr key={rIdx}>
              {r.map((cell, cIdx) => (
                <td key={cIdx} className="px-2.5 py-1.5 text-on-surface-variant">
                  {renderInlineSegments(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MarkdownRenderer({ content }: { content: string }) {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-[13.5px] leading-[1.65] text-on-surface-variant break-words">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={blockIdx}
              className="rounded-lg bg-[#020814] border border-primary/20 p-3 font-mono text-[12px] text-cyan-300 overflow-x-auto leading-relaxed"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = block.split("\n");
        const nodes: React.ReactNode[] = [];
        let i = 0;

        while (i < lines.length) {
          const trimmed = lines[i].trim();

          if (!trimmed) {
            nodes.push(<div key={`${blockIdx}-sp-${i}`} className="h-1" />);
            i += 1;
            continue;
          }

          if (trimmed.startsWith("|")) {
            const tableLines: string[] = [];
            while (i < lines.length && lines[i].trim().startsWith("|")) {
              tableLines.push(lines[i]);
              i += 1;
            }
            nodes.push(renderTableBlock(tableLines, `${blockIdx}-tbl-${i}`));
            continue;
          }

          const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
          if (headingMatch) {
            nodes.push(
              <h4
                key={`${blockIdx}-h-${i}`}
                className="font-semibold text-on-surface text-sm pt-1"
              >
                {renderInlineSegments(headingMatch[2])}
              </h4>
            );
            i += 1;
            continue;
          }

          const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ");
          if (isBullet) {
            nodes.push(
              <div key={`${blockIdx}-b-${i}`} className="flex items-start gap-2 pl-0.5">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/80 shrink-0" />
                <span className="flex-1">{renderInlineSegments(trimmed.slice(2))}</span>
              </div>
            );
            i += 1;
            continue;
          }

          const numMatch = trimmed.match(/^(\d+\.)\s+(.+)$/);
          if (numMatch) {
            nodes.push(
              <div key={`${blockIdx}-n-${i}`} className="flex items-start gap-2 pl-0.5">
                <span className="text-primary font-semibold text-xs mt-0.5 shrink-0">
                  {numMatch[1]}
                </span>
                <span className="flex-1">{renderInlineSegments(numMatch[2])}</span>
              </div>
            );
            i += 1;
            continue;
          }

          nodes.push(
            <p key={`${blockIdx}-p-${i}`} className="leading-relaxed">
              {renderInlineSegments(lines[i])}
            </p>
          );
          i += 1;
        }

        return <div key={blockIdx} className="space-y-1.5">{nodes}</div>;
      })}
    </div>
  );
}
