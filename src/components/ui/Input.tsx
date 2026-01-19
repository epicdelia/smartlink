import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", error, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={`
            w-full px-4 py-3 text-base
            bg-white dark:bg-secondary-900
            border-2 rounded-lg
            transition-all duration-200
            placeholder:text-secondary-400
            focus:outline-none focus:ring-2 focus:ring-offset-2
            ${
              error
                ? "border-error-500 focus:ring-error-500"
                : "border-secondary-200 dark:border-secondary-700 focus:border-primary-500 focus:ring-primary-500"
            }
            ${className}
          `}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-error-500">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
