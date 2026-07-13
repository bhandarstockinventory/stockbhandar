import { SettingKey } from '@app/shared';
import { ISettingsService } from './ISettingsService';

export class InMemorySettingsService implements ISettingsService {
  private readonly settings = new Map<string, unknown>();

  private makeKey(tenantId: string, key: string): string {
    return `${tenantId}:${key}`;
  }

  public async setSetting<T>(tenantId: string, key: SettingKey, value: T): Promise<void> {
    this.settings.set(this.makeKey(tenantId, key.value), value);
  }

  public async getSetting<T>(tenantId: string, key: SettingKey, defaultValue?: T): Promise<T> {
    const val = this.settings.get(this.makeKey(tenantId, key.value));
    if (val === undefined) {
      if (defaultValue === undefined) {
        throw new Error(`Setting not found for key: ${key.value}`);
      }
      return defaultValue;
    }
    return val as T;
  }
}
