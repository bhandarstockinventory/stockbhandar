export interface SearchResult {
  id: string;
  type: string; // 'Product', 'Customer', 'Invoice', 'Setting', 'Command'
  title: string;
  subtitle?: string;
  url?: string;
  action?: () => void;
}

export interface SearchProvider {
  name: string;
  search(query: string): Promise<SearchResult[]>;
}

export class SearchEngine {
  private providers: SearchProvider[] = [];

  registerProvider(provider: SearchProvider) {
    this.providers.push(provider);
  }

  async search(query: string): Promise<SearchResult[]> {
    if (!query || query.trim() === '') return [];
    
    // Search across all providers concurrently
    const results = await Promise.all(
      this.providers.map(p => p.search(query).catch(e => {
        console.error(`SearchProvider ${p.name} failed:`, e);
        return [];
      }))
    );
    
    // Flatten and sort results (can add ranking logic here)
    return results.flat();
  }
}

export const searchEngine = new SearchEngine();
