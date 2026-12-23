import { useState, type ReactNode } from "react";
import { ScreeningContext } from "./screeningStore";
import type { SkriningResponse } from "../types/skrining";

export function ScreeningProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<SkriningResponse | null>(null);
  return <ScreeningContext.Provider value={{ result, setResult }}>{children}</ScreeningContext.Provider>;
}
