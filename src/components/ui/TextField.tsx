import { useId, type InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * Labelled text input used across the forms.
 *
 * - The visible label is a real <label> tied to the input, so screen readers
 *   announce it as the field's name.
 * - An error is linked with aria-describedby and flagged with aria-invalid,
 *   so it is read together with the field.
 */
export function TextField({
  label,
  error,
  id,
  className = "",
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`rounded-md border border-slate-500 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 aria-[invalid=true]:border-red-700 ${className}`}
        {...rest}
      />
      {error && (
        <span id={errorId} className="text-xs text-red-700">
          {error}
        </span>
      )}
    </div>
  );
}
