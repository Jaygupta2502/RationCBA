import React, { createContext, useContext, ReactNode } from "react";
import { useAppData } from "@/hooks/useAppData";

type AppDataType = ReturnType<typeof useAppData>;

const DataContext = createContext<AppDataType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const data = useAppData();
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
};
