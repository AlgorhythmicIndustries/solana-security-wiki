import { markdownPath } from "../lib/publication";

export function ExportTools({ path }: { path: string }) {
  return (
    <footer className="export-tools">
      <a href={markdownPath(path)}>View Markdown</a>
      <button type="button" data-copy-markdown="">
        Copy as Markdown
      </button>
      <a href="/llms.txt">Data and sources</a>
      <span role="status" />
    </footer>
  );
}
