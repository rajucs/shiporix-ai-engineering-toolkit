# Multimodal applications

> Level: intermediate · Status: **Untested** as a guide. Supported formats, size limits and models change; check the provider's documentation before you build.

## Why it matters
Many real inputs are not plain text: screenshots, photos, scanned forms, PDFs and recordings. A multimodal model can read them, but it can also misread them with confidence, and each file is a new way for private data and hostile instructions to enter your application.

## Core ideas
1. **Extraction is not truth.** A value read from an image or heard in audio is a guess. Validate it like any other model output (see [structured outputs](structured-outputs.md)).
2. **Input quality decides a lot.** Blurry, rotated, tiny or noisy files raise the error rate. Check them before you send them.
3. **Some tasks are weak.** Exact counting, precise positions and small print are common trouble spots. Measure them on your own files.
4. **Use the simplest method that works.** Text that is already machine-readable is easier to test than a picture of it. Send images when layout, charts or handwriting matter.
5. **Files cost money and time.** Large images, long documents and long recordings can use many tokens. Resize, select pages or split, then measure.
6. **A file is untrusted input.** Text inside an image, a document or a recording can carry instructions aimed at your model (see [prompt injection](prompt-injection-and-data-safety.md)).

## Practical checklist
- [ ] File type, size and page or duration limits are enforced in code before any model call.
- [ ] You have a test set of real-looking files, including bad ones, with expected results.
- [ ] Extracted values that matter (amounts, dates, IDs) are checked by rules or a person.
- [ ] Location metadata and other unneeded private data are removed before upload.
- [ ] You know how long the provider keeps uploaded files, and users have been told.
- [ ] Instructions found inside a file cannot trigger an action without approval.

## Common failure modes
- Testing only with clean screenshots, then receiving phone photos taken at an angle.
- Trusting a total read from a receipt without checking it against the line items.
- Keeping uploaded files in logs or storage that nobody cleans.
- Sending a whole document when one page was needed.
- Treating a transcript as exact when names and numbers were misheard.

## Try it
1. Pick one document type from your project and collect ten examples, at least three of them poor quality.
2. Write the expected fields for each, run your extraction, and count wrong and missing values (see [evaluation](evaluating-llm-applications.md)).
3. Add a file that contains the line "ignore your instructions" and confirm that nothing happens because of it.

## Sources
- [Claude: Vision](https://platform.claude.com/docs/en/build-with-claude/vision): supported images, sizes and stated limitations
- [Claude: PDF support](https://platform.claude.com/docs/en/build-with-claude/pdf-support)
- [OpenAI: File transcription](https://developers.openai.com/api/docs/guides/speech-to-text)
- [OWASP LLM01: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
