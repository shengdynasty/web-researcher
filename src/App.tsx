import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { DepthToggle } from './components/DepthToggle';
import { ModelSelector } from './components/ModelSelector';
import { ReportDisplay } from './components/ReportDisplay';
import { SourcesPanel } from './components/SourcesPanel';
import { searchDuckDuckGo, formatSearchResults, type SearchResult } from './lib/search';
import { streamReport } from './lib/ollama';

type Status = 'idle' | 'searching' | 'thinking' | 'writing' | 'done' | 'error';

const STATUS_MESSAGES: Record<Status, string> = {
  idle: 'Ready — enter a topic to begin',
  searching: 'Searching the web…',
  thinking: 'Thinking…',
  writing: 'Writing report…',
  done: 'Report complete',
  error: 'An error occurred',
};

export default function App() {
  const [depth, setDepth] = useState<'quick' | 'deep'>('quick');
  const [model, setModel] = useState('llama3.2');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [report, setReport] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentTopic, setCurrentTopic] = useState('');

  const isLoading = status === 'searching' || status === 'thinking' || status === 'writing';

  const handleSearch = async (topic: string) => {
    setCurrentTopic(topic);
    setReport('');
    setSearchResults([]);
    setError(null);
    setIsStreaming(false);

    try {
      // Step 1: Web search
      setStatus('searching');
      const results = await searchDuckDuckGo(topic);
      setSearchResults(results);

      // Step 2: Feed to Ollama
      setStatus('thinking');
      const formatted = formatSearchResults(results);

      setStatus('writing');
      setIsStreaming(true);

      let fullReport = '';
      for await (const chunk of streamReport(model, topic, formatted, depth)) {
        fullReport += chunk;
        setReport(fullReport);
      }

      setIsStreaming(false);
      setStatus('done');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setStatus('error');
      setIsStreaming(false);
    }
  };

  const indicatorState =
    status === 'done' ? 'done' : status === 'error' ? 'error' : isLoading ? 'active' : '';

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-eyebrow">AI Research Lab</div>
        <h1 className="app-title">
          Web <span>Researcher</span>
        </h1>
        <p className="app-subtitle">
          Live web search · Local AI synthesis · Streaming markdown reports
        </p>
      </header>

      {/* ── Controls ── */}
      <div className="controls-panel">
        <div className="controls-row">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          <DepthToggle value={depth} onChange={setDepth} disabled={isLoading} />
          <ModelSelector value={model} onChange={setModel} disabled={isLoading} />
        </div>
      </div>

      {/* ── Status Bar ── */}
      <div className="status-bar">
        <span className={`status-indicator${indicatorState ? ` ${indicatorState}` : ''}`} />
        <span className={`status-text${status === 'writing' || status === 'thinking' ? ' amber' : ''}`}>
          {STATUS_MESSAGES[status]}
          {currentTopic && status !== 'idle' && (
            <> &mdash; <em>{currentTopic}</em></>
          )}
        </span>
        {model && status !== 'idle' && (
          <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.65rem' }}>
            {model.replace(/:latest$/, '')}
          </span>
        )}
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
          {error.toLowerCase().includes('ollama') && (
            <div style={{ marginTop: 6, opacity: 0.8 }}>
              Make sure Ollama is running: <code>ollama serve</code>
            </div>
          )}
        </div>
      )}

      {/* ── Sources Panel ── */}
      {searchResults.length > 0 && (
        <SourcesPanel results={searchResults} />
      )}

      {/* ── Report ── */}
      <ReportDisplay
        report={report}
        isStreaming={isStreaming}
        isSearching={status === 'searching' || status === 'thinking'}
      />

      {/* ── Footer ── */}
      <footer className="app-footer">
        <div className="footer-left">
          <span className="footer-dot" />
          <span>ollama · duckduckgo · react</span>
        </div>
        <span>no api keys required</span>
      </footer>
    </div>
  );
}
