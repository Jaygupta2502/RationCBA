import { useState } from "react";
import { Beneficiary, StockItem, Distribution, Operator } from "@/types";

const COMMODITY_PRICES: Record<string, number> = {
  Rice: 3,
  Wheat: 2,
  Sugar: 13.5,
  Kerosene: 15,
};

const initialStock: StockItem[] = [
  { commodity: "Rice", quantity: 5000, unit: "kg", pricePerUnit: COMMODITY_PRICES.Rice },
  { commodity: "Wheat", quantity: 3500, unit: "kg", pricePerUnit: COMMODITY_PRICES.Wheat },
  { commodity: "Sugar", quantity: 1200, unit: "kg", pricePerUnit: COMMODITY_PRICES.Sugar },
  { commodity: "Kerosene", quantity: 800, unit: "litres", pricePerUnit: COMMODITY_PRICES.Kerosene },
];

const initialBeneficiaries: Beneficiary[] = [
  { id: "1", rationCardNumber: "RC-2024-001", name: "Ramesh Kumar", aadhaarNumber: "1234-5678-9012", familyMembersCount: 4, category: "BPL", mobileNumber: "9876543210", address: "Village Chandpur, Block Sadar", city: "Lucknow", region: "North", state: "Uttar Pradesh" },
  { id: "2", rationCardNumber: "RC-2024-002", name: "Sita Devi", aadhaarNumber: "2345-6789-0123", familyMembersCount: 6, category: "Antyodaya", mobileNumber: "9876543211", address: "Ward 5, Nagar Palika", city: "Patna", region: "East", state: "Bihar" },
  { id: "3", rationCardNumber: "RC-2024-003", name: "Arvind Singh", aadhaarNumber: "3456-7890-1234", familyMembersCount: 3, category: "APL", mobileNumber: "9876543212", address: "Mohalla Ganesh, Tahsil Road", city: "Mumbai", region: "West", state: "Maharashtra" },
];

const initialOperators: Operator[] = [
  { id: "op1", loginId: "operator_lko", password: "pds@1234", fullName: "Suresh Yadav", state: "Uttar Pradesh", city: "Lucknow", region: "North", mobileNumber: "9000011111", shopName: "FPS-LKO-01" },
  { id: "op2", loginId: "operator_pat", password: "pds@1234", fullName: "Anil Prasad", state: "Bihar", city: "Patna", region: "East", mobileNumber: "9000022222", shopName: "FPS-PAT-02" },
  { id: "op3", loginId: "operator_mum", password: "pds@1234", fullName: "Vikas Sharma", state: "Maharashtra", city: "Mumbai", region: "West", mobileNumber: "9000033333", shopName: "FPS-MUM-03" },
];

export function useAppData() {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(initialBeneficiaries);
  const [stock, setStock] = useState<StockItem[]>(initialStock);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [operators, setOperators] = useState<Operator[]>(initialOperators);

  const addBeneficiary = (b: Omit<Beneficiary, "id">) => {
    setBeneficiaries(prev => [...prev, { ...b, id: Date.now().toString() }]);
  };

  const updateBeneficiary = (id: string, data: Partial<Beneficiary>) => {
    setBeneficiaries(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
  };

  const deleteBeneficiary = (id: string) => {
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
  };

  // Set absolute stock value
  const updateStock = (commodity: string, quantity: number) => {
    setStock(prev => prev.map(s => s.commodity === commodity ? { ...s, quantity } : s));
  };

  // Add (increment) stock — used by operator restocking; auto-creates if commodity is new
  const addStock = (commodity: string, amount: number, unit = "kg", pricePerUnit?: number) => {
    setStock(prev => {
      const existing = prev.find(s => s.commodity.toLowerCase() === commodity.toLowerCase());
      if (existing) {
        return prev.map(s => s.commodity === existing.commodity ? { ...s, quantity: s.quantity + amount } : s);
      }
      return [...prev, { commodity, quantity: amount, unit, pricePerUnit: pricePerUnit ?? 0 }];
    });
  };

  const addDistribution = (d: Omit<Distribution, "id">) => {
    // enrich each item with price + compute total
    const enriched = d.items.map(it => ({
      ...it,
      pricePerUnit: it.pricePerUnit ?? stock.find(s => s.commodity === it.commodity)?.pricePerUnit ?? COMMODITY_PRICES[it.commodity] ?? 0,
    }));
    const totalAmount = enriched.reduce((sum, it) => sum + (it.pricePerUnit ?? 0) * it.quantity, 0);
    setDistributions(prev => [...prev, { ...d, items: enriched, totalAmount, id: Date.now().toString() }]);
    enriched.forEach(item => {
      setStock(prev => prev.map(s => s.commodity === item.commodity ? { ...s, quantity: Math.max(0, s.quantity - item.quantity) } : s));
    });
  };

  const addOperator = (o: Omit<Operator, "id">) => {
    setOperators(prev => [...prev, { ...o, id: Date.now().toString() }]);
  };

  const updateOperator = (id: string, data: Partial<Operator>) => {
    setOperators(prev => prev.map(o => o.id === id ? { ...o, ...data } : o));
  };

  const deleteOperator = (id: string) => {
    setOperators(prev => prev.filter(o => o.id !== id));
  };

  return {
    beneficiaries, stock, distributions, operators,
    addBeneficiary, updateBeneficiary, deleteBeneficiary,
    updateStock, addStock,
    addDistribution,
    addOperator, updateOperator, deleteOperator,
    commodityPrices: COMMODITY_PRICES,
  };
}
