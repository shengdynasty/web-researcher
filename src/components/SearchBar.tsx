import { useState, KeyboardEvent, useRef, useEffect } from 'react';

interface SearchBarProps {
  onSearch: (topic: string) => void;
  isLoading: boolean;
  initialValue?: string;
}

export function SearchBar({ onSearch, isLoading, initialValue = '' }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isLoading) inputRef.current?.focus();
  }, [isLoading]);

  const handleSearch = () => {
    const trimmed = value.trim();
    if (trimmed && !isLoading) onSearch(trimmed);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="search-bar-wrapper">
      <input
        ref={inputRef}
        className="search-input"
        type="text"
        placeholder="Enter a research topic…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKey}
        disabled={isLoading}
        autoComplete="off"
        spellCheck="false"
      />
      <button
        className="search-button"
        onClick={handleSearch}
        disabled={isLoading || !value.trim()}
      >
        {isLoading ? 'Working…' : 'Research →'}
      </button>
    </div>
  );
}
