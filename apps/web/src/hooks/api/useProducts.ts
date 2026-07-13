import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productRepo } from '../../lib/sync';
import type { CreateProductDTO } from '@app/sync';
import { useEffect } from 'react';
import { localEventBus } from '@app/sync';

export function useProducts() {
  const queryClient = useQueryClient();

  // Invalidate on local event bus events
  useEffect(() => {
    const handler = () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    };
    localEventBus.on('PRODUCT_CREATED', handler);
    localEventBus.on('PRODUCT_SYNCED', handler);

    return () => {
      localEventBus.off('PRODUCT_CREATED', handler);
      localEventBus.off('PRODUCT_SYNCED', handler);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const products = await productRepo.getAll();
      return products;
    }
  });
}

export function useCreateProduct() {
  return useMutation({
    mutationFn: async (data: CreateProductDTO) => {
      return await productRepo.create(data);
    }
  });
}
