import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { feedbackApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/StarRating";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/feedback")({
  component: () => (
    <RequireAuth role="CUSTOMER">
      <DashboardLayout role="CUSTOMER"><FeedbackPage /></DashboardLayout>
    </RequireAuth>
  ),
});

function FeedbackPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");

  const list = useQuery({ queryKey: ["feedback"], queryFn: () => feedbackApi.all() });

  const submit = useMutation({
    mutationFn: () => feedbackApi.submit({ userId: user!.id, message, rating }),
    onSuccess: () => {
      toast.success("Thanks for your feedback!");
      setMessage(""); setRating(5);
      qc.invalidateQueries({ queryKey: ["feedback"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Feedback</h1>
        <p className="text-muted-foreground">Share your experience with us.</p>
      </div>

      <form
        className="glass-card p-6 space-y-4"
        onSubmit={(e) => { e.preventDefault(); if (!message.trim()) return; submit.mutate(); }}
      >
        <div>
          <label className="text-sm font-medium mb-2 block">How was your experience?</label>
          <StarRating value={rating} onChange={setRating} />
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">Your thoughts</label>
          <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us what you loved or what we can improve…" rows={4} maxLength={500} required />
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="hero" disabled={submit.isPending}>
            {submit.isPending ? "Sending…" : "Submit feedback"}
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold text-lg">Community</h2>
        {list.isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : list.data?.length ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {list.data.map((f) => (
              <div key={f.id} className="glass-card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                      {f.userName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{f.userName}</div>
                      <div className="text-xs text-muted-foreground">{new Date(f.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <StarRating value={f.rating} readOnly size={14} />
                </div>
                <p className="text-sm mt-3 text-foreground/80">{f.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 text-center text-muted-foreground">No feedback yet.</div>
        )}
      </div>
    </div>
  );
}
