// src/components/sorting/SortingGame.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import FinishPopup from "../FinishPopup";
import { buildSortingSnapshot } from "./buildSortingSnapshot";
import styles from "./SortingGame.module.css";
import type { Bucket, Item, SortingAttemptSnapshot } from "./types";
import { useFirstAttempt } from "./useFirstAttempt";

type Props = {
  onLeave?: () => void;
  onFirstAttempt?: (snapshot: SortingAttemptSnapshot) => void; // teacher hook
  studentId?: string;
  studentName?: string;
};

// NOTE: Replace “masturbation” items if using in school context
const ALL_ITEMS: Item[] = [
  { id: "bath", label: "bath", img: "sorting/bath.jpg", correct: "private" },
  { id: "clean_room", label: "clean room", img: "sorting/clean_room.jpg", correct: "private" },
  { id: "computer", label: "computer", img: "sorting/computer.jpg", correct: "public" },
  { id: "female_masturbation", label: "female masturbation", img: "sorting/female_masturbation.jpg", correct: "private" },
  { id: "go_outside", label: "go outside", img: "sorting/go_outside.jpg", correct: "public" },
  { id: "music", label: "listen to music", img: "sorting/listen_to_music.jpg", correct: "public" },
  { id: "male_masturbation", label: "male masturbation", img: "sorting/male_masturbation.jpg", correct: "private" },
  { id: "read", label: "read", img: "sorting/read.jpg", correct: "public" },
  { id: "shower", label: "shower", img: "sorting/shower.jpg", correct: "private" },
  { id: "smartphone", label: "smartphone", img: "sorting/smartphone.jpg", correct: "public" },
];

export default function SortingGame({
  onLeave,
  onFirstAttempt,
  studentId,
  studentName,
}: Props) {
  // placement state
  const [placement, setPlacement] = useState<Record<string, Bucket>>(() => {
    const m: Record<string, Bucket> = {};
    ALL_ITEMS.forEach((it) => (m[it.id] = "bank"));
    return m;
  });

  const [dragOver, setDragOver] = useState<Bucket | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showAnswerColors, setShowAnswerColors] = useState(false);
  const [score, setScore] = useState<{ correct: number; total: number } | null>(null);

  const [showCongrats, setShowCongrats] = useState(false);
  const firstModalBtnRef = useRef<HTMLButtonElement | null>(null);

  // FIRE FIRST ATTEMPT ONCE
  const emitFirstAttempt = useFirstAttempt(onFirstAttempt);

  useEffect(() => {
    if (showCongrats && firstModalBtnRef.current) {
      firstModalBtnRef.current.focus();
    }
  }, [showCongrats]);

  // Group items into buckets (bank, private, public)
  const byBucket = useMemo(() => {
    const b: Record<Bucket, Item[]> = { bank: [], private: [], public: [] };
    ALL_ITEMS.forEach((it) => b[placement[it.id]].push(it));
    return b;
  }, [placement]);

  /** DRAG LOGIC */
  const onDragStart = (e: React.DragEvent, id: string) => {
    if (submitted && showAnswerColors) return; // locked after submit
    e.dataTransfer.setData("text/plain", id);
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver = (e: React.DragEvent, bucket: Bucket) => {
    if (submitted && showAnswerColors) return;
    e.preventDefault();
    setDragOver(bucket);
  };

  const onDrop = (e: React.DragEvent, bucket: Bucket) => {
    if (submitted && showAnswerColors) return;
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!id) return;
    setPlacement((prev) => ({ ...prev, [id]: bucket }));
    setDragOver(null);
  };

  /** SUBMIT: compute score + freeze game + emit FIRST ATTEMPT snapshot */
  const handleSubmit = () => {
    const snapshot = buildSortingSnapshot(ALL_ITEMS, placement, {
      studentId,
      studentName,
      attempt: 1,
    });

    // update UI
    setScore(snapshot.score);
    setSubmitted(true);
    setShowAnswerColors(true);

    // emit ONLY ONCE
    emitFirstAttempt(snapshot);
  };

  /** Reset (for student retry) */
  const handleResetAll = () => {
    const reset: Record<string, Bucket> = {};
    ALL_ITEMS.forEach((it) => (reset[it.id] = "bank"));
    setPlacement(reset);
    setSubmitted(false);
    setShowAnswerColors(false);
    setScore(null);
    // do NOT reset firstAttemptRef — first attempt stays recorded
  };

  /** Finish modal */
  const openFinishModal = () => setShowCongrats(true);

  const handlePlayAgain = () => {
    setShowCongrats(false);
    handleResetAll();
  };

  const handleLeave = () => {
    setShowCongrats(false);
    if (onLeave) onLeave();
    else window.location.href = "/home";
  };

  const cardBorder = (it: Item) => {
    if (!showAnswerColors) return { borderColor: "#E6E6E6" };
    return {
      borderColor: placement[it.id] === it.correct ? "#22c55e" : "#f87171",
    };
  };

  /** ZONE component */
  const Zone: React.FC<{ bucket: Bucket; title: string; children?: React.ReactNode }> =
    ({ bucket, title, children }) => (
      <div
        onDragOver={(e) => onDragOver(e, bucket)}
        onDrop={(e) => onDrop(e, bucket)}
        className={`${styles.zoneBox} ${dragOver === bucket ? styles.zoneBoxActive : ""}`}
      >
        <div className={styles.zoneTitle}>{title}</div>
        <div className={styles.zoneInner}>{children}</div>
      </div>
    );

  /** CARD component */
  const Card: React.FC<{ item: Item }> = ({ item }) => (
    <div
      draggable={!submitted || !showAnswerColors}
      onDragStart={(e) => onDragStart(e, item.id)}
      className={styles.card}
      style={cardBorder(item)}
      aria-label={item.label}
      title={item.label}
    >
      <div className={styles.cardImageBox}>
        <img src={`/${item.img}`} alt={item.label} className={styles.cardImage} draggable={false} />
      </div>
      <div className={styles.cardLabel}>{item.label}</div>
    </div>
  );

  /** RENDER */
  return (
    <>
      <div className={styles.frameGrid}>
        {/* Status / score */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className={styles.badge} style={{ background: "#FFF3C4", color: "#754024" }}>
            {!submitted ? (
              <>Sort the cards into Private or Public, then press Submit when you’re done!</>
            ) : (
              <>Review the green/red highlights. Press Try Again if you want another attempt!</>
            )}
          </div>

          {score && (
            <div
              className={styles.badge}
              style={{ background: "#E8FFF1", color: "#1B7F3B", border: "1px solid #C9F1D9" }}
            >
              Score: <b style={{ marginLeft: 8 }}>{score.correct}</b> / {score.total}
            </div>
          )}
        </div>

        {/* Zones */}
        <div className={styles.zonesGrid}>
          <Zone bucket="bank" title="">
            {byBucket.bank.map((it) => <Card key={it.id} item={it} />)}
            {byBucket.bank.length === 0 && (
              <div style={{ color: "#888" }}>All cards have been placed.</div>
            )}
          </Zone>

          <div className={styles.twoCol}>
            <Zone bucket="private" title="Private">
              {byBucket.private.map((it) => <Card key={it.id} item={it} />)}
            </Zone>
            <Zone bucket="public" title="Public">
              {byBucket.public.map((it) => <Card key={it.id} item={it} />)}
            </Zone>
          </div>
        </div>

        {/* Buttons */}
        <div className={styles.buttonRow}>
          {!submitted ? (
            <>
              <button
                onClick={handleSubmit}
                className="rounded-2xl px-6 py-3 shadow"
                style={{ background: "#F3D34A", color: "#754024" }}
              >
                Submit
              </button>

              <button
                onClick={handleResetAll}
                className="rounded-2xl px-5 py-3 border border-[#E0E0E0] text-[#754024] bg-white"
              >
                Reset all to top
              </button>
            </>
          ) : (
            <>
              <button
                onClick={openFinishModal}
                className="rounded-2xl px-6 py-3 shadow"
                style={{ background: "#F3D34A", color: "#754024" }}
              >
                Finish
              </button>

              <button
                onClick={handleResetAll}
                className="rounded-2xl px-5 py-3 border border-[#E0E0E0] text-[#754024] bg-white"
              >
                Try again
              </button>

              <div className="flex items-center gap-4 ml-auto">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded border border-green-500" />
                  <span style={{ color: "#4A4A4A" }}>Correct</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-4 h-4 rounded border border-red-400" />
                  <span style={{ color: "#4A4A4A" }}>Incorrect</span>
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <FinishPopup
        open={showCongrats}
        onPlayAgain={handlePlayAgain}
        onLeave={handleLeave}
      />
    </>
  );
}
