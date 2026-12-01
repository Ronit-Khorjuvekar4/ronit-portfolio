// RONIT — Concept D · Playground UI controls shared by GeometryLab and KineticType.

export interface SegmentedControlProps<T extends string> {
  labelId: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  labelId,
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className="ctl">
      <span id={labelId} className="label">
        {label}
      </span>
      <div className="seg" role="group" aria-labelledby={labelId}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface RangeControlProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

export function RangeControl({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
}: RangeControlProps) {
  return (
    <div className="ctl ctl--range">
      <label htmlFor={id} className="label">
        <span>{label}</span>
        <span>{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
