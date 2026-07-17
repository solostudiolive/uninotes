import { useEffect, useRef, useState } from "react";

// Themed replacement for window.prompt / window.confirm.
export interface PromptDialog {
  kind: "prompt";
  title: string;
  label?: string;
  initial?: string;
  placeholder?: string;
  confirmLabel?: string;
  onSubmit: (value: string) => void;
}

export interface ConfirmDialog {
  kind: "confirm";
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

export type DialogState = PromptDialog | ConfirmDialog;

export default function Modal({
  state,
  onClose,
}: {
  state: DialogState;
  onClose: () => void;
}) {
  const [value, setValue] = useState(
    state.kind === "prompt" ? state.initial ?? "" : ""
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus + select the field (prompt) so typing replaces immediately.
  useEffect(() => {
    if (state.kind === "prompt") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    if (state.kind === "prompt") {
      const v = value.trim();
      if (v) state.onSubmit(v);
    } else {
      state.onConfirm();
    }
    onClose();
  };

  const confirmDisabled = state.kind === "prompt" && !value.trim();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-title">{state.title}</div>

        {state.kind === "prompt" ? (
          <>
            {state.label && <label className="modal-label">{state.label}</label>}
            <input
              ref={inputRef}
              className="modal-input"
              value={value}
              placeholder={state.placeholder}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
            />
          </>
        ) : (
          <p className="modal-message">{state.message}</p>
        )}

        <div className="modal-actions">
          <button className="modal-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            className={
              "modal-btn modal-btn--primary" +
              (state.kind === "confirm" && state.danger
                ? " modal-btn--danger"
                : "")
            }
            disabled={confirmDisabled}
            onClick={submit}
          >
            {state.kind === "prompt"
              ? state.confirmLabel ?? "Save"
              : state.confirmLabel ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
