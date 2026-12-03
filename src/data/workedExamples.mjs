const example = (id, title, context, question, steps, assumption, result, interpretation, commonPitfall, source, table) => ({
  id, title, context, question, steps, assumption, result, interpretation, commonPitfall, source, ...(table ? { table } : {}),
});

export const workedExamplesByChapter = {
  foundations: [
    example("conditional-mean-table", "Calculate a mean within each group", "A tutor records quiz scores for two small study groups.", "What are the group means, and how far apart are they?", [
      { title: "Name the outcome and condition", body: "The outcome is score Y; the condition is the group label. E(Y | A) means average score among the observations in group A." },
      { title: "Add group A's scores", body: "Group A has scores 8 and 10. Its total is 18 across 2 students.", formula: "Ȳ_A = (8 + 10) / 2 = 9" },
      { title: "Repeat for group B", body: "Group B has scores 12 and 14. Its total is 26 across 2 students.", formula: "Ȳ_B = (12 + 14) / 2 = 13" },
      { title: "Compare the two conditional averages", body: "Subtract the group A average from the group B average.", formula: "Ȳ_B − Ȳ_A = 13 − 9 = 4" },
    ], "These four students are the observations being averaged; the numbers describe this example sample.", "The mean score is 9 in A and 13 in B, a difference of 4 points.", "Scores are higher on average in group B in this sample. The comparison alone does not say why.", "A difference in group averages is not automatically a causal effect.", "Tutorial 1 · 2026 (conditional-average application; illustrative values)", { headers: ["Group", "Scores", "Mean"], rows: [["A", "8, 10", "9"], ["B", "12, 14", "13"]] }),
    example("coin-sample-uncertainty", "One sample can miss the population share", "A fair coin has a population probability of heads p = 0.5. One sample of four flips is H, T, H, H.", "What does this sample say, and what do LLN and CLT add?", [
      { title: "Turn outcomes into numbers", body: "Code heads as 1 and tails as 0. The sample is 1, 0, 1, 1." },
      { title: "Compute the observed share", body: "The sample average of these zero-one values is the share of heads.", formula: "p̂ = (1 + 0 + 1 + 1) / 4 = 0.75" },
      { title: "Separate sample from population", body: "The sample share is 0.75, while the known population probability is 0.5. Random samples need not equal their population target." },
      { title: "Use the large-sample ideas", body: "LLN says p̂ tends to 0.5 as n grows. Here SD(p̂) = √[p(1−p)/n] = 0.5/√n; CLT describes an approximately normal shape after standardizing for large n." },
    ], "The flips are independent Bernoulli trials with p = 0.5. The normal approximation is a large-sample statement, not an exact claim for four flips.", "This sample has p̂ = 0.75; it does not contradict a fair coin.", "The LLN concerns where averages settle; the CLT approximates the distribution of their remaining uncertainty.", "A sample average being far from p in a small sample does not refute the population probability.", "Tutorial 1 · 2026 (coin-share application; values arranged as a worked illustration)")
  ],
  regression: [
    example("compute-simple-ols", "Compute the simple OLS line by hand", "Three observations relate study hours x to practice scores y.", "Calculate the OLS slope and intercept, then predict the score at x = 4.", [
      { title: "Find the sample averages", body: "The x values are 1, 2, 3 and y values are 2, 3, 5.", formula: "x̄ = 2  ·  ȳ = 10/3" },
      { title: "Calculate centered cross-products", body: "Multiply each x deviation by the matching y deviation and add.", formula: "Σ(xᵢ−x̄)(yᵢ−ȳ) = 4/3 + 0 + 5/3 = 3" },
      { title: "Calculate x's centered variation", body: "Square and add the x deviations.", formula: "Σ(xᵢ−x̄)² = 1 + 0 + 1 = 2  ⇒  b̂₁ = 3/2 = 1.5" },
      { title: "Recover the intercept and prediction", body: "The fitted line passes through (x̄,ȳ). Substitute x = 4 into that line.", formula: "b̂₀ = 10/3 − 1.5·2 = 1/3  ·  ŷ(4) = 1/3 + 1.5·4 = 19/3" },
    ], "The sample x values vary, so the slope denominator is positive. This line describes the sample association only.", "The fitted line is ŷ = 1/3 + 1.5x; its prediction at four hours is about 6.33.", "Within this sample, each additional study hour is associated with 1.5 more score points on the fitted line.", "Do not call this a causal effect without an assumption that rules out confounding.", "Lecture 2 · week 1 · simple OLS", { headers: ["i", "x", "y"], rows: [["1", "1", "2"], ["2", "2", "3"], ["3", "3", "5"]] }),
    example("residual-and-sse", "Find residuals and the squared-error total", "Use the fitted line from the preceding example: ŷ = 1/3 + 1.5x.", "How large are the observed misses, and what is their squared sum?", [
      { title: "Predict each observed outcome", body: "At x = 1, 2, 3, fitted values are 11/6, 10/3 and 29/6." },
      { title: "Subtract fitted from observed", body: "A residual is yᵢ − ŷᵢ. Keep the signs: negative residuals mean the fitted value is too high.", formula: "ê = (1/6, −1/3, 1/6)" },
      { title: "Square and add", body: "Squaring makes every contribution nonnegative, so positive and negative misses cannot cancel.", formula: "SSE = (1/6)² + (−1/3)² + (1/6)² = 1/6" },
      { title: "Read what the total measures", body: "SSE is the sum of squared vertical errors for this line. OLS chooses coefficients to make this total as small as possible." },
    ], "Residuals are calculated from the estimated line; the unobserved population errors are different objects.", "The residuals are 1/6, −1/3, 1/6 and SSE = 1/6.", "The second observation is below its fitted value; the first and third are slightly above.", "Residuals are not errors uᵢ, even though both represent deviations from a model.", "Lecture 2 · week 1 · OLS residuals"),
  ],
  "multiple-regression": [
    example("partial-effect-controls", "Interpret a coefficient while holding a control fixed", "A wage model is ŷ = 4 + 0.8·education + 0.3·experience.", "Compare two people with the same five years of experience but 12 versus 13 years of education.", [
      { title: "Keep the control fixed", body: "Both comparisons use experience = 5, so only education changes." },
      { title: "Calculate the first fitted wage", body: "For education 12 and experience 5, substitute both values.", formula: "ŷ₁ = 4 + 0.8·12 + 0.3·5 = 15.1" },
      { title: "Calculate the second fitted wage", body: "Raise education to 13 and leave experience unchanged.", formula: "ŷ₂ = 4 + 0.8·13 + 0.3·5 = 15.9" },
      { title: "Take the controlled difference", body: "The difference is exactly the education coefficient because experience cancels.", formula: "ŷ₂ − ŷ₁ = 0.8" },
    ], "This is a linear model without interactions; the coefficient is a conditional association unless causal assumptions are added.", "The fitted wage differs by 0.8 units for one extra education year at the same experience.", "Holding experience fixed creates a like-for-like model comparison.", "A control does not automatically remove unobserved confounding.", "Lecture 1 · week 3 · multiple-regression interpretation"),
    example("dummy-variable-trap", "Spot perfect multicollinearity in indicators", "Every worker belongs to exactly one of two groups; D_A and D_B are their zero-one indicators.", "Why can both indicators not be included with an intercept?", [
      { title: "Write the indicator values", body: "A worker in A has (D_A,D_B) = (1,0); a worker in B has (0,1)." },
      { title: "Add the indicators for every row", body: "Exactly one indicator is one, so their sum is always one.", formula: "D_A + D_B = 1" },
      { title: "Compare with the intercept column", body: "The intercept is a column of ones. It is therefore exactly equal to the sum of the two indicator columns." },
      { title: "Remove the redundancy", body: "Keep the intercept and one indicator; the omitted group becomes the reference. Or keep both indicators and remove the intercept." },
    ], "Group membership is exhaustive and mutually exclusive, and the model includes an intercept.", "The three columns are linearly dependent, so not all three coefficients can be separately identified.", "Dropping one category gives the other coefficient a clear reference-group interpretation.", "Strong correlation is not perfect multicollinearity; the exact equality is the problem here.", "Lecture 2 · week 1 · multicollinearity"),
  ],
  unbiasedness: [
    example("unbiasedness-algebra", "Locate the exact step where exogeneity is used", "In simple regression, yᵢ = β₀ + β₁xᵢ + uᵢ and x varies in the sample.", "Why does E(b̂₁ | X) equal β₁ under zero conditional mean?", [
      { title: "Start from the OLS slope", body: "The sample slope uses centered x and y values.", formula: "b̂₁ = Σ(xᵢ−x̄)(yᵢ−ȳ) / Σ(xᵢ−x̄)²" },
      { title: "Substitute the population model", body: "Replace yᵢ with β₀ + β₁xᵢ + uᵢ. Centering makes the intercept contribution vanish.", formula: "b̂₁ = β₁ + Σ(xᵢ−x̄)uᵢ / Σ(xᵢ−x̄)²" },
      { title: "Condition on the observed x values", body: "Given X, the weights and denominator are fixed numbers, so expectation passes through the weighted sum." },
      { title: "Apply zero conditional mean", body: "If E(uᵢ | X) = 0, every weighted error has conditional expectation zero.", formula: "E(b̂₁ | X) = β₁ + 0 = β₁" },
      { title: "Remove the conditioning", body: "The law of iterated expectations gives E(b̂₁) = E[E(b̂₁ | X)] = β₁." },
    ], "Random sampling, zero conditional mean given the regressors, finite expectations and nonzero sample x variation are required. Constant variance is not needed for this expectation proof.", "The OLS slope is conditionally and unconditionally unbiased under these assumptions.", "Exogeneity removes the average weighted error; iterated expectations then yield the unconditional result.", "Unbiasedness is an average over repeated samples, not a promise that each estimate equals the truth.", "Proof of unbiasedness · supplied course notes"),
    example("ovb-numeric-chain", "Calculate the two-link omitted-variable bias", "The true wage equation includes education and ability. Ability raises wages by β₂ = 2, and the auxiliary slope of ability on education is δ₁ = 0.4.", "What is the bias when ability is omitted, and what happens if either link is zero?", [
      { title: "Identify the outcome link", body: "One more unit of ability changes the outcome by β₂ = 2, holding education fixed." },
      { title: "Identify the association link", body: "Ability rises by 0.4 units on average for each additional education year, so δ₁ = 0.4." },
      { title: "Multiply the links", body: "The short-regression bias is the omitted factor's outcome effect times its association with the included regressor.", formula: "Bias(b̂_education) = β₂δ₁ = 2·0.4 = 0.8" },
      { title: "Check the zero-link cases", body: "If ability has no wage effect (β₂=0), or is unrelated to education (δ₁=0), this source of bias disappears." },
    ], "The short and full models are linear and δ₁ is the slope from regressing omitted ability on education.", "The short education slope is biased upward by 0.8 relative to the true education coefficient.", "Ability both raises wages and moves positively with education, so the omitted ability contribution is loaded onto education.", "The formula diagnoses this omitted factor; it does not guarantee that adding any control solves all confounding.", "Omitted-variable-bias note · supplied course pack"),
  ],
  inference: [
    example("t-stat-and-interval", "Turn a coefficient and standard error into an interval", "A regression estimates β̂ = 0.12 with standard error 0.05. Use 1.96 as the approximate 95% normal critical value.", "Test H₀: β = 0 and calculate the approximate 95% confidence interval.", [
      { title: "Measure distance in standard errors", body: "The t statistic compares the estimate with the null value, measured in estimated standard errors.", formula: "t = (0.12 − 0) / 0.05 = 2.4" },
      { title: "Build the interval around the estimate", body: "A 95% normal-approximation interval is estimate ± 1.96 standard errors.", formula: "0.12 ± 1.96·0.05 = 0.12 ± 0.098" },
      { title: "Read the endpoints", body: "Subtract and add the margin of error.", formula: "95% interval ≈ [0.022, 0.218]" },
      { title: "Connect the interval and test", body: "Zero is outside this approximate interval, matching rejection of the two-sided null at about the 5% level under the same reference distribution." },
    ], "The 1.96 cutoff assumes a suitable normal approximation; classical finite-sample t inference uses a t critical value with degrees of freedom.", "The statistic is 2.4 and the approximate 95% interval is [0.022, 0.218].", "The estimate is positive and its approximate interval excludes zero; this does not measure economic importance or prove causality.", "A p-value is not the probability that the null hypothesis is true.", "Lecture 2 · week 2 · t statistics and confidence intervals"),
    example("joint-f-test", "Calculate a joint F statistic", "A restricted model has SSRᵣ = 120; the unrestricted model has SSRᵤ = 96. There are q = 2 restrictions, n = 40 observations and k = 3 regressors besides the intercept.", "Calculate F and explain what comparison is needed next.", [
      { title: "Find the numerator degrees of freedom", body: "The restricted model imposes two restrictions, so q = 2." },
      { title: "Find the unrestricted residual degrees of freedom", body: "With an intercept and three regressors, the residual degrees of freedom are n − k − 1 = 36." },
      { title: "Compare the residual sums of squares", body: "The restricted model's extra squared error is spread over its two restrictions.", formula: "(SSRᵣ − SSRᵤ)/q = (120 − 96)/2 = 12" },
      { title: "Divide by the unrestricted residual variance", body: "The denominator is 96/36 = 8/3, so F = 12 ÷ (8/3) = 4.5. Compare this with the relevant F distribution or its p-value." },
    ], "The models are nested, estimated on the same observations, and the test uses the appropriate classical or robust F procedure for the assumptions at hand.", "The joint statistic is F = 4.5 with (2,36) degrees of freedom for the classical reference case.", "The test evaluates the two restrictions jointly; the value alone is not a decision until compared with its reference distribution.", "Do not substitute a single t test for a joint test of multiple restrictions.", "Lecture 2 · week 2 · F tests"),
  ],
  asymptotics: [
    example("consistency-ratio", "See how the OLS error ratio can vanish", "Write b̂₁−β₁ as a sample error cross-product divided by sample x variation. Two increasingly large samples produce the illustrative averages below.", "How do these pieces determine the estimator's limit?", [
      { title: "Write the estimator as truth plus a ratio", body: "After centering, OLS is the true slope plus an error term.", formula: "b̂₁ − β₁ = [n⁻¹Σ(xᵢ−x̄)uᵢ] / [n⁻¹Σ(xᵢ−x̄)²]" },
      { title: "Check the denominator's destination", body: "Suppose the sample x variation approaches Var(X)=4, a positive number. This preserves identifying variation." },
      { title: "Check the numerator's destination", body: "Under zero conditional mean and suitable moments, the sample cross-product approaches Cov(X,u)=0." },
      { title: "Take the ratio limit", body: "A quantity tending to zero divided by a quantity tending to four tends to zero.", formula: "b̂₁ − β₁ →ₚ 0/4 = 0  ⇒  b̂₁ →ₚ β₁" },
    ], "The LLN applies to both sample moments; regressors have positive variance and the required moments exist.", "The error ratio converges in probability to zero, so the slope is consistent.", "The LLN gives the numerator and denominator their limits; exogeneity makes the numerator limit zero.", "One finite sample being close to truth does not prove consistency; consistency is a statement about a sequence of sample sizes.", "Proof of consistency · supplied course notes"),
    example("lln-versus-clt", "Separate the LLN destination from CLT uncertainty", "For a Bernoulli variable with p = 0.5, Var(X)=0.25. Compare the sample mean at n=25 and n=100.", "What happens to the mean's standard error, and what does each theorem say?", [
      { title: "Find the standard error formula", body: "The variance of an average of independent observations is Var(X)/n; its standard error is the square root.", formula: "SE(X̄) = √(0.25/n) = 0.5/√n" },
      { title: "Evaluate two sample sizes", body: "At n=25 the standard error is 0.1; at n=100 it is 0.05. Four times the sample size halves the standard error." },
      { title: "State the LLN conclusion", body: "As n grows, X̄ gets close in probability to E(X)=0.5. This describes the destination." },
      { title: "State the CLT conclusion", body: "After centering and multiplying by √n, the average is approximately normal under suitable conditions. This describes the standardized shape around that destination." },
    ], "Observations are independent with the stated finite variance; CLT approximation improves with sample size.", "The sample mean becomes more concentrated around 0.5; its standard error falls from 0.1 to 0.05 in this comparison.", "LLN is about convergence to the mean; CLT is about the distribution after scaling the remaining error.", "The CLT does not say the raw sample mean has a fixed normal distribution with unchanging variance.", "Lecture 1 · week 3 · LLN and CLT"),
  ],
  "functional-form": [
    example("quadratic-marginal-effect", "Interpret a quadratic slope at a chosen x", "A fitted conditional mean is E(Y|x) = 4 + 2x − 0.1x².", "What is the marginal effect at x = 5, and where does the curve turn?", [
      { title: "Differentiate with respect to x", body: "The derivative describes the local change in the fitted mean for a small increase in x.", formula: "∂E(Y|x)/∂x = 2 − 0.2x" },
      { title: "Evaluate at the specified value", body: "Substitute x = 5 into the derivative.", formula: "2 − 0.2·5 = 1" },
      { title: "Find where the direction changes", body: "Set the marginal effect to zero and solve for x.", formula: "2 − 0.2x = 0  ⇒  x = 10" },
      { title: "Interpret the shape", body: "The curve rises up to x=10 and falls after that point because the squared-term coefficient is negative." },
    ], "This is a quadratic conditional-mean model; a causal interpretation needs additional assumptions.", "At x=5 the local slope is 1; the fitted curve has a turning point at x=10.", "The effect of one more unit of x depends on the current x value.", "β₁ alone is not the marginal effect when x² is included.", "Lecture 1 · week 3 · nonlinear functional forms"),
    example("log-percent-change", "Translate a log coefficient into percent language", "A log-outcome model is ln(wage) = a + 0.08·education + u.", "What does one additional education year mean approximately, and what is the exact model-based percentage change?", [
      { title: "Read the change in log wage", body: "One more education year changes the fitted log wage by 0.08." },
      { title: "Use the small-change approximation", body: "For a modest coefficient, a log change is approximately a proportional change.", formula: "100·0.08 = 8% approximately" },
      { title: "Exponentiate for the exact change", body: "In a log-linear model, the exact percentage change is 100(eᵝ−1).", formula: "100(e⁰·⁰⁸ − 1) ≈ 8.33%" },
      { title: "State the comparison carefully", body: "This is the fitted wage difference associated with one year, conditional on included regressors; it is causal only under suitable assumptions." },
    ], "Wage is positive so its natural log is defined; the coefficient is constant in this log-outcome specification.", "The approximate change is 8%; the exact model-implied change is about 8.33%.", "Small coefficients make 100β a convenient approximation, while exponentiation gives the exact log-linear conversion.", "Do not use the exact 100β rule for a large coefficient without qualification.", "Lecture 1 · week 3 · logarithmic specifications"),
  ],
  qualitative: [
    example("reference-category", "Interpret an indicator against its omitted group", "A wage model includes an intercept of 10 and a training indicator coefficient of 1.5; all other covariates are held fixed.", "What are the fitted values for the reference group and trained group?", [
      { title: "Identify the reference group", body: "Training is coded D=1; not trained is D=0 and is the reference group." },
      { title: "Set D to zero", body: "For the reference group, the indicator term disappears.", formula: "ŷ(D=0) = 10 + 1.5·0 = 10" },
      { title: "Set D to one", body: "For the trained group, add the coefficient to the intercept.", formula: "ŷ(D=1) = 10 + 1.5·1 = 11.5" },
      { title: "Subtract the reference fitted value", body: "The conditional fitted gap is 11.5 − 10 = 1.5 units." },
    ], "The model has an intercept and compares observations with the included covariates held fixed.", "The fitted trained/reference gap is 1.5 wage units.", "The indicator coefficient is a model-based comparison with the omitted category.", "An indicator coefficient is not automatically the causal effect of training.", "Lecture 2 · week 3 · indicators and reference groups"),
    example("interaction-slopes", "Calculate two group-specific slopes", "The fitted model is ŷ = 5 + 1.5x + 2D + 0.4(xD), where D=1 marks the second group.", "What is the slope for each group, and what does the interaction add?", [
      { title: "Write the model for the reference group", body: "For D=0, both terms containing D disappear.", formula: "ŷ = 5 + 1.5x  ⇒  slope = 1.5" },
      { title: "Write the model for the indicated group", body: "For D=1, add the group coefficient and interaction term.", formula: "ŷ = 7 + (1.5 + 0.4)x" },
      { title: "Calculate the second slope", body: "The slope is the coefficient on x plus the interaction coefficient.", formula: "1.5 + 0.4 = 1.9" },
      { title: "Interpret the interaction", body: "The second group's slope is 0.4 units steeper than the reference group's slope." },
    ], "The model is linear in x and includes both D and xD; interpretation is conditional on other included variables.", "The group slopes are 1.5 for D=0 and 1.9 for D=1.", "The interaction measures the change in slope across groups; the main D coefficient changes the intercept.", "Do not read the x coefficient as the slope for both groups once an interaction is present.", "Lecture 2 · week 3 · interaction terms"),
  ],
  "algebra-summation": [
    example("centered-sum", "Use a sum to calculate a mean and centered spread", "Three study-hour values are 2, 4 and 6. Use the population-style average of squared deviations for this illustration.", "Find the mean, show centered deviations sum to zero, and calculate their mean square.", [
      { title: "Add the observations and divide by n", body: "There are three values and their total is 12.", formula: "x̄ = (2 + 4 + 6)/3 = 4" },
      { title: "Center each observation", body: "Subtract the same average from each value.", formula: "xᵢ − x̄ = (−2, 0, 2)" },
      { title: "Check the deviations sum", body: "The values above and below the mean balance.", formula: "Σ(xᵢ − x̄) = −2 + 0 + 2 = 0" },
      { title: "Square and average", body: "Squaring prevents cancellation; divide by n=3 for this population-style variance.", formula: "(4 + 0 + 4)/3 = 8/3" },
    ], "This example uses denominator n by definition; some sample-variance conventions use n−1.", "The mean is 4, centered deviations sum to zero, and mean squared deviation is 8/3.", "Centering expresses each value relative to its average; squares measure spread around that center.", "Always check whether the variance convention uses n or n−1.", "OpenStax College Algebra 2e · Series and notation"),
  ],
  "functions-logs": [
    example("log-coefficient-conversion", "Convert a log coefficient into a wage change", "A wage model has ln(wage) = a + 0.08·education. Compare two otherwise identical cases one year apart.", "Find the log change, its approximate percent interpretation, and the exact percent conversion.", [
      { title: "Take the difference in fitted log wage", body: "All terms except education cancel in the comparison.", formula: "Δln(wage) = 0.08" },
      { title: "Use the proportional-change approximation", body: "When the change is modest, a change in ln(y) is approximately Δy/y.", formula: "0.08 × 100% ≈ 8%" },
      { title: "Convert exactly with the exponential", body: "Undo the log by exponentiating the change.", formula: "[e⁰·⁰⁸ − 1] × 100% ≈ 8.33%" },
      { title: "Name what the coefficient compares", body: "This is the model's fitted association for one extra year, conditional on other included variables." },
    ], "The outcome is positive and the model is log-linear; a causal claim needs further assumptions.", "The fitted change is approximately 8%, exactly about 8.33% in this specification.", "Logs turn multiplicative percentage changes into additive differences in the transformed outcome.", "The 100β approximation and exact exponential formula are close but not identical.", "OpenStax College Algebra · Logarithmic functions; lecture log-model interpretation"),
  ],
  "derivatives-optimization": [
    example("minimize-two-point-sse", "Find the least-squares slope by differentiating", "Fit a line through the origin to points (x,y) = (1,2) and (2,3). The intercept is constrained to zero for this refresher.", "Which slope b minimizes the sum of squared residuals?", [
      { title: "Write the squared-error objective", body: "The residuals are 2−b and 3−2b.", formula: "SSE(b) = (2−b)² + (3−2b)²" },
      { title: "Differentiate each squared term", body: "Use the chain rule: the derivative of (2−b)² is 2(b−2); the derivative of (3−2b)² is 4(2b−3).", formula: "SSE′(b) = 2(b−2) + 4(2b−3) = 10b−16" },
      { title: "Set the first-order condition to zero", body: "At an interior minimum, the derivative is zero.", formula: "10b − 16 = 0  ⇒  b̂ = 1.6" },
      { title: "Check the curve bends upward", body: "The second derivative is 10, which is positive, so this stationary point is a minimum." , formula: "SSE″(b) = 10 > 0" },
    ], "This simple example constrains the intercept to zero; ordinary simple regression normally estimates an intercept too.", "The least-squares slope through the origin is b̂=1.6.", "The chosen slope balances both points by minimizing their total squared vertical errors.", "A zero first derivative alone identifies a stationary point; confirm it is a minimum and note the model's constraints.", "OpenStax Calculus Volume 1 · Derivative and applied optimization; Lecture 2 · week 1 · OLS"),
  ],
};
