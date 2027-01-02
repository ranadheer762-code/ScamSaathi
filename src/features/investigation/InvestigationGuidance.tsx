import { CheckSquare, Cpu, Paperclip } from 'lucide-react';
import { investigationCopy } from '@/data/demoInvestigation';

const monoClass = 'font-mono text-mono-sm text-on-surface';

/** Lower information strip from the approved Stitch design: three guideline columns. */
export function InvestigationGuidance() {
  const { guidelines } = investigationCopy;

  return (
    <section
      aria-label={guidelines.sectionLabel}
      className="grid grid-cols-1 gap-gutter-xl border-t border-outline-subtle pt-gutter-sm"
    >
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-sm">
          <CheckSquare className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
          <h2 className="font-title text-title-sm text-on-surface">{guidelines.typesTitle}</h2>
        </div>
        <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
          {guidelines.typesBody}
        </p>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-sm">
          <Paperclip className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
          <h2 className="font-title text-title-sm text-on-surface">{guidelines.formatsTitle}</h2>
        </div>
        <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
          {guidelines.formatsBefore}
          <span className={monoClass}>{guidelines.formatsScreenshot}</span>
          {guidelines.formatsBetweenScreenshot}
          <span className={monoClass}>{guidelines.formatsDocument}</span>
          {guidelines.formatsBetweenDocument}
          <span className={monoClass}>{guidelines.formatsAudio}</span>
          {guidelines.formatsAfter}
        </p>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-sm">
          <Cpu className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
          <h2 className="font-title text-title-sm text-on-surface">{guidelines.worksTitle}</h2>
        </div>
        <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
          {guidelines.worksBody}
        </p>
      </div>
    </section>
  );
}
