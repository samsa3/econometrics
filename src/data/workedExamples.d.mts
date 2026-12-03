export type WorkedExampleStep = { title: string; body: string; formula?: string };
export type WorkedExample = {
  id: string;
  title: string;
  context: string;
  question: string;
  steps: WorkedExampleStep[];
  assumption: string;
  result: string;
  interpretation: string;
  commonPitfall: string;
  source: string;
  table?: { headers: string[]; rows: string[][] };
};
export const workedExamplesByChapter: Record<string, WorkedExample[]>;
