export interface OllamaModel {
  name: string;
  modified_at: string;
  size: number;
}

export async function fetchOllamaModels(): Promise<OllamaModel[]> {
  const response = await fetch('http://localhost:11434/api/tags');
  if (!response.ok) throw new Error('Could not connect to Ollama. Is it running?');
  const data = await response.json();
  return (data.models as OllamaModel[]) || [];
}

export async function* streamReport(
  model: string,
  topic: string,
  formattedResults: string,
  depth: 'quick' | 'deep',
): AsyncGenerator<string> {
  const sectionGuide =
    depth === 'quick'
      ? 'Write 3-5 focused sections. Be concise and direct.'
      : 'Write 6-10 comprehensive sections with substantial detail, nuance, and analysis.';

  const prompt = `You are a professional research assistant. Based on the following search results, write a structured research report on the topic: "${topic}"

Search Results:
${formattedResults}

Instructions:
- Synthesize the information — do not just summarize each result individually
- Identify any conflicting information or debates in the sources
- Format output in clean markdown with headers (##) and bullet points
- End with a ## Sources section listing the URLs from the results
- ${sectionGuide}
- Begin immediately with the report title as a # heading — no preamble`;

  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: true }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new Error(`Ollama error (${response.status}): ${text}`);
  }
  if (!response.body) throw new Error('No response body from Ollama');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const chunk = JSON.parse(line) as { response?: string; done?: boolean };
        if (chunk.response) yield chunk.response;
        if (chunk.done) return;
      } catch {
        // skip malformed line
      }
    }
  }
}
