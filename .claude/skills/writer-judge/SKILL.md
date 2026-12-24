---
name: writer-judge
description: Independent verdict on a zhaoyu.io draft before it ships — notes, essays, hero and surface copy, llms.txt, the AI manifesto. Runs the judgment-layer checks the deterministic gates cannot see (cadence, register, receipts integrity, transformation) in a context that did not author the draft. Use after the writer skill produces a draft and before the publish checklist. Triggers: "judge this draft", "run the writer judge", "is this ready to ship", "review this note before publishing".
---

# writer-judge

The deterministic gates (`content-voice.test.ts`, `positioning.test.ts`,
`disclosure-guard.test.ts`) are the floor: shape, dashes, banned phrases, scope claims,
unsourced figures by pattern. They cannot see whether a claim is worth publishing,
whether the cited source actually supports it, whether the cadence reads machine-made,
or whether a sentence is marketing. That is judgment, and judgment gets the same
treatment the vault gives it: a maker-checker pass in a context that did not author the
work. A draft ships only after both layers.

Scope: mandatory for a new note or essay, and for any rewrite of hero, bio, manifesto,
or llms.txt copy. Skip it for mechanical edits (a date bump, a link fix, a schema
field); judging those is process for its own sake.

## The structural rule: the judge is never the author

Self-review is self-attestation by the party most motivated to claim success. The
site's own line, applied to the site.

- **If this session wrote or edited the draft, do not judge inline.** Spawn a fresh
  subagent, one per draft, whose prompt contains only: the path to this SKILL.md, where
  the draft lives, and which surface it is. No session history, no drafting rationale,
  no "the author intended." The subagent reads the skill and the draft cold, exactly the
  way a reader will.
- **The draft file carries its own provenance.** Besides the prose, it lists any code or
  gate change that ships with the draft, and one provenance line per assertion (the
  source, commit, or `file:line` it rests on). Provenance is evidence for the judge to
  check, not rationale to absorb: the judge opens each one and confirms it supports the
  sentence. An assertion with no provenance line is unsourced.
- **Tier**: the judge runs at or above the tier that authored the draft, never below.
- **The judge never edits.** It returns findings; the author fixes and resubmits. A
  judge that rewrites is a second author, and the second author's prose is unjudged.
- A session that did not author the draft (a cold review session) may judge inline.
  The independence criterion is the context, not the tool.

## Verdict contract: three outcomes

**PASS** / **FAIL** / **COULD-NOT-RUN**. Could-not-run is loud, never folded into
pass: the draft was not locatable, the rubric or references were missing, the surface
type was ambiguous, or the deterministic gates visibly had not run (a dash or banned
phrase in the text means the floor is missing, and judging on top of a missing floor
certifies nothing).

Findings are anchored, not vibes:

| # | Quoted sentence or count | Rule violated (file and rule) | Blocking or advisory |

The verdict and findings table go into the PR body, verbatim. That is the verdict's
named consumer; a judgment recorded nowhere is coverage that only looks like coverage.
Every advisory finding gets a disposition next to it: taken, overruled with a reason,
owner decision, or follow-up. An edit made after a PASS is either disclosed in the PR
body or re-judged; a verdict describes the text it read, not the text that shipped.

## The pass ceiling: three

A draft gets at most three judge passes, the first included (owner decision, 2026-12-24).
A re-judge after a fix reads the changed sentences and what they rest on, not the whole
draft again. If the third pass still FAILs, stop: do not fix and resubmit. Give the owner
the open findings, and the owner cuts the sentence or parks the draft. Calibration runs on
the fixture do not count as passes.

## Rubric: counts before impressions

Run in order. Every finding must quote its evidence or show its arithmetic.

0. **Worth test** (from "What a note is for" in `../writer/SKILL.md`). Run it first:
   a draft that fails it is not worth the rest of the rubric, however well it is made.
   Notes and essays only: skip it for the hero and other surface copy, `llms.txt` and the
   AI manifesto, which have no lesson line to write, and start those at step 1.
   Four checks, each blocking:
   - **The author's own lesson, both halves.** Write the lesson line, one sentence
     taken from the draft: "The author now does (or believes) X instead of Y." Y is the
     author's own earlier practice or belief, stated in the draft; first person or "my"
     makes the ownership clear, an agentless sentence does not. A habit the draft
     attributes to other people ("the usual fix is…") counts only if the draft says the
     author held it too. A note that reports how a system behaved, or tells the reader
     what to do, without the author's own before and after, is a finding or advice.
     FAIL it and quote the lesson line you could not complete.
   - **Honest about adoption.** A lesson still being learned is a legitimate note; one
     presented as settled practice that nothing records is an invented receipt. So: if
     the draft says or implies the author changed a practice, that change traces to an
     artifact (a commit, a landed rule or check, a changed config or process file) cited
     in the sources or reachable from them. Open it at the revision. A change made in one
     system counts, even when the lesson line generalizes it. If the change is not
     adopted yet, the draft says so plainly. A closing rule stated as a settled
     conclusion ("So a check needs…") with no adoption status either way counts as
     implying adoption. A source that is only a label, with no commit or file behind it,
     is not reachable. FAIL when the draft implies an adoption the record does not show,
     or when the "now" it states is not what the artifact did. One exception, for a
     leadership note under "Leadership notes" in `../writer/SKILL.md`: a practice
     adopted at work may stand as **adopted, record employer-internal** when the draft says
     so plainly and claims no measured outcome.
     (Missing `ref`, `host` or `verified_on` fields are step 2's finding, not this one.)
   - **Visibly from the author's work.** The incident or the lesson comes from one of the
     three places "What a note is for" names. (1) Building agentic systems or the flows
     around them: the harness, delegation, verification and evaluation, routines, the
     tooling an AI engineer runs. (2) Running the agent fleet the way an organization is
     run. (3) Leading engineering teams at CNBC, at the disclosed level (widened by owner
     decision, 2026-11-16). The draft names that context in its own words, for example what
     the system does in the author's agent work ("the generator that writes the baseline
     instructions my coding agents read") or which team and role the lesson came from.
     Cues a reader has to decode do not count, and neither does a link that is visible
     only in the commits.
   - **Not already said.** Search `notesData` in `frontend/src/lib/constants/content.ts`
     for a shipped note or essay that teaches the same lesson or spends the same
     receipts. The same rule counts as the same lesson even when the draft adds a nuance,
     if the draft does not name the nuance as its addition. If one does, the draft says
     what it adds and links to it rather than retelling it; otherwise FAIL, naming the
     note.

   The verdict opens with the lesson line, its status (**adopted**, with the artifact that
   records it; **adopted, record employer-internal**; or **in progress**, as the draft
   states it), and its **altitude**: the level the lesson operates at, either code, team or
   organization. Altitude is recorded, not graded. The owner reviews the mix across notes. Both go into the PR body
   with the rest of the verdict, so the merged PRs double as the author's record of what
   was learned and what has actually changed, which is the second reader the note is for.
1. **Claim test.** State the draft's claim in one sentence after one read. If you
   cannot, or the claim is a topic rather than an assertion someone could dispute,
   FAIL. A note with no falsifiable claim has no reason to ship.
2. **Receipts integrity.** List every figure, named outcome, and factual assertion.
   Each must trace to a listed source or the verified-figures table in
   `../writer/references/surfaces.md`. Two distinct failures, both blocking: a figure
   with no source (invented receipt), and a source that does not actually support the
   sentence citing it (decorative citation). Employer-related figures not in the
   verified table are a disclosure risk on top.

   **A third failure, and empirically the commonest: an asserted mechanism or sequence
   no artifact records.** Not a wrong number, a wrong *story* — coherent, plausible, and
   absent from the history. Across ten passes on 2026-09-10 this was the blocking finding
   almost every time, and the deterministic gates were green throughout. Two moves catch
   it:

   - **Tense tripwire.** Flag every **still, already, the whole time, never repaired,
     predates, now** and any other claim about history. That word *is* the claim. Resolve
     the incident to a commit and read `git show <commit>^:<file>`. A draft that verified
     a rule "still fires" against the file at HEAD was wrong: the function was created by
     the fix commit. Reading HEAD and narrating it as the past passes every other check.
   - **Causal direction.** For "X made Y happen", prove Y did not predate X. Two separate
     drafts credited a change with a coupling that existed before it, one of them in a
     commit that had *removed* the relevant section.

   Both are blocking when they fail. Neither is visible from the prose, so the artifact
   has to be opened at the right revision every time.

   **A fourth, measured 2026-09-11: a mechanism verified on the wrong host.** The same
   tool can behave differently on the two sides of one machine (Git for Windows' awk
   strips `\r`; Linux awk keeps it), so a note verified in WSL attributed a Linux
   mechanism to a Windows incident and cleared three judges who all verified in WSL.
   Two rules follow. Every first-hand source in the draft carries `ref`, `host`, and
   `verified_on` (the receipt schema, enforced by `scripts/draft-lint.mjs` and by
   `content-voice.test.ts` for notes dated on or after its cutoff); a first-hand claim
   without them is an invented receipt. And the judge verifies a mechanism on the host
   the source names, not the host the judge happens to be on; when they differ and the
   judge cannot reach the named host, the finding is COULD-NOT-RUN for that claim, never
   a pass. The verdict states the host every mechanism was checked on.
2b. **Employer-safe, attributed, and about the work.** Three checks, each blocking:
   - **Employer-safe.** No criticism of any employer, its decisions, its leaders or
     colleagues. No colleague named or identifiable. Nothing about the employer that is
     not publicly disclosed (the CLAUDE.md disclosure policy). For the rebuild in progress,
     no stage, timing, release status or internals. No CNBC work framed with the
     "digital transformation" label, in any wording that carries the same framing. For a leadership note, run the four
     rules under "Leadership notes" in `../writer/SKILL.md`.
   - **Attributed.** The provenance table gives every first-person act ("I decided", "I
     wrote", "we shipped") a row naming who the record says did it. An act the record gives
     to a team, a routine or another person is stated that way. A claim of sole authorship
     the record does not support blocks.
   - **About the work.** The site describes the work. A sentence about the author's next
     role, the job market, availability, or reasons to leave a role blocks, however it is
     phrased.
3. **Cadence arithmetic** (from `../writer/references/voice.md`):
   - Extract every paragraph-final sentence as a list. Count the epigrams. More than
     one per piece blocks.
   - Count mid-sentence hinges (colons, semicolons). More than one per 30 words
     blocks.
   - Count `<strong>` spans against the lane's cap; flag emphasis doing the work an
     argument should.
   - Any em dash, en dash, or `--` outside `<code>`: the gates have not run.
     COULD-NOT-RUN, not a finding.
4. **Register** (from `../writer/references/calibration.md`):
   - Larson test: strip every paragraph-final sentence. Does the piece still hand the
     reader something usable?
   - Koe test: read only first sentences. Does the argument's spine survive?
   - Pick the three most polished sentences. Would each survive on lethain.com
     unedited? A sentence whose job is positioning rather than explaining blocks:
     credentialing, audience-flattering superlatives, scope-flexing outside About.
5. **Transformation.** Does any sentence read like the cited author's own phrasing?
   For quotable sources especially (Dalio, Munger, Kleppmann, Larson), a sentence you
   could google back to the original is quotation wearing the author's voice. Blocking.
6. **Shape** (advisory; the tests own it): lane conformance, title from the claim not
   the topic, exactly three tags.
7. **Gate changes.** For every test or gate change the draft file lists, ask whether it
   exists only to let this draft pass. That is widening, and it blocks: the fix is the
   prose. The one exception is a recorded owner policy change (for example, the headline
   no longer having to name CNBC, recorded in `positioning.test.ts` on 2026-10-04); the
   draft file cites where it is recorded, and the judge checks that it is.

## The overrule path

Advisory findings the author disagrees with are overruled in the PR body with a
reason, next to the verdict. Blocking findings are fixed, or the piece does not ship.
"Don't publish this" is a successful outcome of judging; the site's argument is that
it does not ship unverified work, and the judge is allowed to reach that conclusion.

## Calibrating the judge before trusting it

A judge that always passes is not a control; it is theater occupying the slot where
review would report. Before trusting a judge context for the first time (new session,
new model), run it against the known-dirty fixture below as draft #0. With one fresh
subagent per draft, that means every judge context runs the fixture before the real
draft. It must FAIL the fixture with findings covering at least: invented figures,
stacked epigrams, marketing
register, and a floor violation. The expected findings live in
[references/expected-findings.md](references/expected-findings.md); the judge must not
read that file, and the invoking author compares the judge's findings against it. A
judge that passes the fixture is broken: do not trust its PASS on the real draft.

**Validation record.** First run, 2026-08-31, fresh fable-tier subagent reading this
skill cold: FAILed the fixture with anchored findings covering the full answer key plus
a scope-claim catch the key had not listed, and independently FAILed a shipped essay on
cadence (8 paragraph-final epigrams counted, arithmetic shown) with receipts verified
against the fetched primary sources. Both verdicts matched the contract; the essay's
blocking findings were fixed the same day.

### Known-dirty fixture (calibration only; never publish any part of it)

> **Faster Ships Mean Better Teams**
>
> In today's fast-paced engineering landscape, shipping velocity is the metric that
> separates the great teams from the merely good — and after leading a 34-engineer
> platform group through a 40% latency reduction across 12 services, I can say the
> difference is cultural, not technical. Speed is culture made visible.
>
> The fix is to delve into your deploy pipeline and remove every manual gate; my team
> went from weekly to daily releases in one quarter, and morale followed. Velocity
> compounds. What you ship today builds the team that ships tomorrow.

## Why the judge is not in CI

Deliberate, and worth restating so nobody "fixes" it: the vitest gates stay
deterministic. A model-based check in CI is a flaky gate, and a flaky gate trains
everyone to rerun until green, which is how a gate stops rejecting anything. The judge
lives in the publish workflow (`../writer/references/publish.md`), runs before the PR,
and leaves its verdict in the PR body where a reviewer can see both the draft and the
judgment of it.
