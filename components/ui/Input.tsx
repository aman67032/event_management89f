import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', type, label, error, ...props }, ref) => {
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="text-sm font-medium leading-none text-foreground/90">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            type={type}
            className={`flex h-10 w-full rounded-md border border-input bg-surface-100/50 px-3 py-2 text-sm text-foreground/90 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${className}`}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="text-[0.8rem] text-destructive font-medium">{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
