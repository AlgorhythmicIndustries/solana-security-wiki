import { useViewParams } from "../lib/useViewParams";
import type { Incident } from "../types";
import { formatDate } from "../lib/format";
import { timeToIsoDate } from "../lib/dates";
import { TimelineRangeSlider } from "./TimelineRangeSlider";

interface Props {
  incidents: Incident[];
  dataMin: string;
  dataMax: string;
  rangeStart: string;
  rangeEnd: string;
  onRangeChange: (start: string, end: string) => void;
}

export function ActivityChart({
  incidents,
  dataMin,
  dataMax,
  rangeStart,
  rangeEnd,
  onRangeChange,
}: Props) {
  const { params, update } = useViewParams();
  const detail = params.get("view") === "detail";
  const firstYear = Number(dataMin.slice(0, 4));
  const lastYear = Number(dataMax.slice(0, 4));
  const years = Array.from(
    { length: lastYear - firstYear + 1 },
    (_, i) => firstYear + i,
  );
  const quarters = years.flatMap((year) =>
    [0, 1, 2, 3].map((q) => ({
      label: `Q${q + 1} ${year}`,
      start: timeToIsoDate(Date.UTC(year, q * 3, 1)),
      end: timeToIsoDate(Date.UTC(year, q * 3 + 3, 0)),
      count: 0,
    })),
  );
  for (const inc of incidents) {
    const year = Number(inc.date.slice(0, 4));
    const month = Number(inc.date.slice(5, 7));
    quarters[(year - firstYear) * 4 + Math.floor((month - 1) / 3)].count++;
  }
  const max = Math.max(1, ...quarters.map((q) => q.count));
  const full = rangeStart === dataMin && rangeEnd === dataMax;
  const start = quarters.findIndex((q) => q.end >= rangeStart);
  const end = quarters.findIndex((q) => q.end >= rangeEnd);
  const select = (a: number, b: number) => {
    const from = quarters[a].start;
    const to = quarters[b].end;
    onRangeChange(from < dataMin ? dataMin : from, to > dataMax ? dataMax : to);
  };

  return (
    <section className="activity" aria-label="Incident activity">
      <div className="activity-head">
        <h2>{detail ? "Individual incidents" : "Incidents by quarter"}</h2>
        <button
          className="text-button"
          onClick={() => update({ view: detail ? undefined : "detail" })}
        >
          {detail ? "Quarterly view" : "Detail view"}
        </button>
        {!detail &&
          (full ? (
            <span className="chart-period">
              {firstYear} – {lastYear}
            </span>
          ) : (
            <button
              className="text-button"
              onClick={() => onRangeChange(dataMin, dataMax)}
            >
              Full range
            </button>
          ))}
      </div>
      {detail ? (
        <TimelineRangeSlider
          dataMin={dataMin}
          dataMax={dataMax}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          onRangeChange={onRangeChange}
          dotIncidents={incidents}
        />
      ) : (
        <>
          <div className="histogram">
            {quarters.map((q, i) => (
              <button
                type="button"
                className="quarter"
                key={q.label}
                aria-label={`${q.label}, ${q.count} incidents`}
                disabled={q.end < dataMin || q.start > dataMax}
                data-dim={i < start || i > end}
                onClick={() => select(i, i)}
              >
                <span
                  className="bar"
                  style={{ height: `${(100 * q.count) / max}%` }}
                />
                <span className="quarter-tip" aria-hidden>
                  {q.label} · {q.count}
                </span>
              </button>
            ))}
          </div>
          <div className="quarter-rail">
            <span
              style={{
                left: `${(100 * start) / quarters.length}%`,
                right: `${(100 * (quarters.length - end - 1)) / quarters.length}%`,
              }}
            />
            <input
              type="range"
              aria-label="First quarter"
              min={0}
              max={quarters.length}
              value={start}
              aria-valuetext={quarters[start].label}
              onChange={(e) =>
                select(Math.min(end, Number(e.target.value)), end)
              }
            />
            <input
              type="range"
              aria-label="Last quarter"
              min={0}
              max={quarters.length}
              value={end + 1}
              aria-valuetext={quarters[end].label}
              onChange={(e) =>
                select(start, Math.max(start, Number(e.target.value) - 1))
              }
            />
          </div>
          <div className="year-axis">
            {years.map((y) => (
              <span key={y}>{y}</span>
            ))}
          </div>
          {!full && (
            <div className="selection">
              {formatDate(rangeStart)} – {formatDate(rangeEnd)}
            </div>
          )}
        </>
      )}
      <details className="chart-data">
        <summary>Quarterly counts</summary>
        <table>
          <caption className="sr-only">
            Incident counts by quarter before date range selection
          </caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              {[1, 2, 3, 4].map((n) => (
                <th key={n} scope="col">
                  Q{n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {years.map((year, i) => (
              <tr key={year}>
                <th scope="row">{year}</th>
                {quarters.slice(i * 4, i * 4 + 4).map((q) => (
                  <td key={q.label}>{q.start > dataMax ? "—" : q.count}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
