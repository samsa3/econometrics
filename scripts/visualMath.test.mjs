import test from "node:test";
import assert from "node:assert/strict";
import {
  conditionalPoints,
  fitOlsLine,
  inferenceGeometry,
  lineAt,
  quadraticGeometry,
  regressionLine,
  residualPoints,
} from "../src/data/visualMath.mjs";
import { workedExamplesByChapter } from "../src/data/workedExamples.mjs";

test("conditional group means equal the plotted group averages", () => {
  const { points, means } = conditionalPoints();
  for (const group of ["A", "B"]) {
    const sampleMean = points.filter((point) => point.group === group).reduce((sum, point) => sum + point.y, 0) / 14;
    assert.equal(means[group], sampleMean);
  }
  assert.equal(means.A, 95);
  assert.equal(means.B, 140);
});

test("every residual's fitted marker lies on the drawn regression line", () => {
  const { points, line } = residualPoints();
  for (const point of points) assert.ok(Math.abs(point.fittedY - lineAt(point.x, line)) < 1e-10);
});

test("the OLS fitted line passes through the same sample mean shown in its proof sketch", () => {
  const observations = [[85, 136], [140, 120], [205, 118], [265, 82], [325, 91], [390, 54], [425, 70]];
  const { line, mean } = fitOlsLine(observations, 70, 440);
  const meanX = observations.reduce((sum, point) => sum + point[0], 0) / observations.length;
  const meanY = observations.reduce((sum, point) => sum + point[1], 0) / observations.length;
  assert.ok(Math.abs(mean.x - meanX) < 1e-10);
  assert.ok(Math.abs(mean.y - meanY) < 1e-10);
  assert.ok(Math.abs(lineAt(mean.x, line) - mean.y) < 1e-10);
});

test("regression slope slider endpoints stay inside the plotting area", () => {
  for (const slope of [0.2, 1.3]) {
    const line = regressionLine(slope);
    assert.ok([line.y1, line.y2].every((y) => y >= 20 && y <= 205));
  }
});

test("quadratic marker lies on the curve and tangent matches its derivative", () => {
  for (const value of [1, 5, 10]) {
    const geometry = quadraticGeometry(value);
    assert.equal(geometry.point.y, 175 - (value - 5) ** 2 * 5);
    const renderedSlope = (geometry.tangent.y2 - geometry.tangent.y1) / (geometry.tangent.x2 - geometry.tangent.x1);
    assert.ok(Math.abs(renderedSlope + (value - 5) * 0.25) < 1e-10);
  }
});

test("sampling distribution and null marker stay inside the plot at extreme inputs", () => {
  for (const [estimate, se] of [[-1.5, 1.2], [2.5, 1.2], [0, 0.2]]) {
    const geometry = inferenceGeometry(estimate, se);
    assert.ok(geometry.lowerX >= 40 && geometry.upperX <= 460);
    assert.ok(geometry.zeroX >= 40 && geometry.zeroX <= 460);
  }
});

test("each authored lesson has its planned number of complete guided examples", () => {
  const core = ["foundations", "regression", "multiple-regression", "unbiasedness", "inference", "asymptotics", "functional-form", "qualitative"];
  const math = ["algebra-summation", "functions-logs", "derivatives-optimization"];
  for (const id of core) assert.equal(workedExamplesByChapter[id]?.length, 2, `${id} should have two examples`);
  for (const id of math) assert.equal(workedExamplesByChapter[id]?.length, 1, `${id} should have one example`);
  for (const examples of Object.values(workedExamplesByChapter)) for (const example of examples) {
    assert.ok(example.steps.length >= 4, `${example.id} needs a full guided sequence`);
    assert.ok(example.assumption && example.result && example.interpretation && example.commonPitfall && example.source, `${example.id} is missing a tutorial element`);
  }
});
