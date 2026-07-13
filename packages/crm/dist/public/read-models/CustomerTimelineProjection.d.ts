import { BaseProjection, DomainEvent } from '@app/platform';
export interface TimelineEntry {
    id: string;
    timestamp: number;
    type: 'NOTE' | 'SALE' | 'RETURN' | 'PROFILE_UPDATE' | 'LOYALTY_AWARD';
    title: string;
    description: string;
    metadata?: any;
}
export declare class CustomerTimelineProjection extends BaseProjection {
    private view;
    constructor();
    handle(event: DomainEvent): Promise<void>;
    rebuild(): Promise<void>;
    getTimeline(customerId: string): TimelineEntry[];
}
