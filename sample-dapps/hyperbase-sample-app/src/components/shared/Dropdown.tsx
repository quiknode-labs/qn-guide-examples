"use client";

import { IconChevronDown } from "@/qn-kit/react";

interface DropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  className?: string;
}

export default function Dropdown({ value, onChange, options, placeholder, className = "" }: DropdownProps) {
  return (
    <span className="qn-select qn-select--sm inline-block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`input-ring ${className}`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <IconChevronDown size={14} className="qn-select__icon" />
    </span>
  );
}
