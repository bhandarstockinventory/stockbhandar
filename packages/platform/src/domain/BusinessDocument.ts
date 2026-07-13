export interface IBusinessDocument {
  readonly id: number;
  readonly documentNumber: string;
  readonly businessId: number;
  readonly status: string;
  readonly createdBy: number;
  readonly createdAt: Date;
}
