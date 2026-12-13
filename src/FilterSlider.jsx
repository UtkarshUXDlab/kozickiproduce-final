import React, { useRef, useLayoutEffect } from "react";
export function FilterSlider({ label, options, value, onChange }) {
  const rail = useRef(null);
  const drag = useRef(null);
  useLayoutEffect(() => {
    const el = rail.current;
    const active = el.querySelector('[aria-pressed="true"]');
    if (active)
      el.scrollTo({
        left: active.offsetLeft + (active.offsetWidth - el.clientWidth) / 2,
      });
  }, [value]);

  function startDrag(e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
  }
  function moveDrag(e) {
    const d = drag.current;
    if (!d || !(e.buttons & 1) || e.pointerType !== "mouse") return;
    const dx = e.clientX - d.x;
    const el = e.currentTarget;
    if (!d.moved) {
      if (Math.abs(dx) < 5) return;
      d.moved = true;
      el.setPointerCapture(e.pointerId);
      el.dataset.dragging = "true";
    }
    el.scrollLeft = d.left - dx;
  }
  function stopDrag(e) {
    delete e.currentTarget.dataset.dragging;
    drag.current = null;
  }

  return (
    <div
      className="chips category-slider"
      ref={rail}
      role="group"
      aria-label={label}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onLostPointerCapture={stopDrag}
    >
      {options.map((g) => (
        <button key={g} aria-pressed={g === value} onClick={() => onChange(g)}>
          {g}
        </button>
      ))}
    </div>
  );
}
