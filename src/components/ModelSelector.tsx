import { useEffect, useState } from 'react';
import { fetchOllamaModels, type OllamaModel } from '../lib/ollama';

interface ModelSelectorProps {
  value: string;
  onChange: (model: string) => void;
  disabled?: boolean;
}

const DEFAULT_MODEL = 'llama3.2';

export function ModelSelector({ value, onChange, disabled }: ModelSelectorProps) {
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetchOllamaModels()
      .then((list) => {
        setModels(list);
        if (list.length > 0 && !value) {
          const preferred = list.find((m) => m.name.startsWith('llama3.2'));
          onChange(preferred?.name ?? list[0].name);
        }
      })
      .catch((err: Error) => setLoadError(err.message));
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  const displayName = (name: string) => name.replace(/:latest$/, '');

  return (
    <div className="model-selector-wrapper">
      <div className="model-label">Model</div>
      {loadError ? (
        <select className="model-selector" disabled title={loadError}>
          <option>Ollama offline</option>
        </select>
      ) : models.length === 0 ? (
        <select className="model-selector" disabled>
          <option>Loading models…</option>
        </select>
      ) : (
        <select
          className="model-selector"
          value={value || DEFAULT_MODEL}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          {models.map((m) => (
            <option key={m.name} value={m.name}>
              {displayName(m.name)}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
