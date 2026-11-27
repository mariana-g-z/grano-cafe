import type { ReactNode } from 'react';

interface Props {
  kind?: 'empty' | 'loading' | 'error';
  title?: string;
  text?: string;
  action?: ReactNode;
}

export default function StatePanel({ kind = 'empty', title, text, action }: Props) {
  return (
    <div className={`state-panel state-panel--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'loading' && <div className="spinner" aria-hidden="true" />}
      {title && <p className="state-panel__title">{title}</p>}
      {text && <p className="state-panel__text">{text}</p>}
      {action}
    </div>
  );
}
