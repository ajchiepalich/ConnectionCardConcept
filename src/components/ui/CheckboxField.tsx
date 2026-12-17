interface CheckboxFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  description?: string;
  /** `connection` is the stepped card's bordered checkbox row. */
  appearance?: "default" | "connection";
  /** Spacing between the connection checkbox and its label. */
  connectionGap?: "3" | "2.5";
}

export function CheckboxField({
  id,
  label,
  checked,
  onChange,
  description,
  appearance = "default",
  connectionGap = "3",
}: CheckboxFieldProps) {
  if (appearance === "connection") {
    return (
      <label
        htmlFor={id}
        className={`flex min-h-9 cursor-pointer items-center py-[7px] ${
          connectionGap === "2.5" ? "gap-2.5" : "gap-3"
        }`}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="flex size-[22px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-cc-blue-soft bg-white peer-checked:[&>span]:bg-cc-blue peer-focus-visible:ring-2 peer-focus-visible:ring-cc-blue-soft"
        >
          <span className="size-2 rounded-[2px] bg-transparent" />
        </span>
        <span className="text-[14px] font-medium leading-[1.35] text-cc-ink">
          {label}
        </span>
      </label>
    );
  }

  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 text-highlands-600 focus:ring-highlands-500"
      />
      <div className="flex flex-col gap-0.5">
        <label
          htmlFor={id}
          className="cursor-pointer text-base font-medium text-slate-800"
        >
          {label}
        </label>
        {description && (
          <p className="text-sm text-slate-500">{description}</p>
        )}
      </div>
    </div>
  );
}
