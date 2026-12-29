import type { RefObject } from 'react';
import { PENALTY_MS } from '../game/constants';
import { formatPenaltySeconds } from '../game/utils';

interface InstrumentPanelProps {
  timerValueRef: RefObject<HTMLSpanElement | null>;
  initialTimeText: string;
  nextLabel: string;
  penaltySeq: number;
  isFlashingPenalty: boolean;
}

export function InstrumentPanel({
  timerValueRef,
  initialTimeText,
  nextLabel,
  penaltySeq,
  isFlashingPenalty,
}: InstrumentPanelProps) {
  return (
    <section
      className={`instrument-panel${isFlashingPenalty ? ' flash-penalty' : ''}`}
      aria-label="計測パネル"
    >
      <div className="inst-cell">
        <span className="inst-label">タイム</span>
        <div className="inst-time-row">
          <span ref={timerValueRef} className="inst-time-val num-font">
            {initialTimeText}
          </span>
          <span className="inst-unit">秒</span>
        </div>
        {penaltySeq > 0 && (
          <span key={penaltySeq} className="penalty-float num-font" aria-live="polite">
            +{formatPenaltySeconds(PENALTY_MS)}秒
          </span>
        )}
      </div>

      <div className="inst-divider" aria-hidden="true" />

      <div className="inst-cell inst-cell-next">
        <span className="inst-label">つぎ</span>
        <span className="inst-next-val num-font">{nextLabel}</span>
      </div>
    </section>
  );
}
