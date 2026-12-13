import React, { useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Search,
  SlidersHorizontal,
  Heart,
  Scale,
  Check,
  Plus,
  X,
  CalendarDays,
  ShoppingBasket,
  MapPin,
  Share2,
  ChevronRight,
} from "lucide-react";
import { photo, groups } from "./farm";
import { findCrop, months, money, catalog } from "./model";
import { Demo, Quantity } from "./Buyer";
const slides = [
  [
    "hero",
    "Waterford, Ontario",
    "From our fields",
    "to your table.",
    "Meet three generations of growers and explore the produce they grow in Norfolk County.",
  ],
  [
    5,
    "Plan by season",
    "Pick the right",
    "time to buy.",
    "Check typical Ontario growing seasons, compare pack sizes and save your favourite crops.",
  ],
  [
    1,
    "Farm pickup",
    "Build a basket",
    "for your business.",
    "Try a demo pickup order or draft a price inquiry for the farm. You decide when to send it.",
  ],
];
export function Tour({ brand, finish }) {
  const [step, set] = useState(0),
    touch = useRef(0);
  const [id, label, title, second, copy] = slides[step];
  const next = () => (step === 2 ? finish() : set(step + 1));
  return (
    <div
      className="tour"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 65)
          set(Math.max(0, Math.min(2, step - Math.sign(dx))));
      }}
    >
      <div
        className="tour-art"
        style={{
          backgroundImage:
            "linear-gradient(180deg,#092b21d9,transparent 48%,#071f1466),url(" +
            photo(id) +
            ")",
        }}
      >
        <div className="between">
          {brand}
          <button onClick={finish}>
            Skip tour <ChevronRight size={15} />
          </button>
        </div>
        <span>
          <MapPin size={15} />
          {label}
        </span>
      </div>
      <section key={step}>
        <div className="dots">
          {slides.map((a, i) => (
            <button
              key={i}
              aria-label={"Slide " + (i + 1)}
              aria-current={i === step ? "step" : undefined}
              onClick={() => set(i)}
            />
          ))}
        </div>
        <h1>
          {title}
          <br />
          <em>{second}</em>
        </h1>
        <p>{copy}</p>
      </section>
      <footer>
        {step > 0 && (
          <button
            className="mini"
            aria-label="Previous slide"
            onClick={() => set(step - 1)}
          >
            <ArrowLeft />
          </button>
        )}
        <button className="cta wide" onClick={next}>
          {step === 2 ? "Explore Kozicki" : "Next"}
          <ArrowRight />
        </button>
      </footer>
    </div>
  );
}
export function Explore({ store: s }) {
  const { sort, sortBy, filters, open, month, choose, savedOnly, only } = s;
  const { group, setGroup, query, setQuery } = s;
  const items = catalog.filter(
    (c) =>
      (group === "All" || group === c.group) &&
      c.available(month) &&
      (!savedOnly || s.saved.includes(c.id)) &&
      [c.name, c.group, c.use, c.pack]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "Name") items.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Low") items.sort((a, b) => a.price - b.price);
  if (sort === "High") items.sort((a, b) => b.price - a.price);
  function reset() {
    setGroup("All");
    setQuery("");
    choose(0);
    only(false);
    sortBy("Featured");
  }
  return (
    <>
      <div className="between">
        <h1>Explore</h1>
        <button onClick={() => s.go("Calendar")} className="mini">
          <CalendarDays />
          Seasonal guide
        </button>
      </div>
      <div className="flex gap-2">
        <label className="search grow">
          <Search size={19} />
          <input
            type="search"
            placeholder="Search crops, uses or packs"
            aria-label="Search crops"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button
          className="mini"
          aria-label="Filters"
          aria-expanded={filters}
          aria-pressed={!!month || savedOnly}
          onClick={() => open(!filters)}
        >
          <SlidersHorizontal />
        </button>
      </div>
      {filters && (
        <div className="panel field mt-3">
          <label>
            Ontario season
            <select value={month} onChange={(e) => choose(+e.target.value)}>
              <option value={0}>Any month</option>
              {months.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <div className="between">
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => only(e.target.checked)}
              />
              Saved only
            </label>
            <button className="mini" onClick={reset}>
              Reset filters
            </button>
          </div>
        </div>
      )}
      <div className="chips">
        {["All", ...groups.map((c) => c.group)].map((g) => (
          <button
            key={g}
            aria-pressed={g === group}
            onClick={() => setGroup(g)}
          >
            {g}
          </button>
        ))}
      </div>
      <div className="between mb-3 text-sm">
        <span>
          {items.length} {items.length === 1 ? "crop" : "crops"}{" "}
          {month ? "· " + months[month - 1] : ""}
        </span>
        <select
          aria-label="Sort produce"
          value={sort}
          onChange={(e) => sortBy(e.target.value)}
        >
          <option>Featured</option>
          <option value="Name">Name A–Z</option>
          <option value="Low">Price low to high</option>
          <option value="High">Price high to low</option>
        </select>
      </div>
      {items.length ? (
        s.cards(items)
      ) : (
        <div className="empty">
          <h2>No matches</h2>
          <p>Try another month, crop or category.</p>
          <button className="cta" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
      <Demo />
    </>
  );
}
export function Detail({ store: s, c }) {
  const inCart = s.cart[c.id];
  return (
    <div>
      <img
        className="h-52 object-cover w-full"
        src={photo(c.id)}
        alt={c.name}
      />
      <button className="heart" aria-label="Close" onClick={s.close}>
        <X />
      </button>
      <div className="p-5">
        <div className="label mb-2">{c.group}</div>
        <div className="between">
          <h2>{c.name}</h2>
          <button
            className="mini"
            aria-label="Save crop"
            aria-pressed={s.saved.includes(c.id)}
            onClick={() => s.save(c.id)}
          >
            <Heart fill={s.saved.includes(c.id) ? "currentColor" : "none"} />
          </button>
        </div>
        <p>{c.description}</p>
        <div className="facts">
          <div>
            Ontario season<strong>{c.season}</strong>
          </div>
          <div>
            Sample pack<strong>{c.pack}</strong>
          </div>
          <div>
            Best for<strong>{c.use}</strong>
          </div>
          <div>
            Demo price<strong>{money(c.price)} CAD</strong>
          </div>
        </div>
        <p className="hint">
          Seasonal guide only. Ask the farm about availability.
        </p>
        <div className="between gap-2">
          {inCart ? (
            <Quantity crop={c} cart={s.cart} adjust={s.adjust} />
          ) : (
            <button
              className="mini"
              aria-pressed={s.compare.includes(c.id)}
              onClick={() => s.toggleCompare(c.id)}
            >
              <Scale />
              Compare
            </button>
          )}
          <button
            className="cta grow"
            onClick={() => {
              if (inCart) s.go("Basket");
              else s.adjust(c.id, 1);
            }}
          >
            <ShoppingBasket />
            {inCart ? "View basket" : "Add to basket"}
          </button>
        </div>
        <button className="plain" onClick={() => s.go("Calendar")}>
          Open seasonal guide <ArrowRight />
        </button>
      </div>
    </div>
  );
}
export function Compare({ store: s }) {
  return (
    <>
      <h1>Compare produce</h1>
      <p className="hint">
        Select two crops using the scales on a product card.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {s.compare.map(findCrop).map((c) => (
          <section className="panel versus relative" key={c.id}>
            <img src={photo(c.id)} alt="" />
            <button
              className="heart"
              aria-label={"Remove " + c.name}
              onClick={() => s.toggleCompare(c.id)}
            >
              <X />
            </button>
            <h3>{c.name}</h3>
            {[
              ["Ontario season", c.season],
              ["Best for", c.use],
              ["Sample pack", c.pack],
              ["Demo price", money(c.price)],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                {value}
              </div>
            ))}
            <button
              className="mini"
              onClick={() =>
                s.cart[c.id] ? s.go("Basket") : s.adjust(c.id, 1)
              }
            >
              {s.cart[c.id] ? "View basket" : "Add to basket"}
            </button>
          </section>
        ))}
        {s.compare.length < 2 && (
          <button className="panel" onClick={s.browse}>
            <Plus className="mx-auto" /> Choose crop
          </button>
        )}
      </div>
      <Demo />
    </>
  );
}
export function Saved({ store: s }) {
  const { currentList: current, setCurrentList: select } = s;
  const [editing, edit] = useState(false),
    [title, type] = useState(""),
    [creating, create] = useState(false);
  const list = s.lists.find((l) => l.title === current);
  const ids = list ? list.ids : s.saved;
  const toggle = (id) =>
    s.setLists(
      s.lists.map((l) =>
        l === list
          ? {
              ...l,
              ids: ids.includes(id)
                ? ids.filter((x) => x !== id)
                : [...ids, id],
            }
          : l,
      ),
    );
  return (
    <>
      <div className="between">
        <h1>Saved</h1>
        <button className="mini" onClick={() => create(!creating)}>
          <Plus />
          New list
        </button>
      </div>
      {creating && (
        <form
          className="flex gap-2 mb-3"
          onSubmit={(e) => {
            e.preventDefault();
            const name = title.trim();
            if (
              !name ||
              s.lists.some((l) => l.title.toLowerCase() === name.toLowerCase())
            )
              return s.notify("Choose a unique list name");
            s.setLists([...s.lists, { title: name, ids: [] }]);
            select(name);
            type("");
            create(false);
            edit(true);
          }}
        >
          <input
            className="search min-w-0"
            required
            maxLength={32}
            aria-label="List name"
            placeholder="e.g. Weekend market"
            value={title}
            onChange={(e) => type(e.target.value)}
          />
          <button className="cta">Create</button>
        </form>
      )}
      <div className="chips">
        {["", ...s.lists.map((l) => l.title)].map((name) => (
          <button
            key={name}
            aria-pressed={current === name}
            onClick={() => {
              select(name);
              edit(false);
            }}
          >
            {name || "Favourites"}
          </button>
        ))}
      </div>
      <div className="between mb-4">
        <strong>{ids.length} saved</strong>
        {list && (
          <button className="mini" onClick={() => edit(!editing)}>
            {editing ? "Done" : "Edit crops"}
          </button>
        )}
        {ids.length > 0 && (
          <a
            className="mini"
            href={
              "mailto:?subject=" +
              encodeURIComponent(current || "Kozicki favourites") +
              "&body=" +
              encodeURIComponent(ids.map((id) => findCrop(id).name).join("\n"))
            }
          >
            <Share2 />
            Share
          </a>
        )}
      </div>
      {list && editing ? (
        <>
          {catalog.map((c) => (
            <button
              key={c.id}
              className="line w-full"
              aria-pressed={ids.includes(c.id)}
              onClick={() => toggle(c.id)}
            >
              <img src={photo(c.id)} alt="" />
              {c.name}
              {ids.includes(c.id) ? (
                <Check className="ml-auto" />
              ) : (
                <Plus className="ml-auto" />
              )}
            </button>
          ))}
          <button className="plain" onClick={() => edit(false)}>
            Done
          </button>
          <button
            className="danger"
            onClick={() => {
              if (window.confirm("Delete this list?")) {
                s.setLists(s.lists.filter((l) => l !== list));
                select("");
                edit(false);
              }
            }}
          >
            Delete list
          </button>
        </>
      ) : ids.length ? (
        <>
          <button className="cta wide mb-4" onClick={() => s.addList(ids)}>
            <ShoppingBasket />
            Add list to basket
          </button>
          {s.cards(ids.map(findCrop))}
        </>
      ) : list ? (
        <button className="cta wide" onClick={() => edit(true)}>
          Choose crops
        </button>
      ) : (
        s.empty(
          "Save your favourites",
          "Tap a heart to save a crop, or create a list for your next pickup.",
        )
      )}
    </>
  );
}
