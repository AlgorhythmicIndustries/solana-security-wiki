import { Link } from "react-router-dom";
import { publicAuditReports, toolsAndTechniques } from "../data/miscResources";

function ResourceSection({
  id,
  heading,
  lede,
  items,
}: {
  id: string;
  heading: string;
  lede: string;
  items: { url: string; title: string; description: string }[];
}) {
  return (
    <section id={id} className="article-section">
      <h2>{heading}</h2>
      <p className="muted">{lede}</p>
      <ul className="misc-resource-list">
        {items.map((item) => (
          <li key={item.url}>
            <a
              className="misc-resource-card"
              href={item.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="misc-resource-title">{item.title}</span>
              <span className="misc-resource-desc">{item.description}</span>
              <span className="misc-resource-url">{item.url}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MiscResourcesPage() {
  return (
    <article className="article">
      <p className="muted">
        <Link to="/">← Timeline</Link>
      </p>
      <h1>Miscellaneous resources</h1>
      <p className="muted">
        External repos and sites—curated lists and tooling first, then public
        audit archives. All links open in a new tab.
      </p>

      <aside className="toc">
        <h3>On this page</h3>
        <ol>
          <li>
            <a href="#tools">Tools, skills &amp; curated lists</a>
          </li>
          <li>
            <a href="#audits">Public audit reports</a>
          </li>
          <li>
            <a href="#references">Incident references and surveys</a>
          </li>
        </ol>
      </aside>

      <ResourceSection
        id="tools"
        heading="Tools, skills &amp; curated lists"
        lede="Awesome lists, review kits, and builder-oriented repos—useful even when they mix Claude skills, scripts, and conventions."
        items={toolsAndTechniques}
      />

      <ResourceSection
        id="audits"
        heading="Public audit reports"
        lede="GitHub folders and vendor pages that publish or index audit PDFs and summaries."
        items={publicAuditReports}
      />
      <section className="article-section" id="references">
        <h2>Core references</h2>
        <ul className="sources-list">
          <li>
            <a
              href="https://collinsdefipen.medium.com/history-of-solana-security-incidents-a-deep-dive-2332d17e6375"
              target="_blank"
              rel="noreferrer"
            >
              CollinsDeFiPen (Medium)
            </a>
          </li>
          <li>
            <a
              href="https://medium.com/@manuelpz.dev/a-not-so-brief-historical-review-of-solanas-major-security-incidents-ef09867cb6bf"
              target="_blank"
              rel="noreferrer"
            >
              Manuel Pena (Medium)
            </a>
          </li>
          <li>
            <a
              href="https://www.helius.dev/blog/solana-hacks"
              target="_blank"
              rel="noreferrer"
            >
              Helius incident catalog
            </a>
          </li>
          <li>
            <a
              href="https://hacked.slowmist.io/?c=Solana"
              target="_blank"
              rel="noreferrer"
            >
              SlowMist hacked DB (Solana)
            </a>
          </li>
        </ul>

        <h2>Hackathon surveys</h2>
        <p className="muted">
          These surveys cover some of the same incidents and offer additional
          sources.
        </p>
        <ul className="sources-list">
          <li>
            <a
              href="https://pineanalytics.substack.com/p/the-history-of-solana-security-incidents"
              target="_blank"
              rel="noreferrer"
            >
              Pine Analytics (Substack)
            </a>
          </li>
          <li>
            <a
              href="https://medium.com/@i2032084/history-of-solana-security-incidents-hacks-halts-and-hard-lessons-13d3052297c9"
              target="_blank"
              rel="noreferrer"
            >
              Abdulmalik Abdulrashid (Medium)
            </a>
          </li>
          <li>
            <a
              href="https://medium.com/@nitin132/the-history-of-solana-security-incidents-a-comprehensive-analysis-8f217c6971e6"
              target="_blank"
              rel="noreferrer"
            >
              Nitin132 — wide source list
            </a>
          </li>
          <li>
            <a
              href="https://medium.com/@obemarton2004/raydium-exploit-1ecbf22cd682"
              target="_blank"
              rel="noreferrer"
            >
              Martin Obe — Raydium deep dive
            </a>
          </li>
          <li>
            <a
              href="https://medium.com/@samuelisaac1995/solana-security-incidents-mar-2020-apr-2025-2741069145f4"
              target="_blank"
              rel="noreferrer"
            >
              Zackmendel — data + Flipside
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
