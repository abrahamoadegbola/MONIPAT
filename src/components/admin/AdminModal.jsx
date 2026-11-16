import { useEffect, useRef } from "react";

// Edit forms in the admin panel. On phones it slides up as a full-width
// sheet from the bottom; from the sm breakpoint up it's a centred dialog.
export default function AdminModal({ title, onClose, children }) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Stop the page behind from scrolling while the form is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-surface rounded-t-2xl sm:rounded-xl shadow-xl w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto overscroll-contain"
      >
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-outline-variant/30 sticky top-0 bg-surface z-10">
          <h2 className="font-headline-sm text-headline-sm text-primary truncate">{title}</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-outline hover:text-on-surface hover:bg-surface-container-low transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
