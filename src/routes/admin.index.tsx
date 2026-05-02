import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { usersApi, vehiclesApi, parkingApi } from "@/lib/api";
import { Users, Car, ParkingCircle, History, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><AdminOverview /></DashboardLayout>
    </RequireAuth>
  ),
});

function AdminOverview() {
  const { user } = useAuth();
  const users = useQuery({ queryKey: ["users"], queryFn: () => usersApi.all() });
  const vehicles = useQuery({ queryKey: ["all-vehicles"], queryFn: () => vehiclesApi.all() });
  const slots = useQuery({ queryKey: ["all-slots"], queryFn: () => parkingApi.allSlots() });
  const history = useQuery({ queryKey: ["global-history"], queryFn: () => parkingApi.globalHistory() });

  const available = slots.data?.filter((s) => s.status === "AVAILABLE").length ?? 0;
  const occupied = slots.data?.filter((s) => s.status === "OCCUPIED").length ?? 0;

  const stats = [
    { label: "Total users", value: users.data?.length ?? "—", icon: Users, href: "/admin/users" },
    { label: "Total vehicles", value: vehicles.data?.length ?? "—", icon: Car, href: "/admin/vehicles" },
    { label: "Available slots", value: `${available}/${slots.data?.length ?? "—"}`, icon: ParkingCircle, href: "/admin/slots" },
    { label: "Total records", value: history.data?.length ?? "—", icon: History, href: "/admin/records" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-wider text-primary font-semibold">Admin</div>
        <h1 className="text-3xl sm:text-4xl font-bold mt-1">Operations overview</h1>
        <p className="text-muted-foreground mt-1">Hi {user?.name?.split(" ")[0]} — here's how things are looking.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.href} className="glass-card p-6 hover:-translate-y-1 transition-transform group">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <div className="text-3xl font-bold mt-2">{s.value}</div>
              </div>
              <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
                <s.icon className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
            <div className="mt-4 text-sm text-primary font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              View <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-semibold text-lg">Slot utilization</h2>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Occupied</span>
                <span className="font-semibold">{occupied}</span>
              </div>
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full gradient-primary transition-all"
                  style={{ width: slots.data?.length ? `${(occupied / slots.data.length) * 100}%` : "0%" }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>{available} free</span>
                <span>{slots.data?.length ?? 0} total</span>
              </div>
            </div>
          </div>
        </div>
        <div className="glass-card p-6">
          <h2 className="font-semibold text-lg">Recent activity</h2>
          <div className="mt-4 space-y-2">
            {history.data?.slice(0, 5).map((r) => (
              <div key={r.id} className="flex justify-between items-center text-sm py-1.5 border-b border-border/50 last:border-0">
                <div>
                  <div className="font-medium">{r.vehiclePlateNumber} <span className="text-muted-foreground">→ {r.slotNumber}</span></div>
                  <div className="text-xs text-muted-foreground">{new Date(r.entryTime).toLocaleString()}</div>
                </div>
                <span className={r.exitTime ? "text-success" : "text-primary"}>{r.exitTime ? `$${r.fee?.toFixed(2)}` : "Active"}</span>
              </div>
            )) ?? <div className="text-sm text-muted-foreground">No activity yet.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
