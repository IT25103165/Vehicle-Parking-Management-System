import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { feedbackApi } from "@/lib/api";
import { StarRating } from "@/components/StarRating";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/feedback")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><AdminFeedback /></DashboardLayout>
    </RequireAuth>
  ),
});

function AdminFeedback() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["feedback"], queryFn: () => feedbackApi.all() });
  const del = useMutation({
    mutationFn: (id: number) => feedbackApi.remove(id),
    onSuccess: () => { toast.success("Feedback removed"); qc.invalidateQueries({ queryKey: ["feedback"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Feedback Moderation</h1>
        <p className="text-muted-foreground">Review and remove inappropriate feedback.</p>
      </div>
      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : data?.length ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {data.map((f) => (
            <div key={f.id} className="glass-card p-5 group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    {f.userName?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{f.userName}</div>
                    <div className="text-xs text-muted-foreground">{new Date(f.date).toLocaleString()}</div>
                  </div>
                </div>
                <StarRating value={f.rating} readOnly size={14} />
              </div>
              <p className="text-sm mt-3 text-foreground/80">{f.message}</p>
              <button
                onClick={() => { if (confirm("Delete this feedback?")) del.mutate(f.id); }}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-destructive hover:underline"
              ><Trash2 className="h-3.5 w-3.5" /> Remove</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center text-muted-foreground">No feedback to moderate.</div>
      )}
    </div>
  );
}
