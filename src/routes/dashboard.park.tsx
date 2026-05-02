import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { vehiclesApi, parkingApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ParkingCircle, Car, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/park")({
  component: () => (
    <RequireAuth role="CUSTOMER">
      <DashboardLayout role="CUSTOMER"><ParkPage /></DashboardLayout>
    </RequireAuth>
  ),
});

function ParkPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [vehicleId, setVehicleId] = useState<number | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const vehicles = useQuery({ queryKey: ["vehicles", user!.id], queryFn: () => vehiclesApi.forUser(user!.id) });
  const slots = useQuery({ queryKey: ["available-slots"], queryFn: () => parkingApi.availableSlots() });

  const park = useMutation({
    mutationFn: () => parkingApi.park({ vehicleId: vehicleId!, slotNumber: slot! }),
    onSuccess: () => {
      toast.success("Vehicle parked successfully!");
      qc.invalidateQueries();
      navigate({ to: "/dashboard/history" });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Park a Vehicle</h1>
        <p className="text-muted-foreground">Two quick steps and you're done.</p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className={cn("h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold",
            vehicleId ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            {vehicleId ? <Check className="h-4 w-4" /> : "1"}
          </span>
          <h2 className="font-semibold">Choose a vehicle</h2>
        </div>
        {vehicles.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading vehicles…</div>
        ) : vehicles.data?.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {vehicles.data.map((v) => (
              <button
                key={v.id}
                onClick={() => setVehicleId(v.id)}
                className={cn(
                  "p-4 rounded-2xl text-left transition-all border-2",
                  vehicleId === v.id
                    ? "border-primary gradient-primary text-primary-foreground shadow-glow"
                    : "border-transparent bg-white/40 dark:bg-white/5 hover:border-primary/40",
                )}
              >
                <Car className="h-5 w-5 mb-2" />
                <div className="font-bold">{v.plateNumber}</div>
                <div className={cn("text-xs", vehicleId === v.id ? "text-primary-foreground/80" : "text-muted-foreground")}>{v.brand} • {v.type}</div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No vehicles. Add one first.</p>
        )}
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className={cn("h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold",
            slot ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
            {slot ? <Check className="h-4 w-4" /> : "2"}
          </span>
          <h2 className="font-semibold">Pick an available slot</h2>
        </div>
        {slots.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading slots…</div>
        ) : slots.data?.length ? (
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
            {slots.data.map((s) => (
              <button
                key={s.slotNumber}
                onClick={() => setSlot(s.slotNumber)}
                className={cn(
                  "aspect-square rounded-xl flex flex-col items-center justify-center transition-all border-2 text-xs font-bold",
                  slot === s.slotNumber
                    ? "border-primary gradient-primary text-primary-foreground shadow-glow scale-105"
                    : "border-success/30 bg-success/10 text-success-foreground hover:border-success",
                )}
              >
                <ParkingCircle className="h-4 w-4 mb-0.5" />
                <span className="text-foreground">{s.slotNumber}</span>
                <span className="text-[10px] font-normal text-muted-foreground">{s.type}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No slots available right now.</p>
        )}
      </div>

      <div className="flex justify-end">
        <Button variant="hero" size="lg" disabled={!vehicleId || !slot || park.isPending} onClick={() => park.mutate()}>
          {park.isPending ? "Parking…" : "Confirm parking"}
        </Button>
      </div>
    </div>
  );
}
