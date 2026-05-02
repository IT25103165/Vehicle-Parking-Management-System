import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { parkingApi } from "@/lib/api";

export const Route = createFileRoute("/admin/records")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><Records /></DashboardLayout>
    </RequireAuth>
  ),
});

function Records() {
  const { data, isLoading } = useQuery({ queryKey: ["global-history"], queryFn: () => parkingApi.globalHistory() });
  const fmt = (d?: string | null) => d ? new Date(d).toLocaleString() : "—";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Global Records</h1>
        <p className="text-muted-foreground">All parking activity across users.</p>
      </div>
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-glass-border">
                <tr>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Slot</th>
                  <th className="px-5 py-3">Entry</th>
                  <th className="px-5 py-3">Exit</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.id} className="border-b border-glass-border/50 last:border-0 hover:bg-white/30 dark:hover:bg-white/5">
                    <td className="px-5 py-3 font-semibold">{r.vehiclePlateNumber}</td>
                    <td className="px-5 py-3">{r.slotNumber}</td>
                    <td className="px-5 py-3 text-muted-foreground">{fmt(r.entryTime)}</td>
                    <td className="px-5 py-3 text-muted-foreground">{fmt(r.exitTime)}</td>
                    <td className="px-5 py-3 text-right font-bold gradient-text">{r.fee != null ? `$${r.fee.toFixed(2)}` : "—"}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${r.exitTime ? "bg-success/15 text-success-foreground" : "gradient-primary text-primary-foreground"}`}>
                        {r.exitTime ? "Completed" : "Active"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">No parking records yet.</div>
        )}
      </div>
    </div>
  );
}
