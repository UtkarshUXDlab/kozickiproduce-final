import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChefHat,
  Store,
  Truck,
  Factory,
  ShoppingBasket,
  X,
  MapPin,
  BookOpen,
  Sprout,
  ScanLine,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { photo } from "./farm";
import { findCrop, months } from "./model";

export const buyers = [
  {
    id: "home",
    label: "Individual shopper",
    copy: "Fresh picks for the kitchen",
    icon: ShoppingBasket,
    title: "For your kitchen",
    ids: [10, 8, 5, 11],
  },
  {
    id: "restaurant",
    label: "Restaurant",
    copy: "Menu planning and weekly pickups",
    icon: ChefHat,
    title: "For your menu",
    ids: [5, 29, 11, 13],
  },
  {
    id: "retail",
    label: "Grocery retailer",
    copy: "Seasonal displays and restocking",
    icon: Store,
    title: "For your produce aisle",
    ids: [10, 14, 8, 12],
  },
  {
    id: "wholesale",
    label: "Wholesale distributor",
    copy: "Bulk packs and volume estimates",
    icon: Truck,
    title: "For bulk supply",
    ids: [8, 18, 20, 13],
  },
  {
    id: "processor",
    label: "Food processor",
    copy: "Preserving, sauces and processing",
    icon: Factory,
    title: "For processing",
    ids: [5, 29, 7, 15],
  },
];
export function BuyerPicker({ buyer, onDone, brand }) {
  const [selected, select] = useState(buyer?.id || "home");
  return (
    <section className="buyer-picker">
      {brand && (
        <header>
          <div className="wrap flex items-center justify-between">
            {brand}
            <button onClick={() => onDone("guest")}>Skip</button>
          </div>
        </header>
      )}
      <div className="picker-inner">
        <div className="label">Your preferences</div>
        <h1>Who are you buying for?</h1>
        <p>
          Choose a profile for tailored crop suggestions. You can change it
          anytime in Profile.
        </p>
        <div role="group" aria-label="Buyer type">
          {buyers.map(({ id, icon: Icon, label, copy }) => (
            <button
              key={id}
              aria-pressed={id === selected}
              onClick={() => select(id)}
              className="persona"
            >
              <i>
                <Icon />
              </i>
              <span>
                {label}
                <small>{copy}</small>
              </span>
              <b>{selected === id && <Check size={15} />}</b>
            </button>
          ))}
        </div>
        <button className="cta wide" onClick={() => onDone(selected)}>
          {brand ? "Explore Kozicki" : "Save preferences"} <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function Recommendations({ s }) {
  const b = s.buyer;
  if (!b) return null;
  const Icon = b.icon;
  return (
    <>
      <div className="heading personal">
        <div>
          <div className="label">
            <Icon size={15} />
            {b.label}
          </div>
          <h2>{b.title}</h2>
        </div>
        <button onClick={() => s.go("Preferences")}>Change</button>
      </div>
      {s.cards(b.ids.slice(0, 2).map(findCrop))}
      <button
        className="plain"
        onClick={() => (b.id === "home" ? s.go("Calendar") : s.bulk())}
      >
        {b.id === "home" ? "Plan a week of produce" : "Build a wholesale quote"}
        <ArrowRight />
      </button>
    </>
  );
}

const eras = [
  [
    "1941",
    "An Ontario beginning",
    1,
    "Joseph Kozicki came to Canada from Ukraine. After living in Dugald, Manitoba, he moved to Ontario in 1941. He grew tomatoes and cucumbers for processors and worked in Brantford to support the family.",
  ],
  [
    "1989",
    "Mark and Bonnie",
    31,
    "After working on the farm alongside his brother Mike, Mark took over the operation in 1989. He and Bonnie raised a family while building up the farm and a trucking business.",
  ],
  [
    "2016",
    "The next generation",
    4,
    "After finishing school, a third generation joined the farm in 2016. The family’s account describes fields of Roma and field tomatoes, Bell and Shepherd peppers, pumpkins and sweet corn.",
  ],
  [
    "Today",
    "Waterford, Ontario",
    6,
    "The Kozicki catalog brings together the crops shown on the farm’s website. Ask the family which varieties are being picked this week and which packs are available.",
  ],
];
export function Journey({ s }) {
  const [position, set] = useState(0);
  const [year, title, id, copy] = eras[position];
  return (
    <>
      <div className="label journey-label">
        <BookOpen size={15} />
        The Kozicki family
      </div>
      <h1>Our farming journey</h1>
      <div className="era-buttons">
        {eras.map(([yr], n) => (
          <button key={yr} aria-pressed={position === n} onClick={() => set(n)}>
            {yr}
          </button>
        ))}
      </div>
      <article className="panel era" key={year}>
        <div
          role="img"
          aria-label={id === 31 ? "Bonnie and Mark Kozicki" : title}
          className={id === 31 ? "archive" : ""}
          style={{ backgroundImage: "url(" + photo(id) + ")" }}
        />
        <section>
          <div className="label">{year}</div>
          <h2>{title}</h2>
          <p>{copy}</p>
          <div className="between">
            <button
              className="mini"
              disabled={!position}
              onClick={() => set(position - 1)}
            >
              <ArrowLeft />
              Previous
            </button>
            <button
              className="cta"
              onClick={() =>
                position === 3 ? s.go("Contact") : set(position + 1)
              }
            >
              {position === 3 ? "Contact farm" : eras[position + 1][0]}
              <ArrowRight />
            </button>
          </div>
        </section>
      </article>
      <details className="panel family-album">
        <summary>Family photo album</summary>
        <img
          src={photo(31)}
          alt="Kozicki family album featuring Joseph, Bonnie, Mark and Jon, from the farm website"
        />
      </details>
      <button className="plain" onClick={() => s.go("Contact")}>
        <MapPin />
        Contact & directions
      </button>
    </>
  );
}

export function Trace({ crop: c, close }) {
  const batch =
    "KZ-" +
    c.group.slice(0, 3).toUpperCase() +
    "-26" +
    String(c.start).padStart(2, "0") +
    "-" +
    String(c.id).padStart(2, "0");
  const harvest = months[c.start - 1] + " 12, 2026";
  const packed = months[c.start - 1] + " 13, 2026";
  const data = [
    "Kozicki Produce | SAMPLE ONLY",
    batch,
    c.name,
    "Waterford, ON",
    "Field grown",
    "Harvest: " + harvest,
    "Packed: " + packed,
    c.pack,
  ].join("\n");
  return (
    <section className="trace panel">
      <div className="between">
        <div className="label">
          <ScanLine size={17} />
          Sample batch
        </div>
        <button onClick={close} aria-label="Close batch">
          <X size={19} />
        </button>
      </div>
      <div className="batch-id">
        <QRCodeSVG
          value={data}
          size={118}
          marginSize={3}
          level="M"
          title="Scan to read the sample batch record"
        />
        <div>
          <strong>{batch}</strong>
          <small>Waterford, Ontario</small>
          <small>{c.pack} · Field grown</small>
        </div>
      </div>
      <div className="trace-steps">
        <div>
          <Sprout />
          Harvested<strong>{harvest}</strong>
        </div>
        <div>
          <Check />
          Packed<strong>{packed}</strong>
        </div>
      </div>
      <p>
        Scan the QR code to read this sample record. The dates, growing method
        and lot number are illustrative.
      </p>
    </section>
  );
}
