export interface User {
  [x: string]: any;
  username: string;
  role: "admin" | "shop_operator";
  fullName?: string;
}

export interface Beneficiary {
  id: string;
  rationCardNumber: string;
  name: string;
  aadhaarNumber: string;
  familyMembersCount: number;
  category: "APL" | "BPL" | "Antyodaya";
  mobileNumber: string;
  address: string;
  city?: string;
  region?: string;
  state?: string;
}

export interface StockItem {
  price: number;
  commodity: string;
  quantity: number;
  unit: string;
  pricePerUnit?: number;
}

export interface Distribution {
  id: string;
  rationCardNumber: string;
  beneficiaryName: string;
  date: string;
  items: { commodity: string; quantity: number; pricePerUnit?: number }[];
  totalAmount?: number;
  operatorId?: string;
  city?: string;
  region?: string;
  state?: string;
}

export interface Operator {
  id: string;
  loginId: string;
  password: string;
  fullName: string;
  state: string;
  city: string;
  region: string;
  mobileNumber: string;
  shopName?: string;
}

export interface MonthlyReport {
  month: string;
  totalRice: number;
  totalWheat: number;
  totalSugar: number;
  totalKerosene: number;
  beneficiariesServed: number;
}
