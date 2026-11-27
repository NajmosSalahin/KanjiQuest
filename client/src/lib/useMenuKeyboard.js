import { useEffect, useRef } from 'react';

/**
 * Menu button keyboard contract:
 * - opening focuses the first item
 * - ArrowDown/ArrowUp cycle, Home/End jump
 * - Escape closes and returns focus to the trigger
 * - outside pointerdown closes
 *
 * `itemSelector` lets the same hook serve ARIA menus and plain nav lists.
 */
export function useMenuKeyboard({ open, onClose, itemSelector = '[role="menuitem"]' }) {
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const menu = menuRef.current;
    if (!menu) return undefined;

    const items = () =>
      Array.from(menu.querySelectorAll(itemSelector)).filter(
        (item) => !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true'
      );

    items()[0]?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        triggerRef.current?.focus();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

      const list = items();
      if (list.length === 0) return;
      event.preventDefault();

      const index = list.indexOf(document.activeElement);
      let nextIndex;
      if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = list.length - 1;
      else if (event.key === 'ArrowDown') nextIndex = index < 0 ? 0 : (index + 1) % list.length;
      else nextIndex = index < 0 ? list.length - 1 : (index - 1 + list.length) % list.length;

      list[nextIndex].focus();
    }

    function onPointerDown(event) {
      if (menu.contains(event.target) || triggerRef.current?.contains(event.target)) return;
      onClose();
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, onClose, itemSelector]);

  return { triggerRef, menuRef };
}
