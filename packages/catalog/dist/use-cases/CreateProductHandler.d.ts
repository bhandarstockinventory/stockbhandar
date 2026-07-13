import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { IClock, IUnitOfWork } from '@app/platform';
export interface CreateProductCommand {
    readonly id: string;
    readonly tenantId: string;
    readonly businessId: string;
    readonly name: string;
    readonly sku: string;
    readonly costAmount: number;
    readonly retailAmount: number;
    readonly currency: string;
    readonly categoryId: string | null;
    readonly brandId: string | null;
    readonly unitId: string | null;
    readonly taxCategoryId: string | null;
}
export declare class CreateProductHandler {
    private readonly catalogRepo;
    private readonly clock;
    private readonly uow;
    constructor(catalogRepo: ICatalogRepository, clock: IClock, uow: IUnitOfWork);
    handle(command: CreateProductCommand): Promise<void>;
}
