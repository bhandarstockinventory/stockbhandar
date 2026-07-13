import { FeatureKey } from '@app/shared';
import { IFeatureFlagService } from './IFeatureFlagService';

export class InMemoryFeatureFlagService implements IFeatureFlagService {
  private readonly flags = new Map<string, boolean>();

  private makeKey(feature: string, tenantId: string, userId?: string): string {
    return userId ? `${tenantId}:${userId}:${feature}` : `${tenantId}:${feature}`;
  }

  public async setEnabled(feature: FeatureKey, tenantId: string, enabled: boolean, userId?: string): Promise<void> {
    this.flags.set(this.makeKey(feature.value, tenantId, userId), enabled);
  }

  public async isEnabled(feature: FeatureKey, tenantId: string, userId?: string): Promise<boolean> {
    if (userId) {
      const userVal = this.flags.get(this.makeKey(feature.value, tenantId, userId));
      if (userVal !== undefined) return userVal;
    }
    const tenantVal = this.flags.get(this.makeKey(feature.value, tenantId));
    return tenantVal ?? false;
  }
}
