export interface CustomerCreatedEvent {
    type: 'CustomerCreated';
    aggregateId: string;
    payload: {
        firstName: string;
        lastName: string;
        phone?: string;
        email?: string;
        type: 'INDIVIDUAL' | 'BUSINESS';
    };
}
export interface CustomerProfileUpdatedEvent {
    type: 'CustomerProfileUpdated';
    aggregateId: string;
    payload: Record<string, any>;
}
export interface CustomerNoteAddedEvent {
    type: 'CustomerNoteAdded';
    aggregateId: string;
    payload: {
        noteId: string;
        content: string;
        authorId: string;
    };
}
export interface LoyaltyPointsAwardedEvent {
    type: 'LoyaltyPointsAwarded';
    aggregateId: string;
    payload: {
        points: number;
        reason: string;
        referenceId?: string;
    };
}
