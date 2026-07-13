import { Command } from '@app/platform';
export interface CreateCustomerCommand extends Command {
    type: 'CreateCustomer';
    payload: {
        firstName: string;
        lastName: string;
        phone?: string;
        email?: string;
        type: 'INDIVIDUAL' | 'BUSINESS';
    };
}
export interface UpdateCustomerProfileCommand extends Command {
    type: 'UpdateCustomerProfile';
    payload: {
        customerId: string;
        updates: Record<string, any>;
    };
}
export interface AddCustomerNoteCommand extends Command {
    type: 'AddCustomerNote';
    payload: {
        customerId: string;
        content: string;
    };
}
