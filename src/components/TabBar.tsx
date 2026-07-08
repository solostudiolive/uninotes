import { IconDoc, IconClose } from "./icons";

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
  if (tabs.length === 0) return null;

  return (
    <div className="tabbar">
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
  );
}
