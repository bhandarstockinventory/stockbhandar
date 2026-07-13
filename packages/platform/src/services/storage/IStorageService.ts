export interface IStorageService {
  upload(path: string, content: Uint8Array): Promise<void>;
  download(path: string): Promise<Uint8Array>;
  delete(path: string): Promise<void>;
  exists(path: string): Promise<boolean>;
  signedUrl(path: string, expiresSeconds?: number): Promise<string>;
  copy(source: string, destination: string): Promise<void>;
  move(source: string, destination: string): Promise<void>;
  list(prefix?: string): Promise<string[]>;
}
