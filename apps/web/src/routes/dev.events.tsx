import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/dev/events')({
  component: EventInspector,
});

function EventInspector() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Event Inspector</h1>
        <p className="text-neutral-400 mt-1">Browse and replay the local EventStore.</p>
      </div>
      
      <div className="border border-neutral-800 rounded-lg overflow-hidden bg-neutral-950">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              <th className="p-3 border-b border-neutral-800">S. Seq</th>
              <th className="p-3 border-b border-neutral-800">D. Seq</th>
              <th className="p-3 border-b border-neutral-800">Type</th>
              <th className="p-3 border-b border-neutral-800">Aggregate ID</th>
              <th className="p-3 border-b border-neutral-800">Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* Mock Data */}
            <tr className="hover:bg-neutral-900 border-b border-neutral-800">
              <td className="p-3">10433</td>
              <td className="p-3">42</td>
              <td className="p-3 font-mono text-blue-400">SaleCompleted</td>
              <td className="p-3 font-mono">sale_12345</td>
              <td className="p-3">
                <button className="text-xs bg-neutral-800 hover:bg-neutral-700 px-2 py-1 rounded">Inspect</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
