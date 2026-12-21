# Performance investigation

> Category: Quality · Level: intermediate → advanced · Status: **Untested**

## Objective
Find why something is slow, change the part that matters, and prove the improvement with measurements taken the same way before and after.

## Required inputs
- `{{SYMPTOM}}`: what is slow, for whom, and how slow compared with what you need
- `{{TARGET}}`: the number that counts as fixed (for example p95 latency or load time on a named device)
- `{{STACK}}`: language, framework, database, hosting
- `{{HOW_TO_MEASURE}}`: a command, benchmark or trace that reproduces the problem

## Constraints
- Measure first. No change without a baseline number.
- Change one thing at a time and re-measure.
- Do not trade correctness, security or readability for speed unless the number demands it.
- Work on a copy of the data, never on production.

## Prompt
```text
You are a performance engineer. Stack: {{STACK}}.
Symptom: {{SYMPTOM}}. Target: {{TARGET}}. Reproduce with: {{HOW_TO_MEASURE}}

1. Reproduce the problem and record a baseline (number of runs, median and a high percentile).
2. Locate the time: use a profile, a trace or the database's query plan. Show which part takes the most.
3. List hypotheses ranked by likelihood and by cost to test. Test the top one.
4. Make the smallest change that addresses the measured cause, and say what could get worse (memory, staleness, complexity).
5. Re-measure the same way and report before and after.
6. Add a regression check (a benchmark, a budget in CI or a query-count test) so it does not creep back.
Stop when the target is met. Do not optimise anything the profile did not point to.
```

## Deliverables
Baseline and result numbers, the profile or plan that identified the cause, the change, and a regression check.

## Validation
- Repeat the measurement several times on a quiet machine and compare the spread.
- Run the full test suite to confirm behaviour is unchanged.
- Check on data and hardware close to production, not only on a laptop.
- Confirm a related path did not get slower.

## Safety
Never run load tests against systems you do not own or without the owner's approval. Do not paste real customer data into profiles or traces you share.
