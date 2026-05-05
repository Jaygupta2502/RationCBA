import { useMemo } from "react";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { BarChart3, Printer, Download, FileSpreadsheet, IndianRupee, TrendingUp, Activity } from "lucide-react";
import * as XLSX from "xlsx";

const PIE_COLORS = ["hsl(220, 60%, 22%)", "hsl(24, 90%, 52%)", "hsl(152, 60%, 40%)", "hsl(210, 80%, 55%)"];

const ReportsPage = () => {
  const [distributions, setDistributions] = useState<any[]>([]);

 useEffect(() => {
  fetchDistributions();
}, []);

const fetchDistributions = async () => {
  try {
    const res = await fetch("http://localhost:5000/api/distributions");
    const data = await res.json();

    console.log("REPORT DATA:", data); // 🔥 debug

    setDistributions(data);
  } catch (err) {
    console.error(err);
  }
};

  const monthlyData: Record<string, { Rice: number; Wheat: number; Sugar: number; Kerosene: number; beneficiaries: Set<string>; amount: number }> = {};
  distributions.forEach(d => {
    const month = d.date.substring(0, 7);
    if (!monthlyData[month]) monthlyData[month] = { Rice: 0, Wheat: 0, Sugar: 0, Kerosene: 0, beneficiaries: new Set(), amount: 0 };
    monthlyData[month].beneficiaries.add(d.rationCardNumber);
    monthlyData[month].amount += d.totalAmount ?? 0;
    d.items.forEach(item => {
      if (item.commodity in monthlyData[month]) {
        (monthlyData[month] as any)[item.commodity] += item.quantity;
      }
    });
  });

  const chartData = Object.entries(monthlyData).sort(([a], [b]) => a.localeCompare(b)).map(([month, data]) => ({
    month,
    Rice: data.Rice,
    Wheat: data.Wheat,
    Sugar: data.Sugar,
    Kerosene: data.Kerosene,
    Beneficiaries: data.beneficiaries.size,
    Amount: Math.round(data.amount),
  }));

  const totalBilling = distributions.reduce((s, d) => s + (d.totalAmount ?? 0), 0);
  const totalBeneficiariesServed = new Set(distributions.map(d => d.rationCardNumber)).size;
  const avgBill = distributions.length > 0 ? totalBilling / distributions.length : 0;

  const commodityTotals = useMemo(() => {
    const totals: Record<string, number> = { Rice: 0, Wheat: 0, Sugar: 0, Kerosene: 0 };
    distributions.forEach(d => d.items.forEach(i => { totals[i.commodity] = (totals[i.commodity] || 0) + i.quantity; }));
    return Object.entries(totals).filter(([, v]) => v > 0).map(([name, value]) => ({ name, value }));
  }, [distributions]);

  const handlePrintReport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    const rows = chartData.map(r =>
      `<tr><td>${r.month}</td><td>${r.Rice}</td><td>${r.Wheat}</td><td>${r.Sugar}</td><td>${r.Kerosene}</td><td>${r.Beneficiaries}</td><td>₹${r.Amount.toLocaleString()}</td></tr>`
    ).join("");
    printWindow.document.write(`
      <html><head><title>Monthly Report — PDS</title>
      <style>
        body { font-family: 'Inter', sans-serif; padding: 32px; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p { color: #666; font-size: 13px; margin-top: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { text-align: left; padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #e5e5e5; }
        th { background: #f5f5f5; font-weight: 600; }
        .footer { margin-top: 32px; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 12px; }
      </style></head><body>
        <h1>🏛 Monthly Distribution Report</h1>
        <p>Public Distribution System — Government of India</p>
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
        <p><strong>Total Billing: ₹${totalBilling.toLocaleString()}</strong></p>
        <table>
          <thead><tr><th>Month</th><th>Rice (kg)</th><th>Wheat (kg)</th><th>Sugar (kg)</th><th>Kerosene (L)</th><th>Beneficiaries</th><th>Bill Amount</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="footer">Computer-generated report. Total distributions: ${distributions.length}</div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleExportCSV = () => {
    const headers = "Month,Rice (kg),Wheat (kg),Sugar (kg),Kerosene (L),Beneficiaries,Bill Amount (₹)\n";
    const csv = headers + chartData.map(r => `${r.month},${r.Rice},${r.Wheat},${r.Sugar},${r.Kerosene},${r.Beneficiaries},${r.Amount}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `pds-report-${new Date().toISOString().split("T")[0]}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const summary = chartData.map(r => ({
      Month: r.month, "Rice (kg)": r.Rice, "Wheat (kg)": r.Wheat,
      "Sugar (kg)": r.Sugar, "Kerosene (L)": r.Kerosene,
      Beneficiaries: r.Beneficiaries, "Bill Amount (₹)": r.Amount,
    }));
    const ws1 = XLSX.utils.json_to_sheet(summary);
    XLSX.utils.book_append_sheet(wb, ws1, "Monthly Summary");

    const detail = distributions.map(d => ({
      Date: d.date, "Ration Card": d.rationCardNumber, Beneficiary: d.beneficiaryName,
      City: d.city ?? "", Region: d.region ?? "", State: d.state ?? "",
      Items: d.items.map(i => `${i.commodity}:${i.quantity}`).join("; "),
      "Total (₹)": d.totalAmount ?? 0,
    }));
    const ws2 = XLSX.utils.json_to_sheet(detail);
    XLSX.utils.book_append_sheet(wb, ws2, "Distributions");
    XLSX.writeFile(wb, `pds-report-${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  const kpis = [
    { label: "Total Billing", value: `₹${totalBilling.toLocaleString()}`, icon: IndianRupee, gradient: "gradient-success" },
    { label: "Total Distributions", value: distributions.length, icon: Activity, gradient: "gradient-primary" },
    { label: "Beneficiaries Served", value: totalBeneficiariesServed, icon: TrendingUp, gradient: "gradient-accent" },
    { label: "Avg. Bill Amount", value: `₹${avgBill.toFixed(2)}`, icon: BarChart3, gradient: "gradient-info" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">Monthly Reports & Analytics</h2>
          <p className="text-muted-foreground text-sm mt-1">Distribution analytics, billing & exports</p>
        </div>
        {chartData.length > 0 && (
          <div className="flex flex-wrap gap-2 no-print">
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportExcel} className="gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrintReport} className="gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Print
            </Button>
          </div>
        )}
      </div>

      {/* Always show KPI tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div key={i} className="card-metric bg-card">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k.label}</p>
                <p className="text-2xl font-display font-bold text-foreground mt-2">{k.value}</p>
              </div>
              <div className={`p-3 rounded-2xl ${k.gradient} shadow-lg`}>
                <k.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {chartData.length === 0 ? (
        <div className="card-glass p-16 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
            <BarChart3 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">No Data Yet</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">Record ration distributions to generate monthly analytics.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card-glass p-6 lg:col-span-2">
              <h3 className="font-display font-semibold mb-4">Commodity Distribution by Month</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "13px" }} />
                  <Legend wrapperStyle={{ fontSize: "13px" }} />
                  <Bar dataKey="Rice" fill="hsl(220, 60%, 22%)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Wheat" fill="hsl(24, 90%, 52%)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Sugar" fill="hsl(152, 60%, 40%)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Kerosene" fill="hsl(210, 80%, 55%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card-glass p-6">
              <h3 className="font-display font-semibold mb-4">Commodity Share</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={commodityTotals} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={3}>
                    {commodityTotals.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "13px" }} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-glass p-6">
            <h3 className="font-display font-semibold mb-4">Revenue Trend (Bill Amounts)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "13px" }} formatter={(v: any) => `₹${v.toLocaleString()}`} />
                <Line type="monotone" dataKey="Amount" stroke="hsl(152, 60%, 40%)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
              <h3 className="font-display font-semibold">Detailed Breakdown</h3>
              <span className="text-sm font-bold text-success">Total: ₹{totalBilling.toLocaleString()}</span>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>Month</TableHead>
                  <TableHead>Rice (kg)</TableHead>
                  <TableHead>Wheat (kg)</TableHead>
                  <TableHead>Sugar (kg)</TableHead>
                  <TableHead>Kerosene (L)</TableHead>
                  <TableHead>Beneficiaries</TableHead>
                  <TableHead className="text-right">Bill Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chartData.map(row => (
                  <TableRow key={row.month} className="hover:bg-muted/20">
                    <TableCell className="font-medium">{row.month}</TableCell>
                    <TableCell>{row.Rice}</TableCell>
                    <TableCell>{row.Wheat}</TableCell>
                    <TableCell>{row.Sugar}</TableCell>
                    <TableCell>{row.Kerosene}</TableCell>
                    <TableCell>
                      <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-semibold">{row.Beneficiaries}</span>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-success">₹{row.Amount.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
