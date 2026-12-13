import { FilterSlider } from "./FilterSlider";
import { PickupSlots, OrderProgress } from "./Pickup";
import { WatchList } from "./Harvest";
import { QuoteRecord, seasonWarning } from "./Wholesale";
import React, { useState } from "react";
import {
  Check,
  Mail,
  ChevronRight,
  ArrowRight,
  UserRound,
  Tractor,
  Phone,
  CalendarDays,
  Package,
  Bell,
  RotateCcw,
  ClipboardList,
  LogOut,
  Trash2,
} from "lucide-react";
import { lines, total, money, today, inquiry } from "./model";
import { photo, address } from "./farm";

import { Quantity } from "./Quantity";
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
function Summary({ cart, amount }) {
  return (
    <div className="summary">
      <span>
        Demo total <small>CAD</small>
      </span>
      <strong>{money(amount ?? total(cart))}</strong>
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
      {seasonWarning(items, date)}
      {!review && (
        <button className="bulk-link" onClick={() => s.bulk()}>
          <Package size={20} />
          <span>
            Buying in bulk?<small>Import this basket in Wholesale</small>
          </span>
          <ChevronRight size={17} />
        </button>
      )}
      {review ? (
        <>
          <div className="panel">
            <h3>Farm pickup</h3>
            <p>{address}</p>
            <strong>
              {date || "Date to be arranged"}
              {date && s.slot ? " · " + s.slot : ""}
            </strong>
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
                onChange={(e) => {
                  setDate(e.target.value);
                  s.setSlot("");
                }}
              />
            </label>
            <PickupSlots s={s} />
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
              <a
                className="plain"
                href={inquiry(cart, date, note, person, s.slot)}
              >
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
      <h1>Orders & quotes</h1>
      <div className="seg">
        {["Orders", "Quotes"].map((tab) => (
          <button
            key={tab}
            aria-pressed={tab === s.orderTab}
            onClick={() => s.setOrderTab(tab)}
          >
            {tab} ({tab === "Quotes" ? s.quotes.length : s.orders.length})
          </button>
        ))}
      </div>
      {s.orderTab === "Quotes" ? (
        <>
          <button className="cta wide mb-4" onClick={() => s.bulk()}>
            <Package />
            {Object.keys(s.draft.items).length
              ? "Continue quote"
              : "Build a quote"}
          </button>
          {s.quotes.length ? (
            s.quotes.map((q) => <QuoteRecord key={q.id} q={q} s={s} />)
          ) : (
            <div className="panel">
              <h3>Plan your first bulk pickup</h3>
              <p>
                Choose packs, preview volume discounts and save a draft here.
              </p>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="hint">Pickup simulations saved on this device.</p>
          <FilterSlider
            label="Order status"
            options={[
              "All",
              "Planned",
              "Packing",
              "Ready",
              "Collected",
              "Cancelled",
            ]}
            value={filter}
            onChange={set}
          />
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
                {o.slot ? " · " + o.slot : ""}
              </small>
              <OrderProgress order={o} s={s} />
              {(o.snapshot || lines(o.cart)).map((c) => (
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
              <Summary cart={o.cart} amount={o.amount} />
              <div className="between mt-3">
                <button className="mini" onClick={() => s.repeat(o)}>
                  <RotateCcw />
                  Reorder
                </button>
              </div>
              {["Planned", "Packing", "Ready"].includes(o.status) &&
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
      )}
    </>
  );
}
function AccountActions({ endSession }) {
  const dialog = React.useRef(null);
  const [error, setError] = useState("");
  function finish(remove) {
    try {
      endSession(remove);
    } catch {
      setError(
        "Browser storage is unavailable. Check your browser settings and try again.",
      );
    }
  }
  return (
    <div className="account-actions">
      <button className="cta wide" onClick={() => finish(false)}>
        <LogOut /> Log out
      </button>
      <button
        className="cta wide delete-account"
        onClick={() => {
          setError("");
          dialog.current.showModal();
        }}
      >
        <Trash2 /> Delete account
      </button>
      {error && !dialog.current?.open && <p role="alert">{error}</p>}
      <dialog
        ref={dialog}
        className="delete-confirm"
        aria-labelledby="delete-heading"
        aria-describedby="delete-info"
        onClose={() => setError("")}
      >
        <h2 id="delete-heading">Delete account?</h2>
        <p id="delete-info">
          This permanently erases your Kozicki demo profile, saved items,
          basket, orders, quotes and preferences from this browser. This cannot
          be undone.
        </p>
        {error && <p role="alert">{error}</p>}
        <button className="cta wide" onClick={() => dialog.current.close()}>
          Cancel
        </button>
        <button className="cta wide" onClick={() => finish(true)}>
          <Trash2 /> Delete permanently
        </button>
      </dialog>
    </div>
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
          icon={UserRound}
          title="Buyer preferences"
          sub={s.buyer?.label || "Choose a buyer type"}
          onClick={() => go("Preferences")}
        />
        <Row
          icon={Bell}
          title="Notifications"
          sub={s.unread + " unread"}
          onClick={() => go("Alerts")}
        />
        <Row
          icon={CalendarDays}
          title="Harvest guide"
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
        <Row icon={Package} title="Wholesale quote" onClick={() => s.bulk()} />
      </section>
      <p className="hint">
        Logging out keeps your demo profile and activity in this browser.
      </p>
      <AccountActions endSession={s.endSession} />
    </>
  );
}
export function Alerts({ store: s }) {
  const [tab, change] = useState("All");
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
      <div className="seg">
        {["All", "Harvest", "Orders"].map((g) => (
          <button key={g} aria-pressed={tab === g} onClick={() => change(g)}>
            {g}
          </button>
        ))}
      </div>
      {tab !== "Orders" && <WatchList s={s} />}
      {tab === "Orders" && !s.updates.some((a) => a.page === "Orders") && (
        <p>Order and quote updates will appear here.</p>
      )}
      {s.updates.map(
        (a, i) =>
          (tab === "All" ||
            (tab === "Harvest"
              ? a.page === "Calendar"
              : a.page === "Orders")) && (
            <button
              className="panel notice"
              key={i}
              onClick={() => {
                s.setUpdates(
                  s.updates.map((x, j) => (i === j ? { ...x, read: true } : x)),
                );
                if (a.page === "Orders")
                  s.setOrderTab(a.quotes ? "Quotes" : "Orders");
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
          ),
      )}
    </>
  );
}
