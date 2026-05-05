import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { useEffect } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Package, Wheat, TrendingUp, Clock, CheckCircle2, Droplets, Fuel, User as UserIcon, Plus, Mail, Phone, MapPin, Store } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const OperatorDashboard = () => {
  const { user } = useAuth();
  const [beneficiaries, setBeneficiaries] = useState([]);
const [stock, setStock] = useState([]);
const [distributions, setDistributions] = useState([]);
  const { toast } = useToast();

  const [newCommodity, setNewCommodity] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newUnit, setNewUnit] = useState("kg");
const [selectedCity, setSelectedCity] = useState("");
const [selectedRegion, setSelectedRegion] = useState("");
useEffect(() => {
  fetchAllData();
}, []);

const fetchAllData = async () => {
  try {
    const bRes = await fetch("http://localhost:5000/api/beneficiaries");
    const bData = await bRes.json();
    setBeneficiaries(bData);

    const sRes = await fetch("http://localhost:5000/api/stock");
    const sData = await sRes.json();
    setStock(sData);

    const dRes = await fetch("http://localhost:5000/api/distributions");
    const dData = await dRes.json();
    setDistributions(dData);

  } catch (err) {
    console.error(err);
  }
};
  const riceStock = stock.find(s => s.commodity === "Rice")?.quantity ?? 0;
  const wheatStock = stock.find(s => s.commodity === "Wheat")?.quantity ?? 0;
  const sugarStock = stock.find(s => s.commodity === "Sugar")?.quantity ?? 0;
  const keroseneStock = stock.find(s => s.commodity === "Kerosene")?.quantity ?? 0;

  const todayStr = new Date().toISOString().split("T")[0];
  const todayDistributions = distributions.filter(d => d.date === todayStr);

  const handleAddStock = async () => {
  const amt = parseFloat(newAmount);

  if (!newCommodity.trim() || isNaN(amt) || amt <= 0) {
    toast({
      title: "Invalid",
      description: "Enter commodity name and a positive amount",
      variant: "destructive"
    });
    return;
  }

  try {
    await fetch(`http://localhost:5000/api/stock/${newCommodity}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ quantity: amt })
    });

    toast({
      title: "✓ Stock Added",
      description: `${amt} ${newUnit} of ${newCommodity} added`
    });

    setNewCommodity("");
    setNewAmount("");

    fetchAllData(); // 🔥 refresh UI

  } catch (err) {
    toast({
      title: "Error",
      description: "Failed to add stock",
      variant: "destructive"
    });
  }
};

  const cards = [
    { title: "Registered Beneficiaries", value: beneficiaries.length, icon: Users, gradient: "gradient-primary", subtitle: "In your shop area" },
    { title: "Today's Distributions", value: todayDistributions.length, icon: Clock, gradient: "gradient-accent", subtitle: todayStr },
    { title: "Total Distributions", value: distributions.length, icon: TrendingUp, gradient: "gradient-success", subtitle: "All time" },
    { title: "Verified Today", value: todayDistributions.length, icon: CheckCircle2, gradient: "gradient-info", subtitle: "Aadhaar verified" },
  ];

  const stockItems = [
    { commodity: "Rice", qty: riceStock, unit: "kg", icon: Package, color: "text-primary", bg: "bg-primary/10", warn: riceStock < 500 },
    { commodity: "Wheat", qty: wheatStock, unit: "kg", icon: Wheat, color: "text-accent", bg: "bg-accent/10", warn: wheatStock < 500 },
    { commodity: "Sugar", qty: sugarStock, unit: "kg", icon: Droplets, color: "text-success", bg: "bg-success/10", warn: sugarStock < 200 },
    { commodity: "Kerosene", qty: keroseneStock, unit: "L", icon: Fuel, color: "text-info", bg: "bg-info/10", warn: keroseneStock < 100 },
  ];
const locationMaster = {
  Gujarat: {
    Surat: ["Adajan", "Palanpur Jakatnaka", "Vesu", "Varachha", "Katargam"],
    Ahmedabad: ["Navrangpura", "Maninagar", "Bopal", "Satellite"]
  },
  Maharashtra: {
    Pune: ["Hinjewadi", "Kothrud", "Hadapsar", "Wakad"],
    Mumbai: ["Andheri", "Bandra", "Dadar", "Borivali"]
  }
};
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Shop Dashboard</h2>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.fullName} · Fair Price Shop</p>
      </div>

      {/* Operator Profile */}
      <div className="card-glass p-6">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center shrink-0 shadow-lg">
            <UserIcon className="w-10 h-10 text-primary-foreground" />
          </div>
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-3 gap-x-6">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Operator</p>
              <p className="font-display font-bold text-foreground">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Login ID</p>
              <p className="font-mono text-sm text-foreground">{user?.username}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Role</p>
              <p className="text-sm"><span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase">Shop Operator</span></p>
            </div>
            <div className="flex items-center gap-2 text-sm"><Store className="w-4 h-4 text-muted-foreground" /><span>FPS Shop</span></div>
            <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-muted-foreground" /><span>—</span></div>
            <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-muted-foreground" /><span>India</span></div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="card-metric bg-card" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{card.title}</p>
                <p className="text-3xl font-display font-bold text-foreground mt-2 animate-count-up">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1.5">{card.subtitle}</p>
              </div>
              <div className={`p-3 rounded-2xl ${card.gradient} shadow-lg`}>
                <card.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Add Stock */}
      <div className="card-glass p-6">
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-accent" /> Quick Add Stock
        </h3>
        <p className="text-xs text-muted-foreground mb-4">Add new stock — quantity is automatically reflected in the Distribution module.</p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-2">
            <Label className="text-xs font-medium">Commodity Name</Label>
            <Input placeholder="e.g. Rice, Pulses..." value={newCommodity} onChange={e => setNewCommodity(e.target.value)} />
          </div>
          <div>
            <Label className="text-xs font-medium">Amount</Label>
            <Input type="number" min={0} placeholder="0" value={newAmount} onChange={e => setNewAmount(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <Label className="text-xs font-medium">Unit</Label>
              <Input value={newUnit} onChange={e => setNewUnit(e.target.value)} />
            </div>
            <Button className="gradient-accent text-accent-foreground self-end" onClick={handleAddStock}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </div>
        </div>
      </div>

      {/* Stock Status */}
      <div className="card-glass p-6">
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-accent" /> Your Shop Stock
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stockItems.map((s, i) => (
            <div key={i} className={`p-4 rounded-xl bg-background border transition-colors ${s.warn ? "border-destructive/40 bg-destructive/5" : "border-border/50 hover:border-accent/30"}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <span className="font-medium text-sm">{s.commodity}</span>
                {s.warn && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive font-semibold">LOW</span>}
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{s.qty.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{s.unit} remaining</p>
            </div>
          ))}
        </div>
      </div>

      {distributions.length > 0 && (
        <div className="card-glass p-6">
          <h3 className="font-display font-bold text-lg mb-4">Recent Distributions</h3>
          <div className="space-y-2">
            {distributions.slice(-5).reverse().map((d, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border/50 hover:border-accent/20 transition-colors">
                <div className="p-2 rounded-lg gradient-accent shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{d.beneficiaryName}</p>
                  <p className="text-xs text-muted-foreground">{d.rationCardNumber} · {d.items.map(i => `${i.commodity}: ${i.quantity}`).join(", ")}</p>
                </div>
                <span className="text-xs text-success font-semibold whitespace-nowrap">₹{(d.totalAmount ?? 0).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OperatorDashboard;
