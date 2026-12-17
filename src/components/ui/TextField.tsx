interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel";
  required?: boolean;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
  /** `connection` matches the stepped card: placeholder-only, compact field. */
  appearance?: "default" | "connection";
}

export function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  required,
  error,
  autoComplete,
  placeholder,
  appearance = "default",
}: TextFieldProps) {
  const hasError = Boolean(error);
  const connection = appearance === "connection";

  return (
    <div className={connection ? "flex flex-col gap-1" : "flex flex-col gap-1.5"}>
      <label
        htmlFor={id}
        className={
          connection ? "sr-only" : "text-sm font-medium text-slate-700"
        }
      >
        {label}
        {required && !connection && (
          <span className="text-highlands-600 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
        className={
          connection
            ? `h-10 w-full rounded-[10px] border bg-white px-3 text-[13px] leading-[1.4] text-cc-ink placeholder:text-cc-placeholder focus:outline-none focus:ring-2 ${
                hasError
                  ? "border-red-400 focus:border-red-400 focus:ring-red-100"
                  : "border-cc-line focus:border-cc-blue focus:ring-cc-mist"
              }`
            : `w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                hasError
                  ? "border-red-300 focus:border-red-400 focus:ring-red-200"
                  : "border-slate-200 focus:border-highlands-500 focus:ring-highlands-200"
              }`
        }
      />
      {hasError && (
        <p
          id={`${id}-error`}
          className={connection ? "text-[12px] text-red-600" : "text-sm text-red-600"}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
