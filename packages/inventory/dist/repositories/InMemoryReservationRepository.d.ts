import { IReservationRepository } from './IReservationRepository';
import { Reservation } from '../domain/Reservation';
import { Quantity, Specification, SortExpression, PageRequest, ITransaction } from '@app/platform';
export declare class InMemoryReservationRepository implements IReservationRepository {
    private readonly eventStore?;
    private readonly outbox?;
    private readonly reservations;
    constructor(eventStore?: any | undefined, outbox?: any | undefined);
    save(aggregate: Reservation, expectedVersion?: number, tx?: ITransaction): Promise<void>;
    findById(id: string): Promise<Reservation | null>;
    exists(id: string): Promise<boolean>;
    delete(id: string, tx?: ITransaction): Promise<void>;
    findActiveBySourceDocument(sourceDocumentId: string): Promise<Reservation[]>;
    getReservedQuantity(stockItemId: string, now: number): Promise<Quantity>;
    findActiveReservations(stockItemId: string): Promise<Reservation[]>;
    findMatching(specification: Specification<Reservation>, sort?: SortExpression[], page?: PageRequest): Promise<Reservation[]>;
    stream(specification: Specification<Reservation>, sort?: SortExpression[]): AsyncIterable<Reservation>;
    count(specification: Specification<Reservation>): Promise<number>;
}
//# sourceMappingURL=InMemoryReservationRepository.d.ts.map