import { Minus, Plus, Trash2 } from "lucide-react";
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
