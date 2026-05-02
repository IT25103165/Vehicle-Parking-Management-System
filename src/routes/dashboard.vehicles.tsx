import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { vehiclesApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Car, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/vehicles")({
  component: () => (
    <RequireAuth role="CUSTOMER">
      <DashboardLayout role="CUSTOMER"><Vehicles /></DashboardLayout>
    </RequireAuth>
  ),
});

function Vehicles() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [plate, setPlate] = useState("");
  const [type, setType] = useState("Car");
  const [brand, setBrand] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["vehicles", user!.id],
    queryFn: () => vehiclesApi.forUser(user!.id),
  });

  const add = useMutation({
    mutationFn: () => vehiclesApi.add({ plateNumber: plate, type, brand, ownerId: user!.id }),
    onSuccess: () => {
      toast.success("Vehicle added");
      setOpen(false); setPlate(""); setBrand(""); setType("Car");
      qc.invalidateQueries({ queryKey: ["vehicles"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: number) => vehiclesApi.remove(id),
    onSuccess: () => { toast.success("Vehicle removed"); qc.invalidateQueries({ queryKey: ["vehicles"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">My Vehicles</h1>
          <p className="text-muted-foreground">Manage the vehicles you can park.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="hero"><Plus className="h-4 w-4" /> Add vehicle</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add a new vehicle</DialogTitle></DialogHeader>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
              <div className="space-y-2"><Label>Plate number</Label><Input value={plate} onChange={(e) => setPlate(e.target.value)} required placeholder="ABC-1234" /></div>
              <div className="space-y-2"><Label>Brand</Label><Input value={brand} onChange={(e) => setBrand(e.target.value)} required placeholder="Toyota" /></div>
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
              <DialogFooter>
                <Button type="submit" variant="hero" disabled={add.isPending}>{add.isPending ? "Adding..." : "Add vehicle"}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => <div key={i} className="glass-card p-6 h-36 animate-pulse" />)}
        </div>
      ) : data && data.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((v) => (
            <div key={v.id} className="glass-card p-5 group hover:-translate-y-1 transition-transform">
              <div className="flex items-start justify-between">
                <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
                  <Car className="h-5 w-5 text-primary-foreground" />
                </div>
                <button
                  onClick={() => { if (confirm("Remove this vehicle?")) del.mutate(v.id); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg hover:bg-destructive/10 text-destructive"
                ><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="mt-4">
                <div className="text-xl font-bold tracking-wide">{v.plateNumber}</div>
                <div className="text-sm text-muted-foreground mt-0.5">{v.brand} • {v.type}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <Car className="h-12 w-12 mx-auto text-muted-foreground/40" />
          <h3 className="font-semibold mt-4">No vehicles yet</h3>
          <p className="text-sm text-muted-foreground mt-1">Add your first vehicle to start parking.</p>
        </div>
      )}
    </div>
  );
}
