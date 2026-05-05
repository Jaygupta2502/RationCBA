import { Distribution } from "@/types";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useRef } from "react";

interface DistributionReceiptProps {
  distribution: Distribution;
  shopName?: string;
}

const DistributionReceipt = ({ distribution, shopName = "PDS Fair Price Shop" }: DistributionReceiptProps) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>Distribution Receipt</title>
      <style>
        body { font-family: 'Inter', sans-serif; padding: 24px; max-width: 400px; margin: 0 auto; }
        .header { text-align: center; border-bottom: 2px dashed #333; padding-bottom: 12px; margin-bottom: 12px; }
        .header h2 { margin: 0; font-size: 16px; }
        .header p { margin: 4px 0; font-size: 11px; color: #666; }
        .info { margin: 12px 0; font-size: 13px; }
        .info div { display: flex; justify-content: space-between; padding: 4px 0; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { text-align: left; padding: 6px 8px; font-size: 13px; border-bottom: 1px solid #eee; }
        th { background: #f5f5f5; font-weight: 600; }
        .footer { text-align: center; border-top: 2px dashed #333; padding-top: 12px; margin-top: 12px; font-size: 11px; color: #666; }
        .stamp { display: inline-block; border: 2px solid #2a5298; color: #2a5298; padding: 4px 12px; border-radius: 4px; font-weight: 700; font-size: 12px; margin-top: 8px; transform: rotate(-5deg); }
      </style></head><body>
        <div class="header">
          <h2>🏛 ${shopName}</h2>
          <p>Public Distribution System — Govt. of India</p>
          <p>Distribution Receipt</p>
        </div>
        <div class="info">
          <div><span>Receipt No:</span><span>#${distribution.id.slice(-6).toUpperCase()}</span></div>
          <div><span>Date:</span><span>${distribution.date}</span></div>
          <div><span>Ration Card:</span><span>${distribution.rationCardNumber}</span></div>
          <div><span>Beneficiary:</span><span>${distribution.beneficiaryName}</span></div>
        </div>
        <table>
          <thead><tr><th>Commodity</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>${distribution.items.map(i => {
            const rate = i.pricePerUnit ?? 0;
            const amt = rate * i.quantity;
            const u = i.commodity === "Kerosene" ? "L" : "kg";
            return `<tr><td>${i.commodity}</td><td>${i.quantity} ${u}</td><td>₹${rate.toFixed(2)}</td><td>₹${amt.toFixed(2)}</td></tr>`;
          }).join("")}
          <tr style="font-weight:700;background:#fafafa"><td colspan="3" style="text-align:right">Total Bill</td><td>₹${(distribution.totalAmount ?? 0).toFixed(2)}</td></tr>
          </tbody>
        </table>
        <div class="footer">
          <div class="stamp">VERIFIED ✓</div>
          <p style="margin-top: 12px;">Aadhaar-verified distribution</p>
          <p>This is a computer-generated receipt</p>
        </div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
      <Printer className="w-3.5 h-3.5" /> Receipt
    </Button>
  );
};

export default DistributionReceipt;
