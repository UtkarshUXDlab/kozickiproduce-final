import { useState } from "react";
import {
  CalendarDays,
  PackageCheck,
  Boxes,
  Check,
  FileDown,
  MapPin,
  Clock,
  ChevronRight,
  XCircle,
} from "lucide-react";
import { lines, total, today } from "./model";
import { address } from "./farm";
import { makeInvoice } from "./invoice";

const times = ["8–10 am", "10 am–12 pm", "1–3 pm", "3–5 pm"];
export function PickupSlots({ s }) {
  return (
    <fieldset className="slot-picker">
      <legend>Pickup window</legend>
      <small>Sample times in Waterford, Ontario</small>
      <div>
        {times.map((t) => (
          <button
            key={t}
            aria-pressed={s.slot === t}
            disabled={!s.date || s.date < today()}
            onClick={() => s.setSlot(s.slot === t ? "" : t)}
          >
            {t}
          </button>
        ))}
      </div>
      <small>
        {!s.date
          ? "Choose a date to preview time slots."
          : s.slot
            ? "Tap again to remove this preference."
            : "Optional · subject to confirmation"}
      </small>
    </fieldset>
  );
}
const stages = [
  ["Planned", CalendarDays, "Your pickup plan is saved."],
  ["Packing", Boxes, "The demo order is being packed."],
  ["Ready", PackageCheck, "The demo order is ready for pickup."],
  ["Collected", Check, "Pickup simulation complete."],
];
export function OrderProgress({ order: o, s }) {
  const [open, toggle] = useState(false),
    [busy, setBusy] = useState(false);
  const step = stages.findIndex(([label]) => label === o.status);
  const cancelled = o.status === "Cancelled";
  async function download() {
    setBusy(true);
    try {
      const bytes = await makeInvoice(
        o,
        o.snapshot || lines(o.cart),
        o.amount ?? total(o.cart),
        address,
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.download = o.id + "-demo-invoice.pdf";
      link.href = url;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      s.notify("Could not create the invoice. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="track-buttons">
        <button
          className="mini"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          <Clock />
          {open ? "Hide tracking" : "Track order"}
        </button>
        <button className="mini" onClick={download} disabled={busy}>
          <FileDown />
          {busy ? "Creating…" : "Invoice PDF"}
        </button>
      </div>
      {open && (
        <div className="tracking">
          <div className="label">Pickup simulation</div>
          {cancelled ? (
            <p className="flex gap-2">
              <XCircle size={18} />
              This demo order was cancelled.
            </p>
          ) : (
            <>
              <ol>
                {stages.map(([name, Icon, desc], i) => (
                  <li
                    key={name}
                    className={
                      i < step ? "complete" : i === step ? "current" : ""
                    }
                  >
                    <i>{i < step ? <Check /> : <Icon />}</i>
                    <div>
                      {name}
                      {i === step && <small>{desc}</small>}
                    </div>
                  </li>
                ))}
              </ol>
              {step >= 0 && step < 3 && (
                <button
                  className="cta wide"
                  onClick={() => s.status(o, stages[step + 1][0])}
                >
                  Simulate {["packing", "ready for pickup", "collection"][step]}{" "}
                  <ChevronRight />
                </button>
              )}
            </>
          )}
          <div className="pickup-address">
            <MapPin size={18} />
            <span>
              {address}
              <small>
                {o.date || "Date to be arranged"} · {o.slot || "Flexible time"}
              </small>
            </span>
          </div>
        </div>
      )}
    </>
  );
}
