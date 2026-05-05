import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  LayoutDashboard,
  Users,
  Package,
  Truck,
  BarChart3,
  Menu,
  X,
  ShieldCheck,
  Store
} from "lucide-react";
import { useState } from "react";

import AdminDashboard from "@/pages/AdminDashboard";
import OperatorDashboard from "@/pages/OperatorDashboard";
import BeneficiaryPage from "@/pages/BeneficiaryPage";
import StockPage from "@/pages/StockPage";
import DistributionPage from "@/pages/DistributionPage";
import ReportsPage from "@/pages/ReportsPage"; // ✅ ADDED

const adminNav = [
  { path: "/dashboard", label: "Analytics", icon: BarChart3 },
];

const operatorNav = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/dashboard/beneficiaries", label: "Beneficiaries", icon: Users },
  { path: "/dashboard/stock", label: "Stock", icon: Package },
  { path: "/dashboard/distribution", label: "Distribution", icon: Truck },
  { path: "/dashboard/reports", label: "Reports", icon: BarChart3 }, // ✅ FIXED
];

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === "admin";
  const navItems = isAdmin ? adminNav : operatorNav;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const renderPage = () => {
    if (isAdmin) return <AdminDashboard />;

    switch (location.pathname) {
      case "/dashboard":
        return <OperatorDashboard />;
      case "/dashboard/beneficiaries":
        return <BeneficiaryPage />;
      case "/dashboard/stock":
        return <StockPage />;
      case "/dashboard/distribution":
        return <DistributionPage />;
      case "/dashboard/reports":
        return <ReportsPage />; // ✅ FIXED
      default:
        return <OperatorDashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">

      {/* HEADER */}
      <header className="h-16 bg-gradient-to-r from-orange-600 to-orange-500 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X /> : <Menu />}
          </button>
          <h1 className="text-white font-bold">Digital Ration Shop — PDS</h1>
        </div>

        <div className="flex items-center gap-3 text-white">
          {isAdmin ? <ShieldCheck /> : <Store />}
          <span>{user?.fullName}</span>
          <Button onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-1" /> Logout
          </Button>
        </div>
      </header>

      <div className="flex flex-1">

        {/* SIDEBAR */}
        <aside className={`w-64 bg-orange-50 border-r ${sidebarOpen ? "block" : "hidden"} lg:block`}>
          <div className="p-4 space-y-2">
            {navItems.map(item => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full text-left p-2 rounded ${
                  location.pathname === item.path ? "bg-orange-200" : ""
                }`}
              >
                <item.icon className="inline mr-2" />
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        {/* MAIN */}
        <main className="flex-1 p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;