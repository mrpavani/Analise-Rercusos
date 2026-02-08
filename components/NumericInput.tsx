import React, { useState, useEffect } from 'react';

interface Props {
    value: number;
    onChange: (value: number) => void;
    className?: string;
    placeholder?: string;
    prefix?: string;
    suffix?: string;
}

export const NumericInput: React.FC<Props> = ({
    value,
    onChange,
    className,
    placeholder,
    prefix,
    suffix
}) => {
    const [displayValue, setDisplayValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    // Synchronize display value when external value changes OR when losing focus
    useEffect(() => {
        if (!isFocused) {
            setDisplayValue(value.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }));
        }
    }, [value, isFocused]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let rawValue = e.target.value;

        // Accept digits, commas, dots and minus
        const sanitizedValue = rawValue.replace(/[^\d.,-]/g, '');
        setDisplayValue(sanitizedValue);

        // SMARTER PARSING:
        // The LAST separator found is the decimal one.
        const lastComma = sanitizedValue.lastIndexOf(',');
        const lastDot = sanitizedValue.lastIndexOf('.');
        const lastSeparatorIndex = Math.max(lastComma, lastDot);

        let normalized = '';
        if (lastSeparatorIndex !== -1) {
            // Everything before the last separator has all separators removed (thousands)
            const integerPart = sanitizedValue.substring(0, lastSeparatorIndex).replace(/[.,]/g, '');
            const decimalPart = sanitizedValue.substring(lastSeparatorIndex + 1);
            normalized = integerPart + '.' + decimalPart;
        } else {
            normalized = sanitizedValue;
        }

        const num = parseFloat(normalized);
        if (!isNaN(num)) {
            onChange(num);
        } else if (sanitizedValue === '' || sanitizedValue === '-') {
            onChange(0);
        }
    };

    const handleBlur = () => {
        setIsFocused(false);
    };

    const handleFocus = () => {
        setIsFocused(true);
        // On focus, show a cleaner version for editing
        setDisplayValue(value.toString().replace('.', ','));
    };

    return (
        <div className="relative group w-full">
            {prefix && (
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold transition-colors group-focus-within:text-[#FF4500] uppercase tracking-widest leading-none">
                    {prefix}
                </span>
            )}
            <input
                type="text"
                value={displayValue}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                className={`${className} ${prefix ? 'pl-9' : ''} ${suffix ? 'pr-9' : ''} transition-all duration-300`}
                placeholder={placeholder}
            />
            {suffix && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold transition-colors group-focus-within:text-[#FF4500] uppercase tracking-widest leading-none">
                    {suffix}
                </span>
            )}
        </div>
    );
};
