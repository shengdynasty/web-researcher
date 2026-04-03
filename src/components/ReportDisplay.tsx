import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ReportDisplayProps {
  report: string;
  isStreaming: boolean;
  isSearching: boolean;
}

export function ReportDisplay({ report, isStreaming, isSearching }: ReportDisplayProps) {
  const handleExport = () => window.print();

  const isEmpty = !report && !isStreaming && !isSearching;
  const isLoading = isSearching && !report;

  return (
    <div className="report-wrapper">
      {/* toolbar only when there's content */}
      {(report || isStreaming) && (
        <div className="report-toolbar">
          <span className={`report-toolbar-label${!isStreaming ? ' done' : ''}`}>
            {isStreaming ? 'GENERATING REPORT' : 'REPORT COMPLETE'}
          </span>
          {!isStreaming && report && (
            <button className="export-btn" onClick={handleExport}>
              Export PDF ↗
            </button>
          )}
        </div>
      )}

      <div className="report-body">
        {isEmpty && (
          <div className="report-placeholder">
            <div className="placeholder-icon">⬡</div>
            <p className="placeholder-text">
              Enter a research topic above to generate a structured AI report using your local
              Ollama model and live web search.
            </p>
            <span className="placeholder-hint">powered by ollama + duckduckgo</span>
          </div>
        )}

        {isLoading && (
          <div className="skeleton-lines">
            {[100, 80, 95, 70, 88, 60, 92, 75].map((w, i) => (
              <div
                key={i}
                className="skeleton-line"
                style={{ width: `${w}%`, animationDelay: `${i * 0.08}s` }}
              />
            ))}
          </div>
        )}

        {report && (
          <div className="report-content-wrapper">
            <div className="report-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{report}</ReactMarkdown>
            </div>
            {isStreaming && <span className="cursor-blink" aria-hidden="true" />}
          </div>
        )}
      </div>
    </div>
  );
}
