import { useLayoutEffect, useRef, type ReactNode } from "react";

interface Props<T extends { id: string; title: string }> {
  entries: T[];
  current: T;
  label: string;
  href: (entry: T) => string;
  select: (entry: T) => void;
  row: (entry: T) => ReactNode;
  actions: ReactNode;
  children: ReactNode;
}

export function SplitReader<T extends { id: string; title: string }>({
  entries,
  current,
  label,
  href,
  select,
  row,
  actions,
  children,
}: Props<T>) {
  const list = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = list.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!box || !active) return;
    const top = active.offsetTop;
    const bottom = top + active.offsetHeight;
    if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) {
      box.scrollTop = top;
    }
  }, [current.id, entries.length]);

  return (
    <div className="split-reader" ref={reader}>
      <div className="reader-index">
        <div className="reader-bar">
          <span className="reader-label">
            {entries.length} {label}
          </span>
        </div>
        <a
          className="reader-skip"
          href="#reader-detail"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById("reader-detail")?.focus();
          }}
        >
          Skip to selected entry
        </a>
        <div
          ref={list}
          className="reader-list"
          role="navigation"
          aria-label={label}
          onKeyDown={(event) => {
            if (
              event.altKey ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey
            )
              return;
            const links = Array.from(event.currentTarget.querySelectorAll("a"));
            const index = links.indexOf(event.target as HTMLAnchorElement);
            if (index < 0) return;
            const next = {
              ArrowDown: index + 1,
              ArrowUp: index - 1,
              Home: 0,
              End: links.length - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            links[next]?.focus();
            links[next]?.click();
          }}
        >
          {entries.map((item) => (
            <a
              key={item.id}
              href={href(item)}
              aria-current={current.id === item.id ? "true" : undefined}
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                select(item);
                if (
                  reader.current &&
                  reader.current.getBoundingClientRect().top < 0
                ) {
                  reader.current.scrollIntoView();
                }
              }}
            >
              {row(item)}
            </a>
          ))}
        </div>
      </div>
      <div className="reader-detail" id="reader-detail" tabIndex={-1}>
        <div className="sr-only" role="status">
          Selected {current.title}
        </div>
        <div className="reader-bar">{actions}</div>
        {children}
      </div>
    </div>
  );
}
