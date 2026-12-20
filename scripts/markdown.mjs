import Turndown from "turndown";

const markdown = new Turndown({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

// Preserve both column associations and inline transaction links.
markdown.addRule("table", {
  filter: "table",
  replacement(_, table) {
    const rows = Array.from(table.querySelectorAll("tr"), (tr) =>
      Array.from(tr.cells, (cell) =>
        markdown
          .turndown(cell.innerHTML)
          .replaceAll("|", "\\|")
          .replace(/\s*\n+\s*/g, " "),
      ),
    );
    if (!rows.length) return "";
    if (!table.querySelector("tr th")) rows.unshift(rows[0].map(() => ""));
    rows.splice(
      1,
      0,
      rows[0].map(() => "---"),
    );
    return (
      "\n\n" +
      rows.map((row) => "| " + row.join(" | ") + " |").join("\n") +
      "\n\n"
    );
  },
});

export function asMarkdown(main, url) {
  const copy = main.cloneNode(true);
  for (const counts of copy.querySelectorAll(".timeline-slider .chart-data")) {
    const slider = counts.closest(".timeline-slider");
    slider.parentNode.insertBefore(counts, slider);
  }
  for (const el of copy.querySelectorAll(
    ".reference-cover, .reference-title [aria-hidden], script, style, svg, nav, .toc, button, input, select, dialog, .archive-filters, .archive-heading, .filters, .histogram, .quarter-rail, .chart-period, .year-axis, .timeline-slider, .qr-filter-bar, .export-tools, .fm-scroll, .fm-steps, .reader-skip",
  ))
    el.remove();
  for (const el of copy.querySelectorAll("a[href]")) {
    el.setAttribute("href", new URL(el.getAttribute("href"), url).href);
  }
  for (const el of copy.querySelectorAll("img[src]")) {
    el.setAttribute("src", new URL(el.getAttribute("src"), url).href);
  }
  for (const el of copy.querySelectorAll(
    ".reference-title, .archive-row > *, .archive-stats > span, .incident-meta > span, .misc-resource-card > span, .misc-resource-header > span, .video-resource-meta > span",
  )) {
    el.appendChild(copy.ownerDocument.createTextNode(" "));
  }
  return markdown.turndown(copy.innerHTML) + "\n\n[Source page](" + url + ")\n";
}
