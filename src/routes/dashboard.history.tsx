import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { parkingApi, type ParkingRecordDto } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, Car, ParkingCircle, Receipt } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/history")({
  component: () => (
    <RequireAuth role="CUSTOMER">
      <DashboardLayout role="CUSTOMER"><HistoryPage /></DashboardLayout>
    </RequireAuth>
  ),
});

function fmt(d?: string | null) { return d ? new Date(d).toLocaleString() : "—"; }
function duration(a: string, b?: string | null) {
  if (!b) return "—";
  const ms = new Date(b).getTime() - new Date(a).getTime();
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60); const mm = m % 60;
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`;
}

function HistoryPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [receipt, setReceipt] = useState<ParkingRecordDto | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["history", user!.id],
    queryFn: () => parkingApi.userHistory(user!.id),
  });

  const exit = useMutation({
    mutationFn: (vehicleId: number) => parkingApi.exit(vehicleId),
    onSuccess: (rec) => {
      setReceipt(rec);
      qc.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const active = data?.filter((r) => !r.exitTime) ?? [];
  const past = data?.filter((r) => r.exitTime) ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Parking</h1>
        <p className="text-muted-foreground">Active sessions and full history.</p>
      </div>

      {active.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-lg">Active</h2>
          {active.map((r) => (
            <div key={r.id} className="glass-card p-6 border-2 border-primary/40 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
                  <Car className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <div className="text-xl font-bold">{r.vehiclePlateNumber}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1"><ParkingCircle className="h-3.5 w-3.5" /> Slot {r.slotNumber}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {fmt(r.entryTime)}</span>
                  </div>
                </div>
              </div>
              <Button variant="hero" disabled={exit.isPending} onClick={() => exit.mutate(r.vehicleId)}>
                {exit.isPending ? "Processing…" : "Exit & Pay"}
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-semibold text-lg">History</h2>
        <div className="glass-card overflow-hidden">
          {isLoading ? (
            <div className="p-6 text-sm text-muted-foreground">Loading…</div>
          ) : past.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No past records yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-glass-border">
                  <tr>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">Slot</th>
                    <th className="px-5 py-3">Entry</th>
                    <th className="px-5 py-3">Exit</th>
                    <th className="px-5 py-3">Duration</th>
                    <th className="px-5 py-3 text-right">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {past.map((r) => (
                    <tr key={r.id} className="border-b border-glass-border/50 last:border-0 hover:bg-white/30 dark:hover:bg-white/5">
                      <td className="px-5 py-3 font-semibold">{r.vehiclePlateNumber}</td>
                      <td className="px-5 py-3">{r.slotNumber}</td>
                      <td className="px-5 py-3 text-muted-foreground">{fmt(r.entryTime)}</td>
                      <td className="px-5 py-3 text-muted-foreground">{fmt(r.exitTime)}</td>
                      <td className="px-5 py-3">{duration(r.entryTime, r.exitTime)}</td>
                      <td className="px-5 py-3 text-right font-bold gradient-text">${r.fee?.toFixed(2) ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!receipt} onOpenChange={(o) => !o && setReceipt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Receipt className="h-5 w-5 text-primary" /> Parking receipt</DialogTitle>
          </DialogHeader>
          {receipt && (
            <div className="space-y-4">
              <div className="text-center py-6 rounded-2xl gradient-primary text-primary-foreground shadow-glow">
                <div className="text-sm opacity-80">Total due</div>
                <div className="text-5xl font-extrabold mt-1">${receipt.fee?.toFixed(2) ?? "0.00"}</div>
              </div>
              <div className="space-y-2 text-sm">
                <Row label="Vehicle" value={receipt.vehiclePlateNumber} />
                <Row label="Slot" value={receipt.slotNumber} />
                <Row label="Entry" value={fmt(receipt.entryTime)} />
                <Row label="Exit" value={fmt(receipt.exitTime)} />
                <Row label="Duration" value={duration(receipt.entryTime, receipt.exitTime)} />
              </div>
              <Button className="w-full" variant="hero" onClick={() => setReceipt(null)}>Done</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
