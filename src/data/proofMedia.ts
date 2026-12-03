export type ProofMedia = {
  id: string;
  chapterId: string;
  title: string;
  intuition: string;
  narration: string;
  slides: string[];
  transcript: string;
};

export const proofMedia: ProofMedia[] = [
  {
    id: "ols-derivation", chapterId: "regression", title: "Why the OLS slope is covariance over variance",
    intuition: "Imagine rotating a ruler through the cloud of data. OLS chooses the line whose vertical misses, squared, add up to the smallest amount.",
    narration: "Let us build the simple regression slope from the ground up. For every observation, the fitted value is an intercept plus a slope times x. The residual is what we saw minus what the line predicts. OLS chooses the intercept and slope to minimize the sum of squared residuals. First differentiate with respect to the intercept. Setting that derivative to zero says the residuals add to zero, so the fitted line passes through the sample averages. Now differentiate with respect to the slope. The resulting condition says x and the residuals have zero sample covariance. Replace each observed y with its fitted part plus its residual. The residual part disappears by that condition, leaving the slope equal to the sample covariance between x and y divided by the sample variance of x. The denominator must be positive: if every x is identical, the data cannot tell us a slope.",
    slides: ["Observed data are a cloud of points; a line predicts each y.", "The objective adds squared vertical residuals. Squaring prevents positive and negative misses cancelling.", "The intercept first makes residuals sum to zero: the fitted line passes through the sample means.", "The slope condition makes x and residuals orthogonal. The leftover formula is covariance(x,y) divided by variance(x).", "If x has no variation, the denominator is zero and the slope is unidentified."],
    transcript: "OLS minimizes squared vertical residuals. The intercept first makes residuals sum to zero, so the line passes through the sample means. The slope condition makes x orthogonal to the residuals. Substitution leaves the covariance-over-variance formula, provided x varies in the sample."
  },
  {
    id: "omitted-variable-bias", chapterId: "unbiasedness", title: "Omitted-variable bias: the two-link chain",
    intuition: "A missing factor distorts a slope only when it both shifts the outcome and travels together with the included regressor.",
    narration: "Suppose wages depend on both education and ability, but we regress wages only on education. The missing ability effect is swept into the error. The short regression slope can be written as the true education effect plus the ability effect multiplied by the relationship between education and ability. This gives us two links. First, does the omitted factor affect the outcome? Second, is it associated with the regressor we kept? If either link is zero, this particular bias is zero. If both links are positive, the short regression tends to exaggerate the education slope. If the signs differ, the bias points downward. This is a statement about the direction and source of bias under the linear setup, not proof that adding every available control solves confounding.",
    slides: ["Full model: outcome depends on the regressor and a second factor.", "Short model drops that factor; its effect moves into the error term.", "Bias equals omitted factor's outcome effect times its association with the kept regressor.", "Two links decide the direction: effect on y, and correlation with x.", "If either link is zero there is no omitted-variable bias from this factor."],
    transcript: "Omitted-variable bias needs two links: the missing factor affects the outcome, and it is correlated with the included regressor. The bias is the product of those two links. If either link is zero, this source of bias vanishes."
  },
  {
    id: "ols-unbiasedness", chapterId: "unbiasedness", title: "Why zero conditional mean gives unbiased OLS",
    intuition: "Freeze the observed x values. The estimator's weights are now fixed, and mean-zero errors cancel across repeated samples.",
    narration: "Unbiasedness asks whether an estimator averages to the true parameter over repeated samples. Start from the simple OLS slope and substitute the population model: y equals beta zero plus beta one x plus u. After centering x, the intercept drops out. The estimated slope becomes the true beta one plus a weighted sum of the errors. Now condition on all observed x values. Those weights are fixed. If the conditional expectation of each error given the x values is zero, the weighted error contribution has conditional expectation zero. So the conditional expectation of the slope is beta one. Average over the possible x samples using the law of iterated expectations, and the unconditional expectation is beta one as well. Constant error variance is not needed for this argument. Zero conditional mean is the key assumption, along with a nonzero denominator and the stated sampling setup.",
    slides: ["Unbiased means the average estimate across repeated samples equals the truth.", "Substitute y = beta zero + beta one x + u into the OLS slope.", "Rearrange: estimate = true slope + weighted errors.", "Condition on x: weights are fixed. Zero conditional mean makes the weighted errors average to zero.", "Iterated expectations remove the conditioning. Expected OLS slope equals beta one."],
    transcript: "Substituting the population model rewrites OLS as the true slope plus a weighted sum of errors. Conditional on x, the weights are fixed. Zero conditional mean makes that error term average to zero. Iterated expectations then give unconditional unbiasedness."
  },
  {
    id: "gauss-markov", chapterId: "inference", title: "Why OLS is BLUE under Gauss–Markov",
    intuition: "Among linear unbiased estimators, OLS is the one that wastes the least precision when errors have constant variance and are uncorrelated.",
    narration: "BLUE stands for best linear unbiased estimator. Best means smallest variance within a particular comparison class: estimators that are linear in the observed outcomes and unbiased. Consider any such estimator as OLS plus an adjustment. Unbiasedness forces that adjustment to average to zero. The OLS residual is orthogonal to the regressors, so the cross-term between OLS and the adjustment drops out of the variance calculation. What remains is OLS variance plus the variance of the extra adjustment. Variance cannot be negative, so no linear unbiased adjustment can improve on OLS. The result relies on the Gauss–Markov conditions, including exogeneity, full rank and homoskedastic uncorrelated errors. It does not say OLS is best among every imaginable estimator, nor does it require normally distributed errors.",
    slides: ["BLUE: best (minimum variance), linear, unbiased estimator.", "Compare any linear unbiased estimate with OLS plus an adjustment.", "Unbiasedness and OLS orthogonality eliminate the variance cross-term.", "The alternative variance equals OLS variance plus a nonnegative amount.", "So OLS is best in this class under Gauss–Markov assumptions; normality is not required."],
    transcript: "Compare any linear unbiased estimator with OLS plus an adjustment. Under Gauss–Markov assumptions, orthogonality removes the cross-term, leaving OLS variance plus a nonnegative amount. OLS is therefore best within the linear unbiased class."
  },
  {
    id: "ols-consistency", chapterId: "asymptotics", title: "Why OLS settles on the true slope as n grows",
    intuition: "The law of large numbers stabilizes the ratio: the bottom approaches real x variation, while exogeneity sends the top to zero.",
    narration: "Consistency means that the estimate gets arbitrarily close to the truth with probability approaching one as the sample grows. Rewrite the OLS slope as beta one plus a ratio. The numerator is an average cross-product between centered x and the error. The denominator is an average squared deviation of x. Under suitable random sampling and moment conditions, the law of large numbers sends the denominator to the population variance of x and the numerator to the covariance between x and the error. Zero conditional mean implies that covariance is zero. If x has positive population variance, the ratio therefore converges to zero, and the estimated slope converges in probability to beta one. The LLN gives the destination. The central limit theorem has a different job: it describes the shrinking estimation error after scaling it by the square root of n.",
    slides: ["Consistency: probability of being farther than any fixed tolerance from the truth goes to zero.", "Rewrite the slope as true beta one plus a sample numerator divided by a sample denominator.", "LLN: denominator tends to Var(x); positive variance means identifying variation.", "LLN: numerator tends to Cov(x,u), which is zero under zero conditional mean.", "The ratio vanishes, so OLS converges to beta one. CLT then describes rescaled remaining noise."],
    transcript: "Rewrite OLS as beta one plus a ratio. By the law of large numbers, the denominator approaches Var(x) and the numerator approaches Cov(x,u). Exogeneity makes that covariance zero; positive regressor variance keeps the denominator positive. The ratio vanishes, giving consistency."
  }
];
