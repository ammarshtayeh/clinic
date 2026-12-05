import clsx from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id ?? label;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="nx-label block text-heading">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={clsx("nx-body w-full px-4 py-2.5", error && "border-rose-400", className)}
        {...props}
      />
      {error && <p className="nx-caption !text-rose-700">{error}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className, id, ...props }: TextareaProps) {
  const inputId = id ?? label;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="nx-label block text-heading">
          {label}
        </label>
      )}
      <textarea id={inputId} className={clsx("nx-body w-full px-4 py-2.5", className)} rows={3} {...props} />
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className, id, ...props }: SelectProps) {
  const inputId = id ?? label;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="nx-label block text-heading">
          {label}
        </label>
      )}
      <select id={inputId} className={clsx("nx-body w-full px-4 py-2.5", className)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
