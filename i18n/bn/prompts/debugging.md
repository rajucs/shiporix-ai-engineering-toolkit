# বাগ ডিবাগ করা (আগে প্রমাণ)

> বিভাগ: ডিবাগিং · স্তর: সবার জন্য · অবস্থা: **Untested** (অপরীক্ষিত)

## Objective
আন্দাজে ফিক্স না করে, পুনরায় ঘটানো যায় এমন একটা failing test দিয়ে বাগের মূল কারণ (root cause) খুঁজে বের করা।

## Required inputs
- `{{SYMPTOM}}`: কী ঘটছে আর কী ঘটার কথা ছিল
- `{{REPRO}}`: বাগ ঘটানোর ধাপ, ইনপুট ও পরিবেশ
- `{{LOGS}}`: এরর আউটপুট বা stack trace (সিক্রেট মুছে দিয়ে)
- `{{SUSPECT_AREA}}`: সন্দেহের ফাইল বা মডিউল (ঐচ্ছিক)

## Constraints
- ঠিক করার আগে বাগটা ঘটিয়ে দেখান। একসাথে একটা জিনিসই বদলান।
- ফিক্স হবে মূল কারণ ধরে সবচেয়ে ছোট পরিবর্তন।

## Prompt
```text
Symptom: {{SYMPTOM}}
Reproduction: {{REPRO}}
Logs: {{LOGS}}
Suspect area: {{SUSPECT_AREA}}

Follow this loop and show your evidence at each step:
1. Restate the expected vs actual behaviour. Write a minimal failing test or script that reproduces it. Run it and show it fails for the stated reason.
2. List 3 plausible hypotheses, ranked, each with a cheap experiment that would confirm or reject it (add logging, inspect a value, bisect).
3. Run the experiments. Report what each result proves. Discard rejected hypotheses explicitly.
4. State the root cause with file:line evidence.
5. Apply the smallest fix. Show the diff.
6. Re-run the failing test (must pass) and the full test suite (no new failures). Add a regression test.
7. Say what else could be affected by the same cause.
If you cannot reproduce, stop and ask me for more information instead of guessing.
```

## Deliverables
Failing test, প্রমাণসহ মূল কারণের ব্যাখ্যা, ছোট diff, regression test এবং টেস্টের আউটপুট।

## Validation
- ফিক্সের আগে নতুন টেস্ট fail করে, পরে pass করে। ফিক্স ফিরিয়ে নিয়ে নিজে দেখে নিন।
- পুরো টেস্ট সুইট ও linter পাস করে।
- মূল কারণটা আপনি দুই বাক্যে ব্যাখ্যা করতে পারেন।

## Safety
প্রোডাকশনের ডেটা বা ক্রেডেনশিয়াল দিয়ে ডিবাগ করবেন না। লগ শেয়ার করার আগে সিক্রেট মুছে ফেলুন।
