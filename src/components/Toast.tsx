import { useEffect } from 'react';

export interface ToastData {
  id: number;
  message: string;
  onUndo?: () => void;
}

// Feedback inmediato + deshacer, en lugar de un modal de confirmación.
export default function Toast({ toast, onDismiss }: { toast: ToastData | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(onDismiss, 8000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast__msg">{toast.message}</span>
      {toast.onUndo && (
        <button type="button" className="toast__undo" onClick={() => { toast.onUndo?.(); onDismiss(); }}>
          Deshacer
        </button>
      )}
    </div>
  );
}
