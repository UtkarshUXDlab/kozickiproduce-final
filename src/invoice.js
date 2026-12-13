import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function makeInvoice(o, items, amount, address) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const pine = rgb(0.06, 0.24, 0.18),
    gold = rgb(1, 0.82, 0.42),
    muted = rgb(0.29, 0.38, 0.33),
    white = rgb(1, 1, 1);
  function text(
    value,
    x,
    y,
    size = 11,
    font = regular,
    color = pine,
    right = false,
  ) {
    const safe = String(value)
      .normalize("NFKD")
      .replace(/[–—]/g, "-")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\x20-\x7e]/g, "?");
    page.drawText(safe, {
      x: right ? x - font.widthOfTextAtSize(safe, size) : x,
      y,
      font,
      size,
      color,
    });
  }
  function line(y) {
    page.drawLine({
      start: { x: 40, y },
      end: { x: 572, y },
      thickness: 0.65,
      color: rgb(0.83, 0.87, 0.83),
    });
  }
  const cash = (n) => "$" + n.toFixed(2);
  doc.setTitle("Kozicki Produce - Sample invoice " + o.id);
  page.drawRectangle({ x: 0, y: 681, width: 612, height: 111, color: pine });
  text("KOZICKI PRODUCE", 40, 745, 21, bold, white);
  text(address, 40, 717, 10, regular, white);
  text("SAMPLE INVOICE", 572, 746, 14, bold, gold, true);
  text(o.id, 572, 717, 12, bold, white, true);
  text("DEMO ONLY  /  NO PAYMENT DUE", 40, 651, 11, bold);
  text("Order date: " + o.created, 572, 651, 11, regular, muted, true);
  text(
    "Pickup: " + (o.date || "To be arranged") + "   " + (o.slot || ""),
    40,
    622,
  );
  text("Status: " + o.status, 572, 622, 11, regular, muted, true);
  line(600);
  for (const [label, x] of [
    ["CROP", 40],
    ["PACK", 224],
    ["QTY", 372],
    ["UNIT PRICE", 472],
    ["TOTAL", 572],
  ])
    text(label, x, 579, 10, bold, muted, x >= 372);
  let y = 550;
  for (const c of items) {
    text(c.name, 40, y, 11, bold);
    text(c.pack, 224, y);
    text(c.q, 372, y, 11, regular, pine, true);
    text(cash(c.price), 472, y, 11, regular, pine, true);
    text(cash(c.price * c.q), 572, y, 11, bold, pine, true);
    line(y - 11);
    y -= 30;
  }
  text("Demo total (CAD)", 40, y - 15, 14, bold);
  text(cash(amount), 572, y - 15, 17, bold, pine, true);
  line(81);
  text(
    "For demonstration only. This document does not confirm a purchase or reserve produce.",
    40,
    57,
    10,
    regular,
    muted,
  );
  return doc.save();
}
