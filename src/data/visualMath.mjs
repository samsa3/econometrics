const centeredNoise = [-18, -14, -10, -6, -2, 2, 6, 10, 14, 18, -8, 8, -4, 4];

export function conditionalPoints() {
  const points = ["A", "B"].flatMap((group, groupIndex) => centeredNoise.map((noise, index) => ({
    group,
    x: 55 + index * 28 + groupIndex * 8,
    y: (groupIndex === 0 ? 95 : 140) + noise,
  })));
  const means = Object.fromEntries(["A", "B"].map((group) => {
    const values = points.filter((point) => point.group === group);
    return [group, values.reduce((sum, point) => sum + point.y, 0) / values.length];
  }));
  return { points, means };
}

export function lineAt(x, line) {
  return line.y1 + (x - line.x1) * (line.y2 - line.y1) / (line.x2 - line.x1);
}

export function residualPoints() {
  const line = { x1: 58, y1: 165, x2: 450, y2: 48 };
  const observations = [[78, 150], [130, 119], [180, 132], [238, 83], [300, 105], [365, 54], [425, 70]];
  return {
    line,
    points: observations.map(([x, observedY]) => ({ x, observedY, fittedY: lineAt(x, line) })),
  };
}

export function fitOlsLine(observations, x1, x2) {
  const mean = {
    x: observations.reduce((sum, point) => sum + point[0], 0) / observations.length,
    y: observations.reduce((sum, point) => sum + point[1], 0) / observations.length,
  };
  const denominator = observations.reduce((sum, [x]) => sum + (x - mean.x) ** 2, 0);
  const slope = observations.reduce((sum, [x, y]) => sum + (x - mean.x) * (y - mean.y), 0) / denominator;
  const intercept = mean.y - slope * mean.x;
  return {
    line: { x1, y1: intercept + slope * x1, x2, y2: intercept + slope * x2 },
    mean,
    slope,
  };
}

export function regressionLine(slope) {
  const safeSlope = Math.max(0.2, Math.min(1.3, slope));
  const x1 = 55, x2 = 450, y1 = 205 - 2.5 * 9;
  return { x1, y1, x2, y2: 205 - (2.5 + 10 * safeSlope) * 9 };
}

export function quadraticGeometry(value) {
  const safeValue = Math.max(1, Math.min(10, value));
  const xFor = (x) => 70 + (x - 1) * 40;
  const yFor = (x) => 175 - (x - 5) ** 2 * 5;
  const points = Array.from({ length: 37 }, (_, index) => {
    const x = 1 + index * 0.25;
    return { x: xFor(x), y: yFor(x) };
  });
  const x = xFor(safeValue), y = yFor(safeValue);
  const screenSlope = -(safeValue - 5) * 0.25;
  const tangentX1 = Math.max(70, x - 20), tangentX2 = Math.min(430, x + 20);
  return {
    points,
    point: { x, y },
    derivative: 2 * (safeValue - 5),
    tangent: {
      x1: tangentX1,
      y1: y + screenSlope * (tangentX1 - x),
      x2: tangentX2,
      y2: y + screenSlope * (tangentX2 - x),
    },
  };
}

export function inferenceGeometry(estimate, standardError) {
  const lowerValue = estimate - 3 * standardError;
  const upperValue = estimate + 3 * standardError;
  const domainMin = Math.min(0, lowerValue) - 0.2;
  const domainMax = Math.max(0, upperValue) + 0.2;
  const xFor = (value) => 40 + (value - domainMin) / (domainMax - domainMin) * 420;
  return {
    lowerX: xFor(lowerValue),
    upperX: xFor(upperValue),
    zeroX: xFor(0),
    centerX: xFor(estimate),
    spreadX: xFor(estimate + standardError) - xFor(estimate),
  };
}
