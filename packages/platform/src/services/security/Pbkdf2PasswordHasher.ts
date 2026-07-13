import { IPasswordHasher } from './IPasswordHasher';

export class Pbkdf2PasswordHasher implements IPasswordHasher {
  private readonly iterations = 100000;

  public async hash(password: string): Promise<string> {
    const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const encoder = new TextEncoder();
    const passwordData = encoder.encode(password);

    const baseKey = await globalThis.crypto.subtle.importKey(
      'raw',
      passwordData,
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const derivedBits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.iterations,
        hash: 'SHA-256'
      },
      baseKey,
      256
    );

    const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
    const hashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, '0')).join('');

    return `${saltHex}:${hashHex}`;
  }

  public async verify(password: string, hashed: string): Promise<boolean> {
    const parts = hashed.split(':');
    if (parts.length !== 2) return false;
    const [saltHex, originalHashHex] = parts;

    const salt = new Uint8Array(saltHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const encoder = new TextEncoder();
    const passwordData = encoder.encode(password);

    const baseKey = await globalThis.crypto.subtle.importKey(
      'raw',
      passwordData,
      'PBKDF2',
      false,
      ['deriveBits']
    );

    const derivedBits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.iterations,
        hash: 'SHA-256'
      },
      baseKey,
      256
    );

    const currentHashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, '0')).join('');
    return currentHashHex === originalHashHex;
  }
}
