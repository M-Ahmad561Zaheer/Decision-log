import { cn } from '../lib/cn'
import { SectionLabel, SectionTitle, container } from './shared'

const TIMELINE = [
  {
    when: 'Week 1',
    title: 'Decided on a call',
    body: 'Five people agree to move hosting to the EU. The reasons are obvious to everyone in the room, so nobody writes them down.',
  },
  {
    when: 'Month 3',
    title: 'The reasoning lives in a thread',
    body: 'What remains is a Slack thread, a line in someone’s meeting notes and the memory of the two people who argued for it.',
  },
  {
    when: 'Month 8',
    title: '“Why do we do it this way?”',
    body: 'A new engineer proposes moving back to save money. The person who knew about the data-residency requirement has left.',
  },
  {
    when: 'Month 9',
    title: 'The same debate, again',
    body: 'An hour-long meeting rebuilds the original argument from scratch. At best you land where you started. At worst you undo it without knowing why it was made.',
  },
]

export function Problem() {
  return (
    <section id="problem" tabIndex={-1} aria-labelledby="problem-title" className="border-t border-line bg-surface/60">
      <div className={cn(container, 'grid gap-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20')}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel>Why it matters</SectionLabel>
          <SectionTitle id="problem-title" className="mt-5">
            Decisions don’t disappear. <span className="text-ink-3">The reasons behind them do.</span>
          </SectionTitle>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-2">
            Teams are good at making decisions and bad at keeping them. The outcome survives in the code, the pricing
            page or the process, but the context that made it right quietly disappears with every new hire, departure
            and archived channel.
          </p>
        </div>

        <div>
          <p className="font-mono text-xs text-ink-3">The life of an unrecorded decision</p>
          <ol className="mt-6 border-l border-line-strong">
            {TIMELINE.map((item, i) => (
              <li key={item.when} className={cn('relative pl-7 sm:pl-9', i < TIMELINE.length - 1 && 'pb-10')}>
                <span
                  aria-hidden
                  className="absolute -left-[5px] top-1.5 size-[9px] rounded-full border border-line-strong bg-paper"
                />
                <p className="font-mono text-xs font-medium text-ink-3">{item.when}</p>
                <h3 className="mt-1.5 text-[19px] font-semibold tracking-[-0.01em] text-ink">{item.title}</h3>
                <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-ink-2">{item.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 rounded-lg border border-moss-200 bg-moss-50 px-5 py-4 sm:ml-9">
            <p className="text-[15px] leading-relaxed text-moss-800">
              <span className="font-semibold">With a decision log, month 8 is a lookup.</span> Search “hosting”, open the entry, read
              the reason. The question is answered before the meeting is booked.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
