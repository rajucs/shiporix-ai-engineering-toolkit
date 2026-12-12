// Load Markdown documents and split them into one passage per "##" section.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const loadDocs = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((file) => ({ file, raw: readFileSync(join(dir, file), 'utf8') }));

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function chunk({ file, raw }) {
  const front = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const access = front?.[1].match(/^access:\s*(\S+)/m)?.[1] ?? 'staff'; // unlabelled means restricted, never public
  const body = front ? raw.slice(front[0].length) : raw;
  const title = body.match(/^# (.+)$/m)?.[1] ?? file;
  return body.split(/^## /m).slice(1).map((section) => {
    const [heading, ...rest] = section.split('\n');
    return { id: `${file}#${slug(heading)}`, access, title, text: `${heading}\n${rest.join('\n').trim()}` };
  });
}
