import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { CatalogProduct } from '../domain/CatalogProduct';
import { Money } from '@app/shared';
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

export class CreateProductHandler {
  constructor(
    private readonly catalogRepo: ICatalogRepository,
    private readonly clock: IClock,
    private readonly uow: IUnitOfWork
  ) {}

  public async handle(command: CreateProductCommand): Promise<void> {
    const existing = await this.catalogRepo.findBySku(command.sku, command.tenantId);
    if (existing) {
      throw new Error(`Product with SKU '${command.sku}' already exists.`);
    }

    const now = this.clock.currentTime().getTime();
    await this.uow.execute(async (tx) => {
      const product = CatalogProduct.create(
        command.id,
        command.tenantId,
        command.businessId,
        command.name,
        command.sku,
        Money.fromDecimal(command.costAmount, command.currency),
        Money.fromDecimal(command.retailAmount, command.currency),
        command.categoryId,
        command.brandId,
        command.unitId,
        command.taxCategoryId,
        now
      );
      await this.catalogRepo.save(product, undefined, tx);
    });
  }
}
