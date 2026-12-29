# কোড রিভিউ

> বিভাগ: রিভিউ · স্তর: মাঝারি থেকে উন্নত · অবস্থা: **Untested** (অপরীক্ষিত)

## Objective
একটা পরিবর্তনের গুরুত্ব অনুযায়ী সাজানো, প্রমাণভিত্তিক রিভিউ পাওয়া, যেখানে জোর থাকবে সঠিকতা, নিরাপত্তা আর রক্ষণযোগ্যতায়।

## Required inputs
- `{{DIFF_OR_BRANCH}}`: রিভিউয়ের পরিবর্তন (diff, PR, বা base-এর সাথে তুলনা করা branch)
- `{{INTENT}}`: পরিবর্তনটা কী করার কথা (issue বা spec)
- `{{STANDARDS}}`: কোডিং স্ট্যান্ডার্ডের লিংক বা সারাংশ

## Constraints
- পুরো রিপোজিটরি নয়, শুধু diff আর সে যে কোড ছোঁয়, সেটুকু রিভিউ করুন।
- যে স্টাইল-সমস্যা linter ধরে ফেলে, তা নিয়ে আপত্তি তুলবেন না।

## Prompt
```text
Review {{DIFF_OR_BRANCH}} against this intent: {{INTENT}}. Standards: {{STANDARDS}}.

Report findings grouped as: Blocker, Should fix, Consider. For each finding give: file:line, what is wrong, a concrete failing scenario (inputs -> wrong result), and a suggested fix.
Check specifically: logic errors and edge cases; error handling; input validation; authn/authz; injection and unsafe deserialization; secrets or PII in logs; concurrency and race conditions; migrations and backward compatibility; missing or weak tests; performance traps (N+1 queries, unbounded loops).
Also say whether the change actually does what the intent says, and list what is NOT covered by tests.
Only report issues you can justify from the code. If unsure, label it "Question" rather than asserting.
```

## Deliverables
গুরুত্ব অনুযায়ী সাজানো ফলাফল (file:line, কখন ভাঙবে তার উদাহরণ ও ফিক্স সহ) এবং একটা ছোট রায়।

## Validation
- প্রতিটি Blocker নিজে ঘটিয়ে বা কোড পড়ে যাচাই করুন। ভুল ফলাফল বাদ দিন।
- ব্রাঞ্চে টেস্ট ও linter আলাদাভাবে নিজে চালান।
- merge-এর সিদ্ধান্ত নেবেন একজন মানুষ অনুমোদনকারী।

## Safety
AI রিভিউ মানুষের রিভিউয়ের পরিপূরক, বিকল্প নয়। আপনার প্রতিষ্ঠান অনুমোদন করেনি এমন সেবায় প্রাইভেট রিপোজিটরির কোড পাঠাবেন না।
