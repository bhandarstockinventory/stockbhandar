import { createFileRoute } from '@tanstack/react-router';
import { ProductsWorkspace } from '../modules/inventory/ui/ProductsWorkspace';

export const Route = createFileRoute('/inventory')({
  component: () => <ProductsWorkspace />
});
