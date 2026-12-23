import { createContext } from "react";
import type { SkriningResponse } from "../types/skrining";

export interface ScreeningContextValue { result: SkriningResponse | null; setResult: (result: SkriningResponse | null) => void; }
export const ScreeningContext = createContext<ScreeningContextValue | undefined>(undefined);
