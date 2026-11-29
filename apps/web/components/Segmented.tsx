"use client";

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  /** Language of the label, when it differs from the page. */
  readonly lang?: string;
}

/**
 * A row of choices on native radio inputs, so arrow keys and screen readers work as usual.
 */
export function Segmented<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  busy = false,
}: {
  legend: string;
  name: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  busy?: boolean;
}) {
  return (
    <fieldset aria-busy={busy}>
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="inline-flex flex-wrap overflow-hidden rounded-sen-md border border-sen-border">
        {options.map((o) => (
          <label
            key={o.value}
            lang={o.lang}
            className="flex min-h-11 cursor-pointer items-center px-4 text-sen-fg not-first:border-l not-first:border-sen-border hover:bg-sen-surface-hover has-checked:bg-sen-accent has-checked:text-sen-on-accent has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-sen-focus-ring"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => {
                onChange(o.value);
              }}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
