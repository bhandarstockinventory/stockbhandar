import { createFileRoute } from '@tanstack/react-router';
import { GRN } from '../../pages/Procurement/GRN';

export const Route = createFileRoute('/procurement/grn')({
  component: GRN,
});
