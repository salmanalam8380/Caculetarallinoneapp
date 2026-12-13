export type ThemeMode = 'dark' | 'light' | 'system';
export type AngleMode = 'DEG' | 'RAD';
export type NotationMode = 'auto' | 'scientific' | 'fixed';
export type TabId = 'calculator' | 'scientific' | 'tools' | 'history' | 'settings';

export interface ComplexNumber {
  re: number;
  im: number;
}

export interface AppSettings {
  theme: ThemeMode;
  haptics: boolean;
  sound: boolean;
  angleMode: AngleMode;
  precision: number;
  notation: NotationMode;
  thousandsSeparator: boolean;
  complexMode: boolean;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  numericValue?: ComplexNumber;
  angleMode: AngleMode;
  timestamp: number;
}

export interface EvaluationOptions {
  angleMode: AngleMode;
  ans: ComplexNumber;
  complexMode: boolean;
}

export interface EvaluationSuccess {
  ok: true;
  value: ComplexNumber;
  formatted: string;
  fractionFormatted: string | null;
}

export interface EvaluationError {
  ok: false;
  error: string;
}

export type EvaluationOutcome = EvaluationSuccess | EvaluationError;
