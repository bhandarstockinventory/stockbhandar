import { SettingKey } from '@app/shared';

export interface ISettingsService {
  getSetting<T>(tenantId: string, key: SettingKey, defaultValue?: T): Promise<T>;
}
