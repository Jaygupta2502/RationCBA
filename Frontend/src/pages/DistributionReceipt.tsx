import { Button } from "@/components/ui/button";
import { jsPDF } from "jspdf";

const DistributionReceipt = ({ distribution }: { distribution: any }) => {

  const generatePDF = () => {
    try {
      console.log("PDF CLICKED:", distribution);

      // Safety check
      if (!distribution) {
        alert("No distribution data");
        return;
      }

      const doc = new jsPDF();

      // Title
      doc.setFontSize(18);
      doc.text("Ration Distribution Receipt", 20, 20);

      // Basic Info
      doc.setFontSize(12);
      doc.text(`Date: ${distribution.date || "N/A"}`, 20, 30);
      doc.text(`Ration Card: ${distribution.rationCardNumber || "N/A"}`, 20, 40);
      doc.text(`Name: ${distribution.beneficiaryName || "N/A"}`, 20, 50);

      // Location
      doc.text(
        `Location: ${distribution.city || ""}, ${distribution.region || ""}, ${distribution.state || ""}`,
        20,
        60
      );

      // Items
      doc.text("Items:", 20, 75);

      let y = 85;

      if (distribution.items && distribution.items.length > 0) {
        distribution.items.forEach((item: any, index: number) => {
          doc.text(
            `${index + 1}. ${item.commodity} - ${item.quantity} × ₹${item.pricePerUnit}`,
            25,
            y
          );
          y += 10;
        });
      } else {
        doc.text("No items", 25, y);
        y += 10;
      }

      // Total
      doc.setFontSize(14);
      doc.text(`Total Amount: ₹${distribution.totalAmount || 0}`, 20, y + 10);

      // Footer
      doc.setFontSize(10);
      doc.text("Verified via Aadhaar Authentication", 20, y + 25);

      // Save PDF
      doc.save(`Receipt_${distribution.rationCardNumber || "file"}.pdf`);

    } catch (error) {
      console.error("PDF ERROR:", error);
      alert("Error generating PDF");
    }
  };

  return (
    <button
      onClick={generatePDF}
      style={{
        padding: "6px 12px",
        border: "1px solid #ccc",
        borderRadius: "6px",
        cursor: "pointer",
        background: "#fff"
      }}
    >
      Receipt
    </button>
  );
};

export default DistributionReceipt;