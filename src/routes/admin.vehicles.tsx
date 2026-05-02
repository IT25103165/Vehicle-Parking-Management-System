import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { vehiclesApi } from "@/lib/api";
import { Car, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/vehicles")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><AdminVehicles /></DashboardLayout>
    </RequireAuth>
  ),
});

function AdminVehicles() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["all-vehicles"], queryFn: () => vehiclesApi.all() });
  const del = useMutation({
    mutationFn: (id: number) => vehiclesApi.remove(id),
    onSuccess: () => { toast.success("Vehicle removed"); qc.invalidateQueries(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">All Vehicles</h1>
        <p className="text-muted-foreground">Every vehicle in the system.</p>
      </div>
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-glass-border">
                <tr><th className="px-5 py-3">Plate</th><th className="px-5 py-3">Brand</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Owner</th><th className="px-5 py-3" /></tr>
              </thead>
              <tbody>
                {data.map((v) => (
                  <tr key={v.id} className="border-b border-glass-border/50 last:border-0 hover:bg-white/30 dark:hover:bg-white/5">
                    <td className="px-5 py-3 font-semibold flex items-center gap-2"><Car className="h-4 w-4 text-primary" /> {v.plateNumber}</td>
                    <td className="px-5 py-3">{v.brand}</td>
                    <td className="px-5 py-3">{v.type}</td>
                    <td className="px-5 py-3 text-muted-foreground">{v.ownerName ?? `#${v.ownerId}`}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => { if (confirm("Delete vehicle?")) del.mutate(v.id); }}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
                      ><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">No vehicles registered.</div>
        )}
      </div>
    </div>
  );
}
