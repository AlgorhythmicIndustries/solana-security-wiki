import { useRef, useState, type ReactNode } from "react";

type Entry = { id: string; title: string };

interface Props<T extends Entry> {
  label: string;
  current: T;
  entries: T[];
  suggested?: T;
  fields: [string, (entry: T) => ReactNode][];
}

export function Compare<T extends Entry>({
  label,
  current,
  entries,
  suggested,
  fields,
}: Props<T>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [otherId, setOtherId] = useState("");
  const choices = entries.filter((item) => item.id !== current.id);
  const other =
    choices.find((item) => item.id === otherId) ?? suggested ?? choices[0];
  if (!other) return null;

  return (
    <>
      <button
        className="reader-action"
        onClick={() => dialog.current?.showModal()}
      >
        Compare
      </button>
      <dialog className="compare" ref={dialog} aria-label={label}>
        <div className="compare-top">
          <h2>{label}</h2>
          <button
            className="reader-action"
            onClick={() => dialog.current?.close()}
          >
            Close
          </button>
        </div>
        <div className="compare-body">
          <table>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">{current.title}</th>
                <th scope="col">
                  <select
                    aria-label="Compare with"
                    value={other.id}
                    onChange={(event) => {
                      setOtherId(event.target.value);
                      event.target.closest(".compare-body")?.scrollTo(0, 0);
                    }}
                  >
                    {choices.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </th>
              </tr>
            </thead>
            <tbody>
              {fields.map(([name, render]) => {
                const a = render(current);
                const b = render(other);
                return a == null && b == null ? null : (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{a ?? "—"}</td>
                    <td>{b ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </dialog>
    </>
  );
}
