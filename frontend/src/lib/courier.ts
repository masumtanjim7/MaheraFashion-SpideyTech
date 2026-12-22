import type { CourierProvider, Order } from "@/types";

export const COURIER_LABELS: Record<CourierProvider, string> = {
  "": "Not Assigned",
  steadfast: "Steadfast Courier",
  pathao: "Pathao Courier",
  sundarban: "Sundarban Courier",
  redx: "RedX Courier",
  own: "Own Delivery Rider",
};

export const COURIER_OPTIONS: { value: CourierProvider; label: string }[] = [
  { value: "", label: "Select Courier" },
  { value: "steadfast", label: "Steadfast Courier" },
  { value: "pathao", label: "Pathao Courier" },
  { value: "sundarban", label: "Sundarban Courier" },
  { value: "redx", label: "RedX Courier" },
  { value: "own", label: "Own Delivery Rider" },
];

export const codCollectAmount = (order: Order) =>
  order.paymentStatus === "paid" ? 0 : order.total;

export const fullAddressString = (addr: Order["shippingAddress"]) =>
  [addr.addressLine, addr.area, addr.district, addr.division].filter(Boolean).join(", ");

export const formatCourierDispatchText = (order: Order) => {
  const provider = COURIER_LABELS[order.courier?.provider || ""] || "Courier";
  const cod = codCollectAmount(order);
  const itemsText = order.items
    .map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.quantity}`)
    .join(", ");

  return [
    `Courier: ${provider}`,
    `Invoice: ${order.orderNumber}`,
    `Name: ${order.shippingAddress.fullName}`,
    `Phone: ${order.shippingAddress.phone}`,
    `Address: ${fullAddressString(order.shippingAddress)}`,
    `COD Amount: ${cod} BDT${cod === 0 ? " (PREPAID)" : ""}`,
    `Items: ${itemsText}`,
    order.courier?.consignmentId ? `Consignment ID: ${order.courier.consignmentId}` : "",
    order.note ? `Note: ${order.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
};

const csvEscape = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/**
 * Generates a Steadfast / Pathao / Sundarban compatible CSV file for bulk courier booking.
 */
export const downloadCourierCsv = (orders: Order[], filename = "mahera-courier-dispatch.csv") => {
  const headers = ["Invoice", "Name", "Phone", "Address", "District", "Amount_COD", "Courier", "Consignment_ID", "Items", "Note"];
  const rows = orders.map((o) => [
    o.orderNumber,
    o.shippingAddress.fullName,
    o.shippingAddress.phone,
    fullAddressString(o.shippingAddress),
    o.shippingAddress.district || "",
    codCollectAmount(o),
    COURIER_LABELS[o.courier?.provider || ""],
    o.courier?.consignmentId || "",
    o.items.map((i) => `${i.name} x${i.quantity}`).join(" | "),
    o.courier?.note || o.note || "",
  ]);

  const csv = [headers, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
