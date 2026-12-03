export type PlotLine = { x1: number; y1: number; x2: number; y2: number };
export type PlotPoint = { x: number; y: number };
export function conditionalPoints(): { points: Array<PlotPoint & { group: "A" | "B" }>; means: Record<"A" | "B", number> };
export function lineAt(x: number, line: PlotLine): number;
export function residualPoints(): { line: PlotLine; points: Array<{ x: number; observedY: number; fittedY: number }> };
export function fitOlsLine(observations: Array<[number, number]>, x1: number, x2: number): { line: PlotLine; mean: PlotPoint; slope: number };
export function regressionLine(slope: number): PlotLine;
export function quadraticGeometry(value: number): { points: PlotPoint[]; point: PlotPoint; derivative: number; tangent: PlotLine };
export function inferenceGeometry(estimate: number, standardError: number): { lowerX: number; upperX: number; zeroX: number; centerX: number; spreadX: number };
