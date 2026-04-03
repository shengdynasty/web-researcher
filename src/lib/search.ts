export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

interface DDGRelatedTopic {
  Text?: string;
  FirstURL?: string;
  Topics?: DDGRelatedTopic[];
}

interface DDGResponse {
  AbstractText?: string;
  AbstractSource?: string;
  AbstractURL?: string;
  Results?: Array<{ Text?: string; FirstURL?: string }>;
  RelatedTopics?: DDGRelatedTopic[];
}

export async function searchDuckDuckGo(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    no_html: '1',
    skip_disambig: '1',
  });

  const response = await fetch(`/ddg-api/?${params.toString()}`);
  if (!response.ok) throw new Error(`Search request failed: ${response.statusText}`);

  const data: DDGResponse = await response.json();
  const results: SearchResult[] = [];

  // Abstract (Wikipedia-style summary)
  if (data.AbstractText && data.AbstractURL) {
    results.push({
      title: data.AbstractSource || query,
      snippet: data.AbstractText,
      url: data.AbstractURL,
    });
  }

  // Direct results
  if (data.Results) {
    for (const r of data.Results) {
      if (r.Text && r.FirstURL) {
        const parts = r.Text.split(' - ');
        results.push({
          title: parts[0].trim(),
          snippet: r.Text,
          url: r.FirstURL,
        });
      }
    }
  }

  // Related topics (main source of results)
  if (data.RelatedTopics) {
    for (const topic of data.RelatedTopics) {
      if (results.length >= 12) break;

      if (topic.Text && topic.FirstURL) {
        const parts = topic.Text.split(' - ');
        results.push({
          title: parts[0].trim() || topic.Text.substring(0, 60),
          snippet: topic.Text,
          url: topic.FirstURL,
        });
      } else if (topic.Topics) {
        // Nested category topics
        for (const sub of topic.Topics) {
          if (results.length >= 12) break;
          if (sub.Text && sub.FirstURL) {
            const parts = sub.Text.split(' - ');
            results.push({
              title: parts[0].trim() || sub.Text.substring(0, 60),
              snippet: sub.Text,
              url: sub.FirstURL,
            });
          }
        }
      }
    }
  }

  return results.slice(0, 12);
}

export function formatSearchResults(results: SearchResult[]): string {
  if (results.length === 0) {
    return 'No search results were retrieved. Please synthesize a report based on your training knowledge.';
  }

  return results
    .map(
      (r, i) =>
        `[Result ${i + 1}]\nTitle: ${r.title}\nURL: ${r.url}\nContent: ${r.snippet}`,
    )
    .join('\n\n---\n\n');
}
