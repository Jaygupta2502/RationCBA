import React, { createContext, useContext, useState, ReactNode } from "react";
import { User } from "@/types";

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string, role: "admin" | "shop_operator") => boolean;
  logout: () => void;
  register: (data: any) => boolean;
  registrationSuccess: boolean;
  setRegistrationSuccess: (v: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const login = (username: string, _password: string, role: "admin" | "shop_operator") => {
    // Mock login - accepts any credentials
    setUser({ username, role, fullName: username });
    return true;
  };

  const logout = () => setUser(null);

  const register = (_data: any) => {
    setRegistrationSuccess(true);
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, registrationSuccess, setRegistrationSuccess }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
