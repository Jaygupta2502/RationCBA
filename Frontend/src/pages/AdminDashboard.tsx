import { useEffect, useState } from "react";
import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

// ✅ LOCATION MASTER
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

const AdminDashboard = () => {
  const [distributions, setDistributions] = useState([]);
const [stock, setStock] = useState([]);
const [users, setUsers] = useState([]);

  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedOperator, setSelectedOperator] = useState("ALL");
  useEffect(() => {
  fetchAllData();
}, []);

useEffect(() => {
  fetchAllData();
}, []);

const fetchAllData = async () => {
  try {
    const dRes = await fetch("http://localhost:5000/api/distributions");
    const dData = await dRes.json();
    setDistributions(dData);

    const sRes = await fetch("http://localhost:5000/api/stock");
    const sData = await sRes.json();
    setStock(sData);

    const uRes = await fetch("http://localhost:5000/api/users");
    const uData = await uRes.json();
    setUsers(uData);

    console.log("ADMIN DATA:", dData, sData, uData); // debug

  } catch (err) {
    console.error(err);
  }
};
  const [adminMessage, setAdminMessage] = useState("");
  const [selectedOperatorForMsg, setSelectedOperatorForMsg] = useState("");

  // ================= DROPDOWNS =================
  const states = Object.keys(locationMaster);

  const cities = selectedState
    ? Object.keys(locationMaster[selectedState] || {})
    : [];

  const regions =
    selectedState && selectedCity
      ? locationMaster[selectedState][selectedCity] || []
      : [];

  const operators = users?.filter(u =>u.role === "shop_operator") || [];

  // ================= FILTER =================
  const filtered = useMemo(() => {
    return distributions.filter(d =>
      (!selectedState || d.state === selectedState) &&
      (!selectedCity || d.city === selectedCity) &&
      (!selectedRegion || d.region === selectedRegion) &&
      (selectedOperator === "ALL")
    );
  }, [distributions, selectedState, selectedCity, selectedRegion, selectedOperator]);

  // ================= SAFE DATA =================
  const makeData = (key) => {
    const map = {};
    filtered.forEach(d => {
      if (!d[key]) return;
      map[d[key]] = (map[d[key]] || 0) + 1;
    });

    const result = Object.entries(map).map(([name, value]) => ({ name, value }));

    return result.length ? result : [{ name: "No Data", value: 1 }];
  };

  const stateData = makeData("state");
  const cityData = makeData("city");
  const regionData = makeData("region");

  const stockData = stock.map(s => ({
    name: s.commodity,
    stock: s.quantity,
    price: 0
  }));

  // ================= WARNINGS =================
  const warnings = useMemo(() => {
    const w = [];

    stock.forEach(s => {
      if (s.quantity < 0) w.push(`${s.commodity} stock is negative`);
      if (!s.price) w.push(`${s.commodity} price missing`);
    });

    return [...new Set(w)];
  }, [stock]);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">

      {/* HEADER */}
      <h2 className="text-2xl font-semibold text-gray-800">
        Analytics Dashboard
      </h2>

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-md border grid grid-cols-1 md:grid-cols-4 gap-3">

        <select className="border p-2 rounded text-sm"
          value={selectedState}
          onChange={e => {
            setSelectedState(e.target.value);
            setSelectedCity("");
            setSelectedRegion("");
          }}>
          <option value="">All States</option>
          {states.map(s => <option key={s}>{s}</option>)}
        </select>

        <select className="border p-2 rounded text-sm"
          value={selectedCity}
          onChange={e => {
            setSelectedCity(e.target.value);
            setSelectedRegion("");
          }}>
          <option value="">All Cities</option>
          {cities.map(c => <option key={c}>{c}</option>)}
        </select>

        <select className="border p-2 rounded text-sm"
          value={selectedRegion}
          onChange={e => setSelectedRegion(e.target.value)}>
          <option value="">All Regions</option>
          {regions.map(r => <option key={r}>{r}</option>)}
        </select>

        <select className="border p-2 rounded text-sm"
          value={selectedOperator}
          onChange={e => setSelectedOperator(e.target.value)}>
          <option value="ALL">All Operators</option>
          {operators.map(op => (
           <option key={op._id} value={op._id}>{op.name}</option>
          ))}
        </select>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Chart title="State-wise" data={stateData} />
        <Chart title="City-wise" data={cityData} />
        <Chart title="Region-wise" data={regionData} />
      </div>

      {/* STOCK + WARNINGS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* STOCK */}
        <div className="bg-white p-4 rounded-md border">
          <h3 className="font-semibold mb-3 text-gray-700">
            Stock & Selling Price
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stockData}>
              <XAxis dataKey="name" stroke="#888" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stock" fill="#64748b" />   {/* soft slate */}
              <Bar dataKey="price" fill="#94a3b8" />   {/* lighter slate */}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* WARNINGS */}
        <div className="bg-white p-4 rounded-md border space-y-4">

          <div>
            <h3 className="text-red-600 font-medium mb-2">
              System Warnings
            </h3>

            {warnings.length === 0 ? (
              <p className="text-sm text-gray-500">No issues</p>
            ) : (
              warnings.map((w, i) => (
                <p key={i} className="text-sm text-red-500">{w}</p>
              ))
            )}
          </div>

          {/* SEND WARNING */}
          <div>
            <h4 className="font-medium mb-2 text-gray-700">
              Send Warning to Operator
            </h4>

            <select
              className="w-full border p-2 rounded text-sm mb-2"
              value={selectedOperatorForMsg}
              onChange={(e) => setSelectedOperatorForMsg(e.target.value)}
            >
              <option value="">Select Operator</option>
              {operators.map(op => (
               <option key={op._id} value={op._id}>
                  {op.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Enter warning..."
              value={adminMessage}
              onChange={(e) => setAdminMessage(e.target.value)}
              className="w-full border p-2 rounded text-sm"
            />

            <button
              className="mt-2 w-full bg-gray-800 text-white p-2 rounded text-sm hover:bg-gray-900"
              onClick={async () => {
  if (!selectedOperatorForMsg || !adminMessage.trim()) {
    alert("Select operator & enter message");
    return;
  }

  try {
    await fetch("http://localhost:5000/api/warnings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        operatorId: selectedOperatorForMsg,
        message: adminMessage
      })
    });

    alert("Warning sent");

    setAdminMessage("");
    setSelectedOperatorForMsg("");

  } catch (err) {
    alert("Failed to send warning");
  }
}}
            >
              Send Warning
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

// ✅ CHART COMPONENT (SOFT COLORS)
const Chart = ({ title, data }) => (
  <div className="bg-white p-4 rounded-md border">
    <h4 className="font-medium mb-2 text-gray-700">{title}</h4>
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data}>
        <XAxis dataKey="name" stroke="#888" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="value" fill="#1b1260" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default AdminDashboard;