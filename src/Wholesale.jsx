import { useState } from "react";
import {
  ArrowRight,
  Boxes,
  Check,
  ChevronRight,
  Download,
  Mail,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
  CalendarDays,
  Info,
} from "lucide-react";
import { catalog, findCrop, lines, money, today } from "./model";
import { photo } from "./farm";

export const blankQuote = {
  items: {},
  date: "",
  weeks: 1,
  note: "",
  business: "",
};
export function bulkStats(draft) {
  const rows = Object.entries(draft.items).map(([id, { qty, size }]) => {
    const crop = findCrop(id);
    return {
      id,
      name: crop.name,
      pack: crop.pack,
      size,
      qty,
      units: qty * size,
      subtotal: qty * size * crop.price,
    };
  });
  const packs = rows.reduce((n, r) => n + r.units, 0);
  const gross = rows.reduce((n, r) => n + r.subtotal, 0);
  const rate = packs >= 25 ? 10 : packs >= 10 ? 5 : 0;
  const net = Math.round(gross * (100 - rate)) / 100;
  return {
    rows,
    packs,
    gross,
    rate,
    net,
    value: Math.round(net * draft.weeks * 100) / 100,
  };
}
export function seasonWarning(items, date, weeks = 1) {
  if (!date) return null;
  const outside = items.filter((c) =>
    Array.from({ length: weeks }, (_, i) => {
      const d = new Date(date + "T12:00:00");
      d.setDate(d.getDate() + 7 * i);
      return !c.available(d.getMonth() + 1);
    }).some(Boolean),
  );
  return outside.length ? (
    <aside className="caution">
      <Info size={17} />
      <span>
        Outside the typical season for {outside.map((c) => c.name).join(", ")}.
        Confirm availability with the farm before planning pickup.
      </span>
    </aside>
  ) : null;
}
function schedule(quote) {
  return (
    (quote.weeks === 1 ? "One pickup" : "Weekly × " + quote.weeks) +
    " · " +
    (quote.date || "Flexible date")
  );
}
function breakdown(quote) {
  return quote.rows
    .map((r) => r.name + " — " + r.units + " × " + r.pack)
    .join("\n");
}
export function QuoteRecord({ q, s }) {
  const text = [
    "Kozicki Produce | Wholesale estimate " + q.id,
    "Demo only · No order or reservation",
    q.business,
    schedule(q),
    breakdown(q),
    "Estimated per pickup: CAD " + money(q.net),
    "Volume discount included: " + q.rate + "%",
    "Estimated total: CAD " + money(q.value),
    q.note,
  ]
    .filter(Boolean)
    .join("\n");
  const letter = [
    "Hello Joe,",
    "Could you confirm availability, pack sizes and wholesale pricing for this request?",
    q.business,
    schedule(q),
    breakdown(q),
    q.note,
    "Thank you",
    s.person.name,
    s.person.email,
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <article className="panel quote-record">
      <div className="between">
        <strong>{q.id}</strong>
        <span className="pill">Draft · Demo</span>
      </div>
      <small>
        {q.business} {schedule(q)}
      </small>
      {q.rows.map((r) => (
        <div key={r.id} className="line">
          <img src={photo(r.id)} alt="" />
          <div className="grow">
            {r.name}
            <small>
              {r.units} × {r.pack} per pickup
            </small>
          </div>
        </div>
      ))}
      {q.note && <p>{q.note}</p>}
      <div className="summary">
        <span>Estimate · CAD</span>
        <strong>{money(q.value)}</strong>
      </div>
      <div className="between mt-3">
        <a
          className="mini"
          download={q.id + ".txt"}
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
        >
          <Download />
          Summary
        </a>
        <button className="mini" onClick={() => s.reuse(q)}>
          <RefreshCw />
          Use again
        </button>
      </div>
      <a
        className="plain"
        href={
          "mailto:joe@kozickiproduce.com?subject=Wholesale%20inquiry&body=" +
          encodeURIComponent(letter)
        }
      >
        <Mail />
        Draft email to the farm
      </a>
      <small>Opens your email app without demo prices.</small>
    </article>
  );
}
function PackRow({ c, item, update }) {
  const [editing, set] = useState(null);
  const { size, qty } = item;
  function change(q) {
    update(q === 0 ? null : { ...item, qty: Math.max(1, Math.min(999, q)) });
  }
  return (
    <div className="pack-row">
      <div className="line">
        <img src={photo(c.id)} alt="" />
        <div className="grow">
          <strong>{c.name}</strong>
          <small>
            {money(c.price)} per {c.pack} · Demo
          </small>
        </div>
        <button aria-label={"Remove " + c.name} onClick={() => update(null)}>
          <Trash2 size={17} />
        </button>
      </div>
      <div className="between">
        <select
          aria-label={c.name + " pack size"}
          value={size}
          onChange={(e) => update({ ...item, size: Number(e.target.value) })}
        >
          <option value={1}>1 × {c.pack}</option>
          <option value={5}>5 × {c.pack}</option>
          <option value={10}>10 × {c.pack}</option>
        </select>
        <div className="quantity">
          <button
            aria-label={"Decrease " + c.name}
            disabled={qty === 1}
            onClick={() => change(qty - 1)}
          >
            <Minus />
          </button>
          <input
            aria-label={c.name + " quantity"}
            inputMode="numeric"
            value={editing ?? qty}
            onChange={(e) => {
              const input = e.target.value.replace(/\D/g, "").slice(0, 3);
              set(input);
              if (+input > 0) change(+input);
            }}
            onBlur={() => set(null)}
          />
          <button
            disabled={qty === 999}
            aria-label={"Increase " + c.name}
            onClick={() => change(qty + 1)}
          >
            <Plus />
          </button>
        </div>
      </div>
      <div className="between pack-sub">
        <span>
          {qty * size} standard {size * qty === 1 ? "pack" : "packs"}
        </span>
        <strong>{money(qty * size * c.price)}</strong>
      </div>
    </div>
  );
}
export function Wholesale({ s }) {
  const { draft, setDraft, stage, setStage } = s;
  const [picking, pick] = useState(false);
  const stats = bulkStats(draft);
  const { packs, rows, gross, rate, net, value } = stats;
  const [term, search] = useState("");
  const update = (patch) => setDraft((old) => ({ ...old, ...patch }));
  function change(id, value) {
    const items = { ...draft.items };
    if (value) items[id] = value;
    else delete items[id];
    if (Object.keys(items).length === 0) setDraft(blankQuote);
    else update({ items });
  }
  function proceed(n) {
    setStage(n);
    pick(false);
    s.top();
  }
  const valid = packs >= 5 && (!draft.date || draft.date >= today());
  const missing = catalog.filter((c) => !draft.items[c.id]);
  const results = missing.filter((c) =>
    c.name.toLowerCase().includes(term.toLowerCase().trim()),
  );
  return (
    <section className="wholesale">
      <div className="between">
        <h1>Wholesale quote</h1>
        <span className="pill">Demo</span>
      </div>
      <div className="steps">
        {["Produce", "Pickup", "Review"].map((name, i) => (
          <button
            disabled={i > stage}
            key={name}
            className={i <= stage ? "done" : ""}
            onClick={() => proceed(i)}
          >
            <i>{i < stage ? <Check size={13} /> : i + 1}</i>
            {name}
          </button>
        ))}
      </div>
      {stage === 0 && (
        <>
          <div className="volume">
            <div className="between">
              <span>
                <Boxes size={18} /> Volume pricing
              </span>
              <strong>{packs} packs</strong>
            </div>
            <div className="meter">
              <div style={{ width: Math.min(100, packs * 4) + "%" }} />
            </div>
            <div className="between">
              <small>5 min.</small>
              <small>10 · 5% off</small>
              <small>25 · 10% off</small>
            </div>
            <p>
              {packs < 5
                ? "Add " +
                  (5 - packs) +
                  " more standard " +
                  (packs === 4 ? "pack" : "packs") +
                  " to reach the minimum."
                : packs >= 25
                  ? "Top tier unlocked · 10% off each pickup."
                  : (packs < 10 ? 10 - packs : 25 - packs) +
                    " more packs for " +
                    (packs < 10 ? "5%" : "10%") +
                    " off."}
            </p>
          </div>
          {lines(s.cart).length > 0 &&
            lines(s.cart).some((c) => !draft.items[c.id]) && (
              <button
                className="plain"
                onClick={() => {
                  const items = { ...draft.items };
                  lines(s.cart).forEach(
                    (c) => (items[c.id] ??= { qty: c.q, size: 1 }),
                  );
                  if (Object.keys(items).length === 0) setDraft(blankQuote);
                  else update({ items });
                }}
              >
                Import missing crops from basket <Plus />
              </button>
            )}
          {rows.length > 0 && (
            <div className="panel">
              {rows.map((r) => (
                <PackRow
                  key={r.id}
                  c={findCrop(r.id)}
                  item={draft.items[r.id]}
                  update={(v) => change(r.id, v)}
                />
              ))}
            </div>
          )}
          {missing.length > 0 && (
            <>
              {rows.length > 0 && (
                <button className="add-line" onClick={() => pick(!picking)}>
                  {picking ? (
                    "Close crop picker"
                  ) : (
                    <>
                      <Plus size={17} />
                      Add another crop
                    </>
                  )}
                </button>
              )}
              {(!rows.length || picking) && (
                <>
                  <h3>Choose produce</h3>
                  <input
                    className="search w-full my-3"
                    type="search"
                    placeholder="Find a crop"
                    aria-label="Find a wholesale crop"
                    value={term}
                    onChange={(e) => search(e.target.value)}
                  />
                  {results.length === 0 && <p>No matching crops.</p>}
                  <div className="panel">
                    {results.map((c) => (
                      <button
                        className="line w-full text-left"
                        key={c.id}
                        onClick={() => {
                          change(c.id, { qty: rows.length ? 1 : 5, size: 1 });
                          pick(false);
                          search("");
                          s.top();
                        }}
                      >
                        <img src={photo(c.id)} alt="" />
                        <span className="grow">
                          <strong>{c.name}</strong>
                          <small>
                            {c.pack} · {money(c.price)}
                          </small>
                        </span>
                        <Plus size={19} />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
      {stage === 1 && (
        <div className="panel field">
          <h3>Pickup preferences</h3>
          <p>Waterford, Ontario · Subject to farm confirmation.</p>
          <label>
            Business name
            <input
              maxLength={64}
              value={draft.business}
              placeholder="Optional"
              onChange={(e) => update({ business: e.target.value })}
            />
          </label>
          <label>
            First pickup
            <input
              type="date"
              min={today()}
              value={draft.date}
              onChange={(e) => update({ date: e.target.value })}
            />
          </label>
          {draft.date && draft.date < today() && (
            <p role="alert">Choose today or a later date.</p>
          )}
          <label>
            Frequency
            <select
              value={draft.weeks}
              onChange={(e) => update({ weeks: +e.target.value })}
            >
              <option value={1}>One pickup</option>
              <option value={4}>Weekly for 4 weeks</option>
              <option value={8}>Weekly for 8 weeks</option>
            </select>
          </label>
          <label>
            Notes
            <textarea
              maxLength={250}
              placeholder="Preferred sizes or packaging"
              value={draft.note}
              onChange={(e) => update({ note: e.target.value })}
            />
          </label>
        </div>
      )}
      {stage === 2 && (
        <div className="panel">
          <h3>{draft.business || "Wholesale buyer"}</h3>
          <p>{schedule(draft)}</p>
          {rows.map((r) => (
            <div className="line" key={r.id}>
              <img src={photo(r.id)} alt="" />
              <div className="grow">
                <strong>{r.name}</strong>
                <small>
                  {r.units} × {r.pack}
                </small>
              </div>
              {money(r.subtotal)}
            </div>
          ))}
          {draft.note && <p>{draft.note}</p>}
        </div>
      )}
      {stage > 0 &&
        seasonWarning(
          rows.map((r) => findCrop(r.id)),
          draft.date,
          draft.weeks,
        )}
      {rows.length > 0 && (
        <section className="panel totals">
          <div className="between">
            Per pickup <span>{money(gross)}</span>
          </div>
          <div className="between">
            Volume savings ({rate}%)<span>−{money(gross - net)}</span>
          </div>
          {draft.weeks > 1 && (
            <div className="between">
              {draft.weeks} weekly pickups <span>{money(net)} each</span>
            </div>
          )}
          <div className="summary">
            <span>Estimate · CAD</span>
            <strong>{money(value)}</strong>
          </div>
          <button
            className="cta wide"
            disabled={stage === 0 ? packs < 5 : !valid}
            onClick={() =>
              stage < 2 ? proceed(stage + 1) : s.saveQuote(stats)
            }
          >
            {["Plan pickup", "Review quote", "Save demo quote"][stage]}
            <ArrowRight />
          </button>
        </section>
      )}
      <p className="hint">
        Sample packs, prices and discounts for preview only. Saving a draft
        won’t send a request or reserve produce.
      </p>
    </section>
  );
}
