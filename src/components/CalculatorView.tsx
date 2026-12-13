import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Delete,
  CornerDownLeft,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  autoCloseParens,
  cAdd,
  cMake,
  cSub,
  evaluateExpression,
  formatComplex,
} from '../engine/mathEngine';
import type {
  AngleMode,
  AppSettings,
  ComplexNumber,
  HistoryEntry,
} from '../types/calculator';
import { triggerButtonFeedback } from '../utils/feedback';

interface CalculatorViewProps {
  mode: 'standard' | 'scientific';
  settings: AppSettings;
  onUpdateAngleMode: (mode: AngleMode) => void;
  memory: ComplexNumber | null;
  setMemory: (val: ComplexNumber | null) => void;
  ans: ComplexNumber;
  setAns: (val: ComplexNumber) => void;
  history: HistoryEntry[];
  onAddHistory: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  onOpenHistory: () => void;
  injectedExpression: { expr: string; key: number } | null;
  onShowToast: (text: string, type?: 'success' | 'error' | 'info') => void;
}

interface SciButton {
  label: string;
  title: string;
  action: () => void;
  accent?: boolean;
}

export function CalculatorView({
  mode,
  settings,
  onUpdateAngleMode,
  memory,
  setMemory,
  ans,
  setAns,
  history,
  onAddHistory,
  onOpenHistory,
  injectedExpression,
  onShowToast,
}: CalculatorViewProps) {
  const [expression, setExpression] = useState<string>('');
  const [committedResult, setCommittedResult] = useState<string | null>(null);
  const [committedFraction, setCommittedFraction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);
  const [sciExpanded, setSciExpanded] = useState<boolean>(mode === 'scientific');
  const [showFraction, setShowFraction] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const exprScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode === 'scientific') {
      setSciExpanded(true);
    }
  }, [mode]);

  useEffect(() => {
    if (injectedExpression) {
      setExpression(injectedExpression.expr);
      setCommittedResult(null);
      setCommittedFraction(null);
      setErrorMsg(null);
      setJustEvaluated(false);
    }
  }, [injectedExpression]);

  useEffect(() => {
    if (exprScrollRef.current) {
      exprScrollRef.current.scrollLeft = exprScrollRef.current.scrollWidth;
    }
  }, [expression]);

  const formatPrefs = useMemo(
    () => ({
      precision: settings.precision,
      notation: settings.notation,
      thousandsSeparator: settings.thousandsSeparator,
    }),
    [settings.precision, settings.notation, settings.thousandsSeparator]
  );

  // Live preview evaluation while typing
  const liveEvaluation = useMemo(() => {
    if (!expression.trim() || justEvaluated) return null;
    const balanced = autoCloseParens(expression);
    const outcome = evaluateExpression(
      balanced,
      {
        angleMode: settings.angleMode,
        ans,
        complexMode: settings.complexMode,
      },
      formatPrefs
    );
    return outcome.ok ? outcome : null;
  }, [expression, justEvaluated, settings.angleMode, settings.complexMode, ans, formatPrefs]);

  const ansFormatted = useMemo(
    () =>
      formatComplex(
        ans,
        settings.precision,
        settings.notation,
        settings.thousandsSeparator
      ),
    [ans, settings.precision, settings.notation, settings.thousandsSeparator]
  );

  const memoryFormatted = useMemo(() => {
    if (!memory) return null;
    return formatComplex(
      memory,
      settings.precision,
      settings.notation,
      settings.thousandsSeparator
    );
  }, [memory, settings.precision, settings.notation, settings.thousandsSeparator]);

  const displayedMainText = useMemo(() => {
    if (errorMsg) return errorMsg;
    if (justEvaluated && committedResult !== null) {
      if (showFraction && committedFraction) return committedFraction;
      return committedResult;
    }
    if (liveEvaluation) {
      if (showFraction && liveEvaluation.fractionFormatted) {
        return liveEvaluation.fractionFormatted;
      }
      return liveEvaluation.formatted;
    }
    if (!expression) return '0';
    return '';
  }, [
    errorMsg,
    justEvaluated,
    committedResult,
    committedFraction,
    showFraction,
    liveEvaluation,
    expression,
  ]);

  const resultFontSize = useMemo(() => {
    const len = displayedMainText.length;
    if (errorMsg) return 'text-xl sm:text-2xl';
    if (len > 22) return 'text-xl sm:text-2xl';
    if (len > 15) return 'text-2xl sm:text-3xl';
    if (len > 10) return 'text-3xl sm:text-4xl';
    return 'text-4xl sm:text-5xl';
  }, [displayedMainText, errorMsg]);

  const exprFontSize = useMemo(() => {
    const len = expression.length;
    if (len > 36) return 'text-sm';
    if (len > 22) return 'text-base';
    return 'text-lg sm:text-xl';
  }, [expression]);

  // Input Helpers
  const appendToken = useCallback(
    (token: string, isOperator = false) => {
      triggerButtonFeedback(settings, isOperator ? 'accent' : 'normal');
      setErrorMsg(null);

      setExpression((prev) => {
        if (justEvaluated) {
          setJustEvaluated(false);
          setCommittedResult(null);
          setCommittedFraction(null);
          if (isOperator) {
            return `ANS${token}`;
          }
          return token;
        }
        return prev + token;
      });
    },
    [justEvaluated, settings]
  );

  const handleClearAll = useCallback(() => {
    triggerButtonFeedback(settings, 'clear');
    setExpression('');
    setCommittedResult(null);
    setCommittedFraction(null);
    setErrorMsg(null);
    setJustEvaluated(false);
  }, [settings]);

  const handleBackspace = useCallback(() => {
    triggerButtonFeedback(settings, 'clear');
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setCommittedResult(null);
      setCommittedFraction(null);
      return;
    }
    setExpression((prev) => {
      if (!prev) return '';
      // Remove multi-char function tokens cleanly if at the end
      const multiTokens = [
        'asinh(',
        'acosh(',
        'atanh(',
        'sinh(',
        'cosh(',
        'tanh(',
        'asin(',
        'acos(',
        'atan(',
        'cbrt(',
        'sqrt(',
        'log₂(',
        'log(',
        'abs(',
        'exp(',
        'sin(',
        'cos(',
        'tan(',
        'ln(',
        ' mod ',
        'ANS',
      ];
      for (const tok of multiTokens) {
        if (prev.endsWith(tok)) {
          return prev.slice(0, -tok.length);
        }
      }
      return prev.slice(0, -1);
    });
  }, [justEvaluated, settings]);

  const handleToggleSign = useCallback(() => {
    triggerButtonFeedback(settings, 'normal');
    setErrorMsg(null);

    if (justEvaluated && committedResult !== null) {
      setJustEvaluated(false);
      setExpression(committedResult.startsWith('-') ? committedResult.slice(1) : `-${committedResult}`);
      setCommittedResult(null);
      return;
    }

    setExpression((prev) => {
      if (!prev) return '(-';
      if (prev.startsWith('(-') && prev.endsWith(')')) {
        return prev.slice(2, -1);
      }
      // Toggle sign on trailing number
      const match = prev.match(/(\(-[0-9.]+|[0-9.]+)$/);
      if (match && match.index !== undefined) {
        const segment = match[0];
        const prefix = prev.slice(0, match.index);
        if (segment.startsWith('(-')) {
          return prefix + segment.slice(2);
        }
        return prefix + `(-${segment}`;
      }
      return `${prev}(-`;
    });
  }, [justEvaluated, committedResult, settings]);

  const handleReciprocal = useCallback(() => {
    triggerButtonFeedback(settings, 'accent');
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setExpression('(ANS)⁻¹');
      setCommittedResult(null);
      return;
    }
    setExpression((prev) => {
      if (!prev) return '1÷(';
      return `${prev}⁻¹`;
    });
  }, [justEvaluated, settings]);

  const handleEvaluate = useCallback(() => {
    triggerButtonFeedback(settings, 'accent');
    const exprToEval = expression.trim();
    if (!exprToEval) return;

    const balanced = autoCloseParens(exprToEval);
    const outcome = evaluateExpression(
      balanced,
      {
        angleMode: settings.angleMode,
        ans,
        complexMode: settings.complexMode,
      },
      formatPrefs
    );

    if (!outcome.ok) {
      setErrorMsg(outcome.error);
      setCommittedResult(null);
      setCommittedFraction(null);
      return;
    }

    setErrorMsg(null);
    setExpression(balanced);
    setCommittedResult(outcome.formatted);
    setCommittedFraction(outcome.fractionFormatted);
    setJustEvaluated(true);
    setAns(outcome.value);

    onAddHistory({
      expression: balanced,
      result: outcome.formatted,
      numericValue: outcome.value,
      angleMode: settings.angleMode,
    });
  }, [expression, settings, ans, formatPrefs, setAns, onAddHistory]);

  // Memory Operations
  const resolveCurrentComplexValue = useCallback((): ComplexNumber | null => {
    if (justEvaluated) return ans;
    if (liveEvaluation) return liveEvaluation.value;
    if (!expression.trim()) return cMake(0, 0);
    return null;
  }, [justEvaluated, ans, liveEvaluation, expression]);

  const handleMemoryClear = () => {
    triggerButtonFeedback(settings, 'clear');
    setMemory(null);
    onShowToast('Memory cleared', 'info');
  };

  const handleMemoryRecall = () => {
    triggerButtonFeedback(settings, 'normal');
    if (!memory) {
      onShowToast('Memory is empty', 'info');
      return;
    }
    const formatted = formatComplex(memory, settings.precision, 'auto', false);
    const wrapped = formatted.includes(' ') || formatted.startsWith('-') ? `(${formatted})` : formatted;
    setErrorMsg(null);
    if (justEvaluated) {
      setJustEvaluated(false);
      setCommittedResult(null);
      setExpression(wrapped);
    } else {
      setExpression((prev) => prev + wrapped);
    }
  };

  const handleMemoryAdd = () => {
    triggerButtonFeedback(settings, 'accent');
    const val = resolveCurrentComplexValue();
    if (!val) {
      onShowToast('Enter a valid number first', 'error');
      return;
    }
    const next = memory ? cAdd(memory, val) : val;
    setMemory(next);
    onShowToast(
      `M+ (${formatComplex(next, settings.precision, settings.notation, settings.thousandsSeparator)})`,
      'success'
    );
  };

  const handleMemorySub = () => {
    triggerButtonFeedback(settings, 'accent');
    const val = resolveCurrentComplexValue();
    if (!val) {
      onShowToast('Enter a valid number first', 'error');
      return;
    }
    const next = memory ? cSub(memory, val) : cMake(-val.re, -val.im);
    setMemory(next);
    onShowToast(
      `M− (${formatComplex(next, settings.precision, settings.notation, settings.thousandsSeparator)})`,
      'success'
    );
  };

  const handleCopyResult = async () => {
    const textToCopy =
      justEvaluated && committedResult
        ? showFraction && committedFraction
          ? committedFraction
          : committedResult
        : liveEvaluation
        ? liveEvaluation.formatted
        : expression || '0';
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onShowToast(`Copied: ${textToCopy}`);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onShowToast('Clipboard unavailable', 'error');
    }
  };

  // Keyboard Input Support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        appendToken(key, false);
      } else if (key === '.') {
        e.preventDefault();
        appendToken('.', false);
      } else if (key === '+') {
        e.preventDefault();
        appendToken('+', true);
      } else if (key === '-') {
        e.preventDefault();
        appendToken('−', true);
      } else if (key === '*') {
        e.preventDefault();
        appendToken('×', true);
      } else if (key === '/') {
        e.preventDefault();
        appendToken('÷', true);
      } else if (key === '^') {
        e.preventDefault();
        appendToken('^', true);
      } else if (key === '%') {
        e.preventDefault();
        appendToken('%', true);
      } else if (key === '!') {
        e.preventDefault();
        appendToken('!', true);
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        appendToken(key, false);
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        handleClearAll();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendToken, handleEvaluate, handleBackspace, handleClearAll]);

  const scientificButtons: SciButton[] = [
    { label: 'sin', title: 'Sine', action: () => appendToken('sin(', false) },
    { label: 'cos', title: 'Cosine', action: () => appendToken('cos(', false) },
    { label: 'tan', title: 'Tangent', action: () => appendToken('tan(', false) },
    { label: 'asin', title: 'Inverse Sine', action: () => appendToken('asin(', false) },
    { label: 'acos', title: 'Inverse Cosine', action: () => appendToken('acos(', false) },
    { label: 'atan', title: 'Inverse Tangent', action: () => appendToken('atan(', false) },
    { label: 'sinh', title: 'Hyperbolic Sine', action: () => appendToken('sinh(', false) },
    { label: 'cosh', title: 'Hyperbolic Cosine', action: () => appendToken('cosh(', false) },
    { label: 'tanh', title: 'Hyperbolic Tangent', action: () => appendToken('tanh(', false) },
    { label: 'log', title: 'Logarithm base 10', action: () => appendToken('log(', false) },
    { label: 'ln', title: 'Natural Logarithm', action: () => appendToken('ln(', false) },
    { label: 'log₂', title: 'Logarithm base 2', action: () => appendToken('log₂(', false) },
    { label: '√', title: 'Square Root', action: () => appendToken('√(', false) },
    { label: '∛', title: 'Cube Root', action: () => appendToken('∛(', false) },
    { label: 'x²', title: 'Square', action: () => appendToken('²', true) },
    { label: 'x³', title: 'Cube', action: () => appendToken('³', true) },
    { label: 'xʸ', title: 'Power', action: () => appendToken('^', true) },
    { label: 'π', title: 'Pi constant', action: () => appendToken('π', false), accent: true },
    { label: 'e', title: 'Euler constant', action: () => appendToken('e', false), accent: true },
    { label: '!', title: 'Factorial', action: () => appendToken('!', true) },
    { label: '1/x', title: 'Reciprocal', action: handleReciprocal },
    { label: '(', title: 'Open parenthesis', action: () => appendToken('(', false) },
    { label: ')', title: 'Close parenthesis', action: () => appendToken(')', false) },
    { label: '|x|', title: 'Absolute value', action: () => appendToken('abs(', false) },
    { label: 'EXP', title: 'Scientific notation (×10^)', action: () => appendToken('E', false) },
    { label: 'mod', title: 'Modulo remainder', action: () => appendToken(' mod ', true) },
    { label: 'i', title: 'Imaginary unit', action: () => appendToken('i', false), accent: true },
    { label: 'asinh', title: 'Inverse Hyperbolic Sine', action: () => appendToken('asinh(', false) },
    { label: 'acosh', title: 'Inverse Hyperbolic Cosine', action: () => appendToken('acosh(', false) },
    { label: 'atanh', title: 'Inverse Hyperbolic Tangent', action: () => appendToken('atanh(', false) },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_360px] gap-6 items-start">
      {/* Main Calculator Chassis */}
      <section
        aria-label={mode === 'scientific' ? 'Scientific Calculator' : 'Standard Calculator'}
        className="w-full max-w-xl mx-auto lg:max-w-none rounded-[24px] border border-slate-200/90 dark:border-white/[0.08] bg-white/85 dark:bg-[#0D121F]/90 backdrop-blur-2xl shadow-[0_24px_64px_-20px_rgba(2,6,23,0.2)] dark:shadow-[0_24px_70px_-16px_rgba(0,0,0,0.75)] p-3.5 sm:p-5"
      >
        {/* Display Unit */}
        <div className="relative rounded-[20px] border border-slate-200/80 dark:border-white/[0.07] bg-slate-50/90 dark:bg-[#080B12]/90 px-4 py-3.5 sm:px-5 sm:py-4 overflow-hidden">
          {/* Subtle top ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-4 w-44 h-24 rounded-full bg-[#00D4FF]/10 dark:bg-[#00D4FF]/14 blur-2xl"
          />

          {/* Top Indicator Strip */}
          <div className="relative flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  triggerButtonFeedback(settings, 'normal');
                  onUpdateAngleMode(settings.angleMode === 'DEG' ? 'RAD' : 'DEG');
                }}
                className="min-h-[30px] px-2.5 py-1 rounded-lg font-mono font-semibold tracking-wide bg-slate-200/80 dark:bg-white/[0.07] text-[#0088B8] dark:text-[#00D4FF] hover:bg-slate-300/70 dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
                title="Toggle Degrees / Radians"
              >
                {settings.angleMode}
              </button>

              <button
                type="button"
                onClick={() => appendToken('ANS', false)}
                className="min-h-[30px] px-2 py-1 rounded-lg font-mono text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors truncate max-w-[160px] cursor-pointer"
                title="Insert Previous Answer (ANS)"
              >
                ANS: {ansFormatted}
              </button>

              {memoryFormatted !== null && (
                <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 px-1.5">
                  M: {memoryFormatted}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {(committedFraction || liveEvaluation?.fractionFormatted) && (
                <button
                  type="button"
                  onClick={() => {
                    triggerButtonFeedback(settings, 'normal');
                    setShowFraction((f) => !f);
                  }}
                  className={`min-h-[30px] px-2 py-1 rounded-lg font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                    showFraction
                      ? 'bg-[#0099CC]/15 dark:bg-[#00D4FF]/18 text-[#0099CC] dark:text-[#00D4FF]'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]'
                  }`}
                  title="Toggle Fraction / Decimal"
                >
                  a/b
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyResult}
                aria-label="Copy result"
                title="Copy result"
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#0099CC] dark:hover:text-[#00D4FF] hover:bg-slate-200/60 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Expression Line */}
          <div
            ref={exprScrollRef}
            className={`mt-2.5 min-h-[28px] w-full overflow-x-auto whitespace-nowrap text-right font-mono tracking-tight text-slate-500 dark:text-slate-400 ${exprFontSize}`}
          >
            {expression || '0'}
          </div>

          {/* Main Result Display */}
          <motion.div
            key={displayedMainText}
            initial={{ opacity: 0.75, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12 }}
            className={`mt-1 min-h-[52px] sm:min-h-[60px] flex items-end justify-end text-right font-mono font-semibold tabular-nums tracking-tight break-all leading-tight ${resultFontSize} ${
              errorMsg
                ? 'text-rose-500 dark:text-rose-400'
                : justEvaluated
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {displayedMainText || '\u00A0'}
          </motion.div>
        </div>

        {/* Memory & Quick Strip */}
        <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
          {[
            { label: 'MC', title: 'Memory Clear', onClick: handleMemoryClear, disabled: memory === null },
            { label: 'MR', title: 'Memory Recall', onClick: handleMemoryRecall, disabled: memory === null },
            { label: 'M+', title: 'Memory Add', onClick: handleMemoryAdd, disabled: false },
            { label: 'M−', title: 'Memory Subtract', onClick: handleMemorySub, disabled: false },
            { label: 'ANS', title: 'Insert Previous Answer', onClick: () => appendToken('ANS', false), disabled: false },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.onClick}
              title={btn.title}
              className={`min-h-[38px] rounded-xl text-xs font-mono font-semibold tracking-wide transition-all active:scale-95 cursor-pointer border ${
                btn.disabled
                  ? 'border-transparent text-slate-400 dark:text-slate-600 bg-slate-100/70 dark:bg-white/[0.02]'
                  : 'border-slate-200/80 dark:border-white/[0.06] text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#131929] hover:border-[#0099CC]/40 dark:hover:border-[#00D4FF]/40'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Expandable Scientific Function Panel Toggle (on standard mode) */}
        {mode === 'standard' && (
          <button
            type="button"
            onClick={() => {
              triggerButtonFeedback(settings, 'normal');
              setSciExpanded((prev) => !prev);
            }}
            aria-expanded={sciExpanded}
            className="mt-2.5 w-full min-h-[36px] px-3 py-1.5 rounded-xl flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <span>Scientific Functions</span>
            {sciExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}

        {/* Scientific Function Panel */}
        <AnimatePresence initial={false}>
          {sciExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-2.5 grid grid-cols-5 sm:grid-cols-6 gap-1.5 sm:gap-2">
                {scientificButtons.map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.action}
                    title={btn.title}
                    className={`min-h-[40px] sm:min-h-[42px] rounded-xl text-xs sm:text-[13px] font-mono font-medium transition-all active:scale-95 cursor-pointer border ${
                      btn.accent
                        ? 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/18'
                        : 'border-slate-200/70 dark:border-white/[0.06] bg-slate-100/90 dark:bg-[#141B2D] text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-[#1A243B] hover:border-[#0099CC]/30 dark:hover:border-[#00D4FF]/30'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 4-Column Keypad */}
        <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5">
          {/* Row 1: AC, DEL, %, ÷ */}
          <button
            type="button"
            onClick={handleClearAll}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-base sm:text-lg font-semibold bg-rose-500/12 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all active:scale-[0.95] cursor-pointer"
          >
            AC
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last character"
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] flex items-center justify-center bg-rose-500/10 dark:bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/15 hover:bg-rose-500/18 transition-all active:scale-[0.95] cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => appendToken('%', true)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-lg sm:text-xl font-semibold bg-gradient-to-br from-sky-500/15 to-indigo-500/15 dark:from-[#00D4FF]/15 dark:to-[#6366F1]/20 text-[#0284C7] dark:text-[#00D4FF] border border-sky-500/20 dark:border-[#00D4FF]/20 hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            %
          </button>
          <button
            type="button"
            onClick={() => appendToken('÷', true)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-semibold bg-gradient-to-br from-sky-500/18 to-indigo-500/20 dark:from-[#00D4FF]/20 dark:to-[#6366F1]/25 text-[#0284C7] dark:text-[#00D4FF] border border-sky-500/25 dark:border-[#00D4FF]/25 hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            ÷
          </button>

          {/* Row 2: 7, 8, 9, × */}
          {['7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendToken(digit, false)}
              className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-mono font-semibold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => appendToken('×', true)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-semibold bg-gradient-to-br from-sky-500/18 to-indigo-500/20 dark:from-[#00D4FF]/20 dark:to-[#6366F1]/25 text-[#0284C7] dark:text-[#00D4FF] border border-sky-500/25 dark:border-[#00D4FF]/25 hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            ×
          </button>

          {/* Row 3: 4, 5, 6, − */}
          {['4', '5', '6'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendToken(digit, false)}
              className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-mono font-semibold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => appendToken('−', true)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-semibold bg-gradient-to-br from-sky-500/18 to-indigo-500/20 dark:from-[#00D4FF]/20 dark:to-[#6366F1]/25 text-[#0284C7] dark:text-[#00D4FF] border border-sky-500/25 dark:border-[#00D4FF]/25 hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            −
          </button>

          {/* Row 4: 1, 2, 3, + */}
          {['1', '2', '3'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => appendToken(digit, false)}
              className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-mono font-semibold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => appendToken('+', true)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-semibold bg-gradient-to-br from-sky-500/18 to-indigo-500/20 dark:from-[#00D4FF]/20 dark:to-[#6366F1]/25 text-[#0284C7] dark:text-[#00D4FF] border border-sky-500/25 dark:border-[#00D4FF]/25 hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            +
          </button>

          {/* Row 5: +/−, 0, ., = */}
          <button
            type="button"
            onClick={handleToggleSign}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-lg font-mono font-semibold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
          >
            +/−
          </button>
          <button
            type="button"
            onClick={() => appendToken('0', false)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-xl sm:text-2xl font-mono font-semibold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => appendToken('.', false)}
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-2xl font-mono font-bold bg-white dark:bg-[#151C2E] text-slate-900 dark:text-white border border-slate-200/90 dark:border-white/[0.07] shadow-sm hover:bg-slate-50 dark:hover:bg-[#1B243B] transition-all active:scale-[0.95] cursor-pointer"
          >
            .
          </button>
          <button
            type="button"
            onClick={handleEvaluate}
            aria-label="Equals"
            className="min-h-[54px] sm:min-h-[60px] rounded-[18px] text-2xl font-bold bg-gradient-to-br from-[#00D4FF] via-[#0EA5E9] to-[#3B82F6] text-[#050A14] shadow-[0_10px_28px_-6px_rgba(0,212,255,0.55)] hover:brightness-110 transition-all active:scale-[0.95] cursor-pointer"
          >
            =
          </button>
        </div>
      </section>

      {/* Desktop Companion Panel: Recent Tape & Quick Reference */}
      <aside className="hidden lg:flex flex-col gap-4">
        <div className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/85 dark:bg-[#0D121F]/90 backdrop-blur-xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0099CC] dark:text-[#00D4FF]" />
              Recent Tape
            </h2>
            <button
              type="button"
              onClick={onOpenHistory}
              className="text-xs font-medium text-[#0099CC] dark:text-[#00D4FF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {history.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your evaluated calculations appear here automatically. Click any past entry to reuse it.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-200/70 dark:divide-white/[0.06]">
              {history.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setExpression(item.expression);
                    setCommittedResult(null);
                    setJustEvaluated(false);
                    setErrorMsg(null);
                  }}
                  className="w-full py-2.5 text-right group hover:bg-slate-100/70 dark:hover:bg-white/[0.03] px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    {item.expression}
                  </div>
                  <div className="text-sm font-mono font-semibold text-slate-900 dark:text-white group-hover:text-[#0099CC] dark:group-hover:text-[#00D4FF] truncate">
                    = {item.result}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[22px] border border-slate-200/90 dark:border-white/[0.08] bg-white/85 dark:bg-[#0D121F]/90 backdrop-blur-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Engine & Keyboard
          </h2>
          <div className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <span>Angle Mode</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                {settings.angleMode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Complex Numbers</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                {settings.complexMode ? 'Enabled (a + bi)' : 'Real Only'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Precision</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                {settings.precision} digits
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <CornerDownLeft className="w-3.5 h-3.5" /> Evaluate
              </span>
              <span className="font-mono">Enter / =</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Clear All</span>
              <span className="font-mono">Esc</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
