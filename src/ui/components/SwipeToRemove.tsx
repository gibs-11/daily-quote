import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

// How far, in pixels, a finger must travel sideways to count as a swipe.
const SWIPE_DISTANCE = 40;

/** Swiping the content to the left reveals a Remove button behind it. */
export function SwipeToRemove({
  onRemove,
  children,
}: {
  onRemove: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (!open) return;
    const closeOnPressElsewhere = (event: Event) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnPressElsewhere);
    return () => document.removeEventListener('pointerdown', closeOnPressElsewhere);
  }, [open]);

  function press({ clientX, clientY }: PointerEvent) {
    start.current = { x: clientX, y: clientY };
    swiped.current = false;
  }

  function release({ clientX, clientY }: PointerEvent) {
    if (!start.current) return;
    const dx = clientX - start.current.x;
    const dy = clientY - start.current.y;
    start.current = null;

    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      setOpen(dx < 0);
    }
  }

  // The browser cancels the pointer when it starts scrolling.
  function cancel() {
    start.current = null;
  }

  // A swipe may end in a click, and a tap on an open card only closes it.
  function click(event: MouseEvent) {
    if (!swiped.current && !open) return;
    event.preventDefault();
    event.stopPropagation();
    if (!swiped.current) setOpen(false);
    swiped.current = false;
  }

  return (
    <div ref={container} className={open ? 'swipe is-open' : 'swipe'}>
      {open && (
        <button type="button" className="swipe-remove" onClick={onRemove}>
          Remove
        </button>
      )}
      <div
        className="swipe-content"
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={cancel}
        onClickCapture={click}
      >
        {children}
      </div>
    </div>
  );
}
