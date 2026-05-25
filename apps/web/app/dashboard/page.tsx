export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm font-bold uppercase tracking-wide text-primary">Dashboard</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-secondary">Saved listings and requests</h1>
      <div className="mt-8 rounded-[20px] border border-dashed border-line bg-white p-8">
        <p className="font-display text-xl font-bold text-secondary">Dashboard UI is queued for Phase 4.</p>
        <p className="mt-2 text-secondary/65">This placeholder keeps navigation testable while frontend features are built one by one.</p>
      </div>
    </div>
  );
}
