import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const RegisterPage = () => {
  const [form, setForm] = useState({ fullName: "", licenseNumber: "", mobile: "", email: "", shopAddress: "", username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const { fullName, licenseNumber, mobile, username, password } = form;

  if (!fullName || !licenseNumber || !mobile || !username || !password) {
    toast({
      title: "Validation Error",
      description: "Please fill all required fields",
      variant: "destructive"
    });
    return;
  }

  if (mobile.length !== 10) {
    toast({
      title: "Validation Error",
      description: "Mobile number must be 10 digits",
      variant: "destructive"
    });
    return;
  }

  setLoading(true);

  try {
    const res = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: form.username,
        password: form.password,
        role: "shop_operator"
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.msg || "Registration failed");
    }

    toast({
      title: "Success",
      description: "Registration successful"
    });

    navigate("/");

  } catch (error: any) {
    toast({
      title: "Error",
      description: error.message,
      variant: "destructive"
    });
  } finally {
    setLoading(false);
  }
};

  const fields = [
    { key: "fullName", label: "Full Name *", placeholder: "Enter full name", type: "text" },
    { key: "licenseNumber", label: "Shop License Number *", placeholder: "e.g. LIC-2024-001", type: "text" },
    { key: "mobile", label: "Mobile Number *", placeholder: "10-digit mobile number", type: "tel" },
    { key: "email", label: "Email", placeholder: "email@example.com", type: "email" },
    { key: "shopAddress", label: "Shop Address", placeholder: "Full shop address", type: "text" },
    { key: "username", label: "Username *", placeholder: "Choose a username", type: "text" },
    { key: "password", label: "Password *", placeholder: "Choose a password", type: "password" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 gradient-primary opacity-[0.03]" />
      <div className="w-full max-w-lg animate-scale-in relative">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-display font-bold text-foreground">Shop Operator Registration</h1>
          <p className="text-muted-foreground text-sm mt-1">Create your account to manage your ration shop</p>
        </div>

        <div className="card-3d-static p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(f => (
              <div key={f.key} className="space-y-1.5">
                <Label className="text-sm font-medium">{f.label}</Label>
                <Input
                  type={f.type}
                  placeholder={f.placeholder}
                  value={(form as any)[f.key]}
                  onChange={e => update(f.key, e.target.value)}
                  maxLength={f.key === "mobile" ? 10 : undefined}
                />
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => navigate("/")}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
              </Button>
              <Button type="submit" className="flex-1 gradient-primary text-primary-foreground hover:opacity-90" disabled={loading}>
                {loading ? "Registering..." : <><UserPlus className="w-4 h-4 mr-2" /> Register</>}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
