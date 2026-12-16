import { daysAgo } from '../lib/dates'
import { createId } from '../lib/id'
import type { CategoryId, Decision, DecisionStatus } from '../lib/types'

/**
 * Sample log for a fictional four-person team ("Tidepool") building appointment
 * scheduling software for physiotherapy clinics. Dates are relative to today so the
 * demo always looks current.
 */
interface SeedEntry {
  key: string
  ago: number
  title: string
  category: CategoryId
  summary: string
  rationale: string
  status: DecisionStatus
  supersededBy?: string
}

const ENTRIES: SeedEntry[] = [
  {
    key: 'postgres',
    ago: 431,
    title: 'Use PostgreSQL as the only primary datastore',
    category: 'engineering',
    summary:
      'All application data (clinics, practitioners, patients, appointments) lives in one managed Postgres database. We will not add a document store or a separate search engine until Postgres demonstrably cannot keep up.',
    rationale:
      'The data is deeply relational and double-booking has to be prevented inside a transaction, which Postgres gives us with exclusion constraints. Both engineers already know it well. One database also means one backup strategy and one thing to page someone about.',
    status: 'active',
  },
  {
    key: 'heroku',
    ago: 402,
    title: 'Host on Heroku for the first year',
    category: 'engineering',
    summary:
      'Run the app, worker and database on Heroku with the standard Postgres add-on. Revisit hosting once we have paying clinics or the bill passes $400/month.',
    rationale:
      'Nobody on the team wants to run infrastructure yet. Heroku gets us deploys on git push, review apps and managed backups with almost no setup, which matters more than cost while we are still finding product fit.',
    status: 'superseded',
    supersededBy: 'flyio',
  },
  {
    key: 'physio-only',
    ago: 366,
    title: 'Launch for physiotherapy clinics only',
    category: 'product',
    summary:
      'The first version targets independent physiotherapy clinics with 2–15 practitioners. Requests from dental, chiropractic and massage practices go on a waitlist rather than into the roadmap.',
    rationale:
      'Physio scheduling has specific rules (initial assessments are longer than follow-ups, treatment plans span several weeks) that generic booking tools handle badly. Picking one vertical lets us get those rules right instead of building settings for everyone.',
    status: 'active',
  },
  {
    key: 'per-practitioner',
    ago: 318,
    title: 'Price per practitioner seat',
    category: 'go-to-market',
    summary: 'Charge $29 per practitioner per month, billed monthly, with no platform fee.',
    rationale:
      'Per-seat pricing mirrors how clinic owners already think about software costs and scales with the size of the clinic. It is also the simplest model to explain on a sales call.',
    status: 'superseded',
    supersededBy: 'flat-pricing',
  },
  {
    key: 'branding',
    ago: 274,
    title: "Show the clinic's branding on the patient booking page",
    category: 'design',
    summary:
      'Patient-facing booking pages use the clinic’s logo and one accent colour. Tidepool appears only as a small “Powered by” line in the footer.',
    rationale:
      'Patients trust their clinic, not a software vendor they have never heard of. Clinic owners in early interviews were clear they would not send patients to a page that looks like someone else’s product.',
    status: 'active',
  },
  {
    key: 'generalists',
    ago: 229,
    title: 'Hire the first two engineers as full-stack generalists',
    category: 'people',
    summary:
      'The next two engineering hires will be generalists comfortable across the React front end, the API and Postgres. No frontend- or backend-only roles until the team is at least six people.',
    rationale:
      'With a team this small, specialists end up blocked on each other. Most of our work cuts across the whole stack, and generalists can also cover on-call without a handover.',
    status: 'active',
  },
  {
    key: 'sms-24h',
    ago: 187,
    title: 'Send appointment reminders 24 hours ahead, not 48',
    category: 'product',
    summary:
      'Default SMS reminders go out 24 hours before an appointment. Clinics can still choose 48 hours in settings, but the default changes for every new clinic.',
    rationale:
      'Across the pilot clinics, appointments reminded 48 hours ahead were more often forgotten than those reminded the day before. Front-desk staff also told us 48-hour reminders produced more “can I move this?” calls on busy Mondays.',
    status: 'active',
  },
  {
    key: 'shared-inbox',
    ago: 151,
    title: 'Handle support from a shared inbox',
    category: 'operations',
    summary:
      'Support requests go to a shared inbox that the whole team watches. Whoever replies first owns the thread until it is closed.',
    rationale:
      'Volume is low and every support email is a chance to learn something about the product. A ticketing tool would add process before we have a support problem.',
    status: 'superseded',
  },
  {
    key: 'flyio',
    ago: 118,
    title: 'Move hosting from Heroku to Fly.io in the EU',
    category: 'engineering',
    summary:
      'Migrate the app, workers and Postgres to Fly.io in the Amsterdam region. Keep Heroku running read-only for two weeks as a fallback, then shut it down.',
    rationale:
      'Our first paying clinics are in Ireland and the Netherlands and asked where patient data is stored; Fly lets us keep everything in the EU. It also cuts hosting cost roughly in half at current usage, and the migration is small while the database is still under 5 GB.',
    status: 'active',
  },
  {
    key: 'no-week-view',
    ago: 83,
    title: 'Drop the week view from the mobile calendar',
    category: 'design',
    summary:
      'On screens narrower than 640px the calendar shows a single day with a horizontal date strip. The seven-column week view is desktop and tablet only.',
    rationale:
      'Seven columns on a phone left each appointment about 40px wide, too narrow for a name and time. Session recordings showed practitioners on phones zooming in and switching to day view anyway.',
    status: 'active',
  },
  {
    key: 'flat-pricing',
    ago: 44,
    title: 'Switch to flat per-clinic pricing with three tiers',
    category: 'go-to-market',
    summary:
      'Replace seat pricing with three flat monthly plans: Solo ($39, 1 practitioner), Clinic ($119, up to 8) and Group ($249, up to 20). Existing customers keep their current price for 12 months.',
    rationale:
      'Seat pricing made owners hesitant to add part-time and locum practitioners, which meant fewer appointments flowing through Tidepool. Flat tiers remove that hesitation and make the monthly bill predictable, which owners asked for repeatedly.',
    status: 'active',
  },
  {
    key: 'two-week-releases',
    ago: 19,
    title: 'Release on a fixed two-week cadence',
    category: 'engineering',
    summary:
      'Production releases go out every other Tuesday morning. Fixes for data loss or outages can still ship at any time; everything else waits for the next release.',
    rationale:
      'Clinics asked for a predictable rhythm so front-desk staff are not surprised by changes mid-week. A fixed date also gives us a natural point to write release notes and check analytics.',
    status: 'active',
  },
  {
    key: 'pause-gcal',
    ago: 6,
    title: 'Pause two-way Google Calendar sync',
    category: 'product',
    summary:
      'Stop work on two-way Google Calendar sync for this quarter. One-way export (Tidepool to Google) stays as it is.',
    rationale:
      'Two-way sync turned out to need conflict handling for recurring events that would take most of the quarter. Only 3 of 21 clinics use Google Calendar for practitioners at all; the time is better spent on online payments, which almost every clinic has asked for.',
    status: 'active',
  },
  {
    key: 'prod-access',
    ago: 2,
    title: 'Limit production database access to two people',
    category: 'operations',
    summary:
      'Only the CTO and one rotating on-call engineer have direct read access to the production database. Everyone else uses the admin panel or anonymised staging data.',
    rationale:
      'We now hold patient contact details and appointment history for several clinics. Fewer people with direct access means less risk and a much simpler answer when a clinic asks who can see their data.',
    status: 'active',
  },
]

export function createSeedDecisions(now = new Date()): Decision[] {
  const ids = new Map(ENTRIES.map((e) => [e.key, createId()]))
  const loggedAt = (entry: SeedEntry, index: number) =>
    new Date(`${daysAgo(entry.ago, now)}T10:${String(12 + index).padStart(2, '0')}:00`)

  return ENTRIES.map((entry, index) => {
    const decidedOn = daysAgo(entry.ago, now)
    // Logged on the day it was decided. A superseded entry was last touched when
    // its replacement was logged (or about two months later if it has none).
    const created = loggedAt(entry, index)
    let updated = created
    if (entry.status === 'superseded') {
      const replacementIndex = ENTRIES.findIndex((e) => e.key === entry.supersededBy)
      updated =
        replacementIndex >= 0
          ? new Date(loggedAt(ENTRIES[replacementIndex], replacementIndex).getTime() + 1000 * 60 * 20)
          : new Date(created.getTime() + 1000 * 60 * 60 * 24 * 62)
    }
    return {
      id: ids.get(entry.key)!,
      ref: index + 1,
      title: entry.title,
      category: entry.category,
      summary: entry.summary,
      rationale: entry.rationale,
      decidedOn,
      status: entry.status,
      supersededBy: entry.supersededBy ? ids.get(entry.supersededBy)! : null,
      createdAt: created.toISOString(),
      updatedAt: (updated > now ? now : updated).toISOString(),
    }
  })
}
