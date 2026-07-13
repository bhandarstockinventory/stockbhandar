export interface IInventoryNumberGenerator {
  generateNumber(prefix: string): Promise<string>;
}
