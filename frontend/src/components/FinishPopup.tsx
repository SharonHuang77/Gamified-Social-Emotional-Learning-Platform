
import { useEffect, useRef } from "react";
import styles from "./SortingGame/SortingGame.module.css"; 

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  onPlayAgain: () => void;
  onLeave: () => void;
};

export default function FinishPopup({
  open,
  title = "🎉 Congratulations!",
  message = "You’ve completed the challenge. Would you like to play again or leave?",
  onPlayAgain,
  onLeave,
}: Props) {
  const firstButtonRef = useRef<HTMLButtonElement | null>(null);

  // Autofocus when opened
  useEffect(() => {
    if (open && firstButtonRef.current) {
      firstButtonRef.current.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className={styles.modalOverlay}
      role="dialog"
      aria-modal="true"
    >
      <div className={styles.modalCard}>
        <h2 className={styles.modalTitle}>{title}</h2>

        <p className={styles.modalText}>{message}</p>

        <div className={styles.modalButtons}>
          <button
            ref={firstButtonRef}
            onClick={onPlayAgain}
            className={styles.modalPrimary}
          >
            Play again
          </button>

          <button
            onClick={onLeave}
            className={styles.modalSecondary}
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}
