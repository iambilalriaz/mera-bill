/**
 * Pakistani electricity distribution companies. Plain data with no adapter imports,
 * so client components can use it without pulling in the server-side parser.
 */
export const DISCOS = [
  { code: "mepco", label: "MEPCO", region: "Multan" },
  { code: "lesco", label: "LESCO", region: "Lahore" },
  { code: "fesco", label: "FESCO", region: "Faisalabad" },
  { code: "gepco", label: "GEPCO", region: "Gujranwala" },
  { code: "iesco", label: "IESCO", region: "Islamabad" },
  { code: "pesco", label: "PESCO", region: "Peshawar" },
  { code: "hesco", label: "HESCO", region: "Hyderabad" },
  { code: "sepco", label: "SEPCO", region: "Sukkur" },
  { code: "qesco", label: "QESCO", region: "Quetta" },
  { code: "tesco", label: "TESCO", region: "Tribal Areas" },
];

export function discoLabel(code: string): string {
  return DISCOS.find((disco) => disco.code === code)?.label ?? code.toUpperCase();
}
