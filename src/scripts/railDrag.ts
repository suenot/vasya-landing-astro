// Drag and drop for the demo rail: VasyaApp's src/components/Accounts/railDrag.ts without Solid.
// Press an account or a folder and move (on touch: hold still first): a lifted copy follows the
// pointer, a line shows where it goes, and an account or folder under the pointer lights up when
// the drop would make a folder or add to one. Escape or a cancelled pointer drops nothing; a click
// right after a drag is swallowed.
import { railKey, type RailDrop, type RailItem } from './railLayout';

/** Mouse movement before a press turns into a drag. */
const MOUSE_THRESHOLD_PX = 5;
/** On a touch screen a drag starts after a still press; moving earlier scrolls the page. */
const TOUCH_HOLD_MS = 350;
const TOUCH_SLOP_PX = 8;
/** A closed folder held under a dragged account opens, as on a phone home screen. */
const SPRING_OPEN_MS = 600;
/** Half the gap between rail items: where the insertion line sits. */
const HALF_GAP_PX = 5;
const LINE_WIDTH_PX = 40;
const EASE = 'cubic-bezier(0.2, 0.9, 0.25, 1)';

export interface RailLine { x: number; y: number; width: number }

export interface RailDropView {
  drop: RailDrop;
  /** Insertion line, viewport coordinates. */
  line?: RailLine;
  /** Key of the account or folder that takes the drop (a new folder, or into a folder). */
  target?: string;
}

export interface RailDragOptions {
  /** The rail list: top-level items are its children with `data-rail-key`. */
  list: HTMLElement;
  /** A finished drag; `from` is where the dragged item was last seen, for the settle animation. */
  drop: (item: RailItem, drop: RailDrop, from: DOMRect) => void;
  /** A closed folder held under a dragged account. */
  open: (folderId: string) => void;
  /** A touch press held still and released: the context menu. */
  menu: (item: RailItem, x: number, y: number) => void;
}

const itemOf = (key: string): RailItem => ({ kind: key.startsWith('a:') ? 'account' : 'folder', id: key.slice(2) });
const lineAt = (box: DOMRect, y: number): RailLine => ({ x: box.left + box.width / 2, y, width: Math.min(LINE_WIDTH_PX, box.width) });
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where a drag at (x, y) would land. Pure DOM reads. */
export function findDrop(list: HTMLElement, item: RailItem, x: number, y: number): RailDropView | null {
  const box = list.getBoundingClientRect();
  if (x < box.left - 56 || x > box.right + 56) return null;
  const key = railKey(item);
  const tops = Array.from(list.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.railKey && el.dataset.railKey !== key,
  );
  if (tops.length === 0) return null;
  const lastTop = tops[tops.length - 1].getBoundingClientRect();
  const end = (): RailDropView => ({ drop: { at: 'end' }, line: lineAt(lastTop, lastTop.bottom + HALF_GAP_PX) });

  if (item.kind === 'folder') {
    for (const el of tops) {
      const r = el.getBoundingClientRect();
      if (y < r.top + r.height / 2) return { drop: { at: 'before', item: itemOf(el.dataset.railKey!) }, line: lineAt(r, r.top - HALF_GAP_PX) };
    }
    return end();
  }

  if (y > lastTop.bottom + HALF_GAP_PX) return end();
  const candidates = Array.from(list.querySelectorAll<HTMLElement>('[data-rail-key^="a:"], [data-rail-head]'))
    .filter((el) => el.dataset.railKey !== key && !el.closest('[inert]'));
  let best: HTMLElement | undefined;
  let bestBox: DOMRect | undefined;
  let bestDistance = Infinity;
  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    const distance = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
    if (distance < bestDistance) [best, bestBox, bestDistance] = [el, r, distance];
  }
  if (!best || !bestBox) return end();
  const r = bestBox;
  const rel = (y - r.top) / r.height;

  const folderId = best.dataset.railHead;
  if (folderId) {
    const root = best.closest<HTMLElement>('[data-rail-key]') ?? best;
    const rootBox = root.getBoundingClientRect();
    const folder: RailItem = { kind: 'folder', id: folderId };
    const open = root.classList.contains('open');
    if (rel < (open ? 0.35 : 0.28)) return { drop: { at: 'before', item: folder }, line: lineAt(r, rootBox.top - HALF_GAP_PX) };
    if (!open && rel > 0.72) {
      return root === tops[tops.length - 1] ? end() : { drop: { at: 'after', item: folder }, line: lineAt(r, rootBox.bottom + HALF_GAP_PX) };
    }
    if (open) {
      const first = Array.from(root.querySelectorAll<HTMLElement>('.railFolderList > [data-rail-key]')).find((el) => el.dataset.railKey !== key);
      if (first) {
        const fr = first.getBoundingClientRect();
        return { drop: { at: 'before', item: itemOf(first.dataset.railKey!) }, line: lineAt(fr, fr.top - HALF_GAP_PX) };
      }
    }
    return { drop: { at: 'into', folder: folderId }, target: 'f:' + folderId };
  }

  const target = itemOf(best.dataset.railKey!);
  const before: RailDropView = { drop: { at: 'before', item: target }, line: lineAt(r, r.top - HALF_GAP_PX) };
  const after: RailDropView = { drop: { at: 'after', item: target }, line: lineAt(r, r.bottom + HALF_GAP_PX) };
  // Inside a folder only the order changes; a loose account dropped on in the middle makes a folder.
  if (best.dataset.in) return rel < 0.5 ? before : after;
  if (rel < 0.28) return before;
  if (rel > 0.72) return after;
  return { drop: { at: 'merge', account: target.id }, target: best.dataset.railKey };
}

/**
 * Animates rail items from where they were to where a change puts them (FLIP). `change` rebuilds
 * the rail; items are matched by `data-flip` before and after. A child that moves with its folder
 * only plays its own part of the move. `from` overrides the start of one item: the dragged one
 * starts where the ghost was dropped.
 */
export function flip(list: HTMLElement, change: () => void, from?: { key: string; rect: DOMRect }) {
  if (reduced()) {
    change();
    return;
  }
  const visible = (el: HTMLElement) => !el.closest('[inert]');
  const before = new Map<string, DOMRect>();
  for (const el of list.querySelectorAll<HTMLElement>('[data-flip]')) if (visible(el)) before.set(el.dataset.flip!, el.getBoundingClientRect());
  if (from) before.set(from.key, from.rect);
  change();
  const moves = new Map<HTMLElement, { dx: number; dy: number }>();
  for (const el of list.querySelectorAll<HTMLElement>('[data-flip]')) {
    if (!visible(el)) continue;
    const a = before.get(el.dataset.flip!);
    if (!a) {
      el.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE });
      continue;
    }
    const b = el.getBoundingClientRect();
    moves.set(el, { dx: a.left - b.left, dy: a.top - b.top });
  }
  for (const [el, move] of moves) {
    const parent = el.parentElement?.closest<HTMLElement>('[data-flip]');
    const carried = parent ? moves.get(parent) : undefined;
    const dx = move.dx - (carried?.dx ?? 0);
    const dy = move.dy - (carried?.dy ?? 0);
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 300, easing: EASE });
  }
}

/** A short bump on an element that took a drop. */
export function bump(el: Element | null | undefined) {
  if (!el || reduced()) return;
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 320, easing: EASE });
}

/** Marks the dragged item and the drop target, and draws the insertion line. */
function paint(list: HTMLElement, line: HTMLElement, key: string | null, view: RailDropView | null) {
  list.querySelectorAll<HTMLElement>('.dragSource, .dropMerge, .dropInto').forEach((el) => el.classList.remove('dragSource', 'dropMerge', 'dropInto'));
  if (key) list.querySelector<HTMLElement>('[data-rail-key="' + key + '"]')?.classList.add('dragSource');
  if (view?.target) list.querySelector<HTMLElement>('[data-rail-key="' + view.target + '"]')?.classList.add(view.target.startsWith('f:') ? 'dropInto' : 'dropMerge');
  line.hidden = !view?.line;
  if (view?.line) {
    line.style.left = view.line.x - view.line.width / 2 + 'px';
    line.style.top = view.line.y - 1.5 + 'px';
    line.style.width = view.line.width + 'px';
  }
}

export function createRailDrag(options: RailDragOptions) {
  let stop: ((commit: boolean) => void) | undefined;
  let dragging = false;
  let touchPress = false;
  const line = document.createElement('div');
  line.className = 'railDropLine';
  line.hidden = true;
  document.body.appendChild(line);

  const swallowClick = () => {
    const swallow = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
  };

  const press = (e: PointerEvent, item: RailItem, handle: HTMLElement) => {
    if (e.button !== 0 || stop) return;
    const moving = item.kind === 'folder' ? handle.closest<HTMLElement>('[data-rail-key]') ?? handle : handle;
    const touch = e.pointerType === 'touch';
    const start = { x: e.clientX, y: e.clientY };
    let last = start;
    let ghost: HTMLElement | null = null;
    let size = { w: 0, h: 0 };
    let offset = { x: 0, y: 0 };
    let view: RailDropView | null = null;
    let moved = false;
    let spring: { folder: string; timer: number } | null = null;
    let hold = 0;
    touchPress = touch;

    const place = (x: number, y: number) => {
      // translate, not transform: the lifted look scales the ghost with `scale`, about its centre.
      if (ghost) ghost.style.translate = `${x - offset.x}px ${y - offset.y}px`;
    };
    const begin = () => {
      const r = moving.getBoundingClientRect();
      size = { w: r.width, h: r.height };
      offset = { x: start.x - r.left, y: start.y - r.top };
      ghost = moving.cloneNode(true) as HTMLElement;
      for (const node of [ghost, ...ghost.querySelectorAll<HTMLElement>('*')]) {
        for (const attr of ['data-rail-key', 'data-rail-head', 'data-flip', 'data-acc', 'data-folder', 'id']) node.removeAttribute(attr);
      }
      ghost.classList.remove('dragSource', 'dropMerge', 'dropInto');
      ghost.classList.add('railGhost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      // The mockup is transformed (scroll-linked tilt), which would trap a fixed element inside it,
      // so the ghost lives in <body> and takes the rail's colours along.
      const railStyle = getComputedStyle(options.list.closest('.rail') ?? options.list);
      for (const v of ['--rail-bg', '--gap']) {
        const value = railStyle.getPropertyValue(v);
        if (value) ghost.style.setProperty(v, value);
      }
      document.body.appendChild(ghost);
      place(last.x, last.y);
      document.documentElement.classList.add('railDragging');
      dragging = true;
      paint(options.list, line, railKey(item), null);
      if (touch) navigator.vibrate?.(8);
    };
    const springAt = (next: RailDropView | null) => {
      const folder = next?.drop.at === 'into' ? next.drop.folder : null;
      if (spring?.folder === folder) return;
      if (spring) clearTimeout(spring.timer);
      spring = folder
        ? { folder, timer: window.setTimeout(() => { spring = null; options.open(folder); }, SPRING_OPEN_MS) }
        : null;
    };

    const move = (ev: PointerEvent) => {
      last = { x: ev.clientX, y: ev.clientY };
      const distance = Math.hypot(ev.clientX - start.x, ev.clientY - start.y);
      if (!ghost) {
        if (touch) {
          if (distance > TOUCH_SLOP_PX) finish(false);
          return;
        }
        if (distance < MOUSE_THRESHOLD_PX) return;
        begin();
      }
      if (distance > TOUCH_SLOP_PX) moved = true;
      place(ev.clientX, ev.clientY);
      view = findDrop(options.list, item, ev.clientX, ev.clientY);
      springAt(view);
      paint(options.list, line, railKey(item), view);
    };
    const finish = (commit: boolean) => {
      clearTimeout(hold);
      if (spring) clearTimeout(spring.timer);
      spring = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('touchmove', block);
      window.removeEventListener('dragstart', noNative, true);
      stop = undefined;
      touchPress = false;
      if (!ghost) return;
      const r = ghost.getBoundingClientRect();
      // The ghost is drawn lifted (scaled about its centre): the item's own box sits inside it.
      const from = new DOMRect(r.left + (r.width - size.w) / 2, r.top + (r.height - size.h) / 2, size.w, size.h);
      ghost.remove();
      ghost = null;
      dragging = false;
      document.documentElement.classList.remove('railDragging');
      paint(options.list, line, null, null);
      swallowClick();
      if (touch && !moved && commit) options.menu(item, last.x, last.y);
      else if (commit && view) options.drop(item, view.drop, from);
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopPropagation();
      finish(false);
    };
    const block = (ev: TouchEvent) => {
      if (ghost && ev.cancelable) ev.preventDefault();
    };
    // The browser's own drag of a picture or a selection would cancel the pointer stream.
    const noNative = (ev: DragEvent) => ev.preventDefault();

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('dragstart', noNative, true);
    if (touch) {
      window.addEventListener('touchmove', block, { passive: false });
      hold = window.setTimeout(begin, TOUCH_HOLD_MS);
    }
    stop = finish;
  };

  return {
    press,
    /** A drag is on: menus must not open over it. */
    dragging: () => dragging,
    /** A touch press is on: the browser's own long-press menu must not open over it. */
    busy: () => touchPress,
  };
}
