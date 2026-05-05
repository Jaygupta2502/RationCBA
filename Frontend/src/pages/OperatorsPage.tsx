import { useState } from "react";
import { useData } from "@/context/DataContext";
import { Operator } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Users, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const REGIONS = ["North", "South", "East", "West", "Central", "North-East"];
const empty: Omit<Operator, "id"> = { loginId: "", password: "", fullName: "", state: "", city: "", region: "North", mobileNumber: "", shopName: "" };

const OperatorsPage = () => {
  const { operators, addOperator, updateOperator, deleteOperator, distributions } = useData();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Operator, "id">>(empty);
  const [showPwd, setShowPwd] = useState<Record<string, boolean>>({});

  const update = (k: keyof typeof empty, v: any) => setForm(p => ({ ...p, [k]: v }));

  const openAdd = () => { setEditId(null); setForm(empty); setOpen(true); };
  const openEdit = (o: Operator) => { setEditId(o.id); const { id, ...rest } = o; setForm(rest); setOpen(true); };

  const save = () => {
    if (!form.loginId || !form.password || !form.fullName || !form.mobileNumber || !form.city || !form.state) {
      toast({ title: "Validation", description: "Fill all required fields", variant: "destructive" });
      return;
    }
    if (editId) { updateOperator(editId, form); toast({ title: "Updated", description: "Operator updated" }); }
    else { addOperator(form); toast({ title: "Added", description: "Operator created" }); }
    setOpen(false);
  };

  // distributions per operator's city/region
  const opStats = (op: Operator) => {
    const matched = distributions.filter(d => (d.city && d.city === op.city) || (d.region && d.region === op.region));
    const total = matched.reduce((s, d) => s + (d.totalAmount ?? 0), 0);
    return { count: matched.length, total };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Shop Operators</h2>
          <p className="text-muted-foreground text-sm mt-1">{operators.length} operators registered across regions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-accent text-accent-foreground" onClick={openAdd}>
              <Plus className="w-4 h-4 mr-2" /> Add Operator
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2"><Users className="w-5 h-5 text-accent" />{editId ? "Edit" : "Add"} Operator</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Login ID *</Label><Input value={form.loginId} onChange={e => update("loginId", e.target.value)} /></div>
                <div><Label className="text-xs">Password *</Label><Input type="text" value={form.password} onChange={e => update("password", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Full Name *</Label><Input value={form.fullName} onChange={e => update("fullName", e.target.value)} /></div>
                <div><Label className="text-xs">Mobile *</Label><Input maxLength={10} value={form.mobileNumber} onChange={e => update("mobileNumber", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label className="text-xs">State *</Label><Input value={form.state} onChange={e => update("state", e.target.value)} /></div>
                <div><Label className="text-xs">City *</Label><Input value={form.city} onChange={e => update("city", e.target.value)} /></div>
                <div>
                  <Label className="text-xs">Region *</Label>
                  <Select value={form.region} onValueChange={v => update("region", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label className="text-xs">Shop Name</Label><Input value={form.shopName} onChange={e => update("shopName", e.target.value)} /></div>
              <Button className="w-full gradient-primary text-primary-foreground mt-2" onClick={save}>{editId ? "Update" : "Create"} Operator</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="card-glass overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead>Login ID</TableHead>
              <TableHead>Password</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">State / City</TableHead>
              <TableHead className="hidden md:table-cell">Region</TableHead>
              <TableHead className="hidden lg:table-cell">Mobile</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {operators.map(o => {
              const s = opStats(o);
              return (
                <TableRow key={o.id} className="hover:bg-muted/20">
                  <TableCell className="font-mono text-sm">{o.loginId}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs">{showPwd[o.id] ? o.password : "••••••••"}</span>
                      <button onClick={() => setShowPwd(p => ({ ...p, [o.id]: !p[o.id] }))} className="text-muted-foreground hover:text-accent">
                        {showPwd[o.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    <div>{o.fullName}</div>
                    <div className="text-xs text-muted-foreground">{o.shopName}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm">
                    <div>{o.state}</div>
                    <div className="text-xs text-muted-foreground">{o.city}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-semibold">{o.region}</span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{o.mobileNumber}</TableCell>
                  <TableCell>
                    <div className="text-sm font-semibold text-success">₹{s.total.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">{s.count} dist.</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-accent/10 hover:text-accent" onClick={() => openEdit(o)}><Edit2 className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => { deleteOperator(o.id); toast({ title: "Removed", description: "Operator removed" }); }}><Trash2 className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {operators.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-12 text-muted-foreground">No operators</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <div className="card-glass p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-accent mt-0.5" />
        <p className="text-xs text-muted-foreground">Operator credentials are managed centrally. Sales metrics are matched by region & city to give the admin per-shop performance overview.</p>
      </div>
    </div>
  );
};

export default OperatorsPage;
