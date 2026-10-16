import { RotateCcw } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { cleanSlugInput } from '@/utils/slug';

interface SlugInputProps {
    value: string;
    onChange: (slug: string) => void;
    /** True while the slug follows the name; typing in the field turns it off. */
    auto: boolean;
    onAutoChange: (auto: boolean) => void;
    /** URL prefix shown in the preview, e.g. "/category/". */
    pathPrefix: string;
    /** Shown after the slug in the preview, e.g. "-26" for collection URLs. */
    pathSuffix?: string;
    error?: string | null;
    disabled?: boolean;
    label?: string;
}

/** Slug field: follows the name until edited, shows the resulting customer URL, can be reset. */
export const SlugInput = ({ value, onChange, auto, onAutoChange, pathPrefix, pathSuffix = '', error, disabled, label = 'Slug' }: SlugInputProps) => (
    <div>
        <Input
            label={label}
            type="text"
            value={value}
            placeholder="e.g. birthday-decoration"
            onChange={(e) => {
                onAutoChange(false);
                onChange(cleanSlugInput(e.target.value));
            }}
            error={error || undefined}
            disabled={disabled}
            className="font-mono"
            spellCheck={false}
            autoComplete="off"
        />
        <div className="mt-1 flex items-center justify-between gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
            {/* The Input shows the error itself; otherwise preview the customer URL. */}
            <span className="min-w-0 truncate">
                {!error && (
                    <>
                        URL: <span className="font-mono">{pathPrefix}{value || '…'}{pathSuffix}</span>
                        {auto && <span className="ml-1.5 text-slate-400">(from name)</span>}
                    </>
                )}
            </span>
            {!auto && !disabled && (
                <button
                    type="button"
                    onClick={() => onAutoChange(true)}
                    className="inline-flex shrink-0 items-center gap-1 text-[var(--accent)] hover:underline"
                >
                    <RotateCcw className="h-3 w-3" /> Use name
                </button>
            )}
        </div>
    </div>
);
