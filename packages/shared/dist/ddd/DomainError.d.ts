export declare class DomainError extends Error {
    readonly code: string;
    readonly metadata?: Record<string, any> | undefined;
    constructor(code: string, message: string, metadata?: Record<string, any> | undefined);
}
