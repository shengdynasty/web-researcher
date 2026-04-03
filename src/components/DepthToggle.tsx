interface DepthToggleProps {
  value: 'quick' | 'deep';
  onChange: (v: 'quick' | 'deep') => void;
  disabled?: boolean;
}

export function DepthToggle({ value, onChange, disabled }: DepthToggleProps) {
  return (
    <div>
      <div className="model-label">Depth</div>
      <div className="depth-toggle">
        <button
          className={`depth-option${value === 'quick' ? ' active' : ''}`}
          onClick={() => onChange('quick')}
          disabled={disabled}
          title="3–5 focused sections"
        >
          Quick Overview
        </button>
        <button
          className={`depth-option${value === 'deep' ? ' active' : ''}`}
          onClick={() => onChange('deep')}
          disabled={disabled}
          title="6–10 comprehensive sections"
        >
          Deep Dive
        </button>
      </div>
    </div>
  );
}
