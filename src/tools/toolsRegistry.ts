export type ToolId =
  | 'percentage'
  | 'gst'
  | 'discount'
  | 'emi'
  | 'loan'
  | 'simple-interest'
  | 'compound-interest'
  | 'age'
  | 'date-diff'
  | 'bmi'
  | 'scientific-notation'
  | 'fraction'
  | 'ratio'
  | 'average'
  | 'statistics'
  | 'unit-converter'
  | 'number-system'
  | 'currency';

export type ToolCategory = 'All' | 'Finance' | 'Math & Stats' | 'Converters' | 'Date & Health';

export interface ToolMeta {
  id: ToolId;
  title: string;
  description: string;
  category: Exclude<ToolCategory, 'All'>;
}

export const TOOLS_REGISTRY: ToolMeta[] = [
  {
    id: 'percentage',
    title: 'Percentage Calculator',
    description: 'Percent of value, ratio percent, and percent change',
    category: 'Math & Stats',
  },
  {
    id: 'gst',
    title: 'GST Calculator',
    description: 'Indian GST slabs (0%–28%) with CGST, SGST & IGST',
    category: 'Finance',
  },
  {
    id: 'discount',
    title: 'Discount Calculator',
    description: 'Net sale price, savings amount, and optional tax',
    category: 'Finance',
  },
  {
    id: 'emi',
    title: 'EMI Calculator',
    description: 'Monthly installment, total interest & amortization split',
    category: 'Finance',
  },
  {
    id: 'loan',
    title: 'Loan Calculator',
    description: 'Loan repayment with optional extra monthly payoff',
    category: 'Finance',
  },
  {
    id: 'simple-interest',
    title: 'Simple Interest',
    description: 'Principal, flat annual rate, and time breakdown',
    category: 'Finance',
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest',
    description: 'Daily, monthly, quarterly, and annual compounding',
    category: 'Finance',
  },
  {
    id: 'age',
    title: 'Age Calculator',
    description: 'Exact chronological age and next birthday countdown',
    category: 'Date & Health',
  },
  {
    id: 'date-diff',
    title: 'Date Difference',
    description: 'Duration in years, months, days, weeks, and workdays',
    category: 'Date & Health',
  },
  {
    id: 'bmi',
    title: 'BMI Calculator',
    description: 'Body Mass Index in Metric and Imperial units',
    category: 'Date & Health',
  },
  {
    id: 'scientific-notation',
    title: 'Scientific Notation',
    description: 'Standard, scientific (a × 10ⁿ), and engineering forms',
    category: 'Math & Stats',
  },
  {
    id: 'fraction',
    title: 'Fraction Calculator',
    description: 'Add, subtract, multiply, divide & simplify fractions',
    category: 'Math & Stats',
  },
  {
    id: 'ratio',
    title: 'Ratio Calculator',
    description: 'Simplify A : B ratios and solve A : B = C : X',
    category: 'Math & Stats',
  },
  {
    id: 'average',
    title: 'Average Calculator',
    description: 'Arithmetic, geometric, and harmonic mean of datasets',
    category: 'Math & Stats',
  },
  {
    id: 'statistics',
    title: 'Statistics Calculator',
    description: 'Mean, median, mode, variance, std dev & quartiles',
    category: 'Math & Stats',
  },
  {
    id: 'unit-converter',
    title: 'Unit Converter',
    description: 'Length, weight, temp, area, volume, time, data & speed',
    category: 'Converters',
  },
  {
    id: 'number-system',
    title: 'Number System',
    description: 'Synchronized Binary, Octal, Decimal & Hex converter',
    category: 'Converters',
  },
  {
    id: 'currency',
    title: 'Currency Converter',
    description: 'Multi-currency conversion with live/offline indicator',
    category: 'Converters',
  },
];
