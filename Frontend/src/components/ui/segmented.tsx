import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Option<T extends string> {
    value: T;
    label: ReactNode;
}

interface Props<T extends string> {
    label: string;
    value: T;
    options: Option<T>[];
    onChange: (value: T) => void;
    className?: string;
}

// A row of toggle buttons where exactly one is active (shadcn ToggleGroup style).
export function Segmented<T extends string>({ label, value, options, onChange, className }: Props<T>) {
    return (
        <div role="radiogroup" aria-label={label} className={cn("inline-flex h-10 rounded-md border bg-secondary p-1", className)}>
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 text-sm font-medium transition-colors [&_svg]:size-4",
                        value === o.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}
