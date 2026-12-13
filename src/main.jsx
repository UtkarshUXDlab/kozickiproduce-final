import "./install";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Sprout,
  Heart,
  Tractor,
  Phone,
  Search,
  Bell,
  Scale,
  UserRound,
  Package,
  Compass,
  ShoppingBasket,
  ArrowRight,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
  Mail,
} from "lucide-react";
import { photo, crops, groups, contacts, address } from "./farm";
import "@fontsource-variable/dm-sans";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-600-italic.css";
import { catalog, findCrop, lines, money, today, useLocal } from "./model";
import { Quantity } from "./Quantity";
import { Row, Basket, Orders, Profile, Alerts, Demo } from "./Buyer";
import { Tour, Explore, Saved, Compare } from "./Discover";
import "./style.css";
import "./buyer.css";
import { Showcase, SeasonShelf, Harvest, Product } from "./Harvest";
import { Wholesale, blankQuote } from "./Wholesale";
import { total } from "./model";
import "./showcase.css";
import {
  buyers,
  BuyerPicker,
  Journey,
  Recommendations,
} from "./Experience";
import "./experience.css";

const pages = [
  ["Home", House],
  ["Explore", Compass],
  ["Saved", Heart],
  ["Orders", Package],
  ["Profile", UserRound],
];
function Brand() {
  return (
    <span className="brand flex items-center gap-2">
      <svg
        viewBox="0 0 54 54"
        width="50"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="27" cy="27" r="25" />
        <path d="M3 28Q24 27 42 46M5 35Q21 35 32 51M12 45Q18 45 22 51M22 31Q34 25 51 26M31 36Q41 31 51 32M37 41Q42 38 48 38" />
        <path fill="currentColor" d="M18 25a9 9 0 0 1 18 0Z" />
        {[0, 30, 60, 90, 120, 150, 180].map((i) => (
          <path key={i} transform={"rotate(" + i + " 27 24)"} d="M10 24h4" />
        ))}
      </svg>
      <span>
        KOZICKI<small>PRODUCE</small>
      </span>
    </span>
  );
}
function useList(key) {
  const [ids, set] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data)
        ? data.filter((id) => crops.some((c) => c.id === id))
        : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {}
  }, [key, ids]);
  return [
    ids,
    (id) =>
      set((old) =>
        old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
      ),
  ];
}
function Contacts() {
  return (
    <section className="info">
      <h1>Contact the farm</h1>
      <p>Ask about availability, pricing and pickup before visiting.</p>
      {contacts.map(([name, tel]) => {
        const email = name.toLowerCase() + "@kozickiproduce.com";
        return (
          <article key={name}>
            <h2>{name} Kozicki</h2>
            <a href={"tel:+1" + tel}>
              <Phone />
              {tel}
            </a>
            <a href={"mailto:" + email}>
              <Mail />
              {email}
            </a>
          </article>
        );
      })}
      <article>
        <h2>Waterford, Ontario</h2>
        <a
          href={"https://maps.google.com/?q=" + encodeURIComponent(address)}
          target="_blank"
          rel="noreferrer"
        >
          <MapPin />
          {address}
        </a>
      </article>
    </section>
  );
}
const logoutKey = "kozicki-logged-out";
function Session() {
  const [loggedOut, setLoggedOut] = useState(() => {
    try {
      return localStorage.getItem(logoutKey) === "true";
    } catch {
      return false;
    }
  });
  const [version, reset] = useState(0);
  useEffect(() => {
    function sync(event) {
      if (event.key === logoutKey) setLoggedOut(event.newValue === "true");
      if (event.key === "kozicki-tour" && event.newValue === null)
        reset((n) => n + 1);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function endSession(remove) {
    if (remove) {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith("kozicki-")) localStorage.removeItem(key);
      }
      reset((n) => n + 1);
    } else {
      localStorage.setItem(logoutKey, "true");
      setLoggedOut(true);
    }
  }
  if (!loggedOut) return <App key={version} endSession={endSession} />;
  return (
    <section className="logged-out">
      <header>
        <div className="wrap flex items-center">
          <Brand />
        </div>
      </header>
      <div className="wrap">
        <h1>You're logged out</h1>
        <p>
          Your demo profile is saved in this browser. Anyone using this browser
          can reopen it without a password.
        </p>
        <button
          className="cta wide"
          onClick={() => {
            localStorage.removeItem(logoutKey);
            setLoggedOut(false);
          }}
        >
          Log back in <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function App({ endSession }) {
  const [page, setPage] = useState("Home"),
    [group, setGroup] = useState("All"),
    [query, setQuery] = useState(""),
    [detail, show] = useState(null);

  const [saved, save] = useList("kozicki-saved");
  const [cart, setCart] = useLocal(
    "cart",
    (() => {
      try {
        return Object.fromEntries(
          JSON.parse(localStorage.getItem("kozicki-inquiry") || "[]").map(
            (id) => [id, 1],
          ),
        );
      } catch {
        return {};
      }
    })(),
  );
  const [orders, setOrders] = useLocal("orders", []),
    [person, setPerson] = useLocal("person", {}),
    [lists, setLists] = useLocal("lists", []);
  const [updates, setUpdates] = useLocal("alerts", [
    {
      title: "Plan by month",
      body: "Explore typical Ontario crop seasons.",
      page: "Calendar",
    },
    {
      title: "Prepare for pickup",
      body: "Try a demo basket or draft a price inquiry.",
      page: "Explore",
    },
  ]);
  const [buyerId, setBuyerId] = useLocal("buyer-type", "");
  const buyer = buyers.find((b) => b.id === buyerId);
  const [slot, setSlot] = useLocal("pickup-window", "");
  const [finished, finish] = useLocal("tour", false);
  const [compare, choose] = useState([]),
    [date, setDate] = useLocal("pickup-date", ""),
    [note, setNote] = useLocal("pickup-note", ""),
    [toast, message] = useState("");
  const [recent, setRecent] = useLocal("recent", []);
  const content = useRef(),
    rail = useRef(),
    dialog = useRef(),
    timer = useRef();
  useEffect(() => {
    if (detail) dialog.current.showModal();
  }, [detail]);
  function notify(text) {
    clearTimeout(timer.current);
    message(text);
    timer.current = setTimeout(() => message(""), 1900);
  }
  function close() {
    dialog.current?.close();
    show(null);
  }
  const trail = useRef([]);
  const [sort, sortBy] = useState("Featured"),
    [filters, openFilters] = useState(false),
    [month, chooseMonth] = useState(0),
    [savedOnly, only] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth() + 1),
    [currentList, setCurrentList] = useState("");
  const [watch, setWatch] = useLocal("watch", []);
  const [draft, setDraft] = useLocal("wholesale", blankQuote);
  const [quotes, setQuotes] = useLocal("quotes", []);
  const [stage, setStage] = useState(0),
    [orderTab, setOrderTab] = useState("Orders");
  const [searches, setSearches] = useLocal("searches", []);
  const top = () => content.current?.scrollTo(0, 0);
  function remember(value) {
    const term = value.trim().slice(0, 48);
    if (term)
      setSearches((old) =>
        [term, ...old.filter((v) => v !== term)].slice(0, 4),
      );
  }
  function track(c) {
    const exists = watch.includes(c.id);
    setWatch(exists ? watch.filter((id) => id !== c.id) : [...watch, c.id]);
    if (!exists)
      setUpdates((old) => [
        {
          title: c.name + " · " + c.season,
          body: "Tracking this crop. Add a calendar reminder in the harvest guide.",
          page: "Calendar",
        },
        ...old,
      ]);
    if (!detail)
      notify(exists ? "Tracking removed" : "Tracking in Notifications");
  }
  function bulk(c) {
    setDraft((old) => ({
      ...old,
      business: old.business || person.business || "",
      items:
        c && !old.items[c.id]
          ? { ...old.items, [c.id]: { qty: 5, size: 1 } }
          : old.items,
    }));
    setStage(0);
    go("Wholesale");
  }
  function saveQuote(stats) {
    const q = {
      ...draft,
      ...stats,
      id: "KQ-" + String(quotes.length + 1).padStart(4, "0"),
    };
    setQuotes([q, ...quotes]);
    setDraft(blankQuote);
    setOrderTab("Quotes");
    go("Orders");
    setUpdates((old) => [
      {
        title: q.id + " · Draft ready",
        body: "Review your wholesale estimate or prepare an inquiry.",
        page: "Orders",
        quotes: true,
      },
      ...old,
    ]);
    notify("Quote saved · Nothing sent");
  }
  function reuse(q) {
    if (
      Object.keys(draft.items).length &&
      !window.confirm("Replace your current wholesale draft?")
    )
      return;
    setDraft({
      items: q.items,
      date: q.date >= today() ? q.date : "",
      weeks: q.weeks,
      note: q.note,
      business: q.business,
    });
    setStage(0);
    go("Wholesale");
  }
  function back() {
    if (page === "Wholesale" && stage > 0) {
      setStage(stage - 1);
      top();
      return;
    }

    const prior = trail.current.pop();
    if (!prior) return go("Home");
    setPage(prior.page);
    setGroup(prior.group);
    setQuery(prior.query);
    requestAnimationFrame(() => content.current?.scrollTo(0, prior.top));
  }
  function go(name, filter = "All") {
    if (name === "Explore") {
      sortBy("Featured");
      openFilters(false);
      chooseMonth(0);
      only(false);
    }
    if (pages.some(([tab]) => tab === name)) trail.current = [];
    else if (name !== page) {
      if (name === "Basket" && page === "Review") {
        close();
        return back();
      }
      trail.current.push({
        page,
        query,
        group,
        top: content.current?.scrollTop || 0,
      });
    }
    close();
    setPage(name);
    setGroup(filter);
    setQuery("");
    content.current?.scrollTo(0, 0);
  }
  const browse = () => go("Explore");
  const units = lines(cart).reduce((n, c) => n + c.q, 0);
  const unread = updates.filter((a) => !a.read).length;
  function adjust(id, q) {
    if (q === 0 && lines(cart).length === 1) {
      setDate("");
      setSlot("");
      setNote("");
    }
    setCart((old) => {
      const next = { ...old };
      if (q > 0) next[id] = Math.min(q, 99);
      else delete next[id];
      return next;
    });
  }
  function addList(ids) {
    const next = { ...cart };
    ids.forEach((id) => (next[id] = Math.min((next[id] || 0) + 1, 99)));
    if (ids.some((id) => cart[id] === 99)) notify("Basket limit · 99 per crop");
    setCart(next);
    go("Basket");
  }
  function toggleCompare(id) {
    if (compare.includes(id)) choose(compare.filter((x) => x !== id));
    else if (compare.length === 2) notify("Remove a crop in Compare first");
    else choose([...compare, id]);
  }
  function activity(o) {
    setUpdates((old) => [
      {
        title: o.id + " · " + o.status,
        body:
          "Demo pickup · " +
          lines(o.cart)
            .map((c) => c.name)
            .join(", "),
        page: "Orders",
      },
      ...old,
    ]);
  }
  function place() {
    if (!units || (date && date < today())) return go("Basket");
    const o = {
      cart,
      date,
      note,
      slot: date ? slot : "",
      snapshot: lines(cart).map(({ id, name, price, pack, q }) => ({
        id,
        name,
        price,
        pack,
        q,
      })),
      amount: total(cart),
      status: "Planned",
      created: today(),
      id: "KP-" + String(orders.length + 1).padStart(4, "0"),
    };
    setOrders([o, ...orders]);
    activity(o);
    setCart({});
    setDate("");
    setSlot("");
    setNote("");
    setOrderTab("Orders");
    go("Orders");
    notify("Demo order saved on this device");
  }
  function status(o, status) {
    const next = { ...o, status };
    setOrders(orders.map((x) => (x.id === o.id ? next : x)));
    activity(next);
    notify("Demo order " + status.toLowerCase());
  }
  function repeat(o) {
    const next = { ...cart };
    lines(o.cart).forEach(
      (c) => (next[c.id] = Math.min((next[c.id] || 0) + c.q, 99)),
    );
    setCart(next);
    go("Basket");
    notify(
      lines(o.cart).some((c) => (cart[c.id] || 0) + c.q > 99)
        ? "Basket limit · 99 per crop"
        : "Items added to basket",
    );
  }
  function openCrop(c) {
    if (page === "Explore") remember(query);
    show(c);
    setRecent([c.id, ...recent.filter((id) => id !== c.id)].slice(0, 4));
  }
  function cards(items) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {items.map((c) => (
          <article className="crop relative overflow-hidden" key={c.id}>
            <button
              className="block w-full text-left group"
              onClick={() => openCrop(c)}
            >
              <div className="relative overflow-hidden">
                <span className="tag">{c.group}</span>
                <img
                  className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  src={photo(c.id)}
                  alt=""
                />
              </div>
              <h3>{c.name}</h3>
            </button>
            <button
              aria-label={"Save " + c.name}
              aria-pressed={saved.includes(c.id)}
              className="heart"
              onClick={() => save(c.id)}
            >
              <Heart
                size={19}
                fill={saved.includes(c.id) ? "currentColor" : "none"}
              />
            </button>
            <button
              className="heart scales"
              aria-label={"Compare " + c.name}
              aria-pressed={compare.includes(c.id)}
              onClick={() => toggleCompare(c.id)}
            >
              <Scale size={18} />
            </button>
            <small className="pack">
              {c.pack} · {c.season}
            </small>
            <div className="buy">
              <span>
                {money(c.price)} <small>DEMO</small>
              </span>
              {cart[c.id] ? (
                <Quantity crop={c} cart={cart} adjust={adjust} />
              ) : (
                <button
                  aria-label={"Add " + c.name + " to basket"}
                  onClick={() => adjust(c.id, 1)}
                >
                  <Plus size={18} />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    );
  }
  const empty = (title, copy) => (
    <div className="empty">
      <Sprout size={40} />
      <h2>{title}</h2>
      <p>{copy}</p>
      <button className="cta" onClick={browse}>
        Browse produce <ArrowRight />
      </button>
    </div>
  );

  const store = {
    endSession,
    buyer,
    slot,
    setSlot,
    watch,
    track,
    openCrop,
    bulk,
    draft,
    setDraft,
    quotes,
    saveQuote,
    reuse,
    stage,
    setStage,
    orderTab,
    setOrderTab,
    top,
    searches,
    remember,
    setSearches,
    sort,
    sortBy,
    filters,
    open: openFilters,
    month,
    choose: chooseMonth,
    savedOnly,
    only,
    calendarMonth,
    setCalendarMonth,
    currentList,
    setCurrentList,
    cart,
    adjust,
    go,
    browse,
    date,
    setDate,
    note,
    setNote,
    person,
    setPerson,
    place,
    empty,
    orders,
    status,
    repeat,
    notify,
    saved,
    save,
    unread,
    updates,
    setUpdates,
    cards,
    group,
    setGroup,
    query,
    setQuery,
    compare,
    toggleCompare,
    close,
    lists,
    setLists,
    addList,
  };
  if (!finished)
    return (
      <Tour
        brand={<Brand />}
        finish={() => {
          finish(true);
          go("Home");
        }}
      />
    );
  if (!buyerId) return <BuyerPicker brand={<Brand />} onDone={setBuyerId} />;
  const recommended = buyer ? buyer.ids.slice(0, 2) : [];
  const remaining = catalog.filter((c) => !recommended.includes(c.id));
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <button onClick={() => go("Home")}>
            <Brand />
          </button>

          <div className="flex gap-1">
            <button
              className="icon"
              aria-label="Search produce"
              onClick={browse}
            >
              <Search />
            </button>
            <button
              className="icon relative"
              aria-label="Basket"
              onClick={() => go("Basket")}
            >
              <ShoppingBasket />
              {units > 0 && <b>{units}</b>}
            </button>
            <button
              className="icon relative"
              aria-label="Notifications"
              onClick={() => go("Alerts")}
            >
              <Bell />
              {unread > 0 && <b>{unread}</b>}
            </button>
          </div>
        </div>
      </header>
      <main ref={content} key={page} className="wrap">
        {page === "Home" && (
          <>
            <Showcase s={store} />
            <SeasonShelf s={store} />
            <Recommendations s={store} />
            <div className="heading">
              <h2>Explore produce</h2>
              <div className="rail-controls">
                <button
                  aria-label="Previous categories"
                  onClick={() =>
                    rail.current.scrollBy({ left: -280, behavior: "smooth" })
                  }
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Next categories"
                  onClick={() =>
                    rail.current.scrollBy({ left: 280, behavior: "smooth" })
                  }
                >
                  <ChevronRight />
                </button>
              </div>
              <button onClick={browse}>
                View all <ArrowRight />
              </button>
            </div>
            <div
              className="categories"
              ref={rail}
              aria-label="Produce categories"
            >
              {groups.map((c) => (
                <button key={c.id} onClick={() => go("Explore", c.group)}>
                  <img src={photo(c.id)} alt="" />
                  {c.group}
                  <small>
                    {crops.filter((item) => item.group === c.group).length === 1
                      ? "1 item"
                      : crops.filter((item) => item.group === c.group).length +
                        " items"}
                  </small>
                </button>
              ))}
            </div>
            <div className="heading">
              <h2>Farm favourites</h2>
              <button onClick={browse}>
                View all <ArrowRight />
              </button>
            </div>
            {cards(remaining.slice(0, 2))}
            <Demo />
            <section className="panel">
              <Row
                icon={Tractor}
                title="Meet your growers"
                sub="Contact the Kozicki family"
                onClick={() => go("Contact")}
              />
            </section>
            <div className="heading">
              <h2>More from the farm</h2>
              <button onClick={browse}>
                View all <ArrowRight />
              </button>
            </div>
            {cards(remaining.slice(2, 6))}
            {recent.length > 0 && (
              <>
                <div className="heading">
                  <h2>Recently viewed</h2>
                </div>
                {cards(recent.map(findCrop))}
              </>
            )}
            <section
              className="farm-link"
              style={{
                backgroundImage:
                  "linear-gradient(90deg,#0c2c22e3,#0c2c2260),url(" +
                  photo(1) +
                  ")",
              }}
            >
              <div className="label">Waterford, Ontario</div>
              <h2>Meet the Kozickis</h2>
              <button className="cta gold" onClick={() => go("Our Farm")}>
                Our family story <ArrowRight />
              </button>
            </section>
          </>
        )}
        {[
          "Our Farm",
          "Preferences",
          "Contact",
          "Calendar",
          "Alerts",
          "Basket",
          "Compare",
          "Review",
          "Wholesale",
        ].includes(page) && (
          <button className="back" onClick={back}>
            <ChevronLeft size={16} />
            Back
          </button>
        )}
        {page === "Explore" && <Explore store={store} />}
        {page === "Saved" && <Saved store={store} />}
        {page === "Compare" && <Compare store={store} />}
        {page === "Calendar" && <Harvest s={store} />}
        {page === "Wholesale" && <Wholesale s={store} />}
        {page === "Alerts" && <Alerts store={store} />}
        {page === "Profile" && <Profile store={store} />}
        {page === "Orders" && <Orders store={store} />}
        {["Basket", "Review"].includes(page) && (
          <Basket store={store} review={page === "Review"} />
        )}
        {page === "Contact" && <Contacts />}
        {page === "Our Farm" && <Journey s={store} />}
        {page === "Preferences" && (
          <BuyerPicker
            buyer={buyer}
            onDone={(id) => {
              setBuyerId(id);
              back();
              notify("Buyer preferences saved");
            }}
          />
        )}
      </main>
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
      {compare.length > 0 &&
        ["Home", "Explore", "Saved", "Calendar"].includes(page) && (
          <div className="tray">
            <button onClick={() => go("Compare")}>
              <Scale size={18} />
              Compare ({compare.length}/2)
              <ArrowRight size={17} />
            </button>
            <button aria-label="Clear comparison" onClick={() => choose([])}>
              <X size={18} />
            </button>
          </div>
        )}
      {units > 0 &&
        !compare.length &&
        ["Home", "Explore", "Saved", "Calendar"].includes(page) && (
          <button className="quick-cart" onClick={() => go("Basket")}>
            <ShoppingBasket size={18} />
            <span>View basket · {units}</span>
            <strong>
              {money(total(cart))} <small>DEMO</small>
            </strong>
            <ArrowRight size={17} />
          </button>
        )}
      <nav aria-label="Main tabs">
        {pages.map(([name, Icon]) => (
          <button
            key={name}
            aria-current={page === name ? "page" : undefined}
            onClick={() => go(name)}
          >
            <span>
              <Icon size={21} />
            </span>
            {name}
          </button>
        ))}
      </nav>
      <dialog
        ref={dialog}
        aria-label={detail?.name}
        onClose={() => show(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {detail && <Product s={store} c={detail} />}{" "}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<Session />);
