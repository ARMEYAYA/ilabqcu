import { useEffect } from 'react';
import { useApp } from '../store/appContext';

export default function usePopover(id, triggerRef, contentRef) {
  const { openPopoverId, openPopover, closePopover } = useApp();

  const toggle = (event) => {
    openPopover(id, event?.currentTarget || triggerRef?.current);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && openPopoverId === id) {
        closePopover(true);
      }
    };
    const handlePointerDown = (event) => {
      if (openPopoverId !== id) return;
      const trigger = triggerRef?.current;
      const content = contentRef?.current;
      if (trigger && trigger.contains(event.target)) return;
      if (content && content.contains(event.target)) return;
      closePopover(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [id, openPopoverId, triggerRef, contentRef, closePopover, openPopover]);

  return {
    isOpen: openPopoverId === id,
    toggle,
    close: () => closePopover(true),
  };
}
