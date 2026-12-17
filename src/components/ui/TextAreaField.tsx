interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  rows?: number;
  /** `connection` matches the stepped card: placeholder-only, fixed height. */
  appearance?: "default" | "connection";
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  helperText,
  rows = 5,
  appearance = "default",
}: TextAreaFieldProps) {
  const connection = appearance === "connection";

  return (
    <div className={connection ? "flex flex-col" : "flex flex-col gap-1.5"}>
      <label
        htmlFor={id}
        className={
          connection ? "sr-only" : "text-sm font-medium text-slate-700"
        }
      >
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={connection ? 3 : rows}
        className={
          connection
            ? "h-[76px] w-full resize-none rounded-[10px] border border-cc-line bg-white px-3 py-2.5 text-[13px] leading-[1.4] text-cc-ink placeholder:text-cc-placeholder focus:border-cc-blue focus:outline-none focus:ring-2 focus:ring-cc-mist"
            : "w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-highlands-500 focus:outline-none focus:ring-2 focus:ring-highlands-200 focus:ring-offset-1"
        }
      />
      {helperText && !connection && (
        <p className="text-sm text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
