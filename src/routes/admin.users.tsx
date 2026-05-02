import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { DashboardLayout } from "@/components/DashboardLayout";
import { usersApi, type UserDto, type Role } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Mail, Shield, Plus, Edit2, Trash2, Search, Lock, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/admin/users")({
  component: () => (
    <RequireAuth role="ADMIN">
      <DashboardLayout role="ADMIN"><AdminUsers /></DashboardLayout>
    </RequireAuth>
  ),
});

interface UserForm { name: string; email: string; role: Role; password: string; }

function AdminUsers() {
  const qc = useQueryClient();
  // Component 01 Read: Get all users from users.txt
  const { data, isLoading } = useQuery({ queryKey: ["users"], queryFn: () => usersApi.all() });

  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<UserForm>({ name: "", email: "", role: "CUSTOMER", password: "" });

  const openAdd = () => {
    setForm({ name: "", email: "", role: "CUSTOMER", password: "" });
    setIsAdding(true);
  };

  const openEdit = (u: UserDto) => {
    setForm({ name: u.name, email: u.email, role: u.role, password: "" });
    setEditingUser(u);
  };

  const closeModal = () => { setIsAdding(false); setEditingUser(null); };

  // Component 01 Delete: Remove user from users.txt
  const del = useMutation({
    mutationFn: (id: number) => usersApi.remove(id),
    onSuccess: () => { toast.success("User account removed"); qc.invalidateQueries({ queryKey: ["users"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  // Component 01 Create: Register new user → saves to users.txt
  const create = useMutation({
    mutationFn: () => usersApi.register({ name: form.name, email: form.email, password: form.password, role: form.role }),
    onSuccess: () => { toast.success("User account created!"); qc.invalidateQueries({ queryKey: ["users"] }); closeModal(); },
    onError: (e: Error) => toast.error(e.message),
  });

  // Component 01 Update: Edit user data → updates users.txt
  const update = useMutation({
    mutationFn: () => usersApi.update(editingUser!.id, { name: form.name, email: form.email, role: form.role, password: form.password || undefined }),
    onSuccess: () => { toast.success("User profile updated!"); qc.invalidateQueries({ queryKey: ["users"] }); closeModal(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = data?.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdding) create.mutate();
    else update.mutate();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between flex-wrap gap-6 pb-6 border-b border-white/5">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary font-black mb-2 opacity-80">System Management</div>
          <h1 className="text-4xl font-black tracking-tight text-white flex items-center gap-3">
            User Registry
            <div className="h-2 w-2 rounded-full bg-primary shadow-glow animate-pulse" />
          </h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-md leading-relaxed">
            Manage all system identities and access permissions directly from the central database ledger.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-64 hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or email..." 
              className="pl-10 h-12 bg-black/40 border-white/5 focus:border-primary/50 transition-all rounded-xl shadow-inner" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
          <Button onClick={openAdd} variant="hero" className="shadow-glow h-12 px-6 rounded-xl font-black text-sm uppercase tracking-wider">
            <Plus className="h-5 w-5 mr-2" /> Add Account
          </Button>
        </div>
      </div>

      <div className="glass-card overflow-hidden border-white/5 bg-black/20">
        {isLoading ? (
          <div className="p-20 text-center text-sm text-muted-foreground animate-pulse">
            <div className="h-12 w-12 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto mb-4" />
            Synchronizing registry...
          </div>
        ) : filtered?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[10px] uppercase tracking-widest text-muted-foreground border-b border-white/5 bg-black/40">
                <tr>
                  <th className="px-8 py-5 font-black">Identity</th>
                  <th className="px-8 py-5 font-black">Access Node (Email)</th>
                  <th className="px-8 py-5 font-black">System Role</th>
                  <th className="px-8 py-5 text-right font-black">Operations</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-all group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center text-xs font-black text-white border border-white/20 shadow-glow group-hover:scale-110 transition-transform">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-white tracking-tight">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-muted-foreground font-medium">{u.email}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.1em] border ${u.role === 'ADMIN' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(u)} className="h-10 w-10 p-0 hover:bg-white/10 rounded-xl">
                        <Edit2 className="h-4.5 w-4.5 text-white/40 group-hover:text-white transition-colors" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { if (confirm(`Delete ${u.name}'s account?`)) del.mutate(u.id); }} className="h-10 w-10 p-0 hover:bg-destructive/10 text-destructive/40 hover:text-destructive rounded-xl">
                        <Trash2 className="h-4.5 w-4.5 transition-colors" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center">
            <User className="h-16 w-16 mx-auto text-muted-foreground/10 mb-4" />
            <p className="text-muted-foreground">No users match your search.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Modal — wired to real API */}
      <Dialog open={isAdding || !!editingUser} onOpenChange={(open) => { if (!open) closeModal(); }}>
        <DialogContent className="glass-card border-white/10 p-0 overflow-hidden sm:max-w-md">
          <div className="h-1.5 w-full gradient-primary" />
          <form onSubmit={handleSubmit}>
            <div className="p-8 space-y-5">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black text-white">
                  {isAdding ? "Create User" : "Edit User"}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {isAdding ? "Register a new account in users.txt" : `Editing: ${editingUser?.name}`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="John Doe" className="pl-10 h-11 bg-white/5 border-white/10" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="john@example.com" className="pl-10 h-11 bg-white/5 border-white/10" />
                </div>
              </div>

              {isAdding && (
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required placeholder="••••••••" className="pl-10 h-11 bg-white/5 border-white/10" />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Role</Label>
                <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v as Role }))}>
                  <SelectTrigger className="h-11 bg-white/5 border-white/10">
                    <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-muted-foreground" /><SelectValue /></div>
                  </SelectTrigger>
                  <SelectContent className="bg-background/95 backdrop-blur-xl border-white/10">
                    <SelectItem value="CUSTOMER">Customer</SelectItem>
                    <SelectItem value="ADMIN">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-4">
                <div className="flex gap-3 w-full">
                  <Button type="button" variant="outline" className="flex-1 h-11 border-white/10" onClick={closeModal}>Cancel</Button>
                  <Button type="submit" variant="hero" className="flex-1 h-11 shadow-glow font-black" disabled={create.isPending || update.isPending}>
                    {(create.isPending || update.isPending) ? "Saving..." : isAdding ? "Create Account" : "Save Changes"}
                  </Button>
                </div>
              </DialogFooter>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
