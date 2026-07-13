import { FeatureKey } from '@app/shared';

export interface IFeatureFlagService {
  isEnabled(feature: FeatureKey, tenantId: string, userId?: string): Promise<boolean>;
}
