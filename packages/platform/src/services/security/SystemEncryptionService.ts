import { IEncryptionService } from './IEncryptionService';

export class SystemEncryptionService implements IEncryptionService {
  private async getKey(keyString: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const rawKey = encoder.encode(keyString.padEnd(32, ' ').slice(0, 32)); // Standard 256-bit key

    return globalThis.crypto.subtle.importKey(
      'raw',
      rawKey,
      { name: 'AES-GCM' },
      false,
      ['encrypt', 'decrypt']
    );
  }

  public async encrypt(value: string, key: string): Promise<string> {
    const cryptoKey = await this.getKey(key);
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const encodedValue = encoder.encode(value);

    const encryptedContent = await globalThis.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      cryptoKey,
      encodedValue
    );

    const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
    const encryptedHex = Array.from(new Uint8Array(encryptedContent)).map(b => b.toString(16).padStart(2, '0')).join('');

    return `${ivHex}:${encryptedHex}`;
  }

  public async decrypt(encrypted: string, key: string): Promise<string> {
    const parts = encrypted.split(':');
    if (parts.length !== 2) throw new Error("Invalid encrypted format");
    const [ivHex, encryptedHex] = parts;

    const cryptoKey = await this.getKey(key);
    const iv = new Uint8Array(ivHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const encryptedContent = new Uint8Array(encryptedHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));

    const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      cryptoKey,
      encryptedContent
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  }
}
