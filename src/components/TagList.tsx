import { useState } from "react";

interface Props {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}

/** Small reusable editable chip-list control used for skills/companies/tech stacks. */
export function TagList({ items, onChange, placeholder }: Props) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const v = draft.trim();
    if (!v || items.includes(v)) return;
    onChange([...items, v]);
    setDraft("");
  };

  const remove = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div className="tag-list">
        {items.map((item, idx) => (
          <span className="tag-chip" key={`${item}-${idx}`}>
            {item}
            <button onClick={() => remove(idx)} aria-label={`Remove ${item}`}>
              ×
            </button>
          </span>
        ))}
        {items.length === 0 && <span className="hint">None detected — add some below.</span>}
      </div>
      <div className="tag-add">
        <input
          type="text"
          value={draft}
          placeholder={placeholder ?? "Add…"}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button className="secondary" onClick={add}>
          Add
        </button>
      </div>
    </div>
  );
}
