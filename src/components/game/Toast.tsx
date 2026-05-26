import { useEffect } from 'react';
import styles from './game.module.css';

interface ToastProps {
  id: number;
  message: string;
  durationMs?: number;
  onHide: (id: number) => void;
}

export function Toast({ id, message, durationMs = 1500, onHide }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(() => onHide(id), durationMs);
    return () => clearTimeout(t);
  }, [id, durationMs, onHide]);

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      {message}
    </div>
  );
}
