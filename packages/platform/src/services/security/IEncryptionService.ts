export interface IEncryptionService {
  encrypt(value: string, key: string): Promise<string>;
  decrypt(encrypted: string, key: string): Promise<string>;
}
