import type { ReactNode } from 'react';

interface Props {
  kind: string;
  children?: ReactNode;
  large?: boolean;
}

export default function StatusPill({ kind, children, large = false }: Props) {
  return <span className={`pill pill--${kind}${large ? ' pill--lg' : ''}`}>{children ?? kind}</span>;
}
