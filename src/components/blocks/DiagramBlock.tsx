import { ArrowRight, CheckCircle2, XCircle, Layers, GitCompare } from 'lucide-react';
import type { LectureBlock } from '../../types/course.ts';
import { renderRichText } from '../../utils/richText.tsx';

type DiagramProps = Extract<LectureBlock, { type: 'diagram' }>;

export function DiagramBlock({ block }: { block: DiagramProps }) {
  if (block.variant === 'compare' && block.left && block.right) {
    return (
      <div className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/80">
          <GitCompare className="h-4 w-4 text-indigo-500" />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">{block.title}</div>
            {block.subtitle && (
              <div className="text-xs text-slate-500 dark:text-slate-400">{block.subtitle}</div>
            )}
          </div>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/80 dark:bg-slate-800/50">
            <div className="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">
              {block.left.title}
            </div>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {block.left.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span>{renderRichText(item)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
            <div className="mb-3 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              {block.right.title}
            </div>
            <ul className="space-y-2 text-sm text-emerald-950 dark:text-emerald-100">
              {block.right.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{renderRichText(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (block.variant === 'layers' && block.nodes) {
    return (
      <div className="my-6 overflow-hidden rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">{block.title}</div>
            {block.subtitle && (
              <div className="text-xs text-slate-500 dark:text-slate-400">{block.subtitle}</div>
            )}
          </div>
        </div>
        <div className="space-y-2.5">
          {block.nodes.map((node, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-white px-4 py-3 shadow-xs dark:border-indigo-800/60 dark:bg-slate-900"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {renderRichText(node.label)}
                </div>
                {node.detail && (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {renderRichText(node.detail)}
                  </div>
                )}
              </div>
              {node.badge && (
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                  {node.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isOk = block.variant === 'flow-ok';
  const nodes = block.nodes ?? [];

  return (
    <div
      className={`my-6 overflow-hidden rounded-2xl border p-5 ${
        isOk
          ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20'
          : 'border-rose-200 bg-rose-50/50 dark:border-rose-900/60 dark:bg-rose-950/20'
      }`}
    >
      <div className="mb-4 flex items-center gap-2">
        {isOk ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
        )}
        <div>
          <div
            className={`text-sm font-bold ${
              isOk ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'
            }`}
          >
            {block.title}
          </div>
          {block.subtitle && (
            <div
              className={`text-xs ${
                isOk ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {block.subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
        {nodes.map((node, idx) => (
          <div key={idx} className="flex flex-1 flex-col items-center gap-2 md:flex-row">
            <div
              className={`w-full flex-1 rounded-xl border bg-white p-3.5 text-center shadow-xs dark:bg-slate-900 ${
                isOk
                  ? 'border-emerald-200 dark:border-emerald-800/60'
                  : 'border-rose-200 dark:border-rose-800/60'
              }`}
            >
              {node.badge && (
                <div
                  className={`mb-1.5 inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    isOk
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
                  }`}
                >
                  {node.badge}
                </div>
              )}
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {renderRichText(node.label)}
              </div>
              {node.detail && (
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {renderRichText(node.detail)}
                </div>
              )}
            </div>
            {idx < nodes.length - 1 && (
              <ArrowRight
                className={`h-4 w-4 shrink-0 rotate-90 md:rotate-0 ${
                  isOk ? 'text-emerald-500' : 'text-rose-500'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
