import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, UserPlus, ShieldCheck, Store, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "shop_operator">("admin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, registrationSuccess, setRegistrationSuccess } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!username || !password) {
    toast({
      title: "Validation Error",
      description: "Please fill all fields",
      variant: "destructive"
    });
    return;
  }

  setLoading(true);

  try {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username,
        password,
        role
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.msg || "Login failed");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);

    login(username, password, role);

    toast({
      title: "Success",
      description: "Login successful"
    });

    navigate("/dashboard");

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 gradient-primary opacity-[0.03]" />
      <div className="w-full max-w-md animate-scale-in relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-4" style={{ boxShadow: "var(--shadow-3d-heavy)" }}>
            <ShieldCheck className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">Digital Ration Shop</h1>
          <p className="text-muted-foreground text-sm mt-1">Public Distribution System — India</p>
        </div>

        {registrationSuccess && (
          <div className="mb-4 p-3 rounded-lg bg-success/10 border border-success/30 text-success text-sm text-center animate-fade-in" onClick={() => setRegistrationSuccess(false)}>
            ✓ Registration successful! Please login with your credentials.
          </div>
        )}

        <div className="card-3d-static p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="role" className="text-sm font-medium">Login As</Label>
              <Select value={role} onValueChange={(v: "admin" | "shop_operator") => setRole(v)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Admin</span>
                  </SelectItem>
                  <SelectItem value="shop_operator">
                    <span className="flex items-center gap-2"><Store className="w-4 h-4" /> Shop Operator</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">Username</Label>
              <Input id="username" placeholder="Enter username" value={username} onChange={e => setUsername(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="Enter password" value={password} onChange={e => setPassword(e.target.value)} />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full gradient-primary text-primary-foreground hover:opacity-90 transition-opacity" disabled={loading}>
              {loading ? <span className="animate-spin mr-2">⏳</span> : <LogIn className="w-4 h-4 mr-2" />}
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {role === "shop_operator" && (
            <div className="mt-5 pt-5 border-t border-border text-center animate-fade-in">
              <p className="text-sm text-muted-foreground mb-2">New Shop Operator?</p>
              <Button variant="outline" className="w-full" onClick={() => navigate("/register")}>
                <UserPlus className="w-4 h-4 mr-2" /> New Registration
              </Button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Government of India — Ministry of Consumer Affairs, Food & Public Distribution
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
