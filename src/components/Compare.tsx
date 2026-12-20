import { useViewParams } from "../lib/useViewParams";
import { useEffect, useRef, type ReactNode } from "react";

type Entry = { id: string; title: string };

interface Props<T extends Entry> {
  label: string;
  current: T;
  entries: T[];
  suggested?: T;
  pin?: "incident" | "proposal";
  fields: [string, (entry: T) => ReactNode][];
}

export function Compare<T extends Entry>({
  label,
  current,
  entries,
  suggested,
  pin,
  fields,
}: Props<T>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { params, update } = useViewParams();
  const choices = entries.filter((item) => item.id !== current.id);
  const selected = choices.find((item) => item.id === params.get("compare"));
  const other = selected ?? suggested ?? choices[0];
  const open = Boolean(selected);
  useEffect(() => {
    const el = dialog.current;
    if (open) el?.showModal();
    else el?.close();
  }, [open]);
  if (!other) return null;

  return (
    <>
      <button
        className="reader-action"
        aria-haspopup="dialog"
        onClick={() => {
          // A new publication can change the default first entry. Pin both IDs.
          if (pin === "incident")
            update({ incident: current.id, compare: other.id });
          else if (pin === "proposal")
            update({ compare: other.id }, "#" + current.id);
          else update({ compare: other.id });
        }}
      >
        Compare
      </button>
      <dialog
        className="compare"
        ref={dialog}
        aria-label={label}
        onCancel={(event) => {
          event.preventDefault();
          update({ compare: undefined });
        }}
      >
        <div className="compare-top">
          <h2>{label}</h2>
          <button
            className="reader-action"
            onClick={() => update({ compare: undefined })}
          >
            Close
          </button>
        </div>
        {open && (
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
                        update({ compare: event.target.value });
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
        )}
      </dialog>
    </>
  );
}
