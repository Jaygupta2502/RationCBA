import { useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { Beneficiary, Distribution } from "@/types";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Truck, CheckCircle, Fingerprint, ShieldCheck, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AadhaarVerification from "@/components/AadhaarVerification";
import DistributionReceipt from "@/components/DistributionReceipt";

const DistributionPage = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
const [distributions, setDistributions] = useState([]);
const [stock, setStock] = useState([]);

const commodityPrices = {
  Rice: 3,
  Wheat: 2,
  Sugar: 13,
  Kerosene: 15
};

useEffect(() => {
  fetchAllData();
}, []);

const fetchAllData = async () => {
  try {
    const bRes = await fetch("http://localhost:5000/api/beneficiaries");
    const bData = await bRes.json();
    setBeneficiaries(bData);

    const dRes = await fetch("http://localhost:5000/api/distributions");
    const dData = await dRes.json();
    setDistributions(dData);

    const sRes = await fetch("http://localhost:5000/api/stock");
    const sData = await sRes.json();
    setStock(sData);

  } catch (err) {
    console.error(err);
  }
};
  const [cardSearch, setCardSearch] = useState("");
  const [selectedCard, setSelectedCard] = useState("");
  const [items, setItems] = useState<Record<string, string>>({ Rice: "", Wheat: "", Sugar: "", Kerosene: "" });
  const [showVerification, setShowVerification] = useState(false);
  const [pendingDistribution, setPendingDistribution] = useState<Omit<Distribution, "id"> | null>(null);
  const { toast } = useToast();

  const matches = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return [];
    return beneficiaries.filter(b =>
      b.rationCardNumber.toLowerCase().includes(q) || b.name.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [cardSearch, beneficiaries]);

  const selectedBeneficiary = beneficiaries.find(b => b.rationCardNumber === selectedCard);

  const billTotal = Object.entries(items).reduce((sum, [c, v]) => {
    const q = parseFloat(v) || 0;
    return sum + q * (commodityPrices[c] ?? 0);
  }, 0);

  const handleSelect = (b: Beneficiary) => {
    setSelectedCard(b.rationCardNumber);
    setCardSearch(`${b.rationCardNumber} — ${b.name}`);
  };

  const handleDistribute = () => {
    if (!selectedBeneficiary) {
      toast({ title: "Error", description: "Search & select a valid ration card", variant: "destructive" });
      return;
    }
    const distItems = Object.entries(items)
      .filter(([, v]) => parseFloat(v) > 0)
      .map(([commodity, v]) => ({ commodity, quantity: parseFloat(v), pricePerUnit: commodityPrices[commodity] }));

    if (distItems.length === 0) {
      toast({ title: "Error", description: "Enter at least one commodity quantity", variant: "destructive" });
      return;
    }

    for (const item of distItems) {
      const s = stock.find(st => st.commodity === item.commodity);
      if (s && item.quantity > s.quantity) {
        toast({ title: "Insufficient Stock", description: `Not enough ${item.commodity}`, variant: "destructive" });
        return;
      }
    }

const dist: Omit<Distribution, "id"> = {
  rationCardNumber: selectedCard,
  beneficiaryName: selectedBeneficiary.name,
  date: new Date().toISOString().split("T")[0],
  items: distItems,
  totalAmount: billTotal,   // ✅ ADD THIS LINE
  city: selectedBeneficiary.city,
  region: selectedBeneficiary.region,
  state: selectedBeneficiary.state,
};
    setPendingDistribution(dist);
    setShowVerification(true);
  };

 const onVerified = async () => {
  if (pendingDistribution) {

    // ✅ SAVE DISTRIBUTION
    await fetch("http://localhost:5000/api/distributions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(pendingDistribution)
    });

    // ✅ UPDATE STOCK (VERY IMPORTANT)
    for (const item of pendingDistribution.items) {
      const current = stock.find(s => s.commodity === item.commodity);

      if (current) {
        const newQty = current.quantity - item.quantity;

        await fetch(`http://localhost:5000/api/stock/${item.commodity}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ quantity: newQty })
        });
      }
    }

    // 🔄 REFRESH EVERYTHING
    fetchAllData();

    setItems({ Rice: "", Wheat: "", Sugar: "", Kerosene: "" });
    setSelectedCard("");
    setCardSearch("");
    setPendingDistribution(null);
    setShowVerification(false);

    toast({
      title: "✓ Distribution Complete",
      description: `Stock updated & Aadhaar verified`
    });
  }
};

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Ration Distribution</h2>

      {selectedBeneficiary && (
        <AadhaarVerification
          open={showVerification}
          aadhaarNumber={selectedBeneficiary.aadhaarNumber}
          beneficiaryName={selectedBeneficiary.name}
          onVerified={onVerified}
          onCancel={() => { setShowVerification(false); setPendingDistribution(null); }}
        />
      )}

      <div className="card-glass p-6">
        <h3 className="font-display font-semibold text-lg mb-5 flex items-center gap-2">
          <Truck className="w-5 h-5 text-accent" /> Record New Distribution
        </h3>

        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="relative">
              <Label className="text-sm font-medium">Search Ration Card Number</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Type RC number or name..."
                  value={cardSearch}
                  onChange={e => { setCardSearch(e.target.value); setSelectedCard(""); }}
                />
              </div>
              {matches.length > 0 && !selectedCard && (
                <div className="absolute z-10 left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
                  {matches.map(b => (
                    <button
                    key={b._id}
                      onClick={() => handleSelect(b)}
                      className="w-full text-left px-3 py-2 hover:bg-muted text-sm border-b border-border/40 last:border-0"
                    >
                      <span className="font-mono font-semibold">{b.rationCardNumber}</span> — {b.name}
                      <span className="text-xs text-muted-foreground ml-2">{b.category} · {b.city}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedBeneficiary && (
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50 animate-fade-in">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  <span className="font-semibold text-sm">{selectedBeneficiary.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {selectedBeneficiary.category} · {selectedBeneficiary.familyMembersCount} members · Aadhaar: {selectedBeneficiary.aadhaarNumber}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {["Rice", "Wheat", "Sugar", "Kerosene"].map(c => {
              const s = stock.find(st => st.commodity === c);
              return (
                <div key={c} className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    {c} <span className="text-muted-foreground">(₹{commodityPrices[c]}/{s?.unit === "litres" ? "L" : "kg"} · avail: {s?.quantity ?? 0})</span>
                  </Label>
                 <Input
  type="number"
  min={0}
  max={s?.quantity || 0}
  placeholder="0"
  value={items[c]}
  onChange={e => {
    const value = Number(e.target.value);
    if (value > (s?.quantity || 0)) {
      toast({
        title: "Limit Exceeded",
        description: `Max available: ${s?.quantity}`,
        variant: "destructive"
      });
      return;
    }
    setItems(prev => ({ ...prev, [c]: e.target.value }));
  }}
/>
                </div>
              );
            })}
          </div>

          {/* Live Bill */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-accent/5 to-primary/5 border border-accent/20">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Bill Total</p>
              <p className="font-display text-2xl font-bold text-accent">₹{billTotal.toFixed(2)}</p>
            </div>
            <Button className="gradient-accent text-accent-foreground hover:opacity-90 px-6" onClick={handleDistribute}>
              <Fingerprint className="w-4 h-4 mr-2" /> Verify & Distribute
            </Button>
          </div>
        </div>
      </div>

      {distributions.length > 0 && (
        <div className="card-glass overflow-hidden">
          <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
            <h3 className="font-display font-semibold">Distribution History</h3>
            <span className="text-xs text-muted-foreground">{distributions.length} records</span>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>Date</TableHead>
                <TableHead>Card No.</TableHead>
                <TableHead>Beneficiary</TableHead>
                <TableHead className="hidden md:table-cell">Items</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributions.slice().reverse().map(d => (
                <TableRow key={d._id} className="hover:bg-muted/20">
                  <TableCell className="text-sm font-medium">{d.date}</TableCell>
                  <TableCell className="font-mono text-xs">{d.rationCardNumber}</TableCell>
                  <TableCell className="text-sm">{d.beneficiaryName}</TableCell>
                  <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{d.items.map(i => `${i.commodity}: ${i.quantity}`).join(", ")}</TableCell>
                  <TableCell className="text-sm font-semibold text-accent">₹{(d.totalAmount ?? 0).toFixed(2)}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/10 text-success text-xs font-medium">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <DistributionReceipt distribution={d} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default DistributionPage;
