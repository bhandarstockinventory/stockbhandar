export class DocumentSequence {
  constructor(
    public readonly id: number,
    public readonly businessId: number,
    public readonly documentType: string,
    public readonly nextSequence: number,
  ) {}
}

export class DocumentFormatter {
  constructor(
    public readonly id: number,
    public readonly businessId: number,
    public readonly documentType: string,
    public readonly formatString: string, // e.g. "PO-{YYYY}-{MM}-{SEQ:4}"
  ) {}

  format(sequenceNumber: number, date: Date = new Date()): string {
    const yyyy = date.getFullYear().toString();
    const mm = (date.getMonth() + 1).toString().padStart(2, '0');
    const dd = date.getDate().toString().padStart(2, '0');

    let result = this.formatString;
    result = result.replace('{YYYY}', yyyy);
    result = result.replace('{MM}', mm);
    result = result.replace('{DD}', dd);

    // Handle {SEQ:N} where N is padding length
    const seqMatch = result.match(/{SEQ:(\d+)}/);
    if (seqMatch) {
      const padding = parseInt(seqMatch[1], 10);
      result = result.replace(seqMatch[0], sequenceNumber.toString().padStart(padding, '0'));
    } else {
      result = result.replace('{SEQ}', sequenceNumber.toString());
    }

    return result;
  }
}

export interface IDocumentSequenceRepository {
  getNextSequenceAndIncrement(businessId: number, documentType: string): Promise<number>;
  getFormat(businessId: number, documentType: string): Promise<DocumentFormatter | null>;
}

export class DocumentGenerator {
  constructor(private readonly repository: IDocumentSequenceRepository) {}

  async generate(businessId: number, documentType: string): Promise<string> {
    const format = await this.repository.getFormat(businessId, documentType);
    const formatString = format ? format.formatString : `${documentType.toUpperCase()}-{YYYY}{MM}-{SEQ:4}`;
    const formatter = new DocumentFormatter(0, businessId, documentType, formatString);
    
    const seqNumber = await this.repository.getNextSequenceAndIncrement(businessId, documentType);
    
    return formatter.format(seqNumber);
  }
}
