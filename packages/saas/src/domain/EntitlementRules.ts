import { ValueObject } from '@app/shared';

export class EntitlementRules extends ValueObject {
  constructor(
    public readonly maxUsers: number,
    public readonly maxLocations: number,
    public readonly maxProducts: number,
    public readonly allowVariants: boolean,
    public readonly allowGST: boolean
  ) {
    super();
  }

  public static fromJson(json: any): EntitlementRules {
    return new EntitlementRules(
      json.maxUsers ?? 2,
      json.maxLocations ?? 1,
      json.maxProducts ?? 2000,
      !!json.allowVariants,
      !!json.allowGST
    );
  }

  public toJson() {
    return {
      maxUsers: this.maxUsers,
      maxLocations: this.maxLocations,
      maxProducts: this.maxProducts,
      allowVariants: this.allowVariants,
      allowGST: this.allowGST
    };
  }
}
