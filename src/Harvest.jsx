import { Trace } from "./Experience";
import { QrCode } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Pause,
  Play,
  Bell,
  BellRing,
  ChevronRight,
  CalendarDays,
  Sun,
  Sprout,
  Boxes,
  MapPin,
  CalendarPlus,
  X,
  ZoomIn,
  Heart,
  Scale,
  ShoppingBasket,
} from "lucide-react";
import { photo } from "./farm";
import { catalog, months, money, today } from "./model";
import { Quantity } from "./Quantity";

const fullMonths =
  "January February March April May June July August September October November December".split(
    " ",
  );
export function Showcase({ s }) {
  const [index, set] = useState(0);
  const rail = useRef(null);
  const slides = [
    [
      "hero",
      "Norfolk County, ON",
      "Fresh from",
      "our fields.",
      "Explore produce",
      s.browse,
    ],
    [
      1,
      "Ontario growing seasons",
      "Plan your",
      "next pickup.",
      "View seasons",
      () => s.go("Calendar"),
    ],
    [
      5,
      "Wholesale buyers",
      "Big plans,",
      "bulk orders.",
      "Build a quote",
      () => s.bulk(),
    ],
  ];
  const drag = useRef(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = slides.length;
  const select = useCallback(
    (i) => {
      const el = rail.current;
      if (!el) return;
      el.scrollTo({
        left: el.clientWidth * ((i + count) % count),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    },
    [count],
  );
  useEffect(() => {
    if (paused || held || focused) return;
    const timer = setTimeout(() => select(index + 1), 2000);
    return () => clearTimeout(timer);
  }, [index, paused, held, focused, select]);

  function startDrag(e) {
    if (!e.isPrimary || e.button !== 0) return;
    setHeld(true);
    // Keep native momentum and vertical page scrolling on touchscreens.
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    drag.current = {
      x: e.clientX,
      left: el.scrollLeft,
      pointer: e.pointerId,
      moved: false,
    };
  }
  function moveDrag(e) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    const el = e.currentTarget;
    if (!d.moved) {
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
      d.moved = true;
    }
    el.scrollLeft =
      d.left - (dx * el.clientWidth) / el.getBoundingClientRect().width;
  }
  function finishDrag(e) {
    setHeld(false);
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    const el = e.currentTarget;
    el.classList.remove("dragging");
    const dx = d.x - e.clientX;
    const from = Math.round(d.left / el.clientWidth);
    select(
      from +
        (Math.abs(dx) > el.getBoundingClientRect().width * 0.12
          ? Math.sign(dx)
          : 0),
    );
  }
  return (
    <>
      <section
        className="showcase"
        aria-label="Farm highlights"
        aria-roledescription="carousel"
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
            e.preventDefault();
            select(index + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
      >
        <div
          className="slides"
          ref={rail}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse" && !drag.current?.moved)
              finishDrag(e);
          }}
          onScroll={(e) => {
            const el = e.currentTarget;
            set(
              Math.max(
                0,
                Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)),
              ),
            );
          }}
        >
          {slides.map(([pic, tag, line, em, action, run], i) => (
            <article
              key={tag}
              aria-hidden={index !== i}
              style={{
                backgroundImage:
                  "linear-gradient(90deg,#041e11dc,#092c1670 56%,#092c1600),url(" +
                  photo(pic) +
                  ")",
              }}
            >
              <div className="label">
                {i === 0 ? <MapPin /> : i === 1 ? <CalendarDays /> : <Boxes />}
                {tag}
              </div>
              <h1>
                {line}
                <br />
                <em>{em}</em>
              </h1>
              <button
                className="cta gold"
                tabIndex={i === index ? 0 : -1}
                onClick={run}
              >
                {action}
                <ArrowRight />
              </button>
            </article>
          ))}
        </div>
        <div className="pager">
          <button
            className="rotation"
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => {
              setFocused(false);
              setPaused(!paused);
            }}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
          {slides.map(([pic, tag], i) => (
            <button
              key={pic}
              aria-label={"Show " + tag}
              aria-pressed={i === index}
              onClick={() => select(i)}
            />
          ))}
        </div>
      </section>
      <div className="shortcuts">
        <button onClick={() => s.go("Calendar")}>
          <CalendarDays />
          <div>
            Harvest guide<small>Browse by month</small>
          </div>
        </button>
        <button onClick={() => s.bulk()}>
          <Boxes />
          <div>
            Wholesale<small>Build a quote</small>
          </div>
        </button>
      </div>
    </>
  );
}
export function SeasonShelf({ s }) {
  const m = s.calendarMonth;
  const picks = catalog.filter((c) => c.available(m));
  const upcoming = nextCrops(m);
  return (
    <>
      <div className="heading shelf-title">
        <div>
          <div className="label">
            <Sun />
            {fullMonths[m - 1]} · Ontario guide
          </div>
          <h2>{picks.length >= 3 ? "In season" : "Harvest outlook"}</h2>
        </div>
        <button onClick={() => s.go("Calendar")}>
          Calendar <ArrowRight />
        </button>
      </div>
      <div className="pickrail">
        {(picks.length >= 3 ? picks : [...picks, ...upcoming]).map((c) => (
          <button key={c.id} onClick={() => s.openCrop(c)}>
            <img src={photo(c.id)} alt="" />
            <i>{c.available(m) ? "In season" : "Upcoming"}</i>
            <span>{c.name}</span>
            <small>{c.season}</small>
          </button>
        ))}
        <button className="all-picks" onClick={() => s.go("Calendar")}>
          <CalendarDays />
          View year
        </button>
      </div>
    </>
  );
}
function nextCrops(m) {
  const gap = (c) => (c.start - m + 12) % 12 || 12;
  return catalog
    .filter((c) => !c.available(m))
    .sort((a, b) => gap(a) - gap(b))
    .slice(0, 3);
}
export function Watch({ s, c }) {
  const on = s.watch.includes(c.id);
  return (
    <button
      className="notify-crop"
      aria-label={(on ? "Stop tracking " : "Track ") + c.name}
      aria-pressed={on}
      onClick={() => s.track(c)}
    >
      {on ? <BellRing /> : <Bell />}
    </button>
  );
}
function reminder(c) {
  const now = new Date();
  const year = now.getFullYear() + (now.getMonth() + 1 >= c.start ? 1 : 0);
  const day = year + String(c.start).padStart(2, "0") + "01";
  const stamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Kozicki Produce//Seasonal guide//EN",
    "BEGIN:VEVENT",
    "UID:crop-" + c.id + "-" + year + "@kozickiproduce.com",
    "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + day,
    "SUMMARY:Check " + c.name + " with Kozicki Produce",
    "DESCRIPTION:Typical Ontario season starts this month. Ask about stock.",
    "BEGIN:VALARM",
    "TRIGGER:PT0S",
    "ACTION:DISPLAY",
    "DESCRIPTION:Check crop availability",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
}
export function WatchList({ s }) {
  const tracked = catalog.filter((c) => s.watch.includes(c.id));
  return (
    <section className="panel watchers">
      <div className="between">
        <h3>Harvest reminders</h3>
        <BellRing size={19} />
      </div>
      <p>
        {tracked.length
          ? "Add a reminder to your calendar for the next season start."
          : "Tap the bell next to a crop to track its season here."}
      </p>
      {tracked.map((c) => (
        <div className="line" key={c.id}>
          <img src={photo(c.id)} alt="" />
          <div className="grow">
            <strong>{c.name}</strong>
            <a download={c.name + ".ics"} href={reminder(c)}>
              <CalendarPlus size={15} />
              Add to calendar · {months[c.start - 1]}
            </a>
          </div>
          <Watch s={s} c={c} />
        </div>
      ))}
    </section>
  );
}
function WeekPlan({ s }) {
  const [start, change] = useState(() =>
    s.draft.date >= today() ? s.draft.date : today(),
  );
  const valid = start && start >= today();
  const days = valid
    ? Array.from({ length: 7 }, (_, i) => {
        const day = new Date(start + "T12:00:00");
        day.setDate(day.getDate() + i);
        return day;
      })
    : [];
  const picks = catalog.filter((c) =>
    days.some((day) => c.available(day.getMonth() + 1)),
  );
  const next = catalog
    .filter((c) => !picks.includes(c))
    .map((c) => {
      const d = new Date(start + "T12:00:00");
      const target = new Date(
        d.getFullYear() + Number(d.getMonth() + 1 >= c.start),
        c.start - 1,
        1,
        12,
      );
      return { c, days: Math.round((target - d) / 86400000) };
    })
    .sort((a, b) => a.days - b.days);
  const short = (d) =>
    d.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
  return (
    <>
      <section className="panel field">
        <label>
          Week starting
          <input
            type="date"
            min={today()}
            value={start}
            onChange={(e) => {
              change(e.target.value);
              if (e.target.value)
                s.setCalendarMonth(Number(e.target.value.slice(5, 7)));
            }}
          />
        </label>
        {valid ? (
          <>
            <div className="between">
              <h3>
                {short(days[0])} – {short(days[6])}
              </h3>
              <span className="pill">
                {picks.length} {picks.length === 1 ? "crop" : "crops"}
              </span>
            </div>
            <p>Based on the months in this week. Actual harvest dates vary.</p>
            <button
              className="cta wide"
              onClick={() => {
                s.setDraft((old) => ({ ...old, date: start }));
                s.bulk();
              }}
            >
              Use start date for wholesale <ArrowRight />
            </button>
          </>
        ) : (
          <p role="alert">Choose today or a future date.</p>
        )}
      </section>
      {valid && (
        <>
          {picks.length > 0 ? (
            <>
              <div className="heading">
                <h2>Seasonal picks</h2>
              </div>
              {s.cards(picks)}
            </>
          ) : (
            <p>No crops in this guide typically overlap your week.</p>
          )}
          {next.length > 0 && (
            <>
              <div className="heading">
                <h2>Next season starts</h2>
              </div>
              <div className="panel">
                {next.slice(0, 3).map(({ c, days }) => (
                  <div className="line" key={c.id}>
                    <img src={photo(c.id)} alt="" />
                    <button
                      className="grow text-left"
                      onClick={() => {
                        s.setCalendarMonth(c.start);
                        s.openCrop(c);
                      }}
                    >
                      <strong>{c.name}</strong>
                      <small>
                        {days} days until {fullMonths[c.start - 1]}
                      </small>
                    </button>
                    <Watch s={s} c={c} />
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <WatchList s={s} />
    </>
  );
}
export function Harvest({ s }) {
  const [weekly, setWeekly] = useState(false);
  const m = s.calendarMonth;
  const active = catalog.filter((c) => c.available(m));
  const upcoming = nextCrops(m);
  return (
    <>
      <h1>Harvest guide</h1>
      <p className="hint">
        Typical Ontario seasons. Check with the farm for this week’s
        availability.
      </p>
      <div className="seg">
        <button aria-pressed={!weekly} onClick={() => setWeekly(false)}>
          By month
        </button>
        <button aria-pressed={weekly} onClick={() => setWeekly(true)}>
          Plan a week
        </button>
      </div>
      {weekly ? (
        <WeekPlan s={s} />
      ) : (
        <>
          <section className="year">
            <div className="between">
              <h2>{fullMonths[m - 1]}</h2>
              <span>
                {active.length} of {catalog.length} crops
              </span>
            </div>
            <div className="bars">
              {months.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={m === i + 1}
                  onClick={() => s.setCalendarMonth(i + 1)}
                >
                  <i
                    style={{
                      height:
                        5 +
                        catalog.filter((c) => c.available(i + 1)).length * 4 +
                        "px",
                    }}
                  />
                  {name}
                </button>
              ))}
            </div>
            <button
              className="season-today"
              onClick={() => s.setCalendarMonth(new Date().getMonth() + 1)}
            >
              Jump to this month <ArrowRight size={14} />
            </button>
          </section>
          <div className="heading">
            <h2>Coming next</h2>
            <span className="label">Plan ahead</span>
          </div>
          {upcoming.length ? (
            <div className="panel">
              {upcoming.map((c) => {
                const diff = (c.start - m + 12) % 12;
                return (
                  <div className="line" key={c.id}>
                    <img src={photo(c.id)} alt="" />
                    <button
                      className="grow text-left"
                      onClick={() => s.openCrop(c)}
                    >
                      <strong>{c.name}</strong>
                      <small>
                        {fullMonths[c.start - 1]} ·{" "}
                        {diff === 1 ? "Next month" : diff + " months later"}
                      </small>
                    </button>
                    <Watch s={s} c={c} />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="hint">
              Every crop in this guide is typically in season in September.
            </p>
          )}
          <WatchList s={s} />
          {active.length > 0 && (
            <>
              <div className="heading">
                <h2>{fullMonths[m - 1]} picks</h2>
                <button
                  onClick={() => {
                    s.browse();
                    s.choose(m);
                  }}
                >
                  Explore <ArrowRight />
                </button>
              </div>
              {s.cards(active)}
            </>
          )}
        </>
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
export function Product({ s, c }) {
  const [trace, showTrace] = useState(false);
  const [zoom, setZoom] = useState(false);
  const on = s.saved.includes(c.id);
  const current = c.available(s.calendarMonth);
  return (
    <div className="product-view">
      <button
        className={"zoom-photo " + (zoom ? "zoomed" : "")}
        aria-label={zoom ? "Reduce photo" : "Enlarge photo"}
        onClick={() => setZoom(!zoom)}
      >
        <img src={photo(c.id)} alt={c.name} />
        <ZoomIn />
      </button>
      <button className="heart" aria-label="Close" onClick={s.close}>
        <X />
      </button>
      <div className="product-body">
        <div className="label">
          <Sprout />
          {c.group}
        </div>
        <div className="between">
          <h2>{c.name}</h2>
          <button
            className="notify-crop"
            aria-label="Save crop"
            aria-pressed={on}
            onClick={() => s.save(c.id)}
          >
            <Heart fill={on ? "currentColor" : "none"} />
          </button>
        </div>
        <p>{c.description}</p>
        {trace ? (
          <Trace crop={c} close={() => showTrace(false)} />
        ) : (
          <button className="trace-launch" onClick={() => showTrace(true)}>
            <QrCode size={22} />
            Trace this crop <small>Sample QR</small>
            <ChevronRight size={16} />
          </button>
        )}
        <section className="season-band">
          <div className="between">
            <strong>{c.season} · Ontario</strong>
            <Watch s={s} c={c} />
          </div>
          <div className="ticks">
            {months.map((name, i) => (
              <span key={name} className={c.available(i + 1) ? "active" : ""}>
                {name[0]}
              </span>
            ))}
          </div>
          <small>
            {s.watch.includes(c.id)
              ? "Tracking in Notifications · Export a calendar reminder there."
              : (current
                  ? "Typically in season in "
                  : "Outside the usual season in ") +
                fullMonths[s.calendarMonth - 1] +
                "."}
          </small>
        </section>
        <div className="between">
          <strong>
            {money(c.price)} <small>CAD · DEMO</small>
          </strong>
          <span>{c.pack}</span>
        </div>
        <div className="between gap-2 mt-3">
          {s.cart[c.id] ? (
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
            onClick={() => (s.cart[c.id] ? s.go("Basket") : s.adjust(c.id, 1))}
          >
            <ShoppingBasket />
            {s.cart[c.id] ? "View basket" : "Add to basket"}
          </button>
        </div>
        <button className="plain" onClick={() => s.bulk(c)}>
          <Boxes /> Get a wholesale quote <ChevronRight />
        </button>
        <button className="plain" onClick={() => s.go("Calendar")}>
          View harvest guide <ArrowRight />
        </button>
      </div>
    </div>
  );
}
