import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

export const Route = createFileRoute('/settings')({
  component: () => (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      <p className="text-gray-500">Settings workspace is coming soon.</p>
    </div>
  ),
});
