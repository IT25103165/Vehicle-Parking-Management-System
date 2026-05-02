import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { parkingApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ParkingCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/slots")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><Slots /></DashboardLayout>
    </RequireAuth>
  ),
});

function Slots() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [num, setNum] = useState("");
  const [type, setType] = useState("Car");

  const { data, isLoading } = useQuery({ queryKey: ["all-slots"], queryFn: () => parkingApi.allSlots() });

  const add = useMutation({
    mutationFn: () => parkingApi.addSlot({ slotNumber: num, type }),
    onSuccess: () => { toast.success("Slot added"); setOpen(false); setNum(""); qc.invalidateQueries(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: (n: string) => parkingApi.deleteSlot(n),
    onSuccess: () => { toast.success("Slot removed"); qc.invalidateQueries(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Manage Slots</h1>
          <p className="text-muted-foreground">Green = available, red = occupied.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button variant="hero"><Plus className="h-4 w-4" /> Add slot</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add a parking slot</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
              <div className="space-y-2"><Label>Slot number</Label><Input value={num} onChange={(e) => setNum(e.target.value)} required placeholder="A01" /></div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Car">Car</SelectItem>
                    <SelectItem value="Bike">Bike</SelectItem>
                    <SelectItem value="Van">Van</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter><Button type="submit" variant="hero" disabled={add.isPending}>{add.isPending ? "Adding…" : "Add slot"}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 text-sm">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-success" /> Available</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-destructive" /> Occupied</span>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : data?.length ? (
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
          {data.map((s) => {
            const occupied = s.status === "OCCUPIED";
            return (
              <div
                key={s.slotNumber}
                className={cn(
                  "relative aspect-square rounded-2xl flex flex-col items-center justify-center text-center group transition-all border-2",
                  occupied
                    ? "bg-destructive/15 border-destructive/40 text-destructive-foreground"
                    : "bg-success/15 border-success/40",
                )}
              >
                <ParkingCircle className={cn("h-5 w-5 mb-1", occupied ? "text-destructive" : "text-success")} />
                <div className="font-bold">{s.slotNumber}</div>
                <div className="text-[10px] text-muted-foreground">{s.type}</div>
                <button
                  disabled={occupied}
                  onClick={() => { if (confirm(`Delete slot ${s.slotNumber}?`)) del.mutate(s.slotNumber); }}
                  className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-white/80 hover:bg-destructive hover:text-destructive-foreground disabled:opacity-0"
                ><Trash2 className="h-3 w-3" /></button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <ParkingCircle className="h-12 w-12 mx-auto text-muted-foreground/40" />
          <h3 className="font-semibold mt-4">No slots yet</h3>
          <p className="text-sm text-muted-foreground mt-1">Add your first parking slot.</p>
        </div>
      )}
    </div>
  );
}
