import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ExportTools } from "./ExportTools";
import { metadata, markdownPath } from "../lib/publication";
import { ThemeToggle } from "./ThemeToggle";
import { primary, resources } from "../data/navigation";

export function Layout() {
  const { pathname, hash } = useLocation();
  const path = pathname.replace(/\/$/, "") || "/";
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const info = metadata(path);
    document.title = info.name + " · Solana Security Wiki";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", info.description);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", info.url);
    document
      .querySelector('link[type="text/markdown"]')
      ?.setAttribute("href", markdownPath(path));
    const schema = document.querySelector('script[type="application/ld+json"]');
    if (schema) schema.textContent = JSON.stringify(info);
  }, [path]);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  useEffect(() => {
    const closeOutside = (event: Event) => {
      if (menu.current && !menu.current.contains(event.target as Node)) {
        menu.current.open = false;
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);

  const links = primary.map(([path, label]) => (
    <NavLink key={path} to={path}>
      {label}
    </NavLink>
  ));

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M1 3 16 13 31 3V29L16 19 1 29ZM13 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0"
              />
            </svg>
            Solana Security Wiki
          </Link>
          <nav aria-label="Main">
            <div className="primary-links">{links}</div>
            <details
              ref={menu}
              className="nav-menu"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary>
                <span>Resources</span>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="m5 9 7 7 7-7"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
                <svg
                  className="mobile-menu"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  aria-label="Menu"
                  role="img"
                >
                  <path
                    d="M3 6h18M3 12h18M3 18h18"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </summary>
              <div
                className="nav-popover"
                onClick={() => {
                  if (menu.current) menu.current.open = false;
                }}
              >
                <div className="mobile-menu">{links}</div>
                {resources.map(([path, label]) => (
                  <Link key={path} to={path}>
                    {label}
                  </Link>
                ))}
              </div>
            </details>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main id="main-content" className="main" tabIndex={-1}>
        <Outlet />
        <ExportTools key={path} path={path} />
      </main>
    </>
  );
}
