import { crops } from "./farm";
import { useEffect, useState } from "react";
export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);
// Ontario planning windows. Pack sizes and CAD prices are examples for the prototype.
const data = {
  5: [7, 10, 18, "10 lb case", "Sauces & canning"],
  8: [7, 10, 9, "12 ears", "Grilling"],
  10: [6, 10, 28, "6 pints", "Desserts"],
  14: [7, 10, 22, "5 lb case", "Roasting"],
  12: [7, 10, 20, "10 lb case", "Salads"],
  18: [7, 10, 17, "5 lb case", "Stuffing"],
  29: [7, 10, 24, "5 lb case", "Preserving"],
  13: [6, 10, 16, "5 lb case", "Steaming"],
  7: [6, 10, 17, "5 lb case", "Pickling"],
  11: [7, 10, 14, "10 lb case", "Grilling"],
  20: [9, 10, 6, "1 pumpkin", "Autumn displays"],
  15: [9, 1, 19, "10 lb case", "Soups & stews"],
};
export const catalog = crops.map((c) => {
  const [start, end, price, pack, use] = data[c.id];
  return {
    ...c,
    price,
    pack,
    use,
    start,
    end,
    season: months[start - 1] + " – " + months[end - 1],
    available: (m) =>
      !m || (end >= start ? m >= start && m <= end : m >= start || m <= end),
  };
});
export const findCrop = (id) => catalog.find((c) => c.id === Number(id));
export const lines = (cart) =>
  Object.entries(cart)
    .filter(([id, q]) => findCrop(id) && q > 0)
    .map(([id, q]) => ({ ...findCrop(id), q }));
export const total = (cart) =>
  lines(cart).reduce((sum, c) => sum + c.price * c.q, 0);
export const money = (n) =>
  "$" + n.toLocaleString("en-CA", { minimumFractionDigits: 2 });
export function useLocal(key, fallback) {
  const [state, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("kozicki-" + key)) ?? fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("kozicki-" + key, JSON.stringify(state));
    } catch {}
  }, [state, key]);
  return [state, set];
}
export function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function inquiry(cart, date, note, person, slot) {
  const message = [
    "Hello Joe,",
    "Could you confirm availability, pack sizes and pricing for these quantities?",
    lines(cart)
      .map((c) => c.q + " × " + c.name + " (" + c.pack + ")")
      .join("\n"),
    date && "Preferred pickup date: " + date,
    date &&
      slot &&
      "Preferred pickup window: " + slot + " (Waterford local time)",
    note,
    "Thank you" + (person.name ? ",\n" + person.name : ""),
    person.business,
    person.email,
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    "mailto:joe@kozickiproduce.com?subject=Produce%20inquiry&body=" +
    encodeURIComponent(message)
  );
}
