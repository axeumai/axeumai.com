/**
 * RECEIPTS SHOWN ON THE HOME PAGE.
 *
 * `REAL_RECEIPT` is a sealed production receipt anyone can check. Never invent or edit it.
 * `ILLUSTRATIVE` entries show what the board looks like in use. They are not production
 * receipts: every place they appear must carry the word "Illustrative", and they carry no
 * receipt ID, so nobody can mistake one for a real entry. They name no customer.
 */
export const REAL_RECEIPT = {
  id: "RCP-mt05uoxo-6340c2af44b9f5ed",
  url: "https://verify.axeumai.com/RCP-mt05uoxo-6340c2af44b9f5ed",
} as const;

export type LeafState = "completed" | "partial" | "adverse" | "absence";

export type BoardEntry = { action: string; by: string; state: LeafState };

export const ILLUSTRATIVE: BoardEntry[] = [
  { action: "Key card read, door released", by: "Card reader", state: "completed" },
  { action: "Infusion pump started", by: "Equipment", state: "completed" },
  { action: "Agreement signed", by: "Person", state: "completed" },
  { action: "Shipment received, 3 of 4 pallets", by: "Dock sensor", state: "partial" },
  { action: "Payment released", by: "AI agent", state: "completed" },
  { action: "Cold-chain reading taken", by: "Sensor", state: "completed" },
  { action: "Second approval required", by: "Person", state: "absence" },
  { action: "Weld cycle finished", by: "Robot arm", state: "completed" },
  { action: "Filing submitted, returned", by: "AI agent", state: "adverse" },
  { action: "Specimen collected", by: "Person", state: "completed" },
  { action: "Generator test run", by: "Equipment", state: "completed" },
  { action: "Records access granted", by: "Card reader", state: "completed" },
  { action: "Invoice matched to order", by: "AI agent", state: "completed" },
  { action: "Elevator inspection logged", by: "Person", state: "partial" },
];

export const STATE: Record<LeafState, { label: string; tile: string }> = {
  completed: { label: "Completed", tile: "bg-leaf-completed" },
  partial: { label: "Partial", tile: "bg-leaf-partial" },
  adverse: { label: "Adverse", tile: "bg-leaf-adverse" },
  absence: { label: "Never fired", tile: "bg-leaf-absence" },
};
