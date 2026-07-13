import { IRepository } from '@app/platform';
import { Reservation } from '../domain/Reservation';
import { Quantity } from '@app/platform';
export interface IReservationRepository extends IRepository<Reservation> {
    findActiveBySourceDocument(sourceDocumentId: string): Promise<Reservation[]>;
    getReservedQuantity(stockItemId: string, now: number): Promise<Quantity>;
    findActiveReservations(stockItemId: string): Promise<Reservation[]>;
}
//# sourceMappingURL=IReservationRepository.d.ts.map