import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { IUnitOfWork } from '@app/platform';
export interface AddVariantCommand {
    readonly productId: string;
    readonly variantId: string;
    readonly tenantId: string;
    readonly name: string;
    readonly sku: string;
    readonly options: Record<string, string>;
}
export declare class AddVariantHandler {
    private readonly catalogRepo;
    private readonly uow;
    constructor(catalogRepo: ICatalogRepository, uow: IUnitOfWork);
    handle(command: AddVariantCommand): Promise<void>;
}
