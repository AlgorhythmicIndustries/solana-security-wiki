import { Link } from "react-router-dom";
import {
  academicSurveys,
  handbooksAndStandards,
  historicalSurveys,
  incidentTrackers,
  type MiscResourceLink,
  publicAuditReports,
  securityReportsAndSurveys,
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
  return (
    <article className="article guide">
      <div>
        <p className="muted">
          <Link to="/">← Timeline</Link>
        </p>
        <h1>Miscellaneous resources</h1>
        <p className="muted">
          External repos, audit archives, live incident databases, 2025–2026
          security reports, vulnerability handbooks, and academic/community
          surveys. All links open in a new tab.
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
          <li>
            <a href="#references">Incident databases &amp; live trackers</a>
          </li>
          <li>
            <a href="#reports">
              2025–2026 security reports &amp; ecosystem surveys
            </a>
          </li>
          <li>
            <a href="#guides">
              Handbooks, standards &amp; vulnerability references
            </a>
          </li>
          <li>
            <a href="#academic">Academic surveys &amp; empirical papers</a>
          </li>
          <li>
            <a href="#historical-surveys">
              Historical catalogs &amp; hackathon surveys
            </a>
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

        <div id="references">
          <ResourceSection
            id="trackers"
            heading="Incident databases & live trackers"
            lede="Continuously updated exploit trackers and audit-finding search engines covering Solana and the wider Web3 ecosystem."
            items={incidentTrackers}
          />

          <ResourceSection
            id="reports"
            heading="2025–2026 security reports & ecosystem surveys"
            lede="Annual and mid-year threat intelligence reports, Solana audit datasets, and cryptographic security advisories."
            items={securityReportsAndSurveys}
          />

          <ResourceSection
            id="guides"
            heading="Handbooks, standards & vulnerability references"
            lede="Canonical Sealevel vulnerability taxonomies, official Solana and Anza security docs, OpSec frameworks, and hands-on workshops."
            items={handbooksAndStandards}
          />

          <ResourceSection
            id="academic"
            heading="Academic surveys & empirical papers"
            lede="Peer-reviewed and arXiv studies analyzing Solana smart contract vulnerabilities, developer practices, symbolic execution, and LLM-based detection."
            items={academicSurveys}
          />

          <ResourceSection
            id="historical-surveys"
            heading="Historical catalogs & hackathon surveys"
            lede="Multi-year retrospectives and community hackathon surveys documenting Solana’s 2020–2025 security history with additional primary sources."
            items={historicalSurveys}
          />
        </div>
      </div>
    </article>
  );
}
