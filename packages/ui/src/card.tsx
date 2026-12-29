import type { ReactNode } from 'react';

export function Card({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <article className="rounded-lg border border-line bg-white p-4">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </article>
  );
}
