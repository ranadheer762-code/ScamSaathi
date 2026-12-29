import { Fragment, type ReactNode } from 'react';

/**
 * Safely renders a Sarvam Vision Document AI `<table>` HTML fragment as React elements.
 *
 * Security: Only `<table>`, `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th>`, and `<td>` tags
 * are recognised. Any other markup is stripped to plain text, so no attacker-controlled HTML
 * can reach the DOM. This is used exclusively for Sarvam Vision block text that contains
 * table markup; it never renders user-supplied HTML directly.
 */

interface TableCell {
  tag: 'th' | 'td';
  content: string;
  colSpan?: number;
  rowSpan?: number;
}

interface TableRow {
  cells: TableCell[];
}

interface ParsedTable {
  headerRows: TableRow[];
  bodyRows: TableRow[];
}

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function parseCellContent(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]*>/g, ''),
  ).trim();
}

function parseRows(sectionHtml: string): TableRow[] {
  const rows: TableRow[] = [];
  const rowRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(sectionHtml)) !== null) {
    const cellContent = rowMatch[1];
    const cells: TableCell[] = [];
    const cellRegex = /<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
    let cellMatch: RegExpExecArray | null;

    while ((cellMatch = cellRegex.exec(cellContent)) !== null) {
      const tag = cellMatch[1].toLowerCase() as 'th' | 'td';
      const attrs = cellMatch[2];
      const colSpan = attrs.match(/colspan=["']?(\d+)["']?/i);
      const rowSpan = attrs.match(/rowspan=["']?(\d+)["']?/i);
      cells.push({
        tag,
        content: parseCellContent(cellMatch[3]),
        ...(colSpan ? { colSpan: Number(colSpan[1]) } : {}),
        ...(rowSpan ? { rowSpan: Number(rowSpan[1]) } : {}),
      });
    }

    if (cells.length > 0) rows.push({ cells });
  }

  return rows;
}

/**
 * Parses a table fragment into header and body rows without duplicating any row.
 * - Explicit `<thead>` rows become headers; all other rows become body rows.
 * - Without `<thead>`, a first row made entirely of `<th>` cells is treated as the header.
 * - Headerless tables (all `<td>`) keep every row in the body.
 */
function parseTable(tableHtml: string): ParsedTable {
  const tableMatch = tableHtml.match(/<table\b[^>]*>([\s\S]*?)<\/table>/i);
  const inner = tableMatch ? tableMatch[1] : tableHtml;

  const theadRows: TableRow[] = [];
  const orderedRows: Array<{ kind: 'head' | 'body'; row: TableRow }> = [];

  const tokenRegex =
    /<(thead)\b[^>]*>([\s\S]*?)<\/\1>|<(tbody|tfoot)\b[^>]*>([\s\S]*?)<\/\3>|<tr\b[^>]*>[\s\S]*?<\/tr>/gi;
  let tokenMatch: RegExpExecArray | null;

  while ((tokenMatch = tokenRegex.exec(inner)) !== null) {
    if (tokenMatch[1]) {
      for (const row of parseRows(tokenMatch[2])) {
        theadRows.push(row);
        orderedRows.push({ kind: 'head', row });
      }
    } else if (tokenMatch[3]) {
      for (const row of parseRows(tokenMatch[4])) {
        orderedRows.push({ kind: 'body', row });
      }
    } else {
      for (const row of parseRows(tokenMatch[0])) {
        orderedRows.push({ kind: 'body', row });
      }
    }
  }

  if (orderedRows.length === 0) {
    return { headerRows: [], bodyRows: [] };
  }

  if (theadRows.length > 0) {
    return {
      headerRows: theadRows,
      bodyRows: orderedRows.filter((entry) => entry.kind !== 'head').map((entry) => entry.row),
    };
  }

  const first = orderedRows[0].row;
  const firstIsHeader =
    orderedRows.length >= 1 && first.cells.every((cell) => cell.tag === 'th');

  if (firstIsHeader) {
    return {
      headerRows: [first],
      bodyRows: orderedRows.slice(1).map((entry) => entry.row),
    };
  }

  return {
    headerRows: [],
    bodyRows: orderedRows.map((entry) => entry.row),
  };
}

/** Detects whether a block of text contains a `<table>` fragment. */
export function containsTable(text: string): boolean {
  return /<table\b[^>]*>/i.test(text);
}

function DocumentTable({ table }: { table: ParsedTable }) {
  return (
    <div className="my-2 overflow-x-auto rounded-md border border-outline bg-surface">
      <table className="w-full border-collapse text-left text-mono-sm text-on-surface">
        {table.headerRows.length > 0 ? (
          <thead>
            {table.headerRows.map((row, rowIndex) => (
              <tr key={`head-${rowIndex}`} className="border-b border-edge bg-surface-elevated">
                {row.cells.map((cell, cellIndex) => (
                  <th
                    key={cellIndex}
                    scope="col"
                    colSpan={cell.colSpan}
                    rowSpan={cell.rowSpan}
                    className="whitespace-nowrap px-3 py-2 font-mono text-mono-sm font-semibold text-on-surface-variant"
                  >
                    {cell.content}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        ) : null}
        {table.bodyRows.length > 0 ? (
          <tbody className="divide-y divide-outline-subtle">
            {table.bodyRows.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`}>
                {row.cells.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    colSpan={cell.colSpan}
                    rowSpan={cell.rowSpan}
                    className="whitespace-pre-wrap break-words px-3 py-2 font-mono text-mono-sm text-on-surface"
                  >
                    {cell.content}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ) : null}
      </table>
    </div>
  );
}

/**
 * Renders a document block's text. `<table>` fragments are converted into safe React tables,
 * while all surrounding text is preserved and rendered as normal escaped text.
 */
export function renderDocumentBlock(text: string): ReactNode {
  if (!containsTable(text)) return text;

  const tableRegex = /<table\b[^>]*>[\s\S]*?<\/table>/gi;
  const fragments: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let fragmentIndex = 0;

  while ((match = tableRegex.exec(text)) !== null) {
    const before = text.slice(lastIndex, match.index);
    if (before) {
      fragments.push(<Fragment key={`text-${fragmentIndex++}`}>{before}</Fragment>);
    }

    const parsed = parseTable(match[0]);
    if (parsed.headerRows.length === 0 && parsed.bodyRows.length === 0) {
      fragments.push(<Fragment key={`raw-${fragmentIndex++}`}>{match[0]}</Fragment>);
    } else {
      fragments.push(<DocumentTable key={`table-${fragmentIndex++}`} table={parsed} />);
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return text;

  const rest = text.slice(lastIndex);
  if (rest) {
    fragments.push(<Fragment key={`text-${fragmentIndex++}`}>{rest}</Fragment>);
  }

  return <>{fragments}</>;
}
