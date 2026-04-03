import { useState } from 'react';
import type { SearchResult } from '../lib/search';

interface SourcesPanelProps {
  results: SearchResult[];
}

export function SourcesPanel({ results }: SourcesPanelProps) {
  const [open, setOpen] = useState(false);

  if (results.length === 0) return null;

  return (
    <div className="sources-panel">
      <button
        className="sources-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="sources-toggle-left">
          <span>CONTEXT SOURCES</span>
          <span className="sources-count">{results.length}</span>
        </span>
        <svg
          className={`sources-chevron${open ? ' open' : ''}`}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
        >
          <path
            d="M2 4L6 8L10 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className={`sources-list${open ? ' open' : ''}`}>
        {results.map((r, i) => (
          <div className="source-item" key={i}>
            <span className="source-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="source-content">
              <div className="source-title">{r.title}</div>
              <div className="source-snippet">{r.snippet}</div>
              <a
                href={r.url}
                className="source-url"
                target="_blank"
                rel="noopener noreferrer"
              >
                {r.url}
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
