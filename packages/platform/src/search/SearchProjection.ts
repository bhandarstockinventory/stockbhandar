import { BaseProjection, DomainEvent } from '@app/platform';

export interface SearchDocument {
  id: string; // aggregateId
  type: string; // e.g. 'Customer', 'Product'
  content: string; // Tokenized and normalized string
  metadata: any; // Raw useful data for display
}

export class SearchProjection extends BaseProjection {
  private index: Map<string, SearchDocument> = new Map();

  constructor() {
    super('GlobalSearchProjection');
  }

  async handle(event: DomainEvent): Promise<void> {
    const payload = event.payload as any;

    if (event.type === 'CatalogProductCreated' || event.type === 'CatalogProductUpdated') {
      const tokens = this.tokenize(`${payload.name} ${payload.sku || ''}`);
      this.index.set(event.metadata.aggregateId, {
        id: event.metadata.aggregateId,
        type: 'CatalogProduct',
        content: tokens.join(' '),
        metadata: { name: payload.name, sku: payload.sku }
      });
    }

    if (event.type === 'CustomerCreated' || event.type === 'CustomerUpdated') {
      const tokens = this.tokenize(`${payload.name} ${payload.phone || ''} ${payload.email || ''}`);
      this.index.set(event.metadata.aggregateId, {
        id: event.metadata.aggregateId,
        type: 'Customer',
        content: tokens.join(' '),
        metadata: { name: payload.name, phone: payload.phone }
      });
    }
  }

  async rebuild(): Promise<void> {
    this.index.clear();
  }

  // Tokenizer & Normalizer Pipeline
  private tokenize(text: string): string[] {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // strip special chars
      .split(/\s+/) // split by whitespace
      .filter(token => token.length > 2); // remove very short words
  }

  // Search Engine capability
  search(query: string): SearchDocument[] {
    const queryTokens = this.tokenize(query);
    if (queryTokens.length === 0) return [];

    const results: SearchDocument[] = [];
    
    for (const doc of this.index.values()) {
      const matches = queryTokens.some(qt => doc.content.includes(qt));
      if (matches) {
        results.push(doc);
      }
    }

    return results;
  }
}
