import type { CSSProperties, HTMLAttributes, MouseEvent } from 'react';

type SlidingToggleProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'nav';
  index: number;
};

/** Keep the buttons or links in place. Only the highlight moves between grid cells. */
export default function SlidingToggle({
  as: Tag = 'div', index, className = '', style, ...props
}: SlidingToggleProps) {
  return (
    <Tag
      {...props}
      className={`site-toggle ${className}`}
      style={{ ...style, '--toggle-index': index } as CSSProperties}
    />
  );
}

// Diagram buttons can be in different rows or containers. Measure at activation
// so the new marker starts where the previous one is, even mid-slide.
export function slideDiagramMarker({ currentTarget, target }: MouseEvent<HTMLElement>) {
  if (!(target instanceof Element)) return;
  const next = target.closest('button[aria-pressed="false"]')?.querySelector<HTMLElement>('.toggle-marker');
  const active = currentTarget.querySelector('[aria-pressed="true"] .toggle-marker');
  if (!next || !active) return;

  const from = active.getBoundingClientRect();
  const to = next.getBoundingClientRect();
  next.style.setProperty('--toggle-from', `translate(${from.left - to.left}px, ${from.top - to.top}px)`);
}
