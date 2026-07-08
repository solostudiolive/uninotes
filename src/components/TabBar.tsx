import { useEffect, useRef, useState } from "react";
import { IconDoc, IconClose, IconChevron } from "./icons";

interface TabInfo {
  id: number;
  title: string;
}

interface Props {
  tabs: TabInfo[];
  activeId: number | null;
  onActivate: (id: number) => void;
  onClose: (id: number) => void;
}

export default function TabBar({ tabs, activeId, onActivate, onClose }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Which arrows are usable: left when scrolled right, right when more tabs off-screen.
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 1);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  };

  // Re-evaluate on tab changes, container resize, and scroll.
  useEffect(() => {
    updateArrows();
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tabs.length]);

  // Keep the active tab in view when it changes.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || activeId === null) return;
    const active = el.querySelector<HTMLElement>(".tab.active");
    active?.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }, [activeId]);

  if (tabs.length === 0) return null;

  const scrollBy = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const showArrows = canLeft || canRight;

  return (
    <div className="tabbar">
      {showArrows && (
        <button
          className="tab-scroll-btn"
          title="Scroll tabs left"
          disabled={!canLeft}
          onClick={() => scrollBy(-1)}
        >
          <IconChevron size={14} className="flip-h" />
        </button>
      )}
      <div className="tabbar-scroll" ref={scrollRef} onScroll={updateArrows}>
        {tabs.map((t) => (
          <div
            key={t.id}
            className={"tab" + (t.id === activeId ? " active" : "")}
            onClick={() => onActivate(t.id)}
            title={t.title || "Untitled"}
          >
            <span className="tab-icon">
              <IconDoc size={13} />
            </span>
            <span className="tab-title">{t.title || "Untitled"}</span>
            <button
              className="tab-close"
              title="Close tab"
              onClick={(e) => {
                e.stopPropagation();
                onClose(t.id);
              }}
            >
              <IconClose size={12} />
            </button>
          </div>
        ))}
      </div>
      {showArrows && (
        <button
          className="tab-scroll-btn"
          title="Scroll tabs right"
          disabled={!canRight}
          onClick={() => scrollBy(1)}
        >
          <IconChevron size={14} />
        </button>
      )}
    </div>
  );
}
