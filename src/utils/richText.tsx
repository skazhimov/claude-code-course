import React from 'react';

const TOKEN_REGEX =
  /(`[^`]+`|\*\*[^*]+\*\*|\*(?!\s)[^*]+(?<!\s)\*|\[term:[^\]]+\]|\[err:[^\]]+\])/g;

export function renderRichText(text: string): React.ReactNode {
  const parts = text.split(TOKEN_REGEX);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="mx-0.5 inline-block rounded-md border border-violet-200 bg-violet-50 px-1.5 py-0.5 font-mono text-[0.87em] font-medium text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={index}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic opacity-95">
          {renderRichText(part.slice(1, -1))}
        </em>
      );
    }

    if (part.startsWith('[term:') && part.endsWith(']')) {
      const content = part.slice(6, -1);
      return (
        <span
          key={index}
          className="rounded bg-amber-100/80 px-1.5 py-0.5 font-semibold text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
        >
          {content}
        </span>
      );
    }

    if (part.startsWith('[err:') && part.endsWith(']')) {
      const content = part.slice(5, -1);
      return (
        <span
          key={index}
          className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300"
        >
          {content}
        </span>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}
