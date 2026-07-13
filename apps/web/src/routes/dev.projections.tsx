import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

export const Route = createFileRoute('/dev/projections')({
  component: () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Projections Manager</h1>
        <p className="text-neutral-400 mt-1">Rebuild and debug local-first read model projections.</p>
      </div>
      <div className="p-6 border border-neutral-800 rounded-lg bg-neutral-950">
        <p className="text-neutral-400">Projections status dashboard is coming soon.</p>
      </div>
    </div>
  ),
});
