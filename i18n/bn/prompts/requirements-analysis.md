# রিকোয়ারমেন্ট বিশ্লেষণ

> বিভাগ: পরিকল্পনা · স্তর: শিক্ষানবিশ থেকে উন্নত · অবস্থা: **Untested** (অপরীক্ষিত; ধারণাভিত্তিক, ফলাফল নিজে পর্যালোচনা করুন)

## Objective
কোড লেখার আগে একটা অস্পষ্ট প্রোডাক্ট আইডিয়াকে পরীক্ষাযোগ্য রিকোয়ারমেন্ট, প্রকাশিত ধারণা (assumption) আর খোলা প্রশ্নে রূপ দেওয়া।

## Required inputs
- `{{IDEA}}`: আইডিয়াটা কয়েক বাক্যে
- `{{USERS}}`: কারা ব্যবহার করবে আর তারা কোন কাজটা সারতে চায়
- `{{CONTEXT}}`: বিদ্যমান সিস্টেম, টিমের আকার, ডেডলাইন, বাজেটের সীমা

## Constraints
- নিজে থেকে রিকোয়ারমেন্ট বানাবেন না। যা অনুমান, তা স্পষ্টভাবে "অনুমান (assumption)" বলে লিখুন।
- অবশ্যই-লাগবে (must-have) আর থাকলে-ভালো (nice-to-have) আলাদা করুন। প্রথম রিলিজ (MVP) শুধু ততটুকু রাখুন, যতটুকু `{{TIMEBOX}}`-এর মধ্যে পাঠানো যায়।

## Prompt
```text
You are helping me analyse requirements. Do NOT write code.

Idea: {{IDEA}}
Users and jobs-to-be-done: {{USERS}}
Context and constraints: {{CONTEXT}}
Timebox for the first release: {{TIMEBOX}}

Produce:
1. A one-paragraph problem statement.
2. User stories in the form "As a <role> I want <capability> so that <outcome>", each with 2-4 acceptance criteria written as verifiable Given/When/Then statements.
3. Non-functional requirements (security, privacy, performance, accessibility, operability) with measurable targets where possible.
4. An "Assumptions" list and an "Open questions" list. Ask me the 5 questions whose answers would change the design the most.
5. An MVP cut: what is in, what is explicitly out, and why.
6. The top 5 risks and one cheap experiment for each.

If anything is ambiguous, ask before guessing.
```

## Deliverables
Markdown-এ একটা রিকোয়ারমেন্ট ডকুমেন্ট: সমস্যার বিবরণ, acceptance criteria-সহ ইউজার স্টোরি, নন-ফাংশনাল রিকোয়ারমেন্ট, ধারণা, খোলা প্রশ্ন, MVP-র সীমা ও ঝুঁকি।

## Validation
- প্রতিটি acceptance criterion আর ব্যাখ্যা ছাড়াই টেস্টে রূপ দেওয়া যায়।
- আপনি (মানুষ) খোলা প্রশ্নগুলোর উত্তর দিয়েছেন এবং প্রতিটি ধারণা মুছেছেন বা নিশ্চিত করেছেন।
- প্রজেক্টের বাইরের একজন সহকর্মী শুধু ডকুমেন্ট পড়ে MVP-র পরিধি বুঝিয়ে বলতে পারেন।

## Safety
গোপনীয় গ্রাহক-তথ্য বা সিক্রেট প্রম্পটে দেবেন না। ফলাফলকে খসড়া ধরুন; সিদ্ধান্তের মালিক মানুষ।
