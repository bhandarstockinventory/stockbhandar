export declare abstract class Entity<Id> {
    readonly id: Id;
    protected constructor(id: Id);
    equals(other?: Entity<Id>): boolean;
}
