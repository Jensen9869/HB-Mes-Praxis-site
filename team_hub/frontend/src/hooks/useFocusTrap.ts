import { useEffect, useRef } from 'react';

/**
 * useFocusTrap provides an accessible focus trap, body scroll lock,
 * Escape key handling, and focus restoration to the triggering element.
 */
export function useFocusTrap(isOpen: boolean, onClose?: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    // Capture the element that triggered the modal / menu
    previousActiveElementRef.current = document.activeElement as HTMLElement | null;

    const container = containerRef.current;
    if (!container) return;

    // Save previous overflow style and lock scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    // Focus first focusable element with brief delay to ensure DOM render
    const timer = setTimeout(() => {
      if (!containerRef.current) return;
      const elements = containerRef.current.querySelectorAll(focusableSelectors);
      const focusables: HTMLElement[] = Array.from(elements)
        .map((el) => el as HTMLElement)
        .filter((el) => el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0);

      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        containerRef.current.setAttribute('tabindex', '-1');
        containerRef.current.focus();
      }
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (e.key !== 'Tab') return;

      const elements = container.querySelectorAll(focusableSelectors);
      const currentFocusables: HTMLElement[] = Array.from(elements)
        .map((el) => el as HTMLElement)
        .filter((el) => el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0);

      if (currentFocusables.length === 0) {
        e.preventDefault();
        return;
      }

      const firstElement = currentFocusables[0];
      const lastElement = currentFocusables[currentFocusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement || !container.contains(document.activeElement)) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement || !container.contains(document.activeElement)) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);

      // Restore focus to original triggering element
      const trigger = previousActiveElementRef.current;
      if (trigger && typeof trigger.focus === 'function' && document.body.contains(trigger)) {
        setTimeout(() => {
          if (document.body.contains(trigger)) {
            trigger.focus();
          }
        }, 10);
      }
    };
  }, [isOpen]);

  return containerRef;
}
