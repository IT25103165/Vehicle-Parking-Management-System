import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { usersApi } from "@/lib/api";

export const Route = createFileRoute("/admin/users")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><AdminUsers /></DashboardLayout>
    </RequireAuth>
  ),
});

function AdminUsers() {
  const { data, isLoading } = useQuery({ queryKey: ["users"], queryFn: () => usersApi.all() });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Users</h1>
        <p className="text-muted-foreground">All registered users.</p>
      </div>
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading…</div>
        ) : data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-glass-border">
                <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th></tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-b border-glass-border/50 last:border-0 hover:bg-white/30 dark:hover:bg-white/5">
                    <td className="px-5 py-3 font-semibold flex items-center gap-3">
                      <span className="h-8 w-8 rounded-full gradient-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                        {u.name?.charAt(0).toUpperCase()}
                      </span>
                      {u.name}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.role === "ADMIN" ? "gradient-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-muted-foreground">No users.</div>
        )}
      </div>
    </div>
  );
}
