export interface UnitCreatedEvent {
  unitId: number;
  businessId: number;
  userId: number; // Action taken by
  name: string;
  abbreviation: string;
}

export interface UnitUpdatedEvent {
  unitId: number;
  businessId: number;
  userId: number;
  changes: Partial<{
    name: string;
    abbreviation: string;
    isActive: boolean;
  }>;
}

export interface UnitArchivedEvent {
  unitId: number;
  businessId: number;
  userId: number;
}
