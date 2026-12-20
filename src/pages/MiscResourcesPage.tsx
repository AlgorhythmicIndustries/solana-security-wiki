import { Link, Navigate, useLocation } from "react-router-dom";
import { collections } from "../data/references";
import {
  type MiscResourceLink,
  publicAuditReports,
  toolsAndTechniques,
} from "../data/miscResources";

function ResourceSection({
  id,
  heading,
  lede,
  items,
}: {
  id: string;
  heading: string;
  lede: string;
  items: MiscResourceLink[];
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
              <span className="misc-resource-header">
                <span className="misc-resource-title">{item.title}</span>
                {item.tag && (
                  <span className="pill misc-resource-tag">{item.tag}</span>
                )}
              </span>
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
  const section = useLocation().hash.slice(1);
  if (section === "references") return <Navigate replace to="/references" />;
  if (collections.some(({ id }) => id === section)) {
    return <Navigate replace to={`/references?collection=${section}`} />;
  }

  return (
    <article className="article guide">
      <div>
        <p className="muted">
          <Link to="/">← Timeline</Link>
        </p>
        <h1>Tools &amp; audit reports</h1>
        <p className="muted">
          Explore security tools and public audit archives. For incident
          databases, handbooks and research, browse the{" "}
          <Link to="/references">references &amp; surveys library</Link>.
        </p>
      </div>
      <aside className="toc">
        <h3>On this page</h3>
        <ol>
          <li>
            <a href="#tools">Tools, skills &amp; curated lists</a>
          </li>
          <li>
            <a href="#audits">Public audit reports</a>
          </li>
        </ol>
      </aside>
      <div>
        <ResourceSection
          id="tools"
          heading="Tools, skills & curated lists"
          lede="Awesome lists, review kits, and builder-oriented repos—useful even when they mix Claude skills, scripts, and conventions."
          items={toolsAndTechniques}
        />

        <ResourceSection
          id="audits"
          heading="Public audit reports"
          lede="GitHub folders and vendor pages that publish or index audit PDFs and summaries."
          items={publicAuditReports}
        />
      </div>
    </article>
  );
}
