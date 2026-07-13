import { createFileRoute, Outlet, Link } from '@tanstack/react-router';

export const Route = createFileRoute('/dev')({
  component: DevLayout,
});

function DevLayout() {
  return (
    <div className="flex h-screen bg-neutral-900 text-neutral-100 font-sans">
      <div className="w-64 border-r border-neutral-800 bg-neutral-950 p-4">
        <h2 className="text-xl font-bold mb-6 text-blue-400">Retail OS DevTools</h2>
        <nav className="flex flex-col gap-2">
          <Link to="/dev" className="p-2 rounded hover:bg-neutral-800 transition-colors" activeProps={{ className: 'bg-neutral-800 text-blue-400' }}>
            Dashboard
          </Link>
          <Link to="/dev/events" className="p-2 rounded hover:bg-neutral-800 transition-colors" activeProps={{ className: 'bg-neutral-800 text-blue-400' }}>
            Event Inspector
          </Link>
          <Link to="/dev/projections" className="p-2 rounded hover:bg-neutral-800 transition-colors" activeProps={{ className: 'bg-neutral-800 text-blue-400' }}>
            Projections
          </Link>
          <Link to="/dev/replication" className="p-2 rounded hover:bg-neutral-800 transition-colors" activeProps={{ className: 'bg-neutral-800 text-blue-400' }}>
            Replication Monitor
          </Link>
        </nav>
      </div>
      <div className="flex-1 overflow-auto p-8">
        <Outlet />
      </div>
    </div>
  );
}
