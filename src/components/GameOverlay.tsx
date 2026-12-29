import { useState, type PointerEvent } from 'react';
import { GRID_SIZES, PENALTY_MS } from '../game/constants';
import type { BestRecords, GamePhase, GridSize, RunResult } from '../game/types';
import { formatPenaltySeconds, formatTime } from '../game/utils';

interface GameOverlayProps {
  phase: GamePhase;
  size: GridSize;
  bests: BestRecords;
  countdownValue: number;
  result: RunResult | null;
  onSelectSize: (size: GridSize) => void;
  onFinishIntro: () => void;
  onOpenConfirm: () => void;
  onStart: () => void;
}

const INTRO_STEPS = [
  {
    index: '01',
    title: '1 から順番にタップ',
    body: 'ランダムに並んだ数字を、1 から順番にすべてタップして消していきます。',
  },
  {
    index: '02',
    title: 'カウントダウン後に計測開始',
    body: 'スタートするまで数字は隠れており、盤面が表示されると同時にタイム計測が始まります。',
  },
  {
    index: '03',
    title: '誤タップはタイム加算',
    body: `違う数字を押すと +${formatPenaltySeconds(PENALTY_MS)}秒 のペナルティが加算されます。`,
  },
] as const;

const DIFFICULTY_META: Record<GridSize, { tag: string; range: string }> = {
  3: { tag: 'かんたん', range: '1〜9' },
  4: { tag: 'ふつう', range: '1〜16' },
  5: { tag: 'むずかしい', range: '1〜25' },
};

export function GameOverlay({
  phase,
  size,
  bests,
  countdownValue,
  result,
  onSelectSize,
  onFinishIntro,
  onOpenConfirm,
  onStart,
}: GameOverlayProps) {
  const [introStep, setIntroStep] = useState<number>(0);

  if (phase === 'playing') return null;

  const currentStep = INTRO_STEPS[introStep] ?? INTRO_STEPS[0];
  const isLastStep = introStep === INTRO_STEPS.length - 1;

  const handlePrimaryPointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    action: () => void,
  ) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    action();
  };

  const handleNextIntro = () => {
    if (isLastStep) {
      setIntroStep(0);
      onFinishIntro();
    } else {
      setIntroStep((prev) => prev + 1);
    }
  };

  const handleSkipIntro = () => {
    setIntroStep(0);
    onFinishIntro();
  };

  const selectedBest = bests[size];
  const selectedMeta = DIFFICULTY_META[size];

  return (
    <div className="modal-scrim" role="dialog" aria-modal="true">
      {phase === 'intro' && (
        <div className="modal-card">
          <div className="intro-head">
            <h2 className="modal-heading">あそびかた</h2>
            <span className="intro-step-count num-font">
              {currentStep.index} / 0{INTRO_STEPS.length}
            </span>
          </div>

          <div className="intro-progress" aria-hidden="true">
            {INTRO_STEPS.map((step, idx) => (
              <span
                key={step.index}
                className={`intro-progress-bar${idx <= introStep ? ' filled' : ''}`}
              />
            ))}
          </div>

          <div className="intro-step-box" key={currentStep.index}>
            <div className="intro-step-title">{currentStep.title}</div>
            <p className="intro-step-body">{currentStep.body}</p>
          </div>

          <button
            type="button"
            className="primary-cta"
            onPointerDown={(e) => handlePrimaryPointerDown(e, handleNextIntro)}
            onClick={(e) => {
              if (e.detail === 0) handleNextIntro();
            }}
          >
            {isLastStep && <span className="cta-indicator" aria-hidden="true" />}
            <span>{isLastStep ? '難易度を選ぶ' : '次へ'}</span>
          </button>

          <div className="modal-sub-actions">
            {introStep > 0 ? (
              <button
                type="button"
                className="modal-text-btn"
                onClick={() => setIntroStep((prev) => Math.max(0, prev - 1))}
              >
                もどる
              </button>
            ) : (
              <span />
            )}
            {!isLastStep && (
              <button type="button" className="modal-text-btn" onClick={handleSkipIntro}>
                スキップ
              </button>
            )}
          </div>
        </div>
      )}

      {phase === 'confirm' && (
        <div className="modal-card">
          <h2 className="modal-heading">難易度の確認</h2>

          <div className="difficulty-grid" role="radiogroup" aria-label="難易度を選択">
            {GRID_SIZES.map((gridSize) => {
              const active = gridSize === size;
              return (
                <button
                  key={gridSize}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`difficulty-option${active ? ' active' : ''}`}
                  onClick={() => onSelectSize(gridSize)}
                >
                  <span className="difficulty-size num-font">
                    {gridSize}×{gridSize}
                  </span>
                  <span className="difficulty-tag">{DIFFICULTY_META[gridSize].tag}</span>
                </button>
              );
            })}
          </div>

          <div className="confirm-summary">
            <span>
              数字 <strong className="num-font">{selectedMeta.range}</strong>
            </span>
            <span className="confirm-summary-sep" aria-hidden="true">
              ・
            </span>
            <span>
              ベスト{' '}
              <strong className="num-font">
                {selectedBest !== undefined ? `${formatTime(selectedBest)}秒` : '--.---秒'}
              </strong>
            </span>
          </div>

          <button
            type="button"
            className="primary-cta"
            onPointerDown={(e) => handlePrimaryPointerDown(e, onStart)}
            onClick={(e) => {
              if (e.detail === 0) onStart();
            }}
          >
            <span className="cta-indicator" aria-hidden="true" />
            <span>始める</span>
          </button>
        </div>
      )}

      {phase === 'countdown' && (
        <div className="countdown-wrap" aria-live="assertive">
          <span key={countdownValue} className="countdown-num num-font">
            {countdownValue}
          </span>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="modal-card">
          <div className="result-hero">
            <span className="result-sublabel">
              <span className="num-font">
                {size}×{size}
              </span>{' '}
              クリアタイム
            </span>
            <div className="result-time-big num-font">
              {formatTime(result.elapsedMs)}
              <span className="result-time-unit">秒</span>
            </div>
            <div className="result-meta-row">
              {result.isNewBest && <span className="res-pill res-pill-good">自己ベスト更新</span>}
              {result.misses === 0 ? (
                <span className="res-pill res-pill-good">ノーミス</span>
              ) : (
                <span className="res-pill res-pill-miss">
                  ミス <span className="num-font">{result.misses}</span>回 (
                  <span className="num-font">+{formatPenaltySeconds(result.penaltyMs)}</span>秒)
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            className="primary-cta"
            onPointerDown={(e) => handlePrimaryPointerDown(e, onStart)}
            onClick={(e) => {
              if (e.detail === 0) onStart();
            }}
          >
            <span className="cta-indicator" aria-hidden="true" />
            <span>もう一回挑戦</span>
          </button>
          <div className="modal-sub-actions center">
            <button type="button" className="modal-text-btn" onClick={onOpenConfirm}>
              難易度を変える
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
