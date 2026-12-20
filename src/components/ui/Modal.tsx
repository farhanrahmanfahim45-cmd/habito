import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { ReactNode } from "react";
import { X } from "lucide-react";

/** Minimal accessible dialog. Later phases reuse it for inquiry and filters. */
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Callers pass inline onClose arrows, so its identity changes on every
  // render. Depending on it here re-ran this effect on every keystroke in
  // the area search, and panelRef.focus() stole focus from the input,
  // closing the mobile keyboard after each letter. Keep the latest
  // callback in a ref and run the effect only when the dialog opens.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // Focus the panel only if nothing inside (e.g. an autoFocus search
    // input) has already claimed focus.
    if (!panelRef.current?.contains(document.activeElement)) {
      panelRef.current?.focus();
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  // Rendered into <body>. Inside a scrolling or transformed ancestor — the
  // sticky filter panel, for one — a fixed element is positioned against that
  // ancestor instead of the viewport, which is what put the area picker below
  // the results rather than over them.
  return createPortal(
    <div className="fade fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-ink/50"
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="sheet relative max-h-[85dvh] w-full overflow-y-auto overscroll-contain rounded-t-sheet bg-surface pb-[env(safe-area-inset-bottom)] shadow-sheet sm:max-w-lg sm:rounded-card sm:pb-0"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-hairline-strong sm:hidden" aria-hidden />
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="press grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ivory-deep hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="sticky bottom-0 border-t border-hairline bg-surface px-5 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
