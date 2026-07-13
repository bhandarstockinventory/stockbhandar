import { createFileRoute } from '@tanstack/react-router';
import { POSWorkspace } from '../modules/pos/ui/POSWorkspace';

export const Route = createFileRoute('/pos')({
  component: POSWorkspace,
});
