import { ICatalogRepository } from '../repositories/ICatalogRepository';
import { ProductVariant } from '../domain/ProductVariant';
import { IUnitOfWork } from '@app/platform';

export interface AddVariantCommand {
  readonly productId: string;
  readonly variantId: string;
  readonly tenantId: string;
  readonly name: string;
  readonly sku: string;
  readonly options: Record<string, string>;
}

export class AddVariantHandler {
  constructor(
    private readonly catalogRepo: ICatalogRepository,
    private readonly uow: IUnitOfWork
  ) {}

  public async handle(command: AddVariantCommand): Promise<void> {
    const product = await this.catalogRepo.findById(command.productId);
    if (!product) throw new Error('Product not found.');

    const existingSku = await this.catalogRepo.findBySku(command.sku, command.tenantId);
    if (existingSku) {
      throw new Error(`Variant SKU '${command.sku}' is already in use.`);
    }

    await this.uow.execute(async (tx) => {
      const variant = new ProductVariant(command.variantId, {
        name: command.name,
        sku: command.sku,
        options: command.options,
        isActive: true,
        barcodes: []
      });

      product.addVariant(variant);
      await this.catalogRepo.save(product, undefined, tx);
    });
  }
}
