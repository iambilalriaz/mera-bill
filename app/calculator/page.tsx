import type { Metadata } from "next";
import { CalculatorScreen } from "@/components/calculator/CalculatorScreen";

export const metadata: Metadata = {
  title: "Electricity bill calculator",
  description:
    "Estimate a Pakistani home electricity bill from its units, using the current NEPRA protected and unprotected rates.",
};

export default function CalculatorPage() {
  return <CalculatorScreen />;
}
