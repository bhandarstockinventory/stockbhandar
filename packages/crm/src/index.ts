// Public API Entry Point for CRM Domain
export * from './public/commands';
export * from './public/events';
export * from './public/read-models/CustomerDirectoryProjection';
export * from './public/read-models/CustomerTimelineProjection';

// Expose domain objects for repositories package
export * from './domain/CustomerAggregate';
export * from './domain/ICustomerRepository';
