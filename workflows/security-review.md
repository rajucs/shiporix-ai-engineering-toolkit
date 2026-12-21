# Workflow: Security review

> Status: **Untested** (conceptual). Related: [security audit prompt](../prompts/security-audit.md), [production readiness checklist](../templates/production-readiness-checklist.md).

## Purpose
Review a change or a whole application for likely vulnerabilities, with evidence, ranked fixes and a human decision on every risk accepted. An AI reviewer is a second pair of eyes. It is not a security audit or a certificate.

## Prerequisites
Code you own and may inspect; a short note on what sensitive data the app handles and who might attack it; a way to run the tests; a separate branch for fixes.

## Steps
1. **Scope it.** List entry points (routes, jobs, webhooks, file uploads), where data is stored, and which secrets and third-party services are used.
2. **Run the cheap automated checks first**: dependency audit, secret scan, linters. Record the output as-is.
3. **Ask the agent for a static review** of the scoped area, using the security audit prompt. Require file and line evidence for every finding, and a list of what it could not assess.
4. **Triage with a human.** For each finding: confirmed, false positive, or needs more information. Do not fix unconfirmed findings.
5. **Write a failing test** for each confirmed issue where practical (for example, a request that should be rejected).
6. **Fix one issue per commit**, smallest change first, highest severity first.
7. **Re-review the diff** with a fresh agent session and a human. Check that the fix did not move the problem elsewhere.
8. **Record decisions**: what was fixed, what was accepted and why, who accepted it, and when to look again.

## Human approval checkpoints
Triage result before any fix starts · every risk accepted instead of fixed · any change to authentication, authorization or encryption · before release.

## Commands and examples
```bash
# Illustrative; use the audit and scan tools of your own ecosystem
npm audit            # or pip-audit, cargo audit, bundler-audit
git log -p -S"YOUR_SECRET_PATTERN" -- .   # search history for a leaked value
```
Prompt to the agent (adapt the placeholders): "Review `{{SCOPE}}` for broken access control and injection. Cite file and line. Do not write exploit code. List what you could not check."

## Expected artifacts
Scoped asset list, tool outputs, triaged findings table, regression tests, fix commits, accepted-risk log.

## Testing and validation
Each regression test fails before its fix and passes after. The full test suite passes. Re-run the dependency and secret checks and compare with step 2.

## Common failure modes
- Treating "no findings" as "secure". *Fix:* state what was and was not covered.
- The agent invents a vulnerability or a CVE number. *Fix:* require evidence in the code and look vulnerabilities up in the official source yourself.
- Fixes that only hide the symptom (for example, blocking one input string). *Fix:* fix the cause, add a test for variants.
- A leaked secret is removed from the code but not rotated. *Fix:* rotate it, then remove it.
- Testing or scanning systems you do not own. *Fix:* stay on your own code and your own test environment.

## Recovery and rollback
Revert a fix commit if it breaks behaviour, keep its regression test, and re-plan the fix. If a secret was exposed, rotate it immediately, then review access logs for the period. For a suspected breach, follow your organization's incident process and involve a qualified security professional.
