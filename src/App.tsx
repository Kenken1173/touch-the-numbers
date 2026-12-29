import { useCallback, useEffect, useRef, useState } from 'react';
import { GameBoard } from './components/GameBoard';
import { GameOverlay } from './components/GameOverlay';
import { InstrumentPanel } from './components/InstrumentPanel';
import {
  COUNTDOWN_STEP_MS,
  COUNTDOWN_STEPS,
  DEFAULT_GRID_SIZE,
  GRID_SIZES,
  PENALTY_MS,
  WRONG_FEEDBACK_MS,
} from './game/constants';
import type { BestRecords, GamePhase, GridSize, RunResult, WrongTapFeedback } from './game/types';
import {
  createShuffledBoard,
  formatTime,
  hasSeenIntro,
  loadBestRecords,
  markIntroSeen,
  saveBestRecords,
} from './game/utils';

export function App() {
  const [size, setSize] = useState<GridSize>(DEFAULT_GRID_SIZE);
  const [phase, setPhase] = useState<GamePhase>(() => (hasSeenIntro() ? 'confirm' : 'intro'));
  const [introOpenSeq, setIntroOpenSeq] = useState<number>(0);
  const [numbers, setNumbers] = useState<number[]>(() => createShuffledBoard(DEFAULT_GRID_SIZE));
  const [nextNum, setNextNum] = useState<number>(1);
  const [clearedNumbers, setClearedNumbers] = useState<Set<number>>(() => new Set());
  const [countdownValue, setCountdownValue] = useState<number>(COUNTDOWN_STEPS[0]);
  const [bests, setBests] = useState<BestRecords>(() => loadBestRecords());
  const [result, setResult] = useState<RunResult | null>(null);
  const [wrongFeedback, setWrongFeedback] = useState<WrongTapFeedback | null>(null);
  const [penaltySeq, setPenaltySeq] = useState<number>(0);
  const [isFlashingPenalty, setIsFlashingPenalty] = useState<boolean>(false);

  // Refs for low-latency timing without 60fps React re-renders
  const timerValueRef = useRef<HTMLSpanElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const wrongClearTimerRef = useRef<number | null>(null);
  const flashClearTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const penaltyMsRef = useRef<number>(0);
  const missesRef = useRef<number>(0);
  const nextNumRef = useRef<number>(1);
  const phaseRef = useRef<GamePhase>(phase);
  const sizeRef = useRef<GridSize>(size);
  const bestsRef = useRef<BestRecords>(bests);

  phaseRef.current = phase;
  sizeRef.current = size;
  bestsRef.current = bests;

  const setTimerDisplay = useCallback((ms: number) => {
    if (timerValueRef.current) {
      timerValueRef.current.textContent = formatTime(ms);
    }
  }, []);

  const stopAllTimers = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (wrongClearTimerRef.current !== null) {
      window.clearTimeout(wrongClearTimerRef.current);
      wrongClearTimerRef.current = null;
    }
    if (flashClearTimerRef.current !== null) {
      window.clearTimeout(flashClearTimerRef.current);
      flashClearTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAllTimers();
  }, [stopAllTimers]);

  const beginPlaying = useCallback(() => {
    const activeSize = sizeRef.current;
    const shuffled = createShuffledBoard(activeSize);

    penaltyMsRef.current = 0;
    missesRef.current = 0;
    nextNumRef.current = 1;
    startTimeRef.current = performance.now();

    setNumbers(shuffled);
    setClearedNumbers(new Set());
    setNextNum(1);
    setResult(null);
    setWrongFeedback(null);
    setIsFlashingPenalty(false);
    setPhase('playing');
    setTimerDisplay(0);

    const tick = (now: number) => {
      if (phaseRef.current !== 'playing') return;
      const elapsed = now - startTimeRef.current + penaltyMsRef.current;
      setTimerDisplay(elapsed);
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);
  }, [setTimerDisplay]);

  const startCountdown = useCallback(() => {
    stopAllTimers();
    markIntroSeen();

    penaltyMsRef.current = 0;
    missesRef.current = 0;
    nextNumRef.current = 1;
    setClearedNumbers(new Set());
    setResult(null);
    setWrongFeedback(null);
    setIsFlashingPenalty(false);
    setTimerDisplay(0);
    setPhase('countdown');

    let stepIndex = 0;
    const advance = () => {
      if (stepIndex < COUNTDOWN_STEPS.length) {
        setCountdownValue(COUNTDOWN_STEPS[stepIndex]);
        stepIndex += 1;
        countdownTimerRef.current = window.setTimeout(advance, COUNTDOWN_STEP_MS);
      } else {
        countdownTimerRef.current = null;
        beginPlaying();
      }
    };
    advance();
  }, [beginPlaying, setTimerDisplay, stopAllTimers]);

  const resetToPhase = useCallback(
    (targetPhase: 'intro' | 'confirm') => {
      stopAllTimers();
      penaltyMsRef.current = 0;
      missesRef.current = 0;
      nextNumRef.current = 1;
      setClearedNumbers(new Set());
      setWrongFeedback(null);
      setIsFlashingPenalty(false);
      setResult(null);
      setNextNum(1);
      setTimerDisplay(0);
      if (targetPhase === 'intro') {
        setIntroOpenSeq((seq) => seq + 1);
      }
      setPhase(targetPhase);
    },
    [setTimerDisplay, stopAllTimers],
  );

  const handleFinishIntro = useCallback(() => {
    markIntroSeen();
    setPhase('confirm');
  }, []);

  const handleSizeChange = useCallback(
    (newSize: GridSize) => {
      if (newSize === sizeRef.current && phaseRef.current === 'confirm') {
        return;
      }
      stopAllTimers();
      penaltyMsRef.current = 0;
      missesRef.current = 0;
      nextNumRef.current = 1;
      setSize(newSize);
      setNumbers(createShuffledBoard(newSize));
      setClearedNumbers(new Set());
      setWrongFeedback(null);
      setIsFlashingPenalty(false);
      setResult(null);
      setNextNum(1);
      setTimerDisplay(0);
      setPhase((prev) => (prev === 'intro' ? 'intro' : 'confirm'));
    },
    [setTimerDisplay, stopAllTimers],
  );

  const handleTileTap = useCallback(
    (tileNumber: number) => {
      if (phaseRef.current !== 'playing') return;

      const expected = nextNumRef.current;
      const total = sizeRef.current * sizeRef.current;

      if (tileNumber === expected) {
        setClearedNumbers((prev) => {
          const next = new Set(prev);
          next.add(tileNumber);
          return next;
        });

        if (expected === total) {
          stopAllTimers();
          setIsFlashingPenalty(false);
          setWrongFeedback(null);
          const finalElapsedMs = performance.now() - startTimeRef.current + penaltyMsRef.current;
          setTimerDisplay(finalElapsedMs);

          const activeSize = sizeRef.current;
          const prevBest = bestsRef.current[activeSize];
          const isNewBest = prevBest === undefined || finalElapsedMs < prevBest;

          if (isNewBest) {
            const updatedBests: BestRecords = {
              ...bestsRef.current,
              [activeSize]: finalElapsedMs,
            };
            setBests(updatedBests);
            saveBestRecords(updatedBests);
          }

          setResult({
            elapsedMs: finalElapsedMs,
            misses: missesRef.current,
            penaltyMs: penaltyMsRef.current,
            isNewBest,
          });
          setPhase('result');
        } else {
          const upcoming = expected + 1;
          nextNumRef.current = upcoming;
          setNextNum(upcoming);
        }
        return;
      }

      // Wrong tap: light shake + red flash + +0.50s penalty
      missesRef.current += 1;
      penaltyMsRef.current += PENALTY_MS;
      const currentElapsed = performance.now() - startTimeRef.current + penaltyMsRef.current;
      setTimerDisplay(currentElapsed);

      setPenaltySeq((seq) => seq + 1);
      setWrongFeedback((prev) => ({
        tileNumber,
        seq: (prev?.seq ?? 0) + 1,
      }));
      setIsFlashingPenalty(true);

      if (wrongClearTimerRef.current !== null) {
        window.clearTimeout(wrongClearTimerRef.current);
      }
      wrongClearTimerRef.current = window.setTimeout(() => {
        setWrongFeedback(null);
        wrongClearTimerRef.current = null;
      }, WRONG_FEEDBACK_MS);

      if (flashClearTimerRef.current !== null) {
        window.clearTimeout(flashClearTimerRef.current);
      }
      flashClearTimerRef.current = window.setTimeout(() => {
        setIsFlashingPenalty(false);
        flashClearTimerRef.current = null;
      }, WRONG_FEEDBACK_MS);
    },
    [setTimerDisplay, stopAllTimers],
  );

  const currentBest = bests[size];
  const nextLabel = phase === 'playing' ? String(nextNum) : '—';
  const isBoardHidden = phase !== 'playing';

  return (
    <main className="page-stage">
      <div className="device-shell">
        <header className="dev-header">
          <h1 className="dev-title">数字の順押し</h1>
          <div className="dev-header-actions">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => resetToPhase('intro')}
            >
              あそびかた
            </button>
            <button
              type="button"
              className="header-start-btn"
              onClick={() => resetToPhase('confirm')}
            >
              <span className="header-start-dot" aria-hidden="true" />
              <span>ゲーム開始</span>
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => resetToPhase('confirm')}
            >
              リセット
            </button>
          </div>
        </header>

        <InstrumentPanel
          timerValueRef={timerValueRef}
          initialTimeText={result ? formatTime(result.elapsedMs) : '00.000'}
          nextLabel={nextLabel}
          penaltySeq={penaltySeq}
          isFlashingPenalty={isFlashingPenalty}
        />

        <div className="sub-bar">
          <div className="size-tabs" role="tablist" aria-label="盤面サイズ選択">
            {GRID_SIZES.map((gridSize) => (
              <button
                key={gridSize}
                type="button"
                role="tab"
                aria-selected={size === gridSize}
                className={`size-tab${size === gridSize ? ' active' : ''}`}
                onClick={() => handleSizeChange(gridSize)}
              >
                {gridSize}×{gridSize}
              </button>
            ))}
          </div>

          <div className="best-readout" aria-live="polite">
            <span>自己ベスト</span>
            <span className="num-font">
              {currentBest !== undefined ? `${formatTime(currentBest)}秒` : '--.---秒'}
            </span>
          </div>
        </div>

        <GameBoard
          size={size}
          numbers={numbers}
          isHidden={isBoardHidden}
          clearedNumbers={clearedNumbers}
          wrongFeedback={wrongFeedback}
          onTileTap={handleTileTap}
          overlay={
            <GameOverlay
              key={phase === 'intro' ? `intro-${introOpenSeq}` : 'overlay'}
              phase={phase}
              size={size}
              bests={bests}
              countdownValue={countdownValue}
              result={result}
              onSelectSize={handleSizeChange}
              onFinishIntro={handleFinishIntro}
              onOpenConfirm={() => resetToPhase('confirm')}
              onStart={startCountdown}
            />
          }
        />
      </div>
    </main>
  );
}

export default App;
