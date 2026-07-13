import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/dev/replication')({
  component: ReplicationMonitor,
});

function ReplicationMonitor() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Replication Monitor</h1>
        <p className="text-neutral-400 mt-1">Real-time sync status, outbox queue, and dead letters.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-6">
          <h3 className="text-sm font-medium text-neutral-400">Outbox Queue</h3>
          <p className="text-4xl font-bold mt-2">12</p>
        </div>
        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-6">
          <h3 className="text-sm font-medium text-neutral-400">Dead Letters</h3>
          <p className="text-4xl font-bold mt-2 text-red-400">0</p>
        </div>
        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-6">
          <h3 className="text-sm font-medium text-neutral-400">Last Sync</h3>
          <p className="text-2xl font-bold mt-2">Just now</p>
        </div>
      </div>
    </div>
  );
}
