import { useQuery } from '@tanstack/react-query';
import { procurementRepo } from '../../lib/sync';

export function useSuppliers() {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const suppliers = await procurementRepo.getAllSuppliers();
      // If we don't have offline suppliers seeded yet, return some mocks for the UX prototype to work
      if (suppliers.length === 0) {
        return [
          { id: 1, name: 'Reliance Wholesale', code: 'REL-01', contact: '9876543210' },
          { id: 2, name: 'Metro Cash & Carry', code: 'MET-02', contact: '9876543211' }
        ];
      }
      return suppliers;
    }
  });
}
