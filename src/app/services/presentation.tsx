import { useContext, useEffect, useRef, type ReactNode, type TouchEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { LanguageContext } from '../translations/language';
import { wording } from './catalog';

export const useWords = () => wording(useContext(LanguageContext));
export const crmOrigin = import.meta.env.VITE_CRM_ORIGIN || 'https://app.johncrm.com';
export const media = [
  'parfum',
  'atrium',
  'crystal',
  'pass',
  'course',
  'dining',
  'linen',
  'villa',
  'refract',
  'studio',
  'terrace',
] as const;
type Picture = (typeof media)[number];
export function Photo({
  name,
  className = '',
  eager = false,
  sizes = '100vw',
}: {
  name: Picture;
  className?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const path = '/services/images/' + name;
  // Each image is decorative. The headings and examples live in the document.
  return (
    <img
      className={'sv-photo ' + className}
      src={path + '.webp'}
      srcSet={
        path +
        '.small.webp 720w, ' +
        path +
        '.webp ' +
        (['pass', 'villa', 'refract'].includes(name) ? '1720' : '1080') +
        'w'
      }
      sizes={eager && sizes === '100vw' ? '(max-width: 767px) 1600px, 100vw' : sizes}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      alt=""
    />
  );
}
export function Action({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return (
    <a className={'sv-action site-action' + (light ? ' site-action--light' : '')} href={href}>
      {children}
      <ArrowRight aria-hidden="true" />
    </a>
  );
}

// Leave vertical gestures and pinch zoom to the browser. A deliberate
// horizontal swipe is the touch equivalent of one gallery button press.
export function useGallerySwipe(change: (delta: number) => void) {
  const start = useRef<[number, number] | null>(null);
  return {
    onTouchStart(e: TouchEvent<HTMLElement>) {
      const point = e.touches[0];
      start.current = e.touches.length === 1 ? [point.clientX, point.clientY] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e: TouchEvent<HTMLElement>) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current[0];
      const dy = e.changedTouches[0].clientY - start.current[1];
      start.current = null;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) change(dx < 0 ? 1 : -1);
    },
  };
}

// Native scroll remains in control. Two numbers per visible section choreograph
// its image masks, type and foreground independently, without React rerenders.
export function useScenes() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scenes = [...ref.current!.querySelectorAll<HTMLElement>('[data-scene]')];
    let frame = 0;
    function draw() {
      frame = 0;
      const viewport = window.innerHeight;
      const header = parseFloat(getComputedStyle(ref.current!).getPropertyValue('--header'));
      const rects = scenes.map((el) => el.getBoundingClientRect());
      scenes.forEach((el, i) => {
        const { top, bottom, height } = rects[i];
        if (!motion.matches && (bottom < -100 || top > viewport + 100)) return;
        const arrive = Math.min(1, Math.max(0, (viewport - top) / (viewport * 0.54)));
        const depart = Math.min(1, Math.max(0, (header - top) / height));
        el.style.setProperty('--enter', motion.matches || i === 0 ? '1' : arrive.toFixed(4));
        el.style.setProperty('--exit', motion.matches ? '0' : depart.toFixed(4));
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', draw);
    };
  }, []);
  return ref;
}
