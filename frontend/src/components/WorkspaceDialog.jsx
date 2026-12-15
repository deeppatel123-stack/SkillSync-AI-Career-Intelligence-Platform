import { useEffect, useId, useRef } from 'react';

export default function WorkspaceDialog({ title, children, onClose, busy = false }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = ref.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);

  return (
    <dialog className="workspace-opportunity-dialog" ref={ref} aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      if (!busy) onClose();
    }}>
      <header>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="workspace-icon-button" aria-label="Close dialog" disabled={busy} onClick={onClose}>
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </header>
      <div className="workspace-opportunity-dialog-body">{children}</div>
    </dialog>
  );
}
