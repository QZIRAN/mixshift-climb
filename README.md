# Mixshift · The climbing gym puzzle

[Play the lesson](https://qziran.github.io/mixshift-climb/) · [One-minute walkthrough](https://qziran.github.io/mixshift-climb/demo.html) · [Check the math](tests/math.cjs) · [Reproduce browser checks](tests/browser.py)

Both routes gained ten percentage points. Did the gym improve? Try answering before reading on.

The optional walkthrough shows an automated Chrome session with English captions and a text alternative. Its answers demonstrate the feedback mechanism. They are not learner data. Only the walkthrough page loads video.

Mixshift is a short interactive lesson for students who can calculate a percentage but may forget to ask what went into its denominator. It uses fictional data. Open `index.html` locally with its neighboring files, or use the link above. No install, account, API key, analytics or network connection is needed to run a downloaded copy.

## A classroom experiment

1. Hide the counts. Ask each student for a prediction and one sentence of reasoning. Keep that prediction separate from the later checks.
2. Reveal the 100 attempts. Move 10 attempts at a time from easy to hard. Find the tie, then make the total drop. Ask which numbers are allowed to change.
3. Compare two possible weeks with identical route rates. Have a partner restore the old mix and calculate the number of finishes before revealing the answer.
4. Try the repair shop. Ask what changed inside each type of job and how many jobs would finish under the old mix. Finally, ask for a headline that distinguishes actual workload from a comparison at fixed weights.
5. Build two possible weeks at a second gym. Choose each route mix and calculate both totals without a slider or a list of options. Ask a partner to verify each headline using just the counts.

Use Tab, Enter and the slider's arrow keys, or tap the two adjustment buttons. Start over clears the run. Reloading clears it too.

## Why it works mathematically

Last week, 64 of 80 easy attempts and 6 of 20 hard attempts finished. This week, let x be the number of easy attempts. The finish count is

    0.9x + 0.4(100 − x) = 40 + 0.5x

The difference from last week is (x − 60)/2. At x = 80 there are 80 finishes. At 60 there is a tie. At 20 there are 50 finishes despite both routes improving. That reversal is Simpson’s paradox. Restricting x to tens from 10 through 90 keeps every count integral and every group observable.

The repair case deliberately breaks the pattern. The overall count rises from 50 to 66 even though the simple-job rate falls and the complex-job rate rises. Applying May's rates to April's job counts gives 30 + 28 = 58. A student who always predicts reversal needs a different strategy here. Neither table establishes causation.

## Evaluation

[Printable pilot kit](https://qziran.github.io/mixshift-climb/pilot.html) · [Courier worksheet](https://qziran.github.io/mixshift-climb/pilot.html?form=A) · [Reading club worksheet](https://qziran.github.io/mixshift-climb/pilot.html?form=B)

The lesson reports first attempts separately from success after feedback. Four multiple-choice checks cover the mechanism, fixed-mix calculation, within-group comparison in a new context and transfer of weighting. A fifth check requires two counterexamples to the claim that the route rates determine the overall direction. Format errors do not count as scored attempts. Completing the lesson is insufficient evidence of durable learning.

**Answer key for the final challenge.** The second gym starts at 42 + 8 = 50 finishes. Its new total is 30 + x/2, where x counts easy attempts. A tie now needs 40 easy attempts. Five possible mixes yield a gain and three yield a drop, so there are 15 valid pairs. For example, 70 easy attempts produce 56 + 9 = 65 finishes, while 20 easy attempts produce 16 + 24 = 40. Reusing the first gym’s 50/50 reversal would now yield a gain.

**Proposed pilot.** With consent, give an introductory statistics class two matched cases with different contexts. Randomize which comes first. Before the lesson and one week later, ask for a prediction, a numerical counterexample and a justification without choices or hints. Score one point each for identifying missing denominators, producing valid counts and computing a fixed-mix comparison. Have a second reader independently score explanations. Report paired changes, disagreements, missing follow-ups and exact counts. Compare with a worked-example group if feasible. If learners can build the reversal but still average percentages equally, test a prompt asking them to draw each denominator before calculating. No learner study has been conducted.

## Verification and provenance

Run `node tests/math.cjs`. For the browser regression, use Python with Playwright and installed Google Chrome, then run `python tests/browser.py`. Pass a URL as its first argument to repeat against a hosted build. The script checks seven viewport sizes, including simulated touch input, the visible marks at every slider setting, ties, visibility of the next step and wrong-answer feedback, transfer and reset. These are software tests.

Built for ConstructEd 2026 using HTML, CSS, vanilla JavaScript and original SVG artwork. OpenAI Codex assisted with lesson design, implementation, illustration, project writing and automated testing. There is no live AI in the learner experience.

MIT license.
