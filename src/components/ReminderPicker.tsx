import { useEffect, useRef, useState } from "react";
import { IconClock, IconClose, IconChevron } from "./icons";

interface Props {
  value: string | null; // ISO 8601 UTC, or null
  overdue: boolean;
  onChange: (iso: string | null) => void;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

// 6x7 day grid for the month containing `anchor` (local time).
function monthGrid(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay()); // back to Sunday
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Compact chip label: "Jul 8" (today → time only). Full datetime lives in the tooltip.
function formatChip(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  if (sameDay(d, new Date())) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatFull(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const POP_W = 252;

export default function ReminderPicker({ value, overdue, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const selected = value ? new Date(value) : null;
  const valid = selected && !isNaN(selected.getTime()) ? selected : null;
  // Month shown in the grid; follows the selection when opening.
  const [viewDate, setViewDate] = useState<Date>(valid ?? new Date());
  // Fixed-position coords so no ancestor overflow can clip the popover.
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);

  const place = () => {
    const r = chipRef.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.max(8, Math.min(r.right - POP_W, window.innerWidth - POP_W - 8));
    const top = Math.min(r.bottom + 6, window.innerHeight - 340);
    setPos({ top, left });
  };

  // Re-anchor grid + position each time the popover opens.
  useEffect(() => {
    if (open) {
      setViewDate(valid ?? new Date());
      place();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const today = new Date();
  const hours = valid ? valid.getHours() : 9;
  const minutes = valid ? valid.getMinutes() : 0;

  // Emit a new ISO keeping unset parts (default time 09:00 on first pick).
  const pick = (day: Date, h = hours, m = minutes) => {
    const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
    onChange(d.toISOString());
  };

  const setTime = (h: number, m: number) => {
    const base = valid ?? today;
    pick(base, h, m);
  };

  const shiftMonth = (delta: number) => {
    setViewDate(
      (v) => new Date(v.getFullYear(), v.getMonth() + delta, 1)
    );
  };

  return (
    <div className="rp" ref={rootRef}>
      <button
        type="button"
        ref={chipRef}
        className={
          "rp-chip" + (valid ? " set" : "") + (overdue ? " overdue" : "")
        }
        title={valid ? `Reminder: ${formatFull(value!)}` : "Set reminder"}
        onClick={() => setOpen((o) => !o)}
      >
        <IconClock size={13} />
        {valid && <span className="rp-chip-label">{formatChip(value!)}</span>}
      </button>
      {valid && (
        <button
          type="button"
          className="rp-clear"
          title="Clear reminder"
          onClick={() => onChange(null)}
        >
          <IconClose size={12} />
        </button>
      )}

      {open && (
        <div className="rp-pop" style={{ top: pos.top, left: pos.left }}>
          <div className="rp-head">
            <span className="rp-month">
              {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
            </span>
            <span className="rp-nav">
              <button type="button" title="Previous month" onClick={() => shiftMonth(-1)}>
                <IconChevron size={13} className="flip-h" />
              </button>
              <button type="button" title="Next month" onClick={() => shiftMonth(1)}>
                <IconChevron size={13} />
              </button>
            </span>
          </div>

          <div className="rp-grid">
            {WEEKDAYS.map((w) => (
              <span key={w} className="rp-wd">
                {w}
              </span>
            ))}
            {monthGrid(viewDate).map((d, i) => {
              const outside = d.getMonth() !== viewDate.getMonth();
              const isToday = sameDay(d, today);
              const isSel = valid ? sameDay(d, valid) : false;
              return (
                <button
                  key={i}
                  type="button"
                  className={
                    "rp-day" +
                    (outside ? " outside" : "") +
                    (isToday ? " today" : "") +
                    (isSel ? " selected" : "")
                  }
                  onClick={() => pick(d)}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <div className="rp-time">
            <IconClock size={13} />
            <select
              value={hours}
              onChange={(e) => setTime(Number(e.target.value), minutes)}
              title="Hour"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {pad(h)}
                </option>
              ))}
            </select>
            <span className="rp-time-sep">:</span>
            <select
              value={minutes - (minutes % 5)}
              onChange={(e) => setTime(hours, Number(e.target.value))}
              title="Minutes"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i * 5} value={i * 5}>
                  {pad(i * 5)}
                </option>
              ))}
            </select>
          </div>

          <div className="rp-foot">
            <button
              type="button"
              className="rp-link"
              onClick={() => onChange(null)}
            >
              Clear
            </button>
            <button
              type="button"
              className="rp-link"
              onClick={() => {
                pick(today);
                setViewDate(today);
              }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
