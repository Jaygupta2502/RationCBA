import { useData } from "@/context/DataContext";
import { useState, useMemo } from "react";
import { useEffect } from "react";
import { Beneficiary } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Edit2, Trash2, ChevronLeft, ChevronRight, Users, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PAGE_SIZE = 5;

const emptyForm: Omit<Beneficiary, "id"> = {
  rationCardNumber: "",
  name: "",
  aadhaarNumber: "",
  familyMembersCount: 1,
  category: "BPL",
  mobileNumber: "",
  address: "",
  city: "",
  region: "",
  state: ""
};

// ✅ LOCATION MASTER DATA
const LOCATION_DATA: Record<string, Record<string, string[]>> = {
  Gujarat: {
    Surat: ["Adajan", "Vesu", "Palanpur Jakatnaka", "Varachha", "Katargam"],
    Ahmedabad: ["Navrangpura", "Maninagar", "Bopal", "Satellite"]
  },
  Maharashtra: {
    Pune: ["Shivajinagar", "Hinjewadi", "Kothrud", "Wakad"],
    Mumbai: ["Andheri", "Bandra", "Dadar", "Borivali"]
  },
  Rajasthan: {
    Jaipur: ["Malviya Nagar", "Vaishali Nagar"]
  },
  Delhi: {
    Delhi: ["Rohini", "Dwarka", "Saket"]
  },
  Karnataka: {
    Bangalore: ["Whitefield", "Indiranagar", "BTM"]
  }
};

const BeneficiaryPage = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");

  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Beneficiary, "id">>(emptyForm);

  const { toast } = useToast();
  useEffect(() => {
  fetchData();
}, []);

const fetchData = async () => {
  const res = await fetch("http://localhost:5000/api/beneficiaries");
  const data = await res.json();
  setBeneficiaries(data);
};

  // ✅ DROPDOWN LOGIC
  const states = Object.keys(LOCATION_DATA);
  const cities = form.state ? Object.keys(LOCATION_DATA[form.state]) : [];
  const regions = form.state && form.city ? LOCATION_DATA[form.state][form.city] : [];

  // ✅ FILTER DATA
  const filtered = useMemo(() => {
    return beneficiaries.filter(b => {
      const matchSearch =
        !search ||
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.rationCardNumber.toLowerCase().includes(search.toLowerCase()) ||
        b.aadhaarNumber.includes(search);

      const matchState = stateFilter === "all" || b.state === stateFilter;
      const matchCity = cityFilter === "all" || b.city === cityFilter;
      const matchRegion = regionFilter === "all" || b.region === regionFilter;

      return matchSearch && matchState && matchCity && matchRegion;
    });
  }, [beneficiaries, search, stateFilter, cityFilter, regionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (b: Beneficiary) => {
   setEditId(b._id);
    const { id, ...rest } = b;
    setForm({ ...emptyForm, ...rest });
    setDialogOpen(true);
  };

 const handleSave = async () => {
  if (!form.rationCardNumber || !form.name || !form.aadhaarNumber || !form.mobileNumber) {
    toast({
      title: "Validation Error",
      description: "Fill all required fields",
      variant: "destructive"
    });
    return;
  }

  try {
    if (editId) {
      // ✅ UPDATE
      await fetch(`http://localhost:5000/api/beneficiaries/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      toast({ title: "Updated" });

    } else {
      // ✅ ADD
      await fetch("http://localhost:5000/api/beneficiaries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      toast({ title: "Added" });
    }

    fetchData(); // refresh list
    setDialogOpen(false);

  } catch (error) {
    toast({
      title: "Error",
      description: "Something went wrong",
      variant: "destructive"
    });
  }
};

  const handleDelete = async (id: string) => {
  try {
    await fetch(`http://localhost:5000/api/beneficiaries/${id}`, {
      method: "DELETE"
    });

    toast({ title: "Deleted" });

    fetchData(); // refresh

  } catch (error) {
    toast({
      title: "Error",
      description: "Delete failed",
      variant: "destructive"
    });
  }
};

  const update = (field: keyof Omit<Beneficiary, "id">, value: any) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Beneficiaries</h2>

        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" /> Add
        </Button>
      </div>

      {/* FILTERS */}
      <div className="flex gap-3 flex-wrap">

        <Input
          placeholder="Search..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <Select value={stateFilter} onValueChange={setStateFilter}>
          <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            {states.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={cityFilter} onValueChange={setCityFilter}>
          <SelectTrigger><SelectValue placeholder="City" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {states.flatMap(s => Object.keys(LOCATION_DATA[s])).map(c =>
              <SelectItem key={c} value={c}>{c}</SelectItem>
            )}
          </SelectContent>
        </Select>

        <Select value={regionFilter} onValueChange={setRegionFilter}>
          <SelectTrigger><SelectValue placeholder="Region" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            {states.flatMap(s =>
              Object.values(LOCATION_DATA[s]).flat()
            ).map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectContent>
        </Select>

      </div>

      {/* TABLE */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Card</TableHead>
            <TableHead>Location</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>

        <TableBody>
          {paged.map(b => (
            <TableRow key={b._id}>
              <TableCell>{b.name}</TableCell>
              <TableCell>{b.rationCardNumber}</TableCell>
              <TableCell>{b.state} / {b.city} / {b.region}</TableCell>

              <TableCell>
                <Button onClick={() => openEdit(b)} size="sm">
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button onClick={() => handleDelete(b._id)} size="sm">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* DIALOG */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>

          <DialogHeader>
            <DialogTitle>Add Beneficiary</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">

            <Input placeholder="Name" value={form.name} onChange={e => update("name", e.target.value)} />
            <Input placeholder="Ration Card" value={form.rationCardNumber} onChange={e => update("rationCardNumber", e.target.value)} />
            <Input placeholder="Aadhaar" value={form.aadhaarNumber} onChange={e => update("aadhaarNumber", e.target.value)} />
            <Input placeholder="Mobile" value={form.mobileNumber} onChange={e => update("mobileNumber", e.target.value)} />

            {/* ✅ DROPDOWNS */}
            <Select value={form.state} onValueChange={(val) => {
              update("state", val);
              update("city", "");
              update("region", "");
            }}>
              <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
              <SelectContent>
                {states.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={form.city} onValueChange={(val) => {
              update("city", val);
              update("region", "");
            }}>
              <SelectTrigger><SelectValue placeholder="City" /></SelectTrigger>
              <SelectContent>
                {cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={form.region} onValueChange={(val) => update("region", val)}>
              <SelectTrigger><SelectValue placeholder="Region" /></SelectTrigger>
              <SelectContent>
                {regions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>

            <Button onClick={handleSave}>Save</Button>

          </div>

        </DialogContent>
      </Dialog>

    </div>
  );
};

export default BeneficiaryPage;