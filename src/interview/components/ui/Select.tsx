"use client";

import { useId } from "react";
import { SelectList } from "./SelectList";
import { useFinePointer } from "./use-fine-pointer";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectGroup {
  /** Shown above the options. Without it the options stand on their own. */
  label?: string;
  options: SelectOption[];
}

export interface SelectProps {
  label: string;
  labelClassName: string;
  /** Height and background of the closed field. */
  fieldClassName: string;
  value: string;
  groups: SelectGroup[];
  onChange: (value: string) => void;
}

const fieldClass = "block w-full cursor-pointer truncate rounded-xl border border-line ps-4 pe-11 text-start text-base text-ink hover:border-muted focus:border-ink";

/**
 * Choose one of a list. With a mouse it opens the site's own list; phones and tablets keep the
 * picker of the device, which is made for fingers.
 */
export function Select(props: SelectProps) {
  const id = useId();
  const ownList = useFinePointer();
  const { label, labelClassName, fieldClassName, value, groups, onChange } = props;
  const className = `${fieldClass} ${fieldClassName}`;
  if (ownList) return <SelectList {...props} id={id} fieldClassName={className} chevron={<Chevron />} />;
  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${className} appearance-none`}>
          {groups.map((group, i) =>
            group.label ? (
              <optgroup key={i} label={group.label}>
                <NativeOptions options={group.options} />
              </optgroup>
            ) : (
              <NativeOptions key={i} options={group.options} />
            )
          )}
        </select>
        <Chevron />
      </div>
    </div>
  );
}

function NativeOptions({ options }: { options: SelectOption[] }) {
  return options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));
}

function Chevron() {
  return (
    <svg viewBox="0 0 20 20" className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}
