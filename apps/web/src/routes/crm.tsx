import { createFileRoute } from '@tanstack/react-router';
import { CustomersWorkspace } from '../modules/crm/ui/CustomersWorkspace';

export const Route = createFileRoute('/crm')({
  component: () => <CustomersWorkspace />
});
