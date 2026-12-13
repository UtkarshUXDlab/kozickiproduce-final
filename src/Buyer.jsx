import React, { useState } from "react";
import {
  Check,
  Minus,
  Plus,
  Trash2,
  Mail,
  ChevronRight,
  ArrowRight,
  UserRound,
  Tractor,
  Phone,
  CalendarDays,
  BookOpen,
  Package,
  Bell,
  RotateCcw,
  ClipboardList,
} from "lucide-react";
import { lines, total, money, today, inquiry, months, catalog } from "./model";
import { photo, address } from "./farm";

export function Quantity({ crop, cart, adjust }) {
  const q = cart[crop.id] || 0;
  return (
    <div className="quantity">
      <button
        aria-label={"Decrease " + crop.name}
        onClick={() => adjust(crop.id, q - 1)}
      >
        {q === 1 ? <Trash2 /> : <Minus />}
      </button>
      <strong>{q}</strong>
      <button
        aria-label={"Increase " + crop.name}
        disabled={q >= 99}
        onClick={() => adjust(crop.id, q + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function Row({ icon: Icon, title, sub, onClick }) {
  return (
    <button className="row" onClick={onClick}>
      <i>
        <Icon />
      </i>
      <span>
        {title}
        {sub && <small>{sub}</small>}
      </span>
      <ChevronRight />
    </button>
  );
}
export function Demo() {
  return (
    <p className="hint">
      Demo prices in CAD. Confirm pack sizes, availability and pricing with the
      farm.
    </p>
  );
}
function Summary({ cart }) {
  return (
    <div className="summary">
      <span>
        Demo total <small>CAD</small>
      </span>
      <strong>{money(total(cart))}</strong>
    </div>
  );
}
export function Basket({ store: s, review }) {
  const { cart, adjust, go, date, setDate, note, setNote, person, place } = s;
  const items = lines(cart);
  if (!items.length)
    return s.empty(
      "Your basket is empty",
      "Choose a crop to start a pickup plan or request prices.",
    );
  return (
    <>
      <h1>{review ? "Review pickup" : "Your basket"}</h1>
      <div className="panel">
        {items.map((c) => (
          <div key={c.id} className="line">
            <img src={photo(c.id)} alt="" />
            <div className="grow">
              <strong>{c.name}</strong>
              <small>
                {review ? c.q + " × " : ""}
                {c.pack} · {money(c.price)}
              </small>
              {!review && <Quantity crop={c} cart={cart} adjust={adjust} />}
            </div>
            <strong>{money(c.q * c.price)}</strong>
          </div>
        ))}
        <Summary cart={cart} />
      </div>
      <Demo />
      {review ? (
        <>
          <div className="panel">
            <h3>Farm pickup</h3>
            <p>{address}</p>
            <strong>{date || "Date to be arranged"}</strong>
            {note && <p className="whitespace-pre-wrap">{note}</p>}
            <small>
              {person.name || "Guest buyer"} {person.business}
            </small>
          </div>
          <p className="hint">
            This simulation stays on your device. No payment, reservation or
            message will be sent.
          </p>
          <button className="cta wide" onClick={place}>
            Place demo order <Check />
          </button>
          <button className="plain" onClick={() => go("Basket")}>
            Edit basket
          </button>
        </>
      ) : (
        <>
          <div className="panel field">
            <label>
              Preferred pickup date
              <input
                type="date"
                min={today()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Notes for the farm
              <textarea
                maxLength={250}
                rows={2}
                placeholder="Sizes, ripeness or packing preferences"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
          </div>
          {date && date < today() ? (
            <p role="alert">Choose today or a future date.</p>
          ) : (
            <>
              <button className="cta wide" onClick={() => go("Review")}>
                Review demo order <ArrowRight />
              </button>
              <a className="plain" href={inquiry(cart, date, note, person)}>
                <Mail /> Draft a real price inquiry
              </a>
              <small className="block text-center">
                Opens your email app for review.
              </small>
            </>
          )}
        </>
      )}
    </>
  );
}
export function Orders({ store: s }) {
  const [filter, set] = useState("All");
  const [confirm, ask] = useState(null);
  const filtered = s.orders.filter(
    (o) => filter === "All" || o.status === filter,
  );
  return (
    <>
      <h1>My orders</h1>
      <p className="hint">Pickup simulations saved on this device.</p>
      <div className="chips">
        {["All", "Planned", "Collected", "Cancelled"].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
            {f}
          </button>
        ))}
      </div>
      {!filtered.length &&
        s.empty(
          "No " +
            (filter === "All" ? "" : filter.toLowerCase() + " ") +
            "orders",
          "Plan a pickup from the produce catalog.",
        )}
      {filtered.map((o) => (
        <article key={o.id} className="panel order">
          <div className="between">
            <strong>{o.id}</strong>
            <span className="pill">{o.status}</span>
          </div>
          <small>
            Demo · {o.created} · Pickup {o.date || "to be arranged"}
          </small>
          {lines(o.cart).map((c) => (
            <div key={c.id} className="line">
              <img src={photo(c.id)} alt="" />
              <div className="grow">
                {c.name}
                <small>
                  {c.q} × {c.pack}
                </small>
              </div>
              {money(c.price * c.q)}
            </div>
          ))}
          {o.note && <p className="hint">{o.note}</p>}
          <Summary cart={o.cart} />
          <div className="between mt-3">
            <button className="mini" onClick={() => s.repeat(o)}>
              <RotateCcw />
              Reorder
            </button>
            {o.status === "Planned" && (
              <button className="mini" onClick={() => s.status(o, "Collected")}>
                <Check />
                Mark collected
              </button>
            )}
          </div>
          {o.status === "Planned" &&
            (confirm === o.id ? (
              <div className="between mt-3">
                <button className="mini" onClick={() => ask(null)}>
                  Keep order
                </button>
                <button
                  className="danger"
                  onClick={() => {
                    s.status(o, "Cancelled");
                    ask(null);
                  }}
                >
                  Confirm cancellation
                </button>
              </div>
            ) : (
              <button className="danger mt-4" onClick={() => ask(o.id)}>
                Cancel demo order
              </button>
            ))}
        </article>
      ))}
    </>
  );
}
export function Profile({ store: s }) {
  const [draft, edit] = useState(null);
  const { person: p, go } = s;
  if (draft)
    return (
      <form
        className="field"
        onSubmit={(e) => {
          e.preventDefault();
          s.setPerson(draft);
          edit(null);
          s.notify("Profile saved");
        }}
      >
        <h1>Edit profile</h1>
        <p className="hint">
          Saved on this device and included in email drafts.
        </p>
        {["name", "business", "email"].map((k) => (
          <label key={k}>
            {k === "name"
              ? "Full name"
              : k === "business"
                ? "Business name"
                : "Email"}
            <input
              value={draft[k] || ""}
              maxLength={70}
              type={k === "email" ? "email" : "text"}
              onChange={(e) => edit({ ...draft, [k]: e.target.value })}
            />
          </label>
        ))}
        <button className="cta wide">Save profile</button>
        <button type="button" className="plain" onClick={() => edit(null)}>
          Cancel
        </button>
      </form>
    );
  return (
    <>
      <h1>My profile</h1>
      <div className="panel">
        <div className="line">
          <i className="avatar">
            <UserRound />
          </i>
          <div className="grow">
            <h3>{p.name || "Guest buyer"}</h3>
            <small>{p.business || "Local profile"}</small>
            <small>{p.email}</small>
          </div>
          <button className="mini" onClick={() => edit(p)}>
            Edit
          </button>
        </div>
        <div className="stats">
          {[
            [
              "Saved",
              new Set([...s.saved, ...s.lists.flatMap((l) => l.ids)]).size,
            ],
            ["Orders", s.orders.length],
            ["Basket", lines(s.cart).reduce((sum, c) => sum + c.q, 0)],
          ].map(([name, n]) => (
            <button key={name} onClick={() => go(name)}>
              <strong>{n}</strong>
              {name}
            </button>
          ))}
        </div>
      </div>
      <section className="panel">
        <Row
          icon={Bell}
          title="Notifications"
          sub={s.unread + " unread"}
          onClick={() => go("Alerts")}
        />
        <Row
          icon={CalendarDays}
          title="Seasonal guide"
          onClick={() => go("Calendar")}
        />
        <Row
          icon={Tractor}
          title="Our family farm"
          onClick={() => go("Our Farm")}
        />
        <Row
          icon={Phone}
          title="Contact & directions"
          onClick={() => go("Contact")}
        />
        <Row icon={BookOpen} title="Replay app tour" onClick={s.tour} />
      </section>
      <p className="hint">
        This preview stores your activity in this browser. No account or payment
        details are required.
      </p>
    </>
  );
}
export function Calendar({ store: s }) {
  const { calendarMonth: month, setCalendarMonth: set } = s;
  const available = catalog.filter((c) => c.available(month));
  return (
    <>
      <h1>Seasonal guide</h1>
      <p className="hint">
        Typical Ontario availability. Weather and varieties can shift these
        dates. Ask Kozicki about current stock.
      </p>
      <div className="months">
        {months.map((m, i) => (
          <button
            key={m}
            aria-pressed={month === i + 1}
            onClick={() => set(i + 1)}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="heading">
        <h2>{months[month - 1]} picks</h2>
        <span>
          {available.length} {available.length === 1 ? "crop" : "crops"}
        </span>
      </div>
      {available.length ? (
        s.cards(available)
      ) : (
        <div className="panel">
          No listed crops for this month. Try July or September.
        </div>
      )}
      <a
        className="plain"
        href="https://www.ontario.ca/foodland/page/availability-guide"
        target="_blank"
        rel="noreferrer"
      >
        Foodland Ontario guide <ArrowRight />
      </a>
    </>
  );
}
export function Alerts({ store: s }) {
  return (
    <>
      <div className="between">
        <h1>Notifications</h1>
        {s.unread > 0 && (
          <button
            className="mini"
            onClick={() =>
              s.setUpdates(s.updates.map((a) => ({ ...a, read: true })))
            }
          >
            Read all
          </button>
        )}
      </div>
      <p className="hint">
        Planning tips and demo order updates on this device.
      </p>
      {s.updates.map((a, i) => (
        <button
          className="panel notice"
          key={i}
          onClick={() => {
            s.setUpdates(
              s.updates.map((x, j) => (i === j ? { ...x, read: true } : x)),
            );
            s.go(a.page);
          }}
        >
          <i>
            {a.page === "Orders" ? (
              <Package />
            ) : a.page === "Calendar" ? (
              <CalendarDays />
            ) : (
              <ClipboardList />
            )}
          </i>
          <div className="grow">
            <strong>{a.title}</strong>
            {!a.read && <span className="dot" />}
            <small>{a.body}</small>
          </div>
          <ChevronRight />
        </button>
      ))}
    </>
  );
}
