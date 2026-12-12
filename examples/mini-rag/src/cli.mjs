#!/usr/bin/env node
// Offline demo. The "model" just quotes the best passage, so this shows the pipeline, not language generation.
import { fileURLToPath } from 'node:url';
import { loadDocs, chunk } from './docs.mjs';
import { keywordIndex, embeddingIndex, ollamaEmbedder } from './retrieve.mjs';
import { answer } from './answer.mjs';

const args = process.argv.slice(2);
const staff = args.includes('--staff');
const question = args.filter((a) => !a.startsWith('--')).join(' ');
if (!question) { console.error('usage: cli.mjs [--staff] "your question"'); process.exit(2); }

const chunks = loadDocs(fileURLToPath(new URL('../docs/', import.meta.url))).flatMap(chunk);
const model = process.env.OLLAMA_EMBED_MODEL;
const index = model ? await embeddingIndex(chunks, ollamaEmbedder({ model, baseUrl: process.env.OLLAMA_BASE_URL })) : keywordIndex(chunks);
const quote = async ({ passages }) => ({ answer: passages[0].text, citations: [passages[0].id] });

const r = await answer({ question, index, roles: staff ? ['public', 'staff'] : ['public'], model: quote });
console.log(r.status === 'answered' ? `${r.answer}\n\nSource: ${r.citations.join(', ')}` : `No answer (${r.status}).`);
