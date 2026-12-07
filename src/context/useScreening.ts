import { useContext } from "react";
import { ScreeningContext } from "./screeningStore";

export function useScreening() {
  const context = useContext(ScreeningContext);
  if (!context) throw new Error("useScreening harus digunakan di dalam ScreeningProvider.");
  return context;
}
