# ENGINE MAP — the tricky details, one step up from reading the code

**AUDIENCE: an LLM agent about to change this codebase. Not a human tutorial.** Optimised for
grep-and-jump, not for reading front to back. If you want prose, translate it.

**WHAT THIS IS.** The non-obvious rules — the ones that are invisible in the code, expensive to
re-derive, and have already been got wrong at least once. Every entry is short, states an
INVARIANT or an ORDERING, and points at the file that enforces it. It does NOT restate what the
code says; it says what the code cannot.

**HOW TO USE IT.**
1. Before changing a subsystem, grep this file for its name. Read the entries. They are the traps.
2. `BLAST:` lines tell you what else to check. Follow every one.
3. If an entry is wrong, fix it in the same commit as the code. A wrong map is worse than none.
4. If you learn something that cost you more than ten minutes to work out, ADD IT. One entry, same
   shape. That is how this file gets built — nobody is writing it in one pass.

**DIAGNOSING RATHER THAN CHANGING? START AT `docs/dev/debug-tools.md`.** It indexes every instrument
that already exists — `[sse-perf]` counters and memory providers, `[sse-load]` stage stamps, the holo
scene's `__camDebug`/`__shipDebug`/`__routeDebug`/`__ringDebug` hooks, the memory gauge, and the user
diagnostic bundle — with the question each one answers and how to switch it on. Extend those; do not
invent a parallel instrument.

**ENTRY FORMAT** (keep it):
```
## Renumbering, 2026-08-26 — SEVEN IDS WERE CLAIMED TWICE

Parallel sessions appended entries on the same days and collided: `PHY-14`, `PHY-15`, `PHY-16`,
`DATA-R15`, `DATA-R16` and `RENDER-S22` were each claimed twice, and `PHY-17` three times. Where
two entries shared an id, the FIRST claim (by commit timestamp) kept it and the later one moved.
Older inbox rows and handover notes still cite the old numbers, so this is the translation:

| was | is now | the entry that MOVED |
|---|---|---|
| PHY-14 | **PHY-24** | The human eye enters at the END or it poisons the derivation |
| PHY-15 | **PHY-25** | A capture term that does not SATURATE is the naive maximiser |
| PHY-16 | **PHY-26** | Normalise a colour-matching result against the BAND |
| PHY-17 | **PHY-27** | Chromatic adaptation is BOUNDED |
| PHY-17 | **PHY-28** | "Has ground" is `hasSolidSurface` |
| DATA-R15 | **DATA-R21** | A class test anchored at the end excludes every subtype |
| DATA-R16 | **DATA-R22** | A brown dwarf has one definition, reachable from both roles |
| RENDER-S22 | **RENDER-S30** | A covered view is not an unmounted one |

The ids that KEPT their numbers are the star-classification and instrumentation entries:
PHY-14 (a remnant's mass and its progenitor's), PHY-15 (three things a body radiates),
PHY-16 (an ageing profile is keyed on mass), PHY-17 (a luminosity class is radius at a
temperature), DATA-R15 (two generators sharing an id namespace), DATA-R16 (a pack's
`liquids.json` is an optional override) and RENDER-S22 (the scene-rebuild path is instrumented).
Every live citation outside this file was checked and repointed where it had moved
(`biosphere-and-light-notes.md` was the only one affected).

**Before appending an entry, grep this file for the id in BOTH forms** — `### PHY-29` and
`PHY-29` — the way the inbox rule already requires for board ids. That is how these happened.



> **CARRYING THIS FILE INTO A NEW ENGINE:** see `engine-map-carry-forward.md`. The entries are not
> all the same KIND of truth - some are physics, some are properties a derivation engine must have,
> some are the browser's, and some are only true of this code. That file is the criterion for
> sorting them, and it exists because carrying a falsified entry into a new codebase breaks this
> file's own hardest rule: a wrong entry is worse than a missing one.

### <ID> <short imperative claim>
BUCKET: DOMAIN | ARCHITECTURE | PLATFORM (which platform) | IMPLEMENTATION — and where it splits,
which half is which. See THE CARRY-FORWARD SORT below.
WHERE: file:symbol (the code that enforces it)
RULE: the invariant, in one or two sentences.
WHY: the failure it prevents — ideally the one that actually happened, with its inbox id.
BLAST: what else to check when you change this.
```

**STATUS:** started 2026-08-04 by the tagging stream. TAGS, PHYSICS, RENDER, DATA and UI are written;
TRANSIT was opened 2026-08-07 by a backfill sweep over closed inbox items. Two RENDER candidates are
still unwritten and named in that section's stub. Coordinator owns the shape.

**CONTRADICTIONS ARE FINDINGS, NOT TIDY-UPS.** Two entries claiming single authority over one concept
means two implementations exist. Record it as a CAVEAT on the entry whose WHERE has been falsified —
PHY-4 carries the worked example — and route the fix to the inbox. Never resolve it by editing the
map to agree with itself.

**SOMETHING CAN WORK AND STILL BE A MISALIGNMENT.** `## OPEN MISALIGNMENTS` at the foot of this file
lists places where one concept has two implementations that currently AGREE. None of them is a bug
today; every one of them is where the next bug comes from, and the point of listing them is that the
next person to touch that area finds out before they add the third copy. Do NOT go and fix them
speculatively — record, and resolve when the area is open anyway.


## THE CARRY-FORWARD SORT, 2026-08-28 — EVERY ENTRY NOW CARRIES A BUCKET

**ID COLLISIONS RESOLVED BY THE COORDINATOR, 2026-08-28 (v3.0.155), flagged by the sort session and acted on the same day because one of them was actively misleading readers.** `RENDER-S36` and `RENDER-S37` were each used TWICE, and S37 was cited from code with BOTH meanings — `planetTexture.ts:667` meaning the aurora and `SystemVisualizer.svelte:1072` meaning the route, so anyone following a citation got a coin toss. **Settled by FIRST CLAIM, on commit timestamps, which split them one each:** S36 went to the METHANE entry (13:44) so the transit SAMPLER moved to **RENDER-S40**; S37 went to the transit ROUTE entry (14:25) so the AURORA moved to **RENDER-S41**. One code citation moved with it (the aurora's, in `planetTexture.ts`); the route's citation was already correct and was left alone. Headings are otherwise byte-identical and nothing else was renumbered or reordered.

Every entry has a `BUCKET:` line, first field after the heading, applying the criterion in
`engine-map-carry-forward.md`. **A BUCKET IS A FIELD, NOT A FILING SYSTEM.** Nothing was renumbered
and nothing was reordered — the ids are cited from a year of code comments, board rows and commit
messages. An entry that changes bucket keeps its id.

205 entries were sorted. (213 `###` headings, less six section stubs, the entry-format template and
the "checked and NOT a misalignment" note.)

| bucket | false when | primary | named anywhere |
|---|---|---|---|
| **DOMAIN** | physics, or the universe, changes | 61 | 73 |
| **ARCHITECTURE** | you build something that is not a staged derivation over a shared model | 106 | 159 |
| **PLATFORM** | you leave the browser, the GPU, the framework or the numeric type | 16 | 29 |
| **IMPLEMENTATION** | a file, a component or a store changes — dies with this code | 21 | 48 |

"Primary" is the bucket the field names first; "named anywhere" counts an entry once per bucket it
mentions. `M6` is neither — it is map apparatus, not a claim about an engine.

**HALF THIS FILE IS A SPLIT: 103 of 205 entries name two buckets or more.** That is the sort's
main finding and it should change how the carry-forward is planned. The criterion doc expected
splitting to be the exception ("if two answers feel true it is usually a domain truth wearing
implementation clothes"); in practice it is the rule, because the entries that were expensive enough
to write down are almost always a physical fact AND the structural decision that fact forced. Budget
for reading each one and taking half, not for moving files between four lists.

**ARCHITECTURE IS THE BIGGEST BUCKET BY A DISTANCE, AND THAT IS THE SECOND FINDING.** This reads as
a physics engine's notebook and is mostly a record of what a derivation engine must do to stay
honest. The new engine inherits far more of this file as REQUIREMENTS than as almanac.

**Three ARCHITECTURE sub-labels**, because two different obligations were landing in one bucket:
bare `ARCHITECTURE` is a property a derivation engine must have — inherit it as a requirement;
`ARCHITECTURE (product contract)` is an obligation to the people using it (consent, honesty about
what a file contains, a control that records the answer it was given) — inherit it as a promise;
`ARCHITECTURE (instrumentation)` is how a meter must behave to be worth having. PLATFORM entries
carry the platform in the label, so a future port to a native renderer knows which shelf to clear.

#### Read these together before designing the new pass model

`PHY-1` is not documentation. It is a property the new engine either has from its first commit or
spends a year discovering it needed, and **its test — `system/idempotence.test.ts` — is more portable
than the code it guards. Port the test first.** Three entries qualify it and all three are load-bearing:

- **`PHY-12`** — the circle field → escape → atmosphere → thermal → temperature → fluid layers → field
  is REAL. It cannot be ordered away, only broken, and breaking it is a design decision nobody has
  made. A staged-pass architecture cannot express it; know that before you choose one.
- **`LGR-2`** — a co-orbital body's orbit derives from a SIBLING, so parent-before-child says nothing
  about it. **The derivation graph of a star system is not a tree.**
- **`SYNC-1`** — PHY-1's blind spot, named by the entry itself: a repetition test is the wrong
  instrument for a TWO-COPY fault. `process()` was idempotent and green throughout while two holders
  of "the same" system took turns publishing different tag sets to players. The gate wanted is a
  one-line IDENTITY invariant, and it is a different test.

`DATA-G1` is the other one to build in on day one rather than retrofit: a draw takes its OWN
id-seeded stream, and anything that must survive re-processing uses a deterministic hash rather than
an rng at all.

#### What this pass found in the file itself

**TWO IDS ARE CLAIMED TWICE AND BOTH COLLISIONS ARE LIVE.** Flagged in place, deliberately NOT
renumbered — see the two things not to do in the criterion doc.

- `RENDER-S36` — "A SAMPLER THAT ANSWERS FOREVER" and "HOW MUCH METHANE YOU SEE". Cited as the
  sampler entry from `SystemVisualizer.svelte:764` and inbox B103.
- `RENDER-S37` — ""HAS A ROUTE" IS NOT "IS FLYING"" and "AN AURORAL OVAL". **This one is cited from
  code with BOTH meanings** — `planetTexture.ts:667` means the aurora, `SystemVisualizer.svelte:1072`
  means the route — so a reader following either citation reaches a coin toss. Inbox B101 and B104
  split the same way. `RENDER-S40` and up are free.

**Corrected, because each was cheap to verify** (marked `CORRECTED 2026-08-28` in place): `PHY-4`'s
caveat (its strict-`<` divergence is CLOSED — the rule DSL now routes through the shared predicate),
`PHY-12`'s BLAST (the dead local it names was deleted, and every GENERATED world now opts in), and
`M6`'s last bullet (the PHY-17 collision it reports was resolved by the 2026-08-26 renumbering).

**Marked SUSPECT:** `RENDER-S5` — the mechanism as stated is wrong. Left standing with what was
checked, because the fault it records really happened.

**Marked MISFILED:** `RENDER-S31`'s trailing CAVEAT is about the two Hill-radius formulas and belongs
on `PHY-29` / `M7`. Flagged, not moved.

**NOTHING WAS DROPPED.** Every entry can be restated without reading the code it describes, which is
this file's own bar and it clears it. The four closest calls, so the judgement is auditable: `UI-C1`
(thin — one authored colour, everything else derived; survives because it is the only thing stopping
a second colour field), `DATA-R14` (a working practice, not a trap, but restatable and still true),
`UI-P1` (one route's state machine; its durable half is that an unreachable branch renders the legacy
default) and `M6` (apparatus — the practice carries, the contents do not). `GEN-1` is the one entry
that is restatable and **DOES NOT CARRY**: it records an absence from this repo. It stays here because
it once said the opposite, which is the whole reason it exists.

**The IMPLEMENTATION bucket is read the useful way round in `faults-the-old-shape-allowed.md`** —
not "what does this say" but "what shape would have made this impossible?". That document, not this
sort, is the point of the exercise.

---

## ARCHITECTURE — ownership across SSE and the Labs

### ARCH-1 SSE orchestrates; System Lab resolves physical state; Evolution Lab owns every evolving mechanism
BUCKET: ARCHITECTURE (ownership boundary) - the split this entry states IS the plan the new work is
being built to. Carry it as requirement one, not as a note about this repo.
WHERE: the versioned contracts/adapters between SSE, System Lab and Evolution Lab. This is an
ownership boundary, not a runtime migration already implemented in this repository.
RULE: **Evolution Lab is domain-neutral and is the sole home of evolutionary mechanisms.** It owns
generic evolving-network primitives, classifiers and milestones, lineage/provenance/history,
recursive abstraction/wrapping, and domain presentation/scenario packs. Biology, first-life,
galaxy and social views are presentation modes over that engine, not separate engines. **System Lab
owns authoritative star, planet, accretion, orbital, geological and atmospheric physical state and
resolution**; it provides to, consumes from and receives results from Evolution Lab through
versioned contracts. **SSE owns product orchestration**: the master seed, global clock,
deterministic event ordering, persistence and the combined UI. SSE consumes versioned Lab outputs
and adapters; it does not duplicate either engine.
WHY: without this boundary, a host-specific UI or an evolutionary rule already present in SSE can
be mistaken for a new SSE-owned engine and expanded here, creating a third implementation instead
of a contract between the two Labs and the product shell.
BLAST: evolutionary logic currently in SSE is future migration scope, **not work authorised by this
entry**. Do not delete, move or refactor it merely because ownership is now settled. Any migration
needs its own scoped decision, compatibility/versioning plan and contract tests. Changes involving
generation, ageing, biospheres, first life, galaxy-scale evolution, societies, lineage, milestones
or recursive evolving structures must check this entry before assigning ownership.

---

## TAGS — lifecycle and provenance

### TAG-1 One module decides what may delete a tag
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a destructive lifecycle operation has exactly ONE
owner, and provenance-sparing must be expressible there. The CAVEAT is this code's: a hand-rolled
namespace strip grew because the one owner could not express a SECOND exemption axis.
WHERE: `src/lib/tags/tagLifecycle.ts`
RULE: `stripForReprocess` / `stripRuleTags` are the ONLY ways engine code removes a tag by
provenance or namespace. Removing by exact key in response to a user action is not covered and is
allowed (`tagCategories.ts` edit ops, `coi.ts` toggle).
AMENDED (2026-11-13, the 3.1.1 tag reports): `stripRuleTags` takes a THIRD argument, the ids of
the rules the caller holds, and clears a rule-seeded tag that names one of them whatever namespace
its key sits in (TAG-26). `reasonsToVisit.removeStrandedRuleTags` also removes by provenance, but only on a GM's
explicit act, and it is DEFINED THROUGH `stripRuleTags` (whatever a rule seeded that the strip
leaves standing) rather than beside it - so it is the user-action class above, not a second owner.
WHY: the rule used to be restated at 34 call sites and 25 of them deleted hand-added tags, so a GM
override could not exist. `importFixup` also deleted one on save.
BLAST: adding a strip anywhere → route it here. Grep `tags.filter` before assuming a site is new.
CAVEAT (2026-08-07, backfill sweep): "ONLY" is not literally true, and the exception is a NAMESPACE
strip. `SystemProcessor.ts:899` clears `structure/`, `hydrosphere/`, `climate/polar-ice`,
`climate/steam-world`, `activity/sublimating` and `activity/cryovolcanism` with a hand-written
exemption list, and its own comment gives the honest reason: it needs a SECOND exemption axis
`stripForReprocess` cannot express — keys another pass owns (`applyCloudDeckTags` strips its own) as
well as keys no pass can re-create. It does honour `survivesRederive`, so the manual-tag protection
this entry exists for is intact; what is not intact is "one module decides". Separately, FOUR sites
strip LEGACY tags (`SystemProcessor.ts:77`, `:899`, `starmapSanitizer.ts:12`, `importFixup.ts:134`)
against THREE different definitions of legacy — `LEGACY_DUPLICATE_TAGS` (SystemProcessor),
`isLegacyTag` (`tagPresentation.ts:400`), `isInterferingTag` (`importFixup.ts:64`). TAG-7's ordering
trap applies to whichever of them runs first on a given path, which is not the same one every time.

### TAG-2 Sparing a tag on strip is only half; the emit must be guarded
BUCKET: ARCHITECTURE - strip and emit are a PAIR. Guard one side only and you manufacture a
duplicate of every override, every pass.
WHERE: `tagLifecycle.emit`, used across `core/SystemProcessor.ts`
RULE: a pass that spares hand-added tags and then pushes unconditionally produces DUPLICATES. Strip
with `stripForReprocess`, emit with `emit()` — which no-ops when the key is already present, so a GM
override suppresses the derived twin rather than sitting beside it.
WHY: the idiom was invented twice by hand (B28 `hazard/radiation`, B31 `flight/ascent`) before it was
named. Without the guard an override doubles on every pass.
BLAST: multi-emit keys must NOT use `emit()` — see TAG-3.

### TAG-3 Some keys legitimately appear several times on one body
BUCKET: DOMAIN + ARCHITECTURE - domain: a world genuinely carries four ices, two decks, two
precipitations. Architecture: multiplicity is REPETITION, never a delimited value, and a global
dedupe-by-key deletes real data.
WHERE: `tagConsistency.spec.ts` ("packs no delimited list into a single tag value")
RULE: `volatiles/ices` (x4 on real bodies), `structure/cloud-deck` (x2), `weather/precipitation` (x2).
Several of a thing = several tags, never one delimited value. Do not dedupe tags by key globally.
WHY: a blanket dedupe silently deletes real data; the alternative (comma-joined values) is the
mini-format the consistency suite exists to forbid.
BLAST: any "clean up duplicate tags" idea. Any `emit()` added to a volatiles/cloud/weather push.

### TAG-4 Provenance is declared by the category; the tag carries only a flag
BUCKET: ARCHITECTURE - provenance is a property of the NAMESPACE, not of the record; one table, and
the same table feeds the override UI.
WHERE: `tagDefaults.ENGINE_NAMESPACES`, `tagLifecycle.namespaceProvenance`, `TagCategory.provenance`
RULE: the tag records whether a human added it (`manual`); the CATEGORY records what a tag in that
namespace is otherwise (`physics` = re-derived every pass, `authored` = written once at generation,
never re-derived). Exact keys may override their namespace — `orbit/` is mixed.
WHY: it was a hardcoded prefix list inside the lifecycle module; adding an engine namespace anywhere
else left its tags silently claiming to be physics-derived (A44).
BLAST: new engine namespace → add it to `ENGINE_NAMESPACES` or its tags read as physics. The same
table feeds the GM-override dropdown; do not add a second list.

### TAG-5 `authored` tags are removable and never come back
BUCKET: ARCHITECTURE - a value written once at generation is a real provenance class and must be
labelled honestly. Corollary worth carrying: an edit that makes an inferred value real must RETIRE
the inference claim.
WHERE: `tagLifecycle` origin table; `BodyTagsTab.svelte` "Generated" group
RULE: `spin/*`, `origin/*`, `traveller/*`, `orbit/retrograde|double` are written ONCE at
generation/import. Nothing re-derives them. They survive re-process AND export, and a GM may delete
one permanently.
WHY: they were shown under a red "derived from the physics, recomputed every run" lock, which was
false in every clause (A44). `spin/axis-inferred` is a promise that an inferred value is
distinguishable from a measured one (B10, C3c).
BLAST: an edit that makes an inferred value real must RETIRE the claim — typing an obliquity clears
`spin/axis-inferred` (`BodySpinEditor.clearSpinProvenance`). Same applies to any future `*-inferred`.

### TAG-6 A namespace is cleared by the pass that owns it, ONCE
BUCKET: ARCHITECTURE - one clear per namespace, at the top of the owning pass, never per branch.
WHERE: `SystemProcessor.calculateHabitabilityAndBiosphere` (the fixed example)
RULE: one clear per namespace, at the top of the owning pass. Not per branch.
WHY: habitability cleared in two branches; the two then disagreed about sparing hand-added tags,
because a rule applied to one was silently absent from the other (B38).
BLAST: if you find a second clear of one namespace, hoist rather than add a third.

### TAG-22 `biodiversity/*` is the surface-light pass's namespace, and one tag there is a DRAW
BUCKET: DOMAIN + ARCHITECTURE - domain: land cover is the UNION of the layers and legitimately
totals past 100%, and a pigment is a contingent DRAW rather than a calculation. Architecture: one
owning pass, one clear, and an ordering between passes that consume each other's output.
WHERE: `SystemProcessor.processClassification` — the block that clears `biodiversity/` and calls
`deriveSurfaceSpectrum` + `deriveVegetation`.
RULE: one owning pass, one clear (TAG-6). It must run AFTER the cloud decks (they are the filter) and
BEFORE `deriveApparentColorParts` (it consumes the tint). Only the pigment a world SETTLED ON is
tagged; the rest of the viable set stays on `body.vegetation.ranked` for the picker, because six
tags per living world saying "this would also have worked" is clutter a dropdown already covers.
WHY: `biodiversity/pigment` is a WEIGHTED DRAW over the scored set, not a calculation, and it is
seeded `hash01(id + '|veg|pigment')` per DATA-G1. Using the shared per-run rng would re-roll every
saved seed the moment anyone inserted a draw above it. The contingency is the model, not a
placeholder — say so wherever it is explained, or a reader reads it as unfinished.
BLAST: `biodiversity/land-cover` is the UNION of the painted layers, never the sum of the coverage
sliders — those are coverage OF THE LAND, are independent, and legitimately total past 100%. Anything
that adds them is wrong.

### TAG-7 Tag keys are case-insensitive with ONE canonical spelling
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: canonicalise at CREATION, never by comparing
loosely at every site. The ordering trap - a legacy detector that recognises old data BY its
uncanonical spelling - is this migration's.
WHERE: `tagLifecycle.canonicalTagKey`, `tagSlugSegment`, `canonicaliseTags`
RULE: fold at creation, not by comparing loosely everywhere. Lowercase, spaces→hyphens. Display
casing is regenerated by `describeTag` (title-case), so storage stays canonical.
WHY: free text ("Smugglers", "Red Syndicate") became keys that the import strip read as V1
display-name tags and deleted on save.
BLAST: ORDERING TRAP — `isLegacyTag` recognises a V1 tag BY its capitals and spaces. Canonicalise
AFTER the legacy strip or you launder every V1 tag into a valid-looking user tag.

### TAG-8 Rule evaluation order is load-bearing
BUCKET: ARCHITECTURE - an authored rule list whose evaluation advances a seeded stream has an ORDER
that is output, not presentation. Named by the carry-forward criterion.
WHERE: `TagRule.seq`, consumed in `reasonsToVisit.poiPacks`; assigned to an arriving rule by
`tagCategories.seatArrivingRules` (called from `upsertCategory` and `addImportedCategory`)
RULE: each body rolls a seeded random number PER RULE and the sequence advances every time. Changing
the ORDER rules run in changes which tags every world gets. `seq` preserves the authored order across
storage changes.
AMENDED (2026-11-13, the 3.1.1 tag reports): A RULE ARRIVING IN THE STORE IS SEATED LAST. A rule
new to its category takes `max(seq) + 1`; a rule already there keeps the place it has, INCLUDING one saved by an older
build with no `seq` at all, which is never re-seated (that would be the same reshuffle, once, on a
campaign nobody touched). A FILE'S `seq` IS NEVER TRUSTED: it is a position in the store that
exported it, and an exported copy carries the very numbers its original still holds here.
WHY: moving rules onto their categories grouped them by category and re-rolled the entire bundled
starmap. Caught only by the derived baseline moving.
AND THE EDITOR WAS THE DOOR THAT DID NOT RESPECT IT: "+ rule" made a rule with no `seq`, `poiPacks`
sorts a missing one as 0, and the new rule landed SECOND of forty-six. Measured on the Sol fixture:
adding one rule with a 0% chance changed the rule-seeded tags on 29 of 40 bodies.
BLAST: anything that re-orders, filters, or re-groups the rule list. Diff
`tests/output/solar-system-derived.json` after. A new writer of rules into `tagCategories` goes
through `upsertCategory` or `addImportedCategory`, or seats its rules itself; `tagCategories.update`
with a seq-less rule puts it at the front. Gated in `tagCategories.spec.ts` against the live store.

### TAG-9 Player redaction happens at exactly one point
BUCKET: ARCHITECTURE - audience redaction happens at exactly ONE point. A second site is how a leak
happens, and nothing reports the difference.
WHERE: `system/utils.computePlayerSnapshot` → `tagLifecycle.redactTagsForPlayers`
RULE: `secret` tags and `playerHidden` categories are stripped there. Every player surface
(catalogue, player views, holo, broadcast, report) reads that snapshot.
WHY: a second redaction site is how a leak happens — one surface gets the fix, another does not, and
nothing reports the difference.
BLAST: a new player-facing surface must consume the snapshot, not the raw system.

### TAG-10 Defaults live apart from the store that seeds from them
BUCKET: ARCHITECTURE - a registry seeds at MODULE LOAD from a type-only defaults module, so it
cannot cycle and cannot depend on who imported first. Write the test that does NOT import the store.
WHERE: `src/lib/tags/tagDefaults.ts`
RULE: `tagDefaults` has TYPE-ONLY imports and therefore cannot cycle. `tagCategories` and
`tagLifecycle` both seed from it AT MODULE LOAD, never lazily.
WHY: lazy seeding from "whoever imports first" meant a spec that never imported `coi.ts` ran against
an empty store — the B33 surface-resource assertions failed for a reason unrelated to B33. The same
trap recurred with the provenance registry a phase later.
BLAST: any new registry. Seed it at load; write a test that does NOT import the store.

### TAG-11 Storage is one store behind old names
BUCKET: IMPLEMENTATION - a store one generation behind its own names; the views are the deletion
target. The carry-forward criterion's own example, and exhibit 3 in faults-the-old-shape-allowed.md.
WHERE: `tags/tagCategories.ts`; `constructs/coi.ts` and `physics/reasonsToVisit.ts` export VIEWS
RULE: `coiCategories` / `poiPacks` / `reasonsConfig` are derived read-only views over
`tagCategories`. Mutating them does nothing. Write through the `tagCategories` mutators.
WHY: PoI and CoI were the same shape in two stores with two file formats and two disagreeing
definitions of "core".
BLAST: these views are the deletion target once their last consumer moves.

### TAG-12 SYSTEM means undeletable, NOT undisableable
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a protection flag must name WHICH operation it
forbids, and an absent preference is not 'on'. The slug list is this code's.
WHERE: `tagCategories.SYSTEM_CATEGORY_IDS`, `normalizeTagCategories`
RULE: status, owner, purpose, resource, class, drive, frontier cannot be DELETED (the engine matches
those slugs by hand). They CAN be switched off.
WHY: `frontier` has always been user-toggleable; forcing it on during migration would have silently
re-seeded tags across an existing campaign.
BLAST: migration must copy enabled state verbatim; "absent preference" is NOT "on" — `intrigue`
ships off (caught by the derived baseline moving).


### TAG-13 Map markers read the snapshot, never the raw system
BUCKET: ARCHITECTURE - the marker builder is audience-BLIND by design; the caller hands in tags
already scoped to its audience.
WHERE: `tags/mapHighlights.markersFor` (takes tags, not a body id)
RULE: `markersFor` has no idea who is looking, deliberately. The caller passes tags that are ALREADY
redacted for that audience — player surfaces pass the snapshot (TAG-9), GM surfaces pass raw.
WHY: it makes "highlight the whole Faction category" safe to leave on: a secret faction cannot become
a player badge, because it was removed before markers were built. Teaching the marker builder about
audiences would put a second redaction rule next to the first.
BLAST: a new marker surface → confirm which tags it hands in.

### TAG-14 Highlight selection is live and shared, not per-surface
BUCKET: ARCHITECTURE - one live value drives the authoring surface and the published one. A separate
preview is a second source of truth about what the audience sees.
WHERE: `player/liveOverrides.mapHighlights`
RULE: ONE value drives the GM's maps and the players' windows. Momentary — never saved into a preset.
WHY: the GM must be looking at what they are about to push; a separate preview is a second source of
truth for "what shows on the map".
BLAST: do not add a GM-only copy. Persisting a favourite set is banked, not built.

### TAG-15 A player window has its OWN store instances
BUCKET: IMPLEMENTATION (durable half is PLATFORM) - the carry-forward criterion's example. The half
that survives: a separate browser document is a separate MODULE GRAPH, so nothing held in module
scope crosses it.
WHERE: `SystemVisualizer.highlights` prop; `broadcast.PresetOverrides.mapHighlights`
RULE: the player view runs in a separate document, so every Svelte store in it is a fresh empty
instance. Anything the GM sets locally reaches it ONLY over the broadcast. Components shared by both
take the value as a prop and fall back to the store.
WHY: a shared component reading `$liveOverrides` works on the GM's screen and silently does nothing
on the player's — no error, just a feature that never appears.
BLAST: any GM-side live control that a shared component consumes. Add it to `PresetOverrides` too.

### TAG-16 There are TWO tag pickers and they are not duplicates
BUCKET: IMPLEMENTATION - two pickers, not duplicates; the FILTERING is the difference. Carry-forward
criterion's example, and exhibit 2 in faults-the-old-shape-allowed.md.
WHERE: `components/TagFinder.svelte` (map-derived) vs `components/TagPicker.svelte` (full vocabulary)
RULE: TagFinder offers only tags something ACTUALLY carries, with counts — for finding, and for
choosing map highlights. TagPicker offers every category, engine namespace and declared tag whether
or not anything carries it — for adding a tag by hand, and for authoring.
WHY: picking the wrong one fails in BOTH directions. A manual-tagging picker filtered to what exists
can never add the first instance of anything; a highlight picker full of unused tags offers things
that will never appear on a map.
BLAST: new tag-choosing UI → pick deliberately and say which in the component header. Do not "unify"
them; the filtering IS the difference.

### TAG-17 A helper that reads a reactive value OUT OF SCOPE is invisible to the compiler, and `{@const}` will not re-run
BUCKET: PLATFORM (Svelte 4 legacy reactivity) - a {@const} re-runs only for values its own
expression MENTIONS. Durable half: a declarative surface needs its dependencies made explicit; an
imperative rAF one re-reads for free.
WHERE: `components/Starmap.svelte` — `systemMarkers` / `systemMatches`, called from
`{@const hl = systemMarkers(systemNode, activeHighlights, $tagCategories)}` inside the systems each-block.
RULE: pass reactive values as ARGUMENTS at the call site. A `{@const}` re-evaluates only when a value
its own expression MENTIONS changes; a helper that closes over `activeHighlights` hides that dependency,
so the const is computed once and never again.
WHY: the starmap roll-up markers (§9.4 of the tagging design) shipped at v2.1.4xx and had NEVER RENDERED.
`systemMarkers(systemNode)` closed over the selection, so every system's badges were computed against the
empty selection at mount and frozen there. The FADE worked throughout, because its expression names
`highlightsActive` directly — which is exactly what made it hard to see: the map visibly responded to a
highlight (31 of 42 systems dimmed) while the thing the feature is FOR never appeared. Measured after the
fix: 11 marker groups, 14 pills, matching the 42−31 that were not dimmed.
SECOND INSTANCE, SAME FILE, 2026-08-17: `labelColumn(systemNode)` closed over `labelK` to offset a
system's name past its star glyph. Every column was therefore computed once at mount, when `labelK` was
1, and frozen — so a gap meant to be 6 SCREEN px came out as 6 WORLD units, which is the
zoom-dependent offset the change existed to remove. Caught by MEASURING rather than by looking: 6.00
against an expected 15.11 at zoom 0.397. Fixed by passing `k` as an argument. **The tell both times was
a value that looked plausible at one zoom** — if a helper in this file reads anything reactive, check it
at two zooms before believing it.
BLAST: any `{@const}` calling a `const` helper in this file or another legacy-mode (`$:`) component — the
same shape appears wherever a helper is defined once and used in a template. A continuous
`requestAnimationFrame` renderer does NOT have this bug and is why the ORRERY was fine:
`SystemVisualizer` re-reads `activeHighlights` every frame. Declarative surfaces need the dependency
made explicit; imperative ones re-read for free. Do not "fix" the canvas by copying this.

### TAG-18 The tag pill is ONE shape, and two of its four implementations cannot share code
BUCKET: IMPLEMENTATION - one shape, four implementations, two of which cannot share code.
Carry-forward criterion's example, and exhibit 1 in faults-the-old-shape-allowed.md.
WHERE: `tags/tagPill.ts` (the authority), `styles/tokens.css` `--tag-pill-*`, guarded by `tagPill.spec.ts`
RULE: a panel chip and a map marker are the same object. Geometry is defined ONCE as proportions in em
(padX 0.625, padY/radius 0.3125, gap 0.46875) against a 12.8px base; every surface scales that, never
restates it. CSS consumers read the tokens; canvas and SVG consumers call `tagPillMetrics(fontPx)`.
WHY: there were FOUR shapes that merely resembled each other — CSS chips at radius 4/pad 8, the orrery's
canvas rect at radius 3/pad 4, the starmap's SVG rect at radius 2.5/pad 3, and the CSS chip itself
duplicated between `BodyTagsTab` and `TagFinder` with `0.8em` against `0.8rem`. The starmap's was worse
than merely different: its width was `label.length * 3.6 + 6`, a CHARACTER COUNT, so `WWWWWWWW`
overflowed its own rect by 17.5px (50%) while `iiiiiiii` sat in one 45% too wide.
BLAST: CSS and TS cannot import from each other, so the spec parses `tokens.css` and asserts the four
values still equal `TAG_PILL_BASE` — a red test is the only thing standing between them. Adding a fifth
surface → call `tagPillMetrics`, do not copy numbers. **A ZERO MEASUREMENT IS NOT A MEASUREMENT:**
`measureTagPillText` falls back to an estimate when a context answers 0 for non-empty text, because jsdom
and other stub 2D contexts do exactly that and a null check sails straight past them.

### TAG-20 The player's system view is HoloView at BOTH tiers, and a marker must be added in FOUR places
BUCKET: IMPLEMENTATION - four renderers of one badge plus a fifth document path, and 'the 2D system
view' names two different renderers depending on who is looking. Exhibit 4 in
faults-the-old-shape-allowed.md.
WHERE: `catalogue/+page.svelte:effectiveSystemTier` (holo3d AND diagram2d → `'holo'`), `holo/scene.ts`
`drawLabel`, `starmap/starmapScene.ts` `drawLabel`, `catalogue/document/guideDocument.ts`.
RULE: a tag badge has FOUR renderers and they are not interchangeable. GM 2D orrery =
`SystemVisualizer` canvas. GM starmap = `Starmap.svelte` SVG. PLAYER system view, 2D *and* 3D =
`holo/scene.ts` label sprites. PLAYER starmap, 2D *and* 3D = `starmapScene.ts` label sprites. The
textual guide is a fifth, through the document block model. `SystemVisualizer` NO LONGER APPEARS ON A
PLAYER VIEW AT ALL — it served the legacy Starship Console skin, which A42 removed at v2.1.702; the
`'static'` tier is now the document and list modules only.
WHY: a previous session wired `SystemVisualizer` believing it was the player's 2D map. It is not —
RENDER-B2 records the same trap one level up for the starmap. "The 2D system view" names two different
renderers depending on who is looking.
BLAST: adding anything per-body to a player view → all four, plus the document. The scene-side badges
ride the EXISTING label sprite rather than adding a second sprite, so they inherit position and
visibility for free; the cost is that the sprite grows downward, so `sprite.center` must be re-derived
from the NAME's share of the canvas or the name drifts away from its body.

### TAG-21 Resolve markers where the AUDIENCE is known, not in the renderer
BUCKET: ARCHITECTURE - resolve an audience-scoped value where the AUDIENCE is known, never inside
the renderer, and do not add an audience flag to the resolver.
WHERE: `starmapScene.SmSystem.markers` (handed in), vs `holo/scene.setHighlights` (resolved inside)
RULE: `markersFor`/`rollUpMarkers` are audience-blind (TAG-13). Whoever CALLS them decides whether GM
tags or a player's redacted snapshot go in, so resolve as close to that decision as possible.
`Starmap3DView` resolves and passes `SmSystem.markers`; the holo scene is handed the selection and
resolves per body only because it already owns the system it was given.
WHY: it keeps the scene modules free of tag imports and makes the redaction boundary greppable — one
call site per surface, each visibly holding either the snapshot or the raw system.
BLAST: do NOT add an audience flag to either function. If a new surface needs markers, give it the
tags it should badge and let it resolve, or resolve for it upstream.

### TAG-19 A canvas surface CANNOT be verified in a worker session, and the reason is not the screenshot
BUCKET: PLATFORM (browser: requestAnimationFrame does not fire in a hidden document) - declarative
surfaces (SVG, DOM) ARE verifiable headlessly; canvases are not, and the pane works while it is
DISPLAYED.
WHERE: any `requestAnimationFrame` renderer — `SystemVisualizer.drawSystem`, `holo/scene.ts`
RULE: the Browser pane runs with `document.hidden === true` / `visibilityState: 'hidden'`, so rAF never
fires. Measured 2026-08-08: **0 frames in 1500 ms**, and the whole 674x720 orrery canvas reads back
ZERO OPAQUE PIXELS. Nothing is drawn, so nothing can be read back either — `getImageData` is not a way
round it.
WHY: the standing rule says "screenshots time out", which reads as a capture problem and invites people
to keep trying. The mechanism is upstream of capture: the frame was never rendered. DECLARATIVE surfaces
(SVG, DOM) are unaffected and ARE verifiable headlessly — the starmap markers in TAG-17 were confirmed
live this way, by reading real `getBBox` widths against `measureText`.
BLAST: if your change lands on a canvas, verify the PRIMITIVE instead (import the real module from the
dev server, draw into your own context, probe pixels) and hand back an explicit list for a human eye.
Do not report a canvas change as visually confirmed.
UPDATE (2026-08-08, same session): the owner OPENED the pane on request and everything worked
immediately — 60 fps, `document.hidden === false`, screenshots fine, canvas readback fine, all three
marker shapes confirmed on the live 3D player view. So the pane is not permanently unavailable to
worker sessions; it is unavailable while it is not DISPLAYED. Measure `document.hidden` and say which
state you are in rather than assuming the pane is broken — and it is worth asking.

---

## OVERRIDES — what a GM pins, and where it is described

### OVR-1 An override is authored INPUT, and it is described in exactly ONE place
BUCKET: ARCHITECTURE - a pin is authored INPUT fed in before the solve, never poked into derived
output, and ONE roster record owns every presentation fact about it. House rule inside: a figure
that breaks physics is kept and LABELLED, never clamped.
WHERE: `src/lib/physics/overrides.ts` `OVERRIDE_DEFS`; the shape on `types.ts` `body.overrides`.
RULE: a key PRESENT in `body.overrides` means the GM pinned that value — it is fed into the derivation
BEFORE the solve, never poked into derived output (PHY-1 is the guard). Every label, unit, slider
range, absurd-but-allowed range, derived default and warning sentence comes from the roster record;
no editor, panel or trace may restate any of them. Reset DELETES the key and its anomaly assignment.
WHY: G37. There were four editors holding one override each — albedo and radiogenic heat in
`BodyTemperatureTab`, thermal inflation in `BodyBasicsTab`, the magnetosphere in `BodyAtmosphereTab`
under a convention of its OWN (`magneticField.manual`) — with four seeds, four clamps and four
spellings of "overridden", plus a fifth key (`flareActivity`) that had no editor at all. The info
panel's list of what the GM had pinned was hand-written and had already dropped two of them, so the
one surface whose job is to say what the physics does not own answered "nothing" for a pinned world.
BLAST: a new override is a RECORD, never a new row of UI. A new surface reads the roster, never a
literal. NEVER CLAMP TO `plausible()` — it produces a sentence, not a limit; the house rule is that a
figure which breaks physics is kept and labelled, and only the finite `hard` pair applies.

### OVR-3 An anomaly tag is DERIVED from an authored assignment, and its clear has two parts
BUCKET: ARCHITECTURE - an authored assignment and its derived tag are two objects; the clear must
cover both the derived twin and any manual twin, or a reset strands a reason for ever.
WHERE: `SystemProcessor.applyAnomalyTags` (pass 7); `body.overrides.anomalies`; the category seed in
`tags/tagDefaults.ANOMALY_CATEGORY_SEED`.
RULE: the ASSIGNMENT (override key -> anomaly tag) is authored and saved; the `anomaly/*` TAG is
re-emitted from it every pass and is stripped on load like any derived tag. The tag's VALUE is the
list of overrides it accounts for, in roster order — that list is the feature, not decoration. The
clear is BOTH `stripForReprocess(['anomaly/'])` AND a removal of any manual twin of a bound key:
the first is what lets a reset leave no orphan behind, the second is what stops `emit`'s duplicate
guard from keeping a bare hand-added twin and dropping the informative one.
WHY: with only the bound-key removal, resetting the LAST override on a body left its reason tag
stranded for ever — there was no bound key left to strip it by. Caught by a test, not by reading.
BLAST: a hand-added `anomaly/*` with no override behind it is a legitimate GM tag and must survive
(it is `manual`, so `survivesRederive` spares it in both the pass and the load-path strip). The
assignment map is GM bookkeeping and is deleted wholesale in `computePlayerSnapshot` — a secret
reason is redacted out of `tags` but would still be named in plain text there.

### OVR-4 A pinned surface temperature needs TWO composers, because the mean falls out of the hemispheres
BUCKET: DOMAIN + ARCHITECTURE - domain: the mean of two fourth-roots is not linear in flux, so only
a MULTIPLICATIVE scale lands a pinned mean. Architecture: a pin short-circuits a fixed point at
exactly one link, and a derived() reader must not hand the pin back as the physics' own answer.
WHERE: `temperature.composeBodySurfaceTemperature` (returns the pin outright) vs
`temperature.composeModelledSurfaceTemperature` (ignores it); the two-pass `buildProfile` in
`SystemProcessor.processEnvironment`.
RULE: the pinned composer is what SHORT-CIRCUITS the thermal solve — the surface is invariant across
the iteration, so the bright-condensate feedback (B5's bistable trap) is cut at its temperature link
and the clouds, greenhouse and geology read the GM's figure. But the PROFILE must not use it: PHY-19
says the mean falls out of the day and night sides, so a composer answering with the pin at every
equilibrium temperature hands it two identical hemispheres and flattens the world. The profile is
built through the MODELLED composer, its (unrounded) mean measured, and rebuilt with the composer
scaled by `pin / thatMean`. One closed-form factor, linear in temperature — the mean of the two
scaled hemispheres is exactly the pin, their ratio is untouched. Never an iteration toward the pin.
WHY: three implementations were tried. Returning the pin from every compose flattened an eyeball
world. Carrying the difference as a constant anomalous FLUX kept the swing but did NOT land on the
pin — the mean is an arithmetic average of two fourth-roots, so a flux offset does not survive it,
and a pin BELOW the modelled figure floored the night side at zero and came out 106 K high. Only a
multiplicative scale is linear in the quantity being averaged.
BLAST: `surfaceTempProfile` returns `meanExactK` beside the profile for this ONE caller —
`profile.meanK` is rounded to a whole kelvin, which is a 4 K error on a 1100 K pin. Anything else
reads `profile.meanK`. And an override whose pin is fed into a committed field (albedo, flare
activity, pressure, this) cannot report its own derived default while pinned; those `derived()`
readers return `undefined` rather than handing the pin back as the physics' answer.

### OVR-5 A pinned density must NOT re-infer the composition, and must read from the HELD quantity
BUCKET: DOMAIN + ARCHITECTURE - domain: mass, radius and density are ONE relation with two degrees
of freedom, and gravity falls out of the mass. Architecture: a pin holds the second degree of
freedom, something must say which is the other, and the derived default is measured from the HELD
quantity or reset is not a fixed point.
WHERE: the `densityGcm3` record in `physics/overrides.ts` — its `commit`, and
`densityOnCompositionCurve` / `curveMassMe` beside it.
RULE: mass, radius and density are one relation with two degrees of freedom, so a density pin pins
the SECOND and `overrides.densityHold` says which of mass and radius is the other (owner Q1, "pin
any two"). The COMPOSITION is held, never re-inferred — the plain relation from `bodyEdit`, NOT
`editDensity`, which also calls `makeupForGeomDensity`. And the derived default is measured from
the HELD quantity, through the mix's own mass-radius curve.
WHY, twice over. (1) `editDensity` re-infers the makeup, which is right for the composition editor
and wrong here: it turns "a rocky world that weighs a tenth of what rock weighs" into "a world made
of gas", explaining away the exact contradiction the GM asked for and the anomaly tag exists to
name. (2) Reading the derived default from the CURRENT mass instead of the held quantity left reset
one step short of the fixed point — a hollow Earth reset to 4.35 g/cm3 against the 5.76 its
composition implies, because the hollow mass compresses less. Caught by a test.
BLAST: gravity and escape velocity stay DERIVED (owner Q8) — a hollow world's low gravity falls out
of its mass, and a direct `g` pin would fight mass and radius. Barycentres follow the mass too, so a
density pin on a binary member moves the pair's centre; that is honest and intended.

### OVR-6 A pin SUPPRESSES the model that would reconcile the thing it pinned
BUCKET: ARCHITECTURE - any model whose job is to make two quantities AGREE must stand down when a
human has pinned one of them; and a pin that writes an authored field must not run before anything
that SNAPSHOTS that field.
WHERE: `makeup.reconcileGiantMakeup` (guarded on `overrides.densityGcm3`); the `atmosphere0`
snapshot hoisted above `applyPressurePin` in `SystemProcessor.processEnvironment`.
RULE: any model whose job is to make two quantities AGREE must stand down when a GM has pinned one
of them — the pin is a statement that they deliberately disagree. And a pin that writes into an
authored field must not run before anything that SNAPSHOTS that field.
WHY: both were found by a save/load test, not by reading, and both DESTROYED AUTHORED DATA
PERMANENTLY because the correction was written to the body and therefore saved.
(1) `reconcileGiantMakeup` fires on mass > 8 M⊕ AND density < 2.5 g/cc and rewrites `body.makeup` to
a gas envelope. A GM hollowing a heavy rocky world hits both conditions by construction, so their
rock became 88% gas on the next pass — the exact contradiction the pin exists to state, explained
away, silently, and gone from every save thereafter.
(2) `atmosphere0` is the primordial baseline atmospheric escape erodes FROM, snapshotted the first
time an opted-in world is processed. The pressure pin wrote into `atmosphere.pressure_bar` BEFORE
that snapshot, so pinning 40 bar on a world whose authored baseline was 1 bar recorded 40 bar as
that world's own history.
BLAST: `src/lib/system/override-persistence.test.ts` is the guard — it pins all eight at once and
asserts `process(load(save(process(x)))) === process(x)` on every leaf field. Any future pin that
moves an authored field (mass, radius, pressure, composition) must be added to its fixture, and any
future model that reconciles two quantities must ask whether either is pinned.

### OVR-7 A star's HAZARD card is its ionising output; its brightness is a different quantity
BUCKET: DOMAIN + ARCHITECTURE - domain: a star's brightness and its ionising output are physically
independent, which is why 'make this one dangerous' and 'make this one brighter' are two levers.
Architecture: PHY-2's lie, in one card.
WHERE: `BodyTechnicalDetails` star branch; `physics/ionisingOutput.bodyIonisingOutputSolar`;
`physics/stellarActivity.stellarActivityBucket`; the `flareActivity` term in `radiation.ts`.
RULE: `radiationOutput` is a star's LUMINOSITY. It must never be published as a radiation hazard.
The hazard quantity is `flareActivity` and the ionising output derived from it — that is what the
field feeds, what the map's zones follow, and what reaches a planet as a particle dose.
WHY: the star card read `radiationOutput` under the label "Radiation Level", in the hazard
colour, next to the magnetic field. Sol therefore read "Low (1.00)" — and it was the one figure
on the panel that COULD NOT MOVE when a GM wound the star's field up, because the engine
deliberately separates the two levers ("the lever for 'make this one dangerous' must not be the
lever for 'make this one brighter'"). It was also a second printing of the Luminosity card a few
rows below. Reported by the owner as "none of this seems to reflect on the info panel", which is
exactly what a mislabelled card looks like from the outside. PHY-2; same shape as B28.
BLAST: `ionisingOutputSolar` returns MULTIPLES OF THE QUIET SUN'S ionising output, not L(sol) —
the first version of the replacement card got that wrong too and printed "1.61e+0 L(sol)" for the
Sun. State what a figure measures and in what units before you put a suffix on it.

### OVR-8 A YES/NO CONSUMER OF A PINNABLE QUANTITY ASKS THE RESOLVED VALUE, THROUGH ONE PREDICATE
BUCKET: ARCHITECTURE - a pin is honoured by every consumer or it is not a pin, and the consumer that
reads the MODEL instead of the resolved value is the one that silently ignores it.
WHERE: `physics/magnetism.lacksMagnetosphere`; its callers `SystemProcessor` (the long-term
habitability term and its breakdown line, asked once for both) and `physicsTrace` (the habitability
layer). Gate: `system/habitability-magnetosphere-override.test.ts`.
RULE: when a quantity can be pinned, a consumer that needs a yes/no about it asks ONE predicate that
reads the pin first and the model second. It never tests the model's own fields (`magnetism.source`,
`magnetism.intrinsic`) directly. The pin decides in BOTH directions: a field pinned above zero is a
magnetosphere on a world with no dynamo, and a field pinned to zero is the lack of one on a world
that has a dynamo.
WHY: using-sharing B-3. `overrides.magneticFieldGauss` moved the committed field, the shielding tag,
the magnetopause and the dose, while habitability went on deducting 8 points "for lacking a
magnetosphere", because that term asked `magnetism.source === 'none'` - the interior model the pin
exists to overrule. Measured: the score was identical with and without a 0.5 G pin. The condition
was also written twice, once for the score and once for the line that explains it.
BLAST: with nothing pinned the predicate IS the old expression, so no un-pinned world moves. That
also means a slow rotator with a suppressed dynamo (source `suppressed`, field 0, tagged
`magnetic/unshielded`) is still not deducted - a separate question for the habitability overhaul,
left alone on purpose. `physicsTrace`'s AURORA layer still prints the interior model's word and was
not checked against the pin. OVR-6 is the other half of this rule: a pin also suppresses the model
that would reconcile it.

### OVR-2 `gasThermalInflation` is the one pin `process()` never reads
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a pin whose target is AUTHORED input needs a commit
at edit time, and a pin on a DERIVED field must not have one. Which pin it happens to be is this
code's.
WHERE: `overrides.ts` — the `commit` on the `gasThermalInflation` record; `BodyBasicsTab.effInflation`.
RULE: inflation sizes a body at GENERATION and `radiusKm` is authored thereafter, so pinning it has
to move the radius AT EDIT TIME, through `bodyEdit.editMass` — the same chain the composition editor
uses. `OverrideDef.commit` is where that consequence lives, so the tab stays free of per-quantity
branches and pin and reset take the same path.
WHY: every other override is read by the processor on the next pass. Moving this one onto a generic
tab without the hook would have produced a slider that saved a number and changed nothing visible
until the next mass drag happened to read it.
BLAST: a pin whose target is AUTHORED input (radius, pressure, mass) needs a `commit`; a pin on a
DERIVED field must NOT have one — that would be an edit to derived output, which is exactly what
PHY-1 and `idempotence.test.ts` exist to catch.

## PHYSICS — ordering and honesty

### PHY-20 A surface property that VARIES BY AN ORDER OF MAGNITUDE is a process, not a constant
BUCKET: DOMAIN - carry-forward criterion's example. Move verbatim.
WHERE: `physics/albedo.frozenSurfaceAlbedo` and the `surface_albedo` block in `planets.json`
(`ice_clean`, `ice_lag`, `ice_lag_half_age_Gyr`); the rocky analogue is `deriveOxidation` + `dust`.
RULE: where one constant has to stand for a whole class of surface, check its SPREAD against
measurement before believing it. If the class spans a factor of several, the constant is standing in
for a process, and the process is almost always the same shape: a bare material, something that
settles on it, and TIME. Both deposit models here take their time from the surface age the solve
already computes, so a third one must read that same figure rather than adding an input.
WHY: `ice: 0.62` and `frost: 0.62` made Enceladus (measured 0.81, the brightest body in the solar
system) and Callisto (0.11, one of the darkest) the same number — a 5.6x error, and they are not
edge cases but the two ENDS of one process: fresh ice is bright, old ice is filthy, and only
resurfacing resets it. Ganymede sat ~15 K cold because of it.
BLAST: albedo is INSIDE the thermal fixed point, so anything here moves equilibrium temperature and
everything downstream — measured, five bodies moved and each of `equilibriumTempK`, the temperature
profile, `volatiles.lambda`, `surface/irradiation` and `activity/sublimating` followed. Keep the new
term keyed on SURFACE AGE and not on temperature, or it becomes a second feedback edge and B5's
bistability trap (bright condensate is self-reinforcing) has a new way in. TWO STATES OF ONE
MATERIAL ARE TWO NUMBERS: a frost condensing out of the air NOW is clean by definition and does not
age, while a shell that has been lying there since the last resurfacing does — conflating them made
Enceladus's own plume-fall darken Enceladus, and made Io and Pluto worse when the shared constant
was raised.

### PHY-19 An equilibrium temperature is a POWER balance and is never a mean
BUCKET: DOMAIN - carry-forward criterion's example. Move verbatim.
WHERE: `physics/temperature.calculateEquilibriumTemperature` and `composeBodySurfaceTemperature`
(which produce it) vs `physics/surfaceTemperature.surfaceTempProfile` (which produces the mean).
RULE: `equilibriumTempK` and `temperatureK` are the temperatures at which the body RADIATES what it
takes in. The MEAN surface temperature is the average of the day and night sides and is a different
number. Derive day and night from the balance and let the mean fall out of them; never hang a
symmetric swing off the balance figure and call the result a mean. Every reader-facing "mean
surface temperature" reads `temperatureProfile.meanK`; the classifier, the tags and the thermal
fixed point read `temperatureK`. Two quantities, both correct, and each must say which it is.
WHY: radiated power goes as T⁴, so a surface at 390 K noon and 100 K midnight radiates exactly as
much as a uniform 270 K one while AVERAGING 60 K below it. Treating the balance figure as the mean
made Luna read a mean of -3 °C, a noon of 209 °C (against a measured 120 °C) and a night of -214 °C
(against -173 °C) — three symptoms of ONE fault, and no value of the swing constant fixes any of
them, because the fault is the shape (B63). The corollary is the bound the old model lacked
entirely: the sunlit side cannot exceed √2·Teq, the temperature at which the ground alone
re-radiates light falling straight down on it.
BLAST: the swing terms scale on `equilibriumK` but hang off the DERIVED mean, so anything reading
`temperatureRangeK` moves when the mean does — `rendering/planetAppearance` (thermal glow, eyeball),
`activity/sublimating` and `climate/polar-ice` in `SystemProcessor`, `physics/vegetation`. A world
that is nearly isothermal (thick air, or simply cold — radiating is feeble at 70 K) correctly emits
NO day/night component at all. Do not add a rival day/night model in a display component: one was
deleted from `BodyTechnicalDetails.svelte` in the same commit, with its own constants, and nothing
had ever rendered it.

### PHY-1 Nothing may read a value a later pass writes
BUCKET: ARCHITECTURE - THE requirement. Not documentation: a property the new engine either has from
its first commit or spends a year discovering it needed. Its test (idempotence.test.ts) is MORE
PORTABLE THAN THE CODE IT GUARDS - port the test before the engine it guards.
WHERE: `src/lib/system/idempotence.test.ts`
RULE: process, process the result, process that — nothing on any body may change. If that test goes
red, find the read; do not relax the test.
WHY: seven such edges at once in B13; one put a hundredfold error on Earth's radiation card. Every
other test runs `process()` ONCE and therefore pins pass-1 values a GM never sees.
BLAST: corollaries — a derived CLASS is never a physics input (the classifier runs late); when a
quantity depends on another body, iterate PARENT BEFORE CHILD, not in file order.

### PHY-27 Chromatic adaptation is BOUNDED — never amplify a cone that has no photons in it
BUCKET: DOMAIN - adaptation is per-cone and BOUNDED by the photons actually present. The
low-pressure sodium lamp is the everyday proof.
WHERE: `physics/imageUnderLight.adaptationMatrix`, and any future re-lighting on the GPU.
RULE: the degree of adaptation is PER CONE, scaled by `sqrt(this cone's share of the light, here vs
at home)`. A starved channel is left as it arrived, not gained back up.
WHY: plain von Kries divides by the illuminant's own cone response, which assumes the eye can
discount any light however little of it there is. On Venus the S cones receive 0.5% of their home
share and the maths asked for a 134-fold gain. That does not recover the colour, it recovers the
noise: a white card came back `#ffcdc8` and a blue wire came back violet, so the whole world went
pink. The everyday proof of the bound is a low-pressure sodium street lamp — under one the world
looks orange-grey, NOT colour-corrected.
BLAST: the same physics used to be applied a SECOND time as a per-channel `snr` weight inside
`confusability()`. It is removed there. If it ever comes back, every dim world reads as more
confusing than it is, because the two mechanisms multiply.

### PHY-18 Visibility is the surface spectrum's optical depth turned on its side — derive it ONCE
BUCKET: DOMAIN + ARCHITECTURE - domain: a dim sky overhead and a lost horizon are ONE mechanism, and
Earth's ~340 km is the calibration. Architecture: one derivation, one export, or two plausible
answers drift silently.
WHERE: `physics/visibility.ts`, reading `surfaceSpectrum.rayleighTau550`.
RULE: extinction at the ground is `rayleighTau550 / scaleHeight`. Do not re-derive a column density,
a cross-section or a Rayleigh law anywhere else; that export exists so there is one of each.
WHY: a sky is dim overhead and a horizon is lost for the SAME reason — light scattered out of the
path. Two derivations of it would drift, and the drift would be silent because both would look
plausible. The check that it has not drifted: Earth must come out near 340 km, the textbook
clean-air Rayleigh limit.
BLAST: the visibility BAND keys on the atmospheric range, never on `seeM`. Clamped to the horizon,
Earth, Mars, Titan and Venus all read "murky", because a standing person's horizon is a few
kilometres everywhere and says nothing about the air.

### RENDER-B4 In the Surface view, a REFLECTANCE is re-lit and LIGHT is not
BUCKET: DOMAIN - which of the three layers a thing belongs to (reflectance, light, emission) is
PHYSICS, not convenience. Re-lighting a sky asks what it looks like lit by itself.
WHERE: `charts/surfaceScene.ts` (`drawMaterials` vs `drawSky` / `drawEmissive` / `drawMarkers`) and
`charts/UnderThisLight.svelte`'s draw path.
RULE: three layers, and which one a thing belongs to is physics, not convenience. Ground, water,
plants and buildings are reflectances and go through the operator. Sky and star are light and are
painted in their final colour. Lava, lit windows and AIRLIGHT are emission or added light and go on
the composite afterwards.
WHY: re-lighting a sky asks what it looks like when lit by itself. Painting the ground from the
palette's `hex` lights it twice AND makes the "at home" half of the wipe show the world under its own
sun, which is not a comparison. `ApparentColorStop.rawHex` exists for exactly this: `hex` is
appearance, `rawHex` is the material.
BLAST: `relightImage` skips fully transparent pixels, which is what lets the material layer be an
offscreen canvas composited over the sky with no mask of its own. Do not "optimise" that skip away.

### PHY-26 Normalise a colour-matching result against the BAND, never against its own peak channel
BUCKET: DOMAIN + PLATFORM (gamut/numeric) - domain: tristimulus values in the tails are numerically
meaningless, so per-sample normalisation manufactures full saturation where the eye has none.
Platform: the out-of-gamut repair turns a rounding error into a hue.
WHERE: `physics/spectrum.wavelengthHex` (the chart ribbon) and, by the same argument, anything else
that turns a narrow spectral feature into a colour.
RULE: divide by a shared scale across the whole grid, not by that sample's own maximum channel.
WHY: out in the tails the tristimulus values are vanishingly small AND numerically meaningless — the
ragged remains of a Gaussian fit to the colour-matching functions. Dividing them by their own maximum
scaled that noise to FULL SATURATION, so the ribbon came out bright cyan at 300 nm and mint green at
780 nm. Colour where the eye has none, and it looked deliberate. Owner spotted it on the chart.
BLAST: any new plot that colours by wavelength. Also keep the near-black floor: without it the
out-of-gamut repair in `xyzToHex` (which lifts negative channels) turns a rounding error into a hue.

### PHY-24 The human eye enters at the END or it poisons the derivation
BUCKET: DOMAIN - carry-forward criterion's example. Move verbatim.
WHERE: `physics/spectrum.ts` (everything below the PRESENTATION BRANCH divider), `physics/pigments.ts`,
`rendering/apparentColor.ts`.
RULE: a selection, score or ranking reads PHOTON COUNTS (`photonFlux` / `photonSpectrum`). Colour
matching (`spectrumToHex`, `reflectedHexUnderIlluminant`, `wavelengthHex`) is the LAST step and only
ever on the presentation branch. Anything that derives an RGB and then chooses from it is the bug.
WHY: the original pigment sketch measured "available light" with Rec. 709 luma, which weights green at
0.7152 because HUMAN retinas are green-sensitive — a fact about us inside a claim about alien biology
(B45). `apparentColor.ts` has the same fault one level up: it filters starlight in RGB, so every
absorption is projected onto three human primaries before anything is computed (B54).
BLAST: two colours exist for one reflected spectrum and they are NOT interchangeable —
`reflectedHex` is chromatically ADAPTED to the local star (the pigment's identity, right for a
legend) and `reflectedUnderStarHex` leaves the cast and brightness in (what a renderer must use, or a
world's vegetation is white-balanced while its oceans are not). Both must SAY WHOSE in any label.
Also: per-gas `colorHex` must never be read by the spectral filter for the same reason.

### PHY-25 A capture term that does not SATURATE is the naive maximiser, and Earth falsifies it
BUCKET: DOMAIN - carry-forward criterion's example. Move verbatim.
WHERE: `physics/pigments.ts` — `sufficiency = 1 - exp(-absorbedFlux / saturationFlux)`.
RULE: photon capture saturates, the three pressures MULTIPLY rather than adding, and the capture term
reads the PIGMENT's own absorption while the colour reads pigment PLUS tissue.
WHY: each of those three was got wrong first and each produced the same visible failure — melanin on
top under every star, i.e. black vegetation around a Sun-like star, which is the one case every
reader knows is wrong. (a) Unsaturated capture IS an argmax over available energy. (b) A weighted SUM
keeps each term discriminating where it has stopped meaning anything and the three sit on
incomparable scales, so whichever varies most wins by accident; a product lets protection go to 1
when there is no overload. (c) The tissue floor is shared by every pigment, so folding it into the
scoring drowns the pigment-specific differences and the ranking collapses to "whichever absorbs
least". Also: the steadiness weight is normalised on the PHOTON-WEIGHTED MEAN slope, not the maximum
— the maximum is in the far tail where there is no light, and normalising on it made the whole term
do nothing.
BLAST: `pigments.spec.ts` asserts melanin is NOT top around a G star and that chlorophyll is in the
leading group and reads green. It deliberately does NOT assert chlorophyll ranks first — Sol is a
calibration anchor, not a target, and fitting the constants to it is the forbidden move. If you
change a weight, that spec is the thing that catches you.

### PHY-2 A quantity correct for its purpose can still be published as a lie
BUCKET: ARCHITECTURE - carry-forward criterion's example. State WHAT a quantity measures, WHERE and
IN WHAT UNITS, and check its name and its neighbours agree.
WHERE: `tags/tagConsistency.spec.ts`
RULE: when you add a derived field or tag, state WHAT it measures, WHERE, and IN WHAT UNITS, and
check its name and its neighbours agree.
WHY: a relative ratio printed beside an absolute dose (A33); a belt peak labelled "orbital" (B27); an
appearance driver published as a hazard reading (B28).
BLAST: changing a quantity → grep every tag bucketed off it AND off any older proxy for it.

### PHY-3 The radiation bucket has exactly one implementation
BUCKET: ARCHITECTURE - ONE function turns a continuous quantity into a word, and the tag and the
panel both call it.
WHERE: `physics/radiation.radiationHazardBucket`, consumed by `SystemProcessor` and `catalogue/bodyFacts`
RULE: the tag and the info-block row must bucket with the same function.
WHY: two implementations called Mars and Io both "high", sixty thousand times apart (B28).
BLAST: any new place that turns a dose into a word.

### PHY-4 Surface-requiring claims are gated on makeup.gas
BUCKET: DOMAIN + ARCHITECTURE + IMPLEMENTATION - domain: you cannot mine, refuel or resupply where
there is no ground. Architecture: one predicate, and every caller CALLS it. The caveat's site list
is this code's - and its first bullet is now STALE, corrected below.
WHERE: `tagDefaults` rule DSL `SURFACE()`; eyeball fingerprints
RULE: mining/refuelling/resupply/eyeball claims require `makeup.gas <= 0.5`. NOT `isGiant`, NOT the
delta-v budget.
WHY: a helium giant offered "water ice" and "life-support resupply" from a supercritical envelope
with no ground (B33); `isGiant` misfires on bodies carrying both a rocky and a giant class; the
budget cannot separate giants from Earth (B25).
BLAST: new resource/frontier rules must use the same gate. Same test the geology model uses.
CAVEAT (2026-08-03, contradiction check): the RULE is single, the ENFORCEMENT is not. B36 records
the same question answered in at least three more places — `physics/radiation.ts hasSolidSurface`,
an inline `habMakeup.gas <= 0.5` at `SystemProcessor.ts:1302`, and another inline copy in B25's
classifier gate. B11 unified two of them. Until B36 closes, changing the threshold here changes
some callers and not others; fix B36 before trusting this entry's WHERE.
CAVEAT RECHECKED 2026-08-07 (backfill sweep), and B36's own "they now all use the same BOUNDARY, so
nothing is currently wrong" IS FALSE — TWO of the copies disagree at the edge, in opposite ways:
  - `SURFACE()` here is `{ lt: ['makeup.gas', 0.5] }` and `reasonsToVisit.ts:252` evaluates `lt` as
    STRICT `<`. `radiation.hasSolidSurface` (now at `:35`) and `SystemProcessor.ts:1345` are `<= 0.5`.
    A body at exactly gas 0.5 therefore HAS a surface for radiation, habitability and classification
    and HAS NOT for every resource/frontier claim. Authored makeup can land there; `reconcileGiantMakeup`
    clamps to [0.6, 0.92] so the inferred path cannot.
  - B25's classifier gate is a BAND `[0, 0.5]`, and `classification.bandFit` has a 15% relative soft
    edge, while `fingerprintScore` fails a gate only on `bandFit <= 0`. So the eyeball gate really
    admits gas up to **0.575**, not 0.5. That is a gate that does not close where it says it does —
    an eligibility test written in the vocabulary of a defining band inherits the band's tolerance
    (see PHY-10). No bundled body sat in 0.500–0.575 when B25 measured its diff; nothing keeps it
    that way. **STILL STANDING** — this pass re-checked the FIRST bullet only. This one is a
    different mechanism (`bandFit`'s soft edge, not a duplicated spelling) and was not re-measured.
Do not "harmonise" these by nudging one number: pick the boundary, then make every site CALL
`hasSolidSurface`, which is what B36 asks for and what would have made both divergences impossible.

#### Positions and eclipses (C3/C9/G8) — added 2026-08-04 by the frame/suite-hygiene session

### PHY-5 The 3D propagator returns satellites ALREADY in the parent's equator; nothing may rotate again
BUCKET: DOMAIN + IMPLEMENTATION - the carry-forward criterion's own SPLIT example. Domain: a regular
satellite's elements are quoted in its PARENT'S EQUATOR, and the ecliptic handover far out is the
real Laplace plane. Implementation: 'nothing may rotate them again' is a warning about one call
site.
WHERE: `physics/worldPositions.computeWorldPositions3D` (its `frame` op) → `system/satelliteFrame.ts`
RULE: a regular satellite's elements are quoted in its PARENT'S EQUATOR, and `computeWorldPositions3D`
applies that rotation itself. So the difference of two world positions is already the framed offset —
a consumer must NOT apply `toParentEquator` to it. `satelliteTiltRad(node, parent)` is the ONLY
spelling of the gate (star parent → 0; `orbit.frame: 'ecliptic'` → 0, which is the real Laplace
handover, not a data error) - and the decision inside it has a NAME,
`orbitReferencePlane(node, parent)` (`parent-equator` / `system-declared` / `system`), which is what
a surface that has to SAY the plane asks: the Orbit tab's hint under Inclination reads it, and
`BodyOrbitTab.plane.spec.ts` requires the words and `satelliteTiltRad` to agree case by case. The flat `computeWorldPositions` deliberately does NOT frame: it
propagates ω-only in the reference plane, 2D is the plan view, and there is no out-of-plane axis to
tilt into.
WHY: C9. The rotation lived only in `holo/scene.ts`, so the propagator and the renderer answered
"where is this moon" differently by the parent's whole axial tilt — 25.19° at Mars, 97.77° at Uranus
— and G8's eclipse search was built on the propagator on the stated assumption the frames were
already correct. A `framedWorldPositions3D` wrapper that corrected the output afterwards was DELETED
rather than kept: a correction some callers apply and others do not is the same fault one layer up.
BLAST: `holo/scene.ts` is the trap in both directions. Its body placement must keep rotating NOTHING;
its `buildLocalOrbitRing` must keep rotating, because it samples `propagateState3D` directly and so
holds a raw parent-relative offset rather than a world position — same helper, different input.
Verify any change to this by reproducing the OLD path beside the new over the bundled maps: the
RENDERED offset must not move (it did not, to 1.1e-10 of an orbit radius), while world positions do.
CAVEAT: the gate reads the PARENT, so a CONSTRUCT orbiting a body is framed to that body's equator
too. Right for a low orbiter, wrong far out for the same reason C5 gave for moons — Sol_Expanse's
Phoebe station is `ecliptic`-less beside a moon that declares it. Authoring question, filed with C8.

### PHY-6 An eclipse prediction is a reader's question, and its cache is DIRECTIONAL
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a forward SEARCH is a reader's question and never a
derivation pass (computing it in process() costs per pass AND breaks PHY-1), and a directional cache
must be sampled on WALL time. The three surfaces are this code's.
WHERE: `system/eclipses.nextEclipseCached`, `describeEclipse`; read by `catalogue/bodyFacts` and
`components/BodyTechnicalDetails.svelte`
RULE: the prediction is a forward search over the propagator. It is computed when a reader asks and
NEVER from `process()` or any derivation pass. The cache holds until the date it predicted has gone
by — but it is valid only FORWARD (`nowMs >= hit.from && nowMs < hit.validToMs`), so a clock moving
BACKWARDS misses on every frame and every miss is a real search (up to 250 ms cold). Any surface
reading it must therefore sample the clock on WALL time, not on the sim clock: a date only needs to
be right to the second, whatever the time scale.
WHY: B13 is the cautionary tale for the first half — a per-pass cost that also broke idempotence
(PHY-1). The second half is what a GM scrubbing the timeline backwards would do to a panel that
re-read per frame.
BLAST: a THIRD surface now words this row (GM panel, player document, printed report). All three must
build the string with `describeEclipse` — see UI-E1. Adding a fourth: sample the clock, reuse the
builder, and pass no `formatDate` unless the campaign calendar is genuinely available.

#### Backfilled from closed inbox items — added 2026-08-07 by the engine-map backfill session

### PHY-7 A module that declares itself THE single evaluation has no rival, upstream least of all
BUCKET: ARCHITECTURE - carry-forward criterion's example. Carries the fixed-point-not-pipeline rule
and the SHALLOW PROBE with it: a crude model upstream of a careful one sets the loop's answer.
WHERE: `physics/cloudDecks.ts` header ("THE single evaluation"); the only caller that matters is
`physics/temperature.solveThermalState`, which passes its result INTO `deriveAlbedo`.
RULE: `deriveAlbedo` takes `decks` as an argument. It does not, and must not, work out for itself
whether a world has clouds. Anything else that needs to know asks the published
`structure/cloud-deck` tags. One question, one function, one answer, and a caller that cannot obtain
it is a caller that is about to invent it.
WHY: B1. `albedo.ts` used to derive its own decks from a `teqK < boil * 1.6` shortcut while
`cloudDecks.ts` already claimed the title. They disagreed on Adrian — albedo declared a CO2 deck,
the column physics reported none — and because albedo feeds Teq feeds the profile feeds the decks,
the CRUDE model sat upstream of the careful one and set the loop's answer. The rival was not a second
opinion; it was the operative one.
BLAST: this is why the solve exists as a FIXED POINT rather than a pipeline, and why every evaluation
inside it runs against a SHALLOW PROBE (`{...body, equilibriumTempK, temperatureK: undefined}`) rather
than the body: reading the body would let a previous `process()` leak into this one (PHY-1). Same
shape as B13's residual — "a magnetism derived early for some bodies and late for others would be two
evaluations of one question". If you need a value the solve produces, move INTO the solve or read its
committed output; do not approximate it beside it. Commit anything the solve READS before calling it.

### PHY-8 Never write a second sum of a quantity that already has one
BUCKET: ARCHITECTURE - carry-forward criterion's example. One function, three inputs, so min <= mean
<= max holds by CONSTRUCTION rather than by luck.
WHERE: `physics/radiation.calculateStellarRadiationComponents` (takes a `'current' | 'near' | 'far'`
distance selector); `calculateSurfaceRadiation` calls it three times. The deletion is commented in
place at `radiation.ts:375`.
RULE: a mean and its endpoints must come from ONE function evaluated at different inputs. Then
`min <= mean <= max` holds by construction. Two functions that "use the same model" hold it by luck.
WHY: B8. `calculateTotalStellarRadiationRange` was the second sum and had no flare term, so the mean
carried a dose the endpoints did not. 105 of 420 ranged bodies sat outside their own range, worst
19.75%. B8's OWN suggested test refuted its own hypothesis — it blamed the spectral mix and asked for
a binary, and multi-star systems turned out to be the MILDER case (34 offenders vs 71); had it only
been checked on a binary it would have been closed as negligible on the wrong evidence.
BLAST: `calculateTotalStellarRadiation` still exists and is still a bare sum with no flare term and no
spectral split — that is deliberate, it answers a DIFFERENT question (atmospheric-escape forcing,
`SystemProcessor.ts:592`), and it must not be quietly promoted into a dose. Check what a sum is FOR
before reusing it. Any new min/max/mean triple: one function, three inputs.

### PHY-9 A placeholder zero is a CLAIM, not an absence
BUCKET: ARCHITECTURE - carry-forward criterion's example. Before adding a default, ask what the
value would be ASSERTING.
WHERE: `core/BodyFactory.ts` (the "NOT defaulted, deliberately" block); `physics/magnetism.rotationFactor`
(`if (!h) return 0.6; // unknown -> middling`); the star editor's "not set" note.
RULE: never default a physical field to 0 to avoid NaN. Zero rotation, zero tilt and zero field each
ASSERT something — this world does not spin, stands upright, has no magnetosphere — and a derivation
handed one cannot tell it from a measurement. Leave the field off. Readers already guard with `??`/`||`.
Clearing an input in the UI must DELETE the field, not write zero, or the honest state is unreachable
once you leave it.
WHY: B9a, and the shape of the investigation is the lesson. The triage's headline mechanism ("a zero
rotation produces a zero field by construction") was WRONG — `rotationFactor` has always had an
unknown branch and 0 is falsy, so it took it; and `deriveMagnetism` never runs on a star at all. The
real cause was **two star-creation paths and only one of them read the pack**: `generation/star.ts`
drew from the class's `mag_gauss` band, `generateFromConfig.starSeedToBody` — the path the generation
wizard uses — set nothing, so the placeholder survived to the screen. Both now go through
`starFieldFromPack`. The zeros were the visible symptom of a duplication.
BLAST: `starFieldFromPack` / `starTiltFromPack` now have THREE callers (`generation/star.ts`,
`generateFromConfig.ts`, `import/realsky/stardefaults.ts`); a fourth creation path that sets neither
repeats this exactly. Before adding a default, ask what the value would be ASSERTING. Also read
`docs/dev/generation-duplication-map.md` before touching generation at all.

### PHY-10 A precondition is not a defining trait, and writing one as the other inverts the score
BUCKET: ARCHITECTURE - carry-forward criterion's example. A gate written as a match band does not
merely fail to help, it INVERTS the score.
WHERE: `types.ts:Fingerprint.gate` vs `Fingerprint.match`; scored in `system/classification.fingerprintScore`;
prototypes built from BOTH in `classification.audit.spec.ts`.
RULE: `gate` = eligibility (failing rules the type out entirely, passing earns nothing). `match` =
what DEFINES the type. Never express a gate as a match band.
WHY: B25. The score is the MEAN fit across match bands, so a band that is always-true for every
survivor pulls a weak defining band UP by averaging — fit 0.11 gains 37%, a perfect fit gains 8%. It
rewards the worst matches most. Adding `makeup.gas` as a match band did remove the fifteen gas-dominated
eyeballs and turned SIX temperate rocky worlds INTO eyeballs (Ross 128 b at 292 K became a "hot
eyeball" whose band starts at 320). A weight cannot undo it: the distortion is fit-dependent and a
weight is a flat multiplier.
BLAST: the overlap audit builds each type's prototype from its bands, so a gated type scores 0 against
ITSELF and reports as shadowed unless the prototype satisfies the gate too — that fired the moment the
gate landed and is why `prototype()` spreads `fp.gate` as well as `fp.match`. And see PHY-4's second
caveat: a gate written as a numeric BAND inherits `bandFit`'s 15% soft edge, so `[0, 0.5]` does not
actually close at 0.5.

### PHY-11 A quantity that never SETTLES is non-idempotence, even when nothing physical moves
BUCKET: ARCHITECTURE + PLATFORM (IEEE 754) - durable: guard the ASSIGNMENT rather than chasing the
arithmetic, and compute a nested quantity in its own deepest-first pre-pass. Platform: a round trip
through double precision lands one ulp from where it started, for ever.
WHERE: `core/SystemProcessor.settled` (a 1e-12 relative no-change test), applied to every barycentre
semi-major axis and mean motion; the effective-mass pre-pass at the top of `processBarycenters`.
RULE: where a derivation is a ROUND TRIP — separation is the sum of the members' axes, each axis is
then re-derived from that sum — double precision lands one ulp from where it started, every pass,
for ever. Guard the assignment, do not chase the arithmetic. And where a value nests, compute it in
its OWN pre-pass, deepest-first, before anything reads it.
WHY: B13. Both faults are PHY-1's, but neither is a read-before-write and neither is findable by
reading the pass order. The ulp round trip alone blocks any idempotence test. The nesting one is worse
and silent: Alpha Centauri lists its OUTER barycentre first, so on a fresh load the system barycentre
summed Proxima plus a STALE AB total — 2.43e29 against the true 4.20e30 — which moved every orbit in
the system and flipped both primaries from no stability verdict to "Very Unstable" on the second pass.
BLAST: the pre-pass also breaks a genuine circularity, so do not fold it back into the main loop: an
inner barycentre needs its parent's mass for its own orbit while the parent needs the inner one's mass
for its total. One duplicate writer was DELETED rather than guarded — a barycentre that is a member of
another had its mean motion written twice, two formulas one ulp apart, last writer wins (Algol). Two
writers of one field is the fault; `settled()` is for a single writer that cannot converge.

### PHY-12 There is exactly ONE read-before-write edge left, it is opt-in, and it is not orderable
BUCKET: DOMAIN + IMPLEMENTATION - domain, and this is the entry a new pass model must read first:
the circle field -> escape -> atmosphere -> thermal -> temperature -> fluid layers -> field IS REAL.
It cannot be ordered away, only broken, and breaking it is a design decision nobody has made. Which
flag opts in is this code's.
WHERE: `SystemProcessor.ts:587-599` — the `body.evolveAtmosphere` branch in pass 2a reads
`body.magneticField`, which pass 2b derives.
RULE: turning `evolveAtmosphere` on for a body reintroduces the B13 class. The circle is real:
field → escape → atmosphere → thermal → temperature → fluid layers → field. It cannot be ordered away,
only broken, and breaking it needs a design decision nobody has made.
WHY: `idempotence.test.ts` is green ONLY because no bundled body, either starmap, or any shipped
example carries the flag, and Mars's field is 0 on both passes so the aging check passes either way.
The test does not cover this; it is silent about it. Deriving magnetism early for opted-in bodies and
late for the rest would be two evaluations of one question — PHY-7 — so the residual was documented
rather than papered over.
BLAST: any starmap or fixture that sets `evolveAtmosphere`. Any change that makes escape non-optional.
CORRECTED 2026-08-28 (the carry-forward sort), twice, and the second half changes how this entry
should be weighed:
  (1) The dead `retainsAtmosphere` local this line used to send you to is GONE — PHY-15's own
  CORRECTED note records deleting it, and only a comment survives (`SystemProcessor.ts:968`). The
  read-before-write branch itself has moved to `SystemProcessor.ts:804` / `:856`.
  (2) **"OPT-IN" NOW UNDERSTATES THE EXPOSURE.** `generateFromConfig.ts:474` and
  `generation/system.ts:25` set `evolveAtmosphere = true` on EVERY generated planet and moon, so every
  world the wizard makes carries the flag. The WHY above is still literally true — no bundled body,
  starmap or shipped example sets it, so `idempotence.test.ts` stays green and stays silent — but the
  uncovered edge is not a rare opt-in any more, it is the default for generated content. The FIXTURES
  are the unusual case here, not the flag.

### PHY-13 A belt's or ring's `massKg` is a debris-density proxy, never a point mass
BUCKET: DOMAIN + IMPLEMENTATION - carry-forward criterion's example. The eight hand-written
exclusions with no shared predicate are this code's, and are exhibit 7 in
faults-the-old-shape-allowed.md.
WHERE: `physics/stability.ts:413` (excluded from the mutual-Hill sibling set, pinned by
`stability.spec.ts`) and `:257`; `orbits.ts:528` `isDistributed` (gates the Lagrange points);
`resonance.ts:96`; `barycenterReconcile.ts:37,154,159`; `twoBodyCoast.ts:149`. Eight sites.
RULE: any consumer that treats mass GRAVITATIONALLY must skip `roleHint === 'belt' | 'ring'`. The
number is how much stuff is spread round the annulus, not what sits at a point.
WHY: an 80-Earth-mass "belt" would wreck Hill spacing and spuriously flag its neighbouring planet as
unstable — the spec's own subject. The failure is a plausible-looking verdict on an innocent body, so
nothing reports it.
BLAST: those eight carry the test by hand and there is no shared predicate, so a NINTH consumer
inherits the bug by default rather than by mistake. Grep `roleHint === 'belt'` before adding any
mass-consuming pass. Do not fold in the OTHER belt exclusions while unifying: `transit/scheduler.ts:46`
and `eclipses.ts:443` also skip belts, for unrelated reasons (not an independent transit target; not
an eclipsing body), and `twoBodyCoast.ts:149` additionally skips MOONS, which has nothing to do with
distributed mass. Same expression, four different questions.

---

## STUBS — owners, add your domain here

Keep the entry format. One entry per trap, not per file.

### RENDER-*  (appearance / planetAppearance / holo scene)
_Partly written. STILL UNWRITTEN: the floating-origin rule (scene coordinates are relative to camera
focus, so (0,0,0) is not the star); "a proximity test against a sampled curve must be against its
SEGMENTS, never its samples". A1 is now RENDER-B1._

#### Backfilled from closed inbox items — added 2026-08-07 by the engine-map backfill session

### RENDER-B3 There is ONE elevation field per world, and everything else is a threshold of it
BUCKET: DOMAIN + ARCHITECTURE - domain: land, sea, coast, vegetation, shallow water and ice are all
THRESHOLDS OF ONE FIELD, defined on the sphere and thresholded by AREA because coverage is derived.
Architecture: one field, many thresholds, never a second scatter.
WHERE: `rendering/landmass.ts`; consumed by `planetTexture.paintSurfaceField` (both projections) and
`physics/vegetation` via `vegetationBand`.
RULE: land, sea, coast, vegetation, shallow water and ice are all thresholds of the same field. Never
scatter a second set of shapes to represent any of them.
WHY: they used to be three independent scatters of circles. The coastline rolled one, the vegetation
rolled another and put plants in the SEA, and the 2D disc and the 3D globe rolled their own so a
world had two different geographies depending which way you looked at it. Three answers to "where is
the land".
BLAST: the field is defined on the SPHERE, not per projection — that is what makes the disc and the
globe agree, and a 2D-only field would silently undo it. It is thresholded by AREA (cos-latitude
weighted), not by height, because a world's hydrosphere coverage is derived and must come out as
asked. `landFieldFor` is the entry point; calling `buildLandField` from a draw path pays ~80 ms
twice. A morphology's `waterReach` says how far past dry land it holds — the sea AND the ice caps,
one number, because they are the same claim.

### RENDER-B1 GL texture storage is IMMUTABLE — a resized canvas silently never lands
BUCKET: PLATFORM (WebGL2 - texStorage2D allocates once) - carry-forward criterion's example.
Diagnostic half is portable: when a redraw demonstrably happens and the picture does not change,
suspect the UPLOAD before the trigger.
WHERE: `holo/scene.ts:setHud` (the `else` branch that recreates the texture), the label path at
`scene.ts:933-943`, and the same pair in `starmap/starmapScene.ts:setHud`.
RULE: swapping a canvas of a DIFFERENT PIXEL SIZE into a live `CanvasTexture` fails silently — WebGL2
allocates storage once (`texStorage2D`), so the upload lands against the old-size allocation and the
quad keeps stretching the stale bitmap. Dispose and recreate the texture whenever the canvas
dimensions change. Same size, changed pixels → `needsUpdate` is correct and cheap.
WHY: A1, and the diagnosis is the transferable part. The report was "the guide-tip banner does not
reflow, it is a bitmap being stretched", and three sessions went into the RE-MEASURE path — whether
`viewW/viewH` refreshed, whether the ResizeObserver fired, whether a hidden tab suppressed it. One
real mechanism was even found and fixed there (RO notifications deliver BEFORE paint) and it was not
the fault. **Every guard upstream was working and irrelevant: the rebuild always ran and never reached
the screen.** When a redraw demonstrably happens and the picture does not change, suspect the UPLOAD
before you suspect the trigger.
BLAST: anything that draws into a canvas backing a live texture and can change its size — labels
(font, text width), the HUD, any future sprite or badge. Note the DOCUMENT path was never affected
because `setSource` recreates per frame, so "it works in the document view" proves nothing about the
scenes. Textures are not the only immutable-once-allocated resource; the same reasoning applies to any
GPU buffer sized at creation.

### RENDER-B2 The player's "2D starmap" is the 3D renderer locked overhead, and `Starmap2DView` is mounted NOWHERE
BUCKET: IMPLEMENTATION - carry-forward criterion's example. One name, two renderers, decided by who
is looking. Exhibit 4 in faults-the-old-shape-allowed.md.
WHERE: `starmap/Starmap3DView.svelte` with `flat` set, over `starmap/starmapScene.ts` — the
`starmapView === 'holo3d' || 'diagram2d'` branch at `routes/catalogue/+page.svelte:1148`, which says so
in a comment and then sets `angleDeg` to 0 and `flat` to true for the 2D case.
`starmap/Starmap2DView.svelte` carries a header saying it is dead. (A37 quoted this as `:1021`; the
file has moved since, which is the general warning about a line number in a `.svelte` route.)
RULE: there is ONE starmap renderer, ONE lattice generator (`map/latticeGeometry.ts`) and ONE overlay
vocabulary (`map/mapOverlay.ts`, `normaliseOverlay` folding every persisted spelling). Neither
`components/Grid.svelte` (the GM's 2D SVG grid) nor `holo/scene.ts`'s ground-plane lattice is involved
in the player starmap. Establish WHICH surface a report is about before touching a grid.
WHY: A37 asked for every grid style to be added to `Starmap2DView` as "the larger half of the item".
That work could never have appeared on screen — the trap the item itself warned about one level up
("fixing the wrong square branch will look like a fix and change nothing"). The component is left in
place, annotated, because whether it is a discarded prototype or an intended lighter renderer is not a
docs decision.
ALSO, because it is the same shape one level down and the two are easy to swap: the PLAYER's 2D SYSTEM
map is likewise `holo/scene.ts` locked overhead + flat/unlit (`catalogue/+page.svelte:793`,
`effectiveSystemTier` maps both `holo3d` and `diagram2d` to `'holo'`) — NOT `SystemVisualizer.svelte`,
which is the GM's 2D orrery and is still very much mounted (SystemView, the projector, the `/p/` share
route — NOT the catalogue, whose SystemVisualizer mount and the `/projector` route both went with
A42 at v2.1.702). So "the 2D system view" names two different renderers
depending on who is looking; RENDER-S19's "a transiting ship drew PARKED on player views" lived on that
seam. Four surfaces, one grid vocabulary, and `components/Grid.svelte` is a fifth that shares neither.
BLAST: A PER-VERTEX EFFECT NEEDS GEOMETRY SEGMENTED TO ITS OWN SCALE. `addLattice` fades per vertex
and drops a segment whose BOTH ends have faded out; a square grid line spans the whole lattice
(half-extent 12 x 2.4 = 28.8, fade ends at 12 x 1.9 = 22.8), so every line was culled and squares
looked unimplemented while hex — whose edges are one hex wide — looked fine. That is what
`LatticeOpts.maxSegment` exists for, and `latticeGeometry.spec.ts` asserts an unsegmented square
lattice keeps ZERO edges through the real fade radius. Any new per-vertex fade, falloff or clip
inherits this. Squares take the THINNED cell and hexes the true one, deliberately: thinning a hex
lattice moves the centres a system is snapped to.

#### Ship models (G3) — added 2026-08-04 by the ship-appearance stream

### RENDER-S1 One builder dresses a ship model, everywhere it is drawn
BUCKET: ARCHITECTURE - one builder dresses a thing everywhere it is drawn; what a user APPROVED in a
dialog must be what every surface shows.
WHERE: `src/lib/constructs/modelViewer.ts:buildDisplayModel`
RULE: the import modal's preview, the info-block turntable and the holo scene's focused hull ALL
build through this one function (finish, tint, livery, normalise-to-unit-length, optional orient
bake). Never dress a model at a call site.
WHY: what the GM approves in the dialog must be what every surface shows. Three copies would drift
the first time a finish was added — the same fault A46 fixed for the body portrait.
BLAST: adding a finish, changing normalisation, or adding a fourth surface that draws a hull.

### RENDER-S2 A construct contributes NO radius, model or not - AND A MEGA DOES NOT EITHER
BUCKET: ARCHITECTURE - a marker with real geometry is not a body. Its visual extent must never reach
the physical model. G53 was expected to FALSIFY this entry; measurement kept the rule and replaced
its reason, which at mega scale is the more interesting half.
WHERE: `src/lib/holo/scene.ts` (`frameDistance`, the clearance branch in `updatePositions`),
`physicalRadiusAu` in `rendering/scaleLaw.ts`. Gated by `holo/systemExtent.spec.ts`.
RULE: a ship model is a MARKER with real geometry, not a body. It must never feed ring clearance or
the whole-system bounding sphere (F5). `frameDistance` may read its hull length to frame it; nothing
else may. A MEGA-CONSTRUCT IS NOT AN EXCEPTION.
WHY: real extent in the clearance maths makes camera framing depend on zoom — F4's bug class — and
would push moons off their orbits around a station.
AND THE MEGA REASON, MEASURED 2026-08-28 (G53 phase 2), because `physicalRadiusAu`'s own comment
gives a reason a ringworld falsifies - it says a construct is zero because "its true size (tens of
metres) is below anything a system-scale extent can carry", and a ringworld is 2 AU across. The rule
survives for a BETTER reason: a body's radius reaches BEYOND its orbital position, but a ring, shell
or swarm is CENTRED ON ITS HOST - its orbit IS its radius - so the position term already carries its
whole reach and adding the radius DOUBLE COUNTS. Measured, lone star + 1 AU ringworld: rMax is 1 AU
and correct; "give it a real extent" yields 2.005 AU, and since `trueScaleFactor` is
`gridRadius / rMax`, EVERY object in that system would then draw at 0.499x. The design's phase 2
asked for exactly that change; it is wrong, and `systemExtent.spec.ts` now guards it.
ALSO MEASURED so phase 2 is not re-attempted: the span map ALREADY carries mega scale (a 1 AU
ringworld draws 1.315 scene units against Sol's 0.424 - ordered, R9 intact); and `frameDistance`
passing a construct's FULL length where the solver documents a HALF-extent is DELIBERATE and
reasoned at the code (a half-length close-up "read as zoomed in too much"), not a bug to tidy.
BLAST: any new use of `shipLen`. Any "make constructs act like bodies" change. PHASE 5'S HYBRID FLIP
CHANGES THIS: a mega that becomes `kind: 'body'` starts answering `physicalRadiusAu` on the BODY
branch and so contributes its radius - which for a centred ring is the double count above. Decide
what a CENTRED body's extent means before the kind changes, or every system holding a ringworld
silently reframes.

### RENDER-S3 Nozzles live in the model's own space, orientation applies at view time
BUCKET: ARCHITECTURE - store an authored placement in the frame that CANNOT be edited, and apply the
editable transform at read time. Orientation is editable for ever; the placement was made once.
WHERE: `ModelRef.nozzles` (`types.ts`), `modelViewer.setNozzles` / `setOrient`
RULE: authored drive positions are stored BEFORE `orient` is applied, and the plume rig hangs off
the same group the orientation fix rotates. Storing them post-orientation strands every drive the
moment the GM re-aligns the hull.
WHY: orientation is editable forever; the placement was made once.
BLAST: baking orient into the stored binary; moving the plume group out of `orientGroup`.

### RENDER-S4 Camera near-plane must follow the framed object all the way down
BUCKET: PLATFORM (3D pipeline: near plane and depth range) - the floor must suit the SMALLEST
framable thing, and below roughly 1e-4 the depth range collapses (see RENDER-S20).
WHERE: `src/lib/holo/scene.ts` (near-plane block in the render loop)
RULE: `near` tracks the camera-target distance with a floor low enough for the SMALLEST framable
thing. A ship at true scale frames at ~1e-9 scene units; the floor is 1e-11.
WHY: the floor was 1e-8 — written when the smallest framable thing was a body (~1e-7) — so focusing
a construct at true scale put the whole scene inside the near plane and the view went black.
BLAST: anything that can be framed smaller than a body (debris, a docked shuttle).

### RENDER-S5 An interface-declared method is not an implemented one
BUCKET: PLATFORM (TypeScript - unenforced) - SUSPECT, mechanism corrected below: the return IS
annotated and every member IS required, so the hole is not structural typing. The observed fault
stands.
WHERE: `modelViewer.ts` return object; guarded by `modelViewer.spec.ts` ("createModelViewer surface")
RULE: a method dropped from the viewer's returned object literal reaches the call site and fails
there, at runtime, with nothing upstream complaining.
SUSPECT 2026-08-28 (the carry-forward sort) — THE MECHANISM AS ORIGINALLY WRITTEN IS WRONG. It said
the loss "still type-checks against the interface". Checked at v3.0.149: `createModelViewer` IS
annotated `: ModelViewer` (`modelViewer.ts:379`) and every member of that interface is REQUIRED (no
`?`), so a dropped method is a genuine type error. What is true is that NOTHING RUNS THE TYPECHECKER —
`npm run build` is Vite and strips types, and `npm run check` is the only thing that would see it,
against the ~1357-error baseline RENDER-S7 records. So the hole is the TOOLCHAIN, not the type system,
and it closes the day that baseline is cleared. The observed fault and the surface test are unaffected.
WHY: a refactor replaced the span between two methods and silently deleted `setOrient` — Pitch/Yaw/
Roll died with "setOrient is not a function" and nothing else complained. The surface test now
asserts every declared method exists (mutation-checked: remove it again and the test fails).
BLAST: any range-based edit of that return object. Add new methods to the required list.

### RENDER-S25 EVERY FACTOR IN A FINAL PIXEL GETS EXACTLY ONE CHANNEL — MATERIAL OR VERTEX, NEVER BOTH
BUCKET: ARCHITECTURE + PLATFORM (three.js multiplies material by vertex attribute) - durable:
EXACTLY ONE WRITER PER CHANNEL (PHY-11's two-writers fault, one layer down), and COMPUTE WHAT A
CONTROL ACTUALLY DOES AT THE REPORTED SETTING before fixing anything in its code path.
WHERE: `map/gridGeometry.ts` (`buildLattice`, pinned in `gridGeometry.spec.ts`), bound by
`starmap/starmapScene.ts:addLattice` and `holo/scene.ts:addGridEdges`. Reported by the owner as "turn
falloff up at all and all the lines go super dim".
RULE: three.js multiplies the material by the vertex attribute — `diffuseColor *= vColor` in
`color_fragment`, colour AND alpha. So a grid material that uses vertex colours carries WHITE and the
attribute carries the colour; a per-frame updater may own `opacity` and then nothing else may write
it. Two writers to one channel is not a style difference, it is a multiplication nobody asked for.
WHY: TWO faults, one shape, and the SECOND is the one the owner saw — worth stating because the first
one was found, fixed, shipped and did not touch the symptom.
  (1) OPACITY. The builder wrote `cols[..] = a * mat.opacity` then set `mat.opacity = 1`, a consistent
  pair for exactly ONE frame: `updateGridLevels` reassigns that opacity every frame to crossfade the
  two lattice levels, so the level landed twice and the grid rendered at its square (0.42 to 0.18).
  Real, but it lives only on the metric lattice — the owner's grid was POLAR, where there is no
  crossfade and `updateGridLevels` returns immediately.
  (2) COLOUR. The material carried `base * 0.4` and the vertex attribute carried the SAME value, so
  the colour squared to 0.16 and the whole grid dropped to a sixth of its intensity. That is the
  reported fault. The starmap never had it because its grid materials specify no `color` at all.
BLAST: WHAT MADE THIS EXPENSIVE WAS BELIEVING THE DIAL. The symptom arrived attached to "Grid
falloff", the fade is the falloff's whole job, and there was a genuine bug in the falloff branch — so
the first pass fixed that and reported it. The arithmetic that would have killed the story in one
line was never run: `gridFadeWindow(0.1, 12)` starts at 17.58 on a grid of radius 12, so AT THE
SETTING IN THE SCREENSHOT NOTHING FADES AT ALL. A dial can be the trigger without being the cause —
it gates the branch, and the fault is anything else that branch also switches on. COMPUTE WHAT THE
CONTROL ACTUALLY DOES AT THE REPORTED SETTING BEFORE FIXING ANYTHING IN ITS CODE PATH; it is the same
lesson RENDER-S24 records one level down, where the obvious suspect also cost the first pass.
Corollary, and the reason the fix was a rewrite rather than a patch: the two grids already shared
their CONSTANTS (S24) and still looked different, because they emitted the geometry separately and
one of them emitted it wrongly. Sharing the numbers under two emitters buys nothing.

### RENDER-S27 A STARMAP GLYPH IS A SCREEN QUANTITY — its size AND its members' spread — never a world constant
BUCKET: ARCHITECTURE + PLATFORM (perspective projection) - durable: a MARK on a map is a SCREEN
quantity, converted to world units per frame. Platform: the conversion uses camera-space DEPTH,
because distance exceeds depth by 1/cos(off-axis angle).
WHERE: `starmap/starGlyphLaw.ts` (`clusterLayout`, `clusterHalfExtent`, `bandScale`, pinned in
`starGlyphLaw.spec.ts`), bound by `starmap/starmapScene.ts:updateStars` (per frame: group scale =
GLYPH_PX * worldPerPx(camera-space DEPTH), offsets along the camera's right/up) and by
`components/Starmap.svelte` (r and offsets times `labelK` = 1/zoom). Reported as C17; the same fault as
C15 on the holo's vertex dots and F2/F3 before it.
RULE: anything that is a MARK on a map — a star glyph, a multiple's cluster, a badge's clearance —
is sized and spread in PIXELS and converted to world units per frame at the thing's own depth. Never
`R = 0.22` scene units, never `r={5}` inside the `scale(zoom)` group. The conversion uses the point's
camera-space z (`applyMatrix4(camera.matrixWorldInverse).z`), NOT its Euclidean distance: distance
exceeds depth by 1/cos(off-axis angle), 15% in the corners at fov 45 and far more on a star the camera
is not looking at — measured as a triple 2.4x its proper spread before the depth was the depth.
WHY: the 3D starmap drew every star as a sprite 0.22 scene units across with members at `dx * 0.22`,
so zooming in made each star light-years wide and spread Alpha Centauri's three stars as far apart as
Sol is from them (owner screenshot, 2026-08-19) — and the whole-map view could never get dense,
because the glyph was tuned for one framing. The GM 2D map had the identical fault in SVG. Two world
constants, two surfaces, one law now: the 3D and 2D cluster spreads are 21.6 x 19.8 px and 12 x 11
viewBox-px at EVERY zoom (verified at three camera depths and six SVG zooms).
BLAST: the label clearance is a pixel figure too now (`placed.glyphPx`), so the per-frame
world-radius-over-distance conversion in `updateLabels` is gone — do not put it back. The black
hole's schematic glyph is the one member whose size the GM scaler never moves (`fixed` in
`clusterLayout`): its horizon, ring and blaze need their pixels to read as a hole at all.

### RENDER-S28 A STAR'S DECORATIONS ARE TAGS, AND THE LOOK IS BUILT ONCE
BUCKET: ARCHITECTURE - the house rule (physics -> tags -> visuals) in one entry: a renderer draws a
jet because the body CARRIES the tag, and may not test a class, a field or a threshold of its own.
The lever is the derivation.
WHERE: `holo/bodyFeatures.ts:buildStarLook` / `updateStarLook` (corona + flares + jet + shed shell),
called by `holo/scene.ts` (radius = the photosphere's scene radius) and `starmap/starmapScene.ts`
(unit radius, rescaled per frame — RENDER-S27). The tags: `physics/stellarOutflows.ts`
(`stellar/jets`, `stellar/shedding`) and `physics/stellarActivity.ts` (`stellar/activity`), emitted
in `SystemProcessor`'s star pass, read through `starmap/systemStars.ts:visualStarOf` by BOTH maps.
RULE: a renderer draws a jet, a flare or a shell because the body CARRIES the tag, and for no other
reason. It may not test a class, a field or a threshold of its own; the lever is the derivation (the
feed, the field, L R / M) and the Tags panel lists what is drawn. One builder for the look, sized by
an argument — the holo does not pass `jets`/`shedding` (its own star look was out of G26's scope), the
starmap does; neither holds a second copy of the corona.
WHY: the architecture rule (physics -> tags -> visuals) has no enforcement beyond discipline, and
"which star gets a jet" is exactly the kind of decision that ends up in a renderer's `if (isNS)` and
then differs between two maps. Deriving it from compactness + field + feed needs no class branch at
all — a quiescent hole and a magnetic white dwarf fall below the gate on their own numbers.
BLAST: `star/` is NOT a usable tag prefix — `isLegacyTag` strips it as a V1 class-stored-as-a-tag,
which is why these live under `stellar/` (the brief sketched `star/jets`; that name would have been
silently deleted on load). `stellar/` is in `importFixup.DERIVED_TAG_PREFIXES` (B82's rule) so a save
does not fossilise them. The gallery (`holo/galleryScene.ts`) still holds its OWN corona at
`R * (3.2 + 3a)` with its own breath — a deliberate tuning, recorded as a duplication finding in the
G26 row, not unified here.

### RENDER-S29 A LOCK OWNS THE ORIENTATION, AND THE TILT ONLY CHOOSES THE LOCKED POINT
BUCKET: DOMAIN - tidal locking means ONE FIXED SURFACE POINT faces the host; at tilt e that point
sits at latitude -e, and at e~90 it IS the pole. The same tides that despin also erode obliquity, so
a despun body cannot keep a formation tilt.
WHERE: `holo/scene.ts:faceParent` (spin(world-up) COMPOSED ONTO tilt — spin*tilt, never
tilt*spin); `physics/axialTilt.ts:inferAxialTilt` (`despun` collapses the draw to a <=5 deg
Cassini residual); `rendering/planetTexture.ts:paintLockedPointRamp` (the eye and the molten
glow paint at the locked point, latitude = MINUS the tilt, by ANGULAR distance).
RULE: "tidally locked" means ONE FIXED SURFACE POINT faces the host forever; at tilt e that
point sits at latitude -e off the sheet-centre meridian, and at e~90 it IS the pole (a pole can
be locked — the bulge is fixed, a true equilibrium). Orientation = yaw about the ORBIT NORMAL
tracking the host azimuth, composed onto the tilt: smooth and flip-free at every tilt. And a
body the engine DESPUN cannot keep a formation tilt: the same tides erode obliquity (Io 0.002,
Mercury 0.03 deg), so the derived draw is a small Rayleigh, never the two-population roll, and
never `spin/tipped`. Authored tilts stand (the mantra) and render as an honest pole-lock.
WHY: three coherent readings existed and two shipped wrong: aiming the meridian by projecting
the host into the equatorial plane DEGENERATES near 90 (the projection is a constant that flips
sign — the owner watched an eyeball sit motionless and snap 180 every half orbit), and spinning
about the TILTED pole rolls the painted ice through the sunrise (no static texture survives a
migrating substellar point).
BLAST: every tidally locked body's orientation, the derived tilt (and its seasonal temperature
terms) of every despun tilt-less body on every route (generation, import fixup), the eyeball and
molten emissive textures. Sol fixture unmoved — every Solar body carries a measured tilt.

### RENDER-S26 A RING DRAWN AS A `LineLoop` CAN CARRY NOTHING PER-EDGE
BUCKET: PLATFORM (GPU primitive topology) - a LineLoop is a vertex ring with NO PAIR STRUCTURE, so
anything per-edge has nowhere to attach and silently does not happen.
WHERE: `map/gridGeometry.ts:ringEdges`, bound by both scenes' polar grids.
RULE: build a ring as EDGES unless you are certain nothing will ever hang off its segments. A
`LineLoop` is a vertex ring with no pair structure, so any per-edge decoration — a curtain, a ribbon,
a per-segment cull — has nowhere to attach and silently does not happen.
WHY: "Grid depth" on the system map reached the 24 radial spokes and none of the 6 rings, because the
spokes were `LineSegments` and the rings were loops. The GM saw a glow where the spokes converge and
nothing anywhere else, and reported the dial as doing nothing. The starmap had always built its rings
as edges, which is the whole of why the same dial worked there.
BLAST: the spokes deliberately get NO curtain on either view now — 24 curtains meeting at the origin
is a solid cone, not a depth cue, and that cone was the "glow at the centre". Any future grid
primitive gets the same question asked of it before it is drawn as a loop.

### RENDER-S24 A shared LOOK needs a shared CONSTANT, or the copies diverge into a bug
BUCKET: ARCHITECTURE - two surfaces offering the SAME control bind one module. Bind them
PRE-EMPTIVELY, while there is nothing to reconcile and no bug to report - that is the cheapest
moment there will ever be.
WHERE: `src/lib/map/gridFade.ts` (`gridFadeWindow` / `gridFadeAlpha`, pinned in `gridFade.spec.ts`),
bound by `holo/scene.ts:addGridLines` and `starmap/starmapScene.ts:fadeWindow`. Reported as C14.
The DEPTH curtain joined it later (`skirtDepth` / `SKIRT_DEPTH_RATIO` / `SKIRT_TOP_ALPHA`, pinned in
`gridSkirt.spec.ts`, bound by `scene.ts:addGridSkirt` and `starmapScene.ts:addLattice`) — PRE-
EMPTIVELY, while the starmap still had the only copy and the system map had no dial at all. That is
the cheapest moment to bind two surfaces: there is nothing to reconcile yet and no bug to report.
RULE: when two surfaces offer the SAME control, the numbers behind it live in one module and both
bind it. A dial that reads identically in two preset editors and computes differently in two
renderers is not a difference, it is a defect waiting to be reported.
WHY: the grid's edge fade existed twice. On the starmap it faded; on the system map the same dial
DELETED the grid. Measured on a real system (rMax 30 AU, the shipped 0.65 compression, the six
`niceSeries` rings): at three-quarter dial the holo's outer rings sat at alpha 0.07/0.20/0.33 with
the rim at 0.07, and at full dial FOUR OF SIX RINGS AND THE RIM WERE EXACTLY ZERO, while the
starmap's window held the rim at 0.52 over the same range. Not a typo - a window calibrated for the
wrong extent. `compressRadius` maps the outermost body to EXACTLY `gridRadius`, so a system map's
content reaches the rim, and the holo's window had finished fading by 0.7 R, i.e. INSIDE the
content. The starmap's constants already started beyond the field, which is why only one view broke.
BLAST: THE OBVIOUS SUSPECT WAS WRONG AND COST THE FIRST PASS. The floating origin makes "is this
coordinate star-relative?" the natural first question, and the answer here was yes - the rings are
built by `ringPoints(compressScalar(au))` about the origin and `abs[]` is never rebased, exactly as
its comment claims; the materials are `transparent: true` and per-vertex alpha does apply. Both were
verified before the maths was touched. When a fade "deletes", COMPUTE THE ALPHA AT THE RADII THE
CONTENT ACTUALLY OCCUPIES before reaching for a coordinate-space explanation - it is six lines of
arithmetic and it names the fault outright. Also: a per-vertex fade on a full-width line judges the
whole line by its endpoints, which is why the plate grid segments itself when the dial is on
(inbox A37) - any new grid geometry needs the same treatment or it will fade in steps.

### RENDER-S23 A working MOUSE path is no evidence at all about TOUCH
BUCKET: ARCHITECTURE + PLATFORM (browser pointer/touch) - durable: name the SET of inputs a rule
admits, in one exported place, and never spell it as a test against ONE MEMBER. Platform: a pinch
fires no wheel event.
WHERE: `viewport/cameraRig.ts:ownsDistance` (exported, pinned in `cameraRig.spec.ts`), bound by the
pointer/wheel listeners in `holo/scene.ts`. Reported as C10.
RULE: name the SET of inputs a rule admits, in one exported place, and pin it. Never spell an input
rule as a test against ONE member (`kind !== 'wheel'`) — the member is the mouse, and the set is
what has to include touch. A pinch fires NO wheel event: it arrives as two pointers, and three's
OrbitControls consumes it as a dolly (`touches.TWO` defaults to `DOLLY_PAN`), so the camera really
does move and only the rig's own bookkeeping is missing.
WHY: RENDER-S15's rule (each camera quantity comes from the input that OWNS it) was RIGHT, and its
expression silently excluded every phone and tablet for as long as the rule has existed. On a
pinch, OrbitControls dollied, `pointermove` noted the gesture as `'drag'` — the ROTATE kind — and
the next frame's reconciliation restored the previous zoom. So pinch did nothing while rotate
worked, on mobile only, and a page REFRESH appeared to fix it: nothing was broken, the camera was
being politely corrected. A user reported it as "I can't zoom in or zoom out anymore".
BLAST: **DESKTOP DEVELOPMENT NEVER EXERCISES TOUCH, AND AGENT SESSIONS CANNOT EXERCISE IT AT ALL** —
the Browser pane emulates touch points but a genuine two-finger pinch is not reliably reproducible,
and the pane often will not composite for a worker session. This is RENDER-S19's lesson in a second
family: a path nothing has ever EXERCISED has never been tested, and the test suite passing says
nothing about it. Any new input path needs a real device in the loop, planned in rather than hoped
for. Check the OTHER surfaces when touching one: the 2D orrery and both starmaps share
`input/gestures.ts` (which handles pinch properly and wires `onZoom`), the 3D starmap has no
base/offset rig at all so nothing second-guesses its dolly, and `holo/scene.ts` was the sole
casualty precisely BECAUSE it is the only surface that reconciles the camera against intent.
ALSO: nothing listened for `webglcontextlost` until this entry's commit. It was investigated here
as a cause and refuted, but the blindness was real — a dropped context freezes the last frame,
throws nothing, and reaches no instrument. It is now counted into `[sse-perf]` and the `gl`
provider. CORRECTED 2026-09-08 (C20 job 3): the listener was on the HOLO ONLY, so the other five
surfaces stayed exactly as blind as this entry describes - it now lives in `createGlRenderer`, every
surface has it, and the counters are `gl.<surface>.contextLost` / `.contextRestored` (they were
`holo.glContextLost` / `holo.glContextRestored`). RECOVERY IS NOT BUILT: rebuild on restore when a
counter proves it happens, not before.

### RENDER-S22 The scene-rebuild path is INSTRUMENTED — switch the meters on before theorising about it
BUCKET: ARCHITECTURE (instrumentation) + IMPLEMENTATION - durable, and both halves are portable: an
ALWAYS-RECORDING event ring beats an instrument you must switch on first (an intermittent fault a
refresh clears outruns it every time), and NEVER LET A METER ADD THE COST CLASS IT IS FOR. The
counter names are this code's.
WHERE: `perfTrace.ts` (`?perf=1`, `localStorage['sse-perf']='1'`, or `window.__ssePerf.enable()`);
counters registered by `holo/scene.ts` and `broadcast.ts`. Full index: `docs/dev/debug-tools.md`.
RULE: `setSystem` rebuilds the WHOLE 3D scene, and a ship in transit rewrites the snapshot ~2x/second,
so rebuild pressure is the first thing to suspect for any holo-view slowness — and it is already
measured, so **never reason about it from a screenshot or a frame rate alone.** The meters that answer
this area, and the question each one actually answers:
- `holo.setSystem.same` — rebuilds of the system ALREADY on screen. **This is the wasted work**, and
  therefore the go/no-go number for a patch-instead-of-rebuild path. `.new` is legitimate.
- `holo.setSystem.ms` — total rebuild wall time; average is `.ms / (.same + .new)`.
- `renderer.info.memory` via the `perfProvider` registry — geometries / textures / programs beside the
  JS heap. **This is the leak detector for the rebuild path**: counts that climb with `.same` mean a
  rebuild is not releasing what it replaced.
- `bc.<TYPE>.strMs` / `.bytes` / `.sent` / `.unchanged` / `.throttled` — the payload cost. Note
  `sendIfChanged` stringifies the whole payload on EVERY reactive tick to fingerprint it, sent or
  not — **and that stringify is not even the expensive half.** The CALLER has already built the
  payload by then; for `SYNC_STARMAP` that is a deep clone plus a redaction pass over the whole
  campaign, so a gate that only declines to SEND cannot save you (P3: a playing clock reached 517
  sends, 989 MB, 33 s of stringify and a 3.8 GB heap before the tab died). **Three guards now, at
  three layers, and you need to know which one you are looking at.** (1) `.throttled` counts sends
  held back by the SIZE-AWARE floor — a type whose last payload exceeded 256 KB gets a 5 s minimum
  interval instead of 500 ms, trailing-send so the latest state still lands. A rising `.throttled`
  is the guard WORKING, not a fault. (2) The GM route strips `temporal` and the per-system `time`
  block out of the player snapshot: the clock travels as `SYNC_TIME`, and a player propagates its
  own view between snapshots. (3) `bc.SYNC_STARMAP.skippedWhilePlaying` counts ticks where the
  snapshot was not BUILT at all because playback was running — that is the one that saves the
  33 s, and if it is zero while a clock plays, the reactive gate has been bypassed.
  **SENDER-SIDE ONLY.** The receive-side half is `rx.<TYPE>` (below); you need both, and confusing
  one for the other is how "the GM sends more" and "this window rebuilds more per message" — two
  different bugs with one symptom — stay indistinguishable.
- `rx.<TYPE>` — inbound messages counted on a RECEIVER (`broadcast.handleMessage`). `rx.<TYPE>.bytes`
  is opt-in via `__ssePerf.rxBytes = true`, deliberately NOT implied by `?perf=1`: sizing a payload
  means stringifying it on the receive path, which is the cost class this area is chasing.
- `holo.setSystem.by.<reason>` and the EVENT RING — see the BLAST line; this is the WHY.
- `holo.ringRefineFrame` — should be quiet unless a ring is being refined.
WHY: a live player view measured 10.4 then 2.0 fps with `holo.setSystem: 4` and `sync.starmap: 3`
inside one 5-second window (inbox P1). The owner ruled that NOT A PROBLEM YET, with the standing
position "leave behaviour alone, keep the meters good, revisit only if it is actually SEEN or in a
dedicated tuning pass". **THAT CLAUSE HAS SINCE FIRED (inbox P2, 2026-08-17): `holo.setSystem.same`
= 146 of 148 in 20 s on a live player view, 23% of wall clock rebuilding an unchanged scene, GL
counts FLAT (so not a leak — the fix is to stop the retriggering, not to fix teardown), and a hard
refresh clears it.** The standing position otherwise holds: **still do not build a same-system PATCH
path speculatively** — capture first, and let the ring name the trigger.
BLAST: **THE METERING GAP THIS ENTRY USED TO NAME IS NOW CLOSED — `setSystem` records WHY.** Every
call takes a `reason` and lands a row in the `[sse-perf]` event ring (`perfEvent` in `perfTrace.ts`).
**Dump it with `window.__ssePerf.events(60, 'holo.setSystem')`** — the ring is ALWAYS recording, which
is the point: this fault is intermittent and a refresh clears it, so an instrument you must switch on
first arrives too late every time. Three fields separate the candidate causes and none costs anything:
- `sameRef` — the incoming object is the SAME REFERENCE already held. Nothing upstream re-cloned, so
  the trigger is a RE-FIRE (a remount, or a Svelte statement invalidated by something other than
  `system`). **An upstream content gate cannot help this case** — do not reach for one before reading
  this field.
- `sameId` without `sameRef` — same system, new object: something upstream re-cloned. A gate IS the
  candidate fix here.
- `reason` — `prop` / `mount` (`HoloView.svelte`, the player path) versus `style:<dial>` (a dial
  rebuilding its own content through `rebuildContent`). **These are different bugs and the counters
  could not tell them apart**; all seven style setters are guarded by an equality check, so a
  `style:*` row in a storm means a dial is being handed an alternating value.
`window.__rebuildDebug = true` adds `hash` / `sameHash` — the only thing that can prove a re-cloned
snapshot was byte-identical — and it is OPT-IN because hashing a several-hundred-KB system at 12 Hz
is exactly the cost class being hunted. `hashMs` is printed beside it so the instrument's own cost is
visible rather than smuggled into the measurement. **Never let a meter add the cost class it is for.**

### RENDER-S21 "The orbit line vibrates" was TWO mechanisms in one line, in two ring FAMILIES
BUCKET: PLATFORM (float32 GPU composition; 60 Hz sampling) + IMPLEMENTATION - durable diagnostic:
jitter still present when TIME IS STOPPED is precision; jitter that vanishes when time stops and
scales with rate is aliasing. Ask that before reading any refinement code.
WHERE: `holo/scene.ts` - `emitOrbitRing` (A23, heliocentric) and `updateOrbitRings`' near path
(f64 composition + the dense arc, local rings); `buildLocalOrbitRing` returns the `sample(u)`
closure the latter re-samples through.
RULE: THERE ARE TWO RING FAMILIES AND THEY SHARE ALMOST NO CODE. Heliocentric rings keep a float64
ABSOLUTE master and enter A23's focus-adaptive refinement. Local rings (a moon's, a barycentre
member's) are built in the PARENT's frame from a radial spread rule and are positioned at the
parent each frame. Ask which family a report is about BEFORE reading any refinement code: three of
four fixes for this one report were aimed at A23, which the reported ring never enters.
WHY: one symptom, four rounds, two real causes.
  (1) FLOAT32 COMPOSITION (fixed v2.1.484). A local ring's vertices carry the ring's own radius,
  and the GPU composes them with the parent's translation at single precision - measured live via
  `window.__ringDebug`: `f32JitterPx` 4.75 at a true-scale ISS close-up. Random per-frame stepping.
  Fix: near rings re-emit vertex+parent in FLOAT64, rounded once, object translation zeroed - the
  floating-origin discipline this family had been left out of. The near test IS that prediction
  (switch when the step would exceed a quarter pixel), so far rings keep the cheap path.
  (2) CHORD-SAG ALIASING (fixed v2.1.486). The followed body rides the TRUE curve while the line is
  a fixed 1024-gon, so ship-to-chord distance breathes zero-max-zero once per vertex crossing
  (~5.4 s of game time for the ISS: 92 min / 1024). A smooth sweep at 1 s = 1 s; at 1 s = 1 h the
  ~670 Hz crossing sampled at 60 fps aliases into a buzz. Fix: A23's dense arc, transplanted -
  local rings HAVE a propagator, they simply never got the machinery. Same warp, same sag budget,
  same fractional centre, re-emitted per frame so the arc SLIDES with the focus.
BLAST: the two look identical by eye and are told apart by the CLOCK - random jitter is present
when time is stopped, chord-sag aliasing vanishes when time is stopped and scales with rate. Ask
that first. Do not raise `ORBIT_SAMPLES` globally (A23's own argument: the count needed grows
without bound as you zoom, and costs the whole buffer at every zoom). Do not confuse either with
"re-emit less often" - a rarer re-emit is a BIGGER step; smoothness comes from continuity
(fractional centre, per-frame slide), not from cadence. `u = i/N` must reproduce the uniform master
exactly, or a ring changes shape as it crosses the near threshold.

### RENDER-S20 A far-field sprite must be DEPTH-TESTED; `renderOrder` cannot put it behind a body
BUCKET: PLATFORM (three.js render passes) - renderOrder sorts only WITHIN a pass, so a transparent
depthTest:false backdrop paints over every body no matter how negative its order.
WHERE: `src/lib/holo/scene.ts:rebuildSkyStars` (the sky dot / spike / label materials), and
`makeGridLabel`'s `depthTest` argument.
RULE: three draws the whole TRANSPARENT pass AFTER the opaque one, and `renderOrder` only sorts
WITHIN a pass. So a transparent backdrop sprite carrying `depthTest: false` paints over every body in
the scene no matter how negative its `renderOrder`. Far-field sprites use `depthTest: true` with
`depthWrite: false` - the same pair the generic starfield has always used - which cuts them at a
body's limb per pixel and lets them not occlude each other.
WHY: G9's charted stars were built `depthTest: false, renderOrder: -1` on the belief that made them a
backdrop, and Sol's diffraction flare rendered on top of Earth. Measured both ways: a bright star
placed directly behind the framed body changes 209 px with the test off and 0 with it on; through a
composer chain, 168 and 0. Labels take the same treatment for a different reason - a name still
floating over a planet whose star is hidden behind it is labelling empty sky - which is why
`makeGridLabel` takes the flag rather than assuming: an AU scale ring on the ground plane SHOULD stay
readable through a body, and defaults to `false` for exactly that.
BLAST: anything else added to `skyGroup`; any new "always on top" overlay reaching for
`depthTest: false`; and **the near-plane floor in RENDER-S4** - `near` is `min(0.01, dist*0.02)` with
a 1e-11 floor, and below roughly 1e-4 the depth range collapses so hard that everything past a few
units quantises onto the far plane and far-field sprites stop drawing at all. The generic starfield
shares that limit, so the two fail together rather than differently, but a change to that floor
should be checked against the sky.
FILTER: the occlusion happens in the RenderPass, so it is filter-independent - `EffectComposer`'s
render target carries a depth buffer (`renderTarget1.depthBuffer === true`), and the scene renders
identically down `composer.render()` and the bare `renderer.render()` branch.

### RENDER-S19 A code path that has never RENDERED has never been tested by anyone's eyes
BUCKET: ARCHITECTURE + PLATFORM (three.js) - durable: ask what has ever EXERCISED a path on screen,
and derive a heading from something that EXISTS WHEN NOTHING MOVES (a paused clock is not the rare
case). Platform: the lookAt argument swap, per-segment vertex-colour interpolation.
WHERE: the moving-construct path in `holo/scene.ts:updateConstructs` (facing, plume, route line);
first actually rendered v2.1.477, first faults v2.1.479.
RULE: before trusting visual code, ask what has ever EXERCISED it on screen. The GM system view is
the 2D orrery and player views drew transiting ships parked, so a moving construct had never been
rendered in 3D - and the moment one was, three faults surfaced at once (facing 180 out, colour
smear, zoom crawl), none catchable by the unit tests because all were about what the eye sees.
Concrete traps found on that first render, kept here because each will read as reasonable again:
- three's `Object3D.lookAt` SWAPS its arguments for a non-camera, so a MESH's PLUS-Z points at the
  target (`_m1.lookAt(_target, _position, up)` in Object3D.js) - `lookAt(pos + delta)` puts +Z on
  the motion, which is the ModelRef nose. A v2.1.479 "fix" inverted this to `pos - delta` on the
  CAMERA convention and was wrong; verify against three's source, not against intuition.
- ORIENTATION FROM MOTION FAILS WHEN NOTHING MOVES, which is not the rare case: a player view
  between snapshot stamps, or with the GM's clock paused, has zero frame-to-frame delta, so a
  motion-derived heading never fires and the hull holds its BUILD-DEFAULT pose. That, not the
  lookAt convention and not the nose axis, was what three successive "facing is wrong" reports
  actually were. Derive a heading from something that exists when still - here the route's tangent
  at the ship's own clock (`routeStateAt`, same curve the line draws); keep motion as the fallback
  for craft with no course.
- WHICH END OF A HULL IS THE NOSE is an authoring choice no importer can detect. `noseSign` reads
  it from the GM's placed nozzles (they mark the stern; mean z-sign, so a mid-hull RCS cannot flip
  a ship whose mains are aft). No nozzles = trust nose = +Z.
- vertex colours interpolate PER SEGMENT: a sparse polyline smears a colour change across half a
  span. A hard edge needs the boundary vertex written twice, once in each colour, and the phase
  sampled at the segment MIDPOINT (windows are inclusive at both ends).
- a fixed ratio-per-notch zoom is ~400 notches across this scene's ten decades, and the empty
  stretch reads as a DEAD WHEEL, not as slowness. `wheelZoomSpeed` (cameraRig) scales the notch
  with log-depth below scene scale; keep any new zoom gesture on the same curve.
BLAST: no bundled example carries a construct with a journey, so this path still cannot appear in
any test or local preview without hand-building a transit. Changes here need the owner's eyes on a
live player view - plan the round-trip in, not as an afterthought.

### RENDER-S18 A time WINDOW is only meaningful against the clock that issued it
BUCKET: ARCHITECTURE - a published time-judged quantity carries its EPOCH and a reader must run in
the same one. Its failure signature is the durable half: POSITIONS SURVIVE A WRONG CLOCK, so the
view looks entirely healthy and only time-judged things fail - silently and totally, never
approximately.
WHERE: `routes/catalogue/+page.svelte` (seeds from the system's `epochT0`, as `SystemView` does);
readable in `__shipDebug` as `clock` / `burnWindow` / `clockInBurn`.
RULE: any surface that judges published game-clock data - a burn window, a route's start and end,
a scheduled arrival - must run a clock in the SAME epoch the publisher used. Seed it from the
system's own `epochT0`, never from `Date.now()`.
WHY: the GM opens a system at `newSystem?.epochT0 || Date.now()`; the catalogue opened at
`Date.now()` and stayed there unless the active preset happened to follow the GM's clock. On any
system whose epoch is not about now, every window the GM published missed - the drive plume never
lit on a player view, and the P3c route line would have been invisible for the same reason.
BLAST: THIS IS WHY IT READ AS A REDACTION FAULT FOR WEEKS. The data crossed, `shipBurnPlayer.spec`
proved end to end that it crossed, and the torch stayed dark - so every suspect was on the
redaction path and none of them was the fault. POSITIONS SURVIVE A WRONG CLOCK (a construct in
transit is placed by a stamped vector, RENDER-S17's neighbour) so the view looks entirely healthy;
only time-judged things fail, and they fail SILENTLY and TOTALLY rather than approximately. Any
new published-with-timestamps field inherits this. Check the epoch before you check the pipe.

### RENDER-S17 Build a fixture the way the PRODUCER builds it, not the way the type allows
BUCKET: ARCHITECTURE - a TYPE is not a claim about what a producer WRITES. Fixture the worse case; a
hand-written fixture that hands every field a real value tests a producer that does not exist.
WHERE: `constructs/shipRoute.ts` (geometry from `pathPoints`), pinned in `shipRoute.spec.ts`.
RULE: `TransitSegment` declares `startState` and `endState`, so a route built from them type-checks
and reads correctly. But `calculateFastPlan` writes literal `{ r: {x:0,y:0}, v: {x:0,y:0} }` for
accel-end, coast-start, coast-end and brake-start, filling only the first start and the final end.
Geometry comes from `pathPoints`, which is the only description always populated - and which is
also what the SHIP is placed from (`samplePlanPathAtTime`), so the line and the vessel agree by
construction rather than by coincidence.
WHY: the published route ran origin -> STAR -> STAR -> STAR -> destination, straight through the
middle of the system, and the suite was green throughout: its fixture handed every segment real
states, which the real planner never writes. That is RENDER-S8's trap in DATA form - the instrument
agreeing with the intent rather than with the input.
BLAST: a hand-written fixture is a claim about the producer, and a type is not that claim. Two
planners fill the same interface differently here (`calculateLambertPlan` writes real positions),
so "it works on my test system" can mean "it works in Economy mode". When a field is optional in
practice but required by type, fixture the WORSE case. Also: chords between such points are not the
course - the flown path is an arc, so the knots are read as a centripetal Catmull-Rom, and A23's
refinement cannot help because A23 re-samples a propagator and a player has none.

### RENDER-S16 A direction that feeds back must be UNIT, and prove it
BUCKET: ARCHITECTURE + DOMAIN (geometry) - durable: any quantity that is both PRODUCED and
RE-MEASURED needs its invariant asserted, not assumed. A harmless expression becomes dangerous the
moment its result enters a loop.
WHERE: `viewport/shotSolver.ts:headingDirection` (normalised); pinned in `shotSolver.spec.ts`.
RULE: `UP*cos(t) + outward*sin(t)` is a unit vector ONLY when the two are orthogonal. In general its
length is `sqrt(1 + outward.y * sin(2t))`, so any subject off the plane yields a vector that is not
1. Normalise anything that is used as a DIRECTION, especially where it round-trips.
WHY: the base+offset camera (RENDER-S12) places the camera at `|heading| * dist` and then reads the
distance back as the zoom, so every frame multiplied the zoom by `|heading|`. Measured: Jupiter sits
just below the plane, |heading| = 0.993, and the view crept inward 0.72% per frame to the
min-distance clamp; the ISS on a host-relative heading gave |heading| = 1.28 and ran away outward -
1.25e-9, 8.8e-8, 6.2e-6, 0.031, 7.9 - to the max in under a second. ONE fault, opposite signs, which
is why it presented as two unrelated bugs and appeared to track the clock (the geometry moves as
bodies orbit).
BLAST: it hid for days because the old code used the same non-unit expression HARMLESSLY - it built
a position directly and never fed the result back. The danger appeared only when a value became part
of a loop. Any quantity that is both produced and re-measured needs its invariant asserted, not
assumed: the test here checks |heading| == 1 across tilts, policies and off-plane subjects, and also
asserts |heading|^600 == 1 so the REASON (ten seconds of compounding at 60fps) is guarded, not just
the value.

### RENDER-S15 Take each camera quantity from the input that OWNS it, not from the camera
BUCKET: ARCHITECTURE - take each quantity from the input that OWNS it. Infer it from shared state
instead and every other writer of that state becomes indistinguishable from the user.
WHERE: `holo/scene.ts:driveFocus` - rotation is derived from any drag, ZOOM only from the wheel.
RULE: a drag rotates; only the wheel changes distance. Never infer a quantity from the camera when
a specific input owns it, because then ANY other writer of the camera becomes indistinguishable
from the user for that quantity.
WHY: the rig read the whole offset - rotation AND distance - back out of the camera. Measured in the
field with `__camDebug`: while dragging, camera-to-target distance decayed a constant ~0.72% PER
FRAME (6.51e-4, 6.47e-4, 6.42e-4 ... 2.33e-4) and the derived zoom rode it down to the min-distance
clamp, so turning the view slowly zoomed in and a wheel-out was hauled back before the gesture
finished ("something fighting me to maintain the view"). The creep's own source was never found -
and did not need to be, which is the point: three separate writers had already broken the "only the
user moves the camera" assumption (a floating-origin rebase, an unfound writer, this creep), so the
fix is to stop that assumption carrying the distance at all.
BLAST: `targetDrift` in `__camDebug` disproved the obvious theory here (it read ~1e-20, so the
rotation centre was NOT the problem) - check it before blaming the centre again. If a future gesture
needs to change distance, give it its own input kind rather than widening what the camera is trusted
for.

### RENDER-S14 A heading policy needs the FULL sphere, or it can be handed an impossible shot
BUCKET: ARCHITECTURE + PLATFORM (OrbitControls damping; the pole singularity) - durable: clamp only
what the VIEW KIND requires, never what the geometry might need; A LIMIT SET IN TWO PLACES IS A
LIMIT YOU HAVE NOT CHANGED; and make an unsatisfiable policy SAY so.
WHERE: `holo/scene.ts:applyPolarLimits` (3D: epsilon off each pole; a flat map stays pinned).
RULE: any camera policy that derives a heading from REAL POSITIONS - host-relative framing, a
route, a surface construct - can legitimately ask for a direction below the plane. The controls must
be able to hold it. Clamp only what the VIEW KIND requires (a flat map is overhead by definition),
never what the geometry might need.
WHY: `maxPolarAngle` was `PI * 0.49`, so the camera could not go below the ecliptic at all - half of
every system was unreachable. Once the shot became host-aware (R2) that stopped being a limitation
and became a FAULT: for a moon or station on the underside of its world the wanted heading points
downward, the controls refused to hold it, and the framing never settled - which reads as the
autoframing "breaking" rather than as a clamp, because nothing reports it.
BLAST: A LIMIT SET IN TWO PLACES IS A LIMIT YOU HAVE NOT CHANGED. These are written at controls
construction AND in `applyPolarLimits`, which only runs on a framing change - so a view nobody
re-frames keeps whatever the constructor said. The first attempt at this fix edited only the
function and appeared to do nothing. Grep for every writer of a controls limit before believing an
edit landed.
ALSO: user input has a TAIL. OrbitControls damps a wheel or drag over many frames, so anything
gated on "the user acted THIS frame" catches the first damped step and overwrites the rest - the
wheel then moves erratically, and can go the same way whichever direction it is turned, because the
surviving fragment is whatever one frame held. Trust the camera for a window (~500 ms) after input,
not for a frame.
BLAST: epsilon off each pole, not zero - at exactly 0 or PI the up vector is parallel to the view
direction, the azimuth is undefined and OrbitControls resolves it by spinning. If a future policy
still cannot be satisfied, make it SAY so (`hostWouldOcclude` is the pattern) rather than letting
the camera chase a shot it can never reach.

### RENDER-S13 Every construct has an EXTENT, and anything self-drawn must be self-LIT
BUCKET: ARCHITECTURE + DOMAIN - architecture: the camera and the geometry take their extent from ONE
authored number, so they cannot disagree. Domain: a scene whose only real light is its star has no
fill, so anything self-drawn must be EMISSIVE or it draws black on black.
WHERE: `holo/scene.ts:attachHullVolume` (the ellipsoid stand-in), consumed by `frameDistance` and
`focusBody`'s min-zoom via `shipLen`.
RULE: a construct with no 3D model still gets a rendered hull - an ellipsoid at its authored
`dimensionsM`, normalised to a UNIT long axis (RENDER-S9's contract) and assigned to `shipModel` so
it inherits the pixel LOD, framing, min-zoom and drive plumes already built for real hulls. Its
material must be EMISSIVE, in the construct's `icon_color`.
WHY: a screen-fixed glyph is identical at every distance, so the close-up rung showed nothing; and
with no extent at all the solver fell through to `sizelessHalfExtent` (0.35 scene units, a number
with no physical meaning), so selecting one gave an arbitrary shot. Giving it an extent from the
same authored number the shape uses fixed BOTH at once - the camera and the geometry cannot
disagree. The emissive part is not cosmetic: THE SCENE'S ONLY REAL LIGHT IS ITS STAR, so a lit
material draws black-on-black in shadow or far out. The sprite it replaced never had that problem
because a sprite is unlit - any future self-drawn marker geometry inherits the same trap.
BLAST: a SURFACE construct is the exception and must NOT be framed to its own extent - its hull is
suppressed entirely (`showModel` under `surfaceLock`) and its own size would fly the camera inside
the planet. It frames its HOST along the line host->construct, so it sits centred on the disc.
Adding any new construct-visual goes through this function, not a sixth branch; and glyphs come
from `constructIcon.ts` (A34's one vocabulary), never a private copy.

### RENDER-S12 The camera is a BASE the system writes plus an OFFSET only the user writes
BUCKET: ARCHITECTURE - base + offset makes four fault classes IMPOSSIBLE rather than merely fixed,
which is the shape to copy. There is no third category of camera writer: a thing either proposes a
BASE or it is user input and writes the OFFSET.
WHERE: `src/lib/viewport/cameraRig.ts` (+ `cameraRig.spec.ts`), `shotSolver.ts` (+ its spec).
Phase P2 of `docs/dev/camera-framing-redesign.md`.
RULE: base = the shot the solver wants, RECOMPUTED EVERY FRAME from live positions. offset = what
the user did (a rotation and a distance RATIO), identity until they touch it. Rendered camera =
compose(base, offset); `deriveOffset` reads their manipulation back each frame before the base is
recomputed. Only an explicit re-frame resets the offset. Any transition is COSMETIC (`blendToward`)
and cannot change the destination.
WHY: six separate mechanisms used to sit between "here is where the camera goes" and the camera
going there, and by eye every one produced the same symptom - wrong size, wrong place. Four of them
become impossible here rather than merely fixed: a moving subject cannot outrun the shot (the base
IS its position), a scene rebuild cannot disturb it (a rebuild is just a new base), a blend cannot
strand the camera (interrupt it and the next frame still converges), and a policy floor cannot be
expressed independently of the subject (zoom is a ratio of the framed distance).
TESTS - what each is FOR, because they are regression tests for specific reported faults, not
coverage: `cameraRig.spec.ts` has one test per fault from section 1 of the design, each written to
fail against the OLD behaviour - a subject moving a million times its own framing distance per
frame; 50 consecutive base replacements; a blend from 1e10x out in both directions, with dropped
frames; a true-scale hull reachable through the zoom clamp. `shotSolver.spec.ts` holds the P1
equivalence column (old closure verbatim) plus R3 scale-blindness and R1's fill fraction.
SEE IT: `/scale-reference` renders the size law's whole table (RENDER-S11). `window.__camDebug`
prints the live shot, chosen ladder level, actual distance and whether the drive is armed;
`window.__shipDebug` prints intent AND measured size (read `ratio` - see RENDER-S8's caveat).
BLAST: do not add a second writer of the camera. If something needs to move the view, it either
proposes a BASE (a policy/solver input) or it is user input and writes the OFFSET - there is no
third category, and inventing one is how the six mechanisms happened. Also: a test tolerance here
must be relative to the shot's own scale, never an absolute epsilon - composing a 1e-9 offset onto
a target at 0.1 loses absolute precision to cancellation (the thing the floating origin exists to
prevent).

### RENDER-S11 The size law is one tested module; the scene binds it, never restates it
BUCKET: ARCHITECTURE - one pure law, an EXPLICIT context, no ambient state: a caller that cannot
pass the context is a caller about to disagree about scale. And a floor in WORLD units is the thing
true scale exists to avoid - legibility belongs to the screen.
WHERE: `src/lib/rendering/scaleLaw.ts` (pure) + `scaleLaw.spec.ts`; bound in `holo/scene.ts`
(`scaleCtx()`, `bodyRadiusScene`, `starRadiusScene`, `shipLenScene`, `markerScale`, `bodyRadius`).
RULE: how big anything draws is decided ONLY in scaleLaw.ts, from an explicit
`{bodySize, rMax, gridRadius}` context. The scene supplies the live dial and calls it. Do not
reintroduce sizing arithmetic in scene.ts, and do not read ambient dial state inside the law - a
caller that cannot pass the context is a caller that is about to disagree about scale.
WHY: the law was four closures inside `createHoloScene`: unreachable from outside, untestable, and
already drifted (the construct readable band 0.14-0.7 OVERLAPS the body band, so a 46 m frigate
out-draws a small moon at the readable end - the ordering inversion the redesign's R9 kills in P4).
Scale faults are invisible without measurement (RENDER-S8), so an untestable law is one nobody can
check.
TESTS, and what each is for: `scaleLaw.spec.ts` holds the OLD closure bodies verbatim beside the
new functions and demands EXACT equality across every dial stop x 4 system extents x real object
sizes - that is the P1 extraction guard, and it is what makes "no behaviour change" a fact rather
than a claim. It also carries `describe.skip('R9 ordering')`, the P4 acceptance test, written
before the work: a physically larger object must never render smaller, and a moon-sized construct
may read moon-sized (no construct cap - the owner's "you could construct a death star"). It is
skipped because today's law FAILS it on purpose. P4 turns it on; if you are changing the law and
it still fails, you are not done.
SEE IT: `/scale-reference` renders the canonical object set (star..46 m ship) at every dial stop
and four system widths, through the REAL law, and flags every ordering violation. Use it before and
after any change to the law - it is the "did the look move?" check that a diff cannot give you.
BLAST: changing a readable band moves saved presets' mid-dial looks (RENDER-S6). Delete the legacy
column in the same commit that changes the law, or it will fight you. TWO FLOORS ARE ONE TOO MANY:
bodies floor at 1e-7 scene units and constructs at 1e-10, so at TRUE scale a 10 km moonlet
(floored, 2.0e-7) out-draws a 22 km station (unfloored, 5.9e-8) - an inversion the dial cannot fix,
found by /scale-reference on its first render. A floor in SCENE units is the thing true scale
exists to avoid; legibility belongs to the screen-space pixel floor. Design:
`docs/dev/camera-framing-redesign.md` (S1/S2/S2b, phases P1/P4).

### RENDER-S10 Camera framing eases in LOG distance, and must travel with its target
BUCKET: ARCHITECTURE + PLATFORM (floating point over ten decades) - durable: close a constant
PROPORTION per frame, carry the shot by the target's own motion, and make arrival a RATIO test. At
1e-9 units every absolute epsilon is either unreachable or instantly true.
WHERE: `src/lib/holo/scene.ts:driveFocus` (`easeDistance`, `framedClose`, `_prevDesired`);
`window.__camDebug = true` prints the shot, the chosen ladder level and the live distance.
RULE: this scene spans ten orders of magnitude between a whole-system shot (~20 units) and a
true-scale hull (~1e-9). Any approach must close a constant PROPORTION per frame, never a fixed
fraction of an absolute gap, and must first carry the shot by the target's own motion.
WHY: a linear lerp from 20 units was still millions of times too far after its 48 frames, so the
drive never arrived. Three separate reports were that one arithmetic: "framed too far out" (it
stopped mid-flight), "it wrests the camera away as I pan" (the drive stayed armed and re-placed the
camera every frame - only the WHEEL escaped, because that sets userZoomOverride), and "it snaps
back when time moves". Separately the ease flew through ABSOLUTE space, so a small fast mover
outran it: measured, it closed to 1.3e-4 and found the target 6.5e-4 away on the next frame,
repeatedly - which is why a station in low orbit could only be viewed with the clock paused.
Measured after: settled distance 1.5e-3 -> 1.9e-8 scene units, hull 0.0002 px -> ~19 px.
BLAST: measure the ease against the BODY, not `controls.target` - the target lerps in at 18% a
frame and at close-up scales one of its steps dwarfs the camera's whole remaining distance, so the
two fight and the shot crawls. Arrival must be a RATIO test: at 1e-9 units every absolute epsilon
is either unreachable or instantly true, and an approach from below must not count as arrived.
Also: any framing input that keys off an ASYNC-loaded asset is a race - `frameDistance` and the
min-zoom both keyed off `shipModel`, so the same click gave a close-up or a system-wide shot
depending on whether the download had landed. Derive from the authored data, which is there at
once.

### RENDER-S9 A "normalised" model group is only normalised until someone sets its scale
BUCKET: ARCHITECTURE - a builder that normalises parks that scale on a CHILD and hands back an
identity wrapper. TEST THE CONTRACT THE CALLER RELIES ON, not the one the builder advertises - the
old test stayed green because it measured the one thing no real caller does.
WHERE: `src/lib/constructs/modelViewer.ts:buildDisplayModel` (returns an OUTER group whose own
transform is the caller's); consumed by `holo/scene.ts:attachShipModel` and the portrait viewer.
Guarded by `modelViewer.spec.ts` ("leaves its own transform free for the caller").
RULE: a builder that normalises geometry must park that scale on a CHILD and hand back a wrapper
with an identity transform. Every caller's natural move is `obj.scale.setScalar(wanted)`, which
overwrites - not composes with - a scale sitting on the returned object itself.
WHY: `buildDisplayModel` returned the normalised group directly when the ModelRef carried no
`orient`, and `scene.ts` then did `g.scale.setScalar(sceneLen)`, throwing the normalisation away
and drawing the hull at `native x sceneLen`. The bundled ISS normalises by 0.039, so it drew 25.6x
oversize - a 109 m station a fifth of an AU long. The factor is the model FILE's native size, so
each model was wrong by its own amount and in either direction, and a model WITH an orient took a
wrapper path and was correct: it presented as "sometimes too close, sometimes too far, erratic"
rather than as a plain constant error, which is what made it hard to name.
BLAST: the existing "normalises to a unit long axis" test stayed green through all of it, because
it measures the returned object WITHOUT setting a scale on it - the one thing every real caller
does. Test the contract the caller relies on, not the one the builder advertises. The portrait
viewer hid it too: it measures whatever it is handed and frames to that, so a 25x hull just gets
framed 25x further away and looks perfect - the only surface a human had ever checked.

### RENDER-S8 A ship's drawn size cannot be judged from a screenshot - measure it, and measure the OBJECT
BUCKET: ARCHITECTURE (instrumentation) + IMPLEMENTATION - durable: an instrument that reports what
the code INTENDS is not a measurement of what it DID. This one reconciled to five figures against a
picture that was plainly wrong, so 'measure, do not judge from a screenshot' produced a confident
wrong answer and closed the investigation.
WHERE: `src/lib/holo/scene.ts:updateConstructs` (`window.__shipDebug = true` logs the numbers)
RULE: the drawn size is `max(trueLength, minPx * f * cameraDistance)` - it depends on the
body-size dial, the camera distance AND the viewport height together. A hull that looks "AU
across" may be a correct 7 px on a screen you are not looking at, and one that looks right may
be wrong. Turn the hook on and read `onScreenPx` before changing anything.
CAVEAT, paid for the hard way: `drawn`/`onScreenPx` are only what the code INTENDS. Read
`measured`/`measuredPx` (the hull's real world extent) and check `ratio` is near 1. The hook once
reported a serene 7 px while the hull was really 204 px across, and its arithmetic reconciled to
five figures against a picture of a station spanning a fifth of an AU - so "measure, don't judge
from a screenshot" produced a CONFIDENT WRONG ANSWER and closed the investigation. A `ratio` well
off 1 means the fault is upstream of this maths (see RENDER-S9), not in the floor. `measured` is
an axis-aligned box around a hull that turns with its heading, so ~1.0-1.7 is healthy.
WHY: this was misdiagnosed four times from screenshots - visibility rules, LOD thresholds and
camera framing were all "fixed" while innocent. The one real fault (a division landing on the
divide-by-zero guard at true scale) was found in seconds once the numbers were printed.
BLAST: any change to the floor, the dial, or the framing. Note the floor RELEASES while the
camera frames that ship (otherwise zoom cannot change the apparent size at all).

### RENDER-S7 Never swallow an exception on the path that decides whether a thing renders
BUCKET: ARCHITECTURE - never swallow an exception on the path that decides whether a thing RENDERS:
the fallback is correct behaviour, so a silent failure is indistinguishable from a design decision
by looking at the screen.
WHERE: `src/lib/holo/scene.ts` (`attachShipModel`, `loadShipModel`) - both now `console.warn`
RULE: a try/catch around model building MUST report. The fallback (the glyph) is correct
behaviour, so a silent failure looks exactly like a design decision and cannot be distinguished
from one by looking at the screen.
WHY: `applyExhaustColour` was left reading the OLD single-rig shape (`fx.cone`) after `ShipFx`
became `{ rigs }`. It threw `undefined.material` for EVERY construct with a model, inside a
silent catch - so ships showed their icon everywhere, in every view, and three rounds of
diagnosis went into visibility rules, LOD thresholds and framing that were all innocent.
BLAST: `npm run build` does NOT typecheck (Vite strips types), and `svelte-check` currently
reports ~1357 pre-existing errors repo-wide, so neither would have caught it. Until that noise
is cleared, a refactor that changes a shared interface's SHAPE needs every reader grepped by
hand - `grep 'fx\.' ` would have found this in seconds.

### RENDER-S6 The body-size dial interpolates GEOMETRICALLY, not linearly
BUCKET: ARCHITECTURE - a control over a quantity spanning decades interpolates GEOMETRICALLY, so
each step multiplies by a constant ratio.
WHERE: `src/lib/holo/scene.ts:dialBlend` (bodies, stars and ship hulls all route through it)
RULE: size = true^(1-v) x readable^v, so each step of the dial multiplies size by a constant ratio.
WHY: linear blending let the readable term dominate a 1e-5 true radius immediately — 20%-90% of the
travel looked identical and the whole true-scale transition was crammed into 0-5%. Log spacing also
makes ships shed size faster than planets for free (bigger readable-to-true ratio), which is what
"constructs should be smaller" asked for.
BLAST: changing either endpoint; adding a new object class to the dial. Mid-dial looks in SAVED
presets move if this changes — endpoints do not.

### TRANSIT-*  (journeys, autopilot, routing)

_Belt mass is PHY-13. Route geometry and the ship's own clock are RENDER-S17 and RENDER-S18 — read
both before touching a published route._

#### Opened 2026-08-07 by the engine-map backfill session. Verified against the code, not the inbox.

### TRANSIT-1 Autopilot takes FLIGHT PARAMETERS out of user-editable tag data, by slug
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: engine behaviour keyed to a USER-EDITABLE
vocabulary by slug, with no repair and no report, fails silently by default - a GM editing a tag
list is editing ship performance and nothing says so. Exhibit 6 in faults-the-old-shape-allowed.md.
WHERE: `constructs/coi.constructReadiness` (STATUS tags' `readiness`) and `constructTardiness` (the
OWNER tag's `tardiness`); consumed in `transit/autopilotAdapter.ts:180` and `:333`. Slug matches also
sit in `components/AutopilotTab.svelte:92-100` and `constructs/inheritance.DRIVE_RANK`.
RULE: `readiness` and `tardiness` are NUMBERS ON TAG DEFINITIONS the GM can edit in Settings → CoIs,
and they travel inside the starmap. They are not cosmetic: readiness 0 refuses the journey outright
(`stuckReason: 'not operational'`), a fractional readiness MULTIPLIES `maxG` so a damaged ship limps,
and tardiness stretches dwell. A GM editing the CoI list is editing ship performance.
WHY: the coupling runs the wrong way round from how it reads. `readiness` looks like a display
property on a status chip; it is a thrust multiplier. And the slug matches are silent on failure —
delete `purpose/mining` and `suggestedAction()` simply returns a different default and `defaultRate()`
falls back to a size-scaled guess. Nothing says a capability stopped being recognised.
BLAST: TAG-12 protects the CATEGORIES from deletion, NOT the individual tags inside them, and
`coiCategories` deliberately does NOT filter on `enabled` — so disabling the Status category leaves
readiness working while deleting one status tag does not. `constructTardiness` returns the FIRST
matching owner tag in the CATEGORY's order, which is only unambiguous because `owner` is `single`.
Adding a new slug-coupled behaviour: give it the TRANSIT-2 repair, or accept that it fails silently.

### TRANSIT-2 Three status slugs and one readiness number are ENGINE CONSTANTS living in user data
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: where an engine depends on a vocabulary it does not
own, it must REPAIR that vocabulary on every normalise. That this is the ONLY place which does is
the finding, not the rule.
WHERE: `constructs/coi.normalizeCoIs` (the `def.id === 'status'` block); pinned by
`tags/tagCategories.spec.ts:85-88`.
RULE: `status/in-transit-interstellar`, `status/in-transit-system` and `status/adrift` are RE-ADDED on
every normalise if missing, stamped `derived: true`, and `status/adrift` has its `readiness: 0`
RE-WRITTEN each time. The engine repairs the vocabulary it depends on rather than trusting the file.
`status/active` is deleted on sight — operational is the absence of a blocker, not a tag.
WHY: `derivedStatusKey` MIRRORS journey state into these keys, so they are the engine writing to
itself through the user's tag store. A stale or hand-edited imported CoI set missing `status/adrift`
would leave an adrift ship with readiness 1 — fully operational, and freely dispatchable.
BLAST: this repair is the ONLY one of its kind. `purpose/*`, `drive/*` and `resource/*` are matched by
slug with no equivalent (TRANSIT-1). If you add an engine-meaningful tag, either add it to this block
or expect it to go missing. Do not "clean up" the re-add as redundant — it is load-bearing on import.

### TRANSIT-3 A leg's arrival is its OWN departure plus transit, never the requested start
BUCKET: DOMAIN + ARCHITECTURE - domain: a thrifty transfer legitimately WAITS for an alignment
window, and the wait is part of the schedule. Architecture: ONE solver both costs the search and
commits the legs, so they cannot disagree.
WHERE: `transit/autopilotAdapter.solveLeg` (the `departMs` line and the `elapsedDays` cap).
RULE: the Most Efficient family can commit a DELAYED launch window — `startTime` up to ~1000 days
after `startMs`, which IS the "wait for alignment" behaviour a thrifty ship deliberately chooses. So
arrival must be anchored on `chosen.startTime`, and any per-leg time cap must count the WAIT as well
as the flight.
WHY: anchoring on the requested `startMs` understated every delayed leg and stacked the following legs
on top of the wait — a schedule that is internally consistent and wrong, with no error anywhere. The
cap has the mirror trap: a plan that waits 300 days and flies 200 busts a 250-day limit.
BLAST: one solver both COSTS the reorder search and COMMITS the legs, so they cannot disagree — the
`light` flag selects a cheaper quote tier, not a different model. Do not add a second estimator for
the search. Tardiness slack (`autopilotPlanner.ts:268`) is a deterministic FNV hash of
`(construct id, leg index, arrival timestamp)` for the same reason a scrubbed timeline must replay
identically — see DATA-G1, and note `hash01` there is NOT the same constant as the engine's.

#### Load path and instruments (P1) — added 2026-08-07 by the performance/memory comb

### UI-L1 A progress bar at 100% is not a finished load, and the overlay outlives the work it reports
BUCKET: ARCHITECTURE (instrumentation) - a progress bar reports ONE STAGE of a load; the diagnostic
instrument is the stage. An overlay that never advanced looks identical to one that never started,
so the opening frame is not evidence of progress either.
WHERE: `routes/+page.svelte:recalcAllSystems` (the overlay is cleared AFTER the loop) + `handleLoadStarmap`
RULE: the physics overlay reports ONE stage of a load. It is torn down only after `starmapStore.set`
and the first render, so a hang in either of those leaves a completed bar on screen. When diagnosing
a stuck load, read the STAGE (`[sse-load]` / `window.__ssePerf.loadStages`), never the bar.
WHY: a user's phone froze showing "Running the physics… 2/2 systems, 100%" and the report — and the
requested fix — was "add a skip button for the loading screen". The physics had finished; the hang
was downstream, on a map whose two systems are 85,103 ly apart. A skip button would have fixed
nothing and the real suspect (first-render work scaling with map extent) would have been missed.
The first joke string is `PHYSICS_JOKES[0]`, so an overlay that never advanced looks identical to
one that never started — the opening frame is not evidence of progress either.
BLAST: any new load stage → add a `perfStage` call and a `loadGuardStage` label, or it becomes
another invisible place to hang. Anything that reads "the bar was at N%" as a diagnosis.

### UI-L2 A load guard must clear on a TIMER as well as on a painted frame
BUCKET: PLATFORM (browser: a hidden or non-compositing tab paints no frames; a page can be unloaded,
frozen or discarded in the middle of a load) + ARCHITECTURE - a guard needs TWO independent clears,
and a timer cannot mask the fault it exists for, because a genuinely hung render blocks both paths.
The same argument governs withdrawal: only an event handler may withdraw the stamp, and a hung
thread runs none.
WHERE: `lib/loadGuard.ts` (`createLoadGuard`: the stamp, `withdraw`, `reinstate`) +
`routes/+page.svelte:handleLoadStarmap` (double-rAF `clearOnce('painted')` + 15s `clearOnce('alive')`);
pinned by `lib/loadGuard.spec.ts` and two cases in `routes/page.spec.ts`.
RULE: a guard that arms before an auto-load and blocks the next startup if unfinished MUST have two
independent clears: a painted frame AND a wall-clock timer. Never the paint alone.
**AMENDED 2026-11 (B2): THE STAMP STANDS ONLY WHILE THE PAGE IS WATCHED.** It is withdrawn on
`pagehide`, on `visibilitychange` to hidden and on component teardown, and reinstated on `pageshow`
or on becoming visible if the load is still running. Never withdraw it from anything but an event
handler.
WHY: a hidden or non-compositing tab paints NO frames, so a load that completed perfectly in a
background tab left the guard armed and the safe-mode screen appeared on the next visit — the guard
locking out the app it exists to protect. Found live within minutes of building it. A timer can only
fire if the main thread is alive, so it cannot mask the real fault: a genuinely hung render blocks
both paths, which is exactly the case the guard is for.
B2: the two clears only ever fire on a load that FINISHED, so the stamp could not tell a load that
hung from one whose page went away - a reload part way through (including the update prompt's forced
reload, UI-L9, which landed inside the physics pass after every push), a closed tab, a phone
discarding a backgrounded tab. Each brought up safe mode on a healthy map, and "Try loading again"
always worked. A handler that ran proves the main thread was alive, so a real hang or an
out-of-memory kill still leaves its stamp.
BLAST: any other "did this finish?" flag keyed on rendering. Note the symmetric trap in UI-L3 — a
hidden tab also changes TIMING, not just painting.
A hang that begins AFTER the tab was hidden is caught one visit late. Do not fix that by stamping
while hidden: it brings back the mobile false trips. `destroy()` withdraws AND makes the guard inert,
because the tail of a load still running in a dead component must not remove a newer page's stamp.

### UI-L3 A per-item yield in a loop costs 1s per item in a hidden tab
BUCKET: PLATFORM (browser: setTimeout clamped to ~1 Hz in a background tab) - a per-item repaint
yield becomes 1000 ms per item, so 2 s becomes 44 s with no slow code anywhere.
WHERE: `routes/+page.svelte:recalcAllSystems` (`if (!document.hidden) await setTimeout(30)`)
RULE: browsers clamp `setTimeout` to ~1 Hz in a background tab, so a `setTimeout(30)` yield inside a
per-item loop silently becomes 1000 ms per item. Gate any repaint yield on `!document.hidden` — with
nothing painting and no user able to click, there is nothing to yield FOR.
WHY: measured on the bundled 44-system map — 31-47 ms per system foreground, 1000 ms per system
hidden: 2 s becomes 44 s, and scales with the map. It presents as "loading takes far too long"
with no slow code anywhere, because the cost is entirely in the yields. Found by the `[sse-load]`
stage stamps on the first run, not by reading the code.
BLAST: every other progress loop that yields to repaint (imports, exports, batch processing).

### UI-L4 An emergency data path must not depend on anything that could be the fault
BUCKET: ARCHITECTURE (product contract) - the recovery route for un-loadable data must touch NOTHING
that could be the fault. The user's only exit was resetting browser data: the campaign was destroyed
by the workaround, not by the bug.
WHERE: `routes/+page.svelte:downloadStoredStarmap` (storage → JSON → download, no render, no engine)
RULE: the recovery route for un-loadable data reads storage and writes a file, touching no renderer,
no processor and no store. Plain JSON, which the ordinary `.json` load path reads back.
WHY: the user's only exit from a map that would not load was resetting Chrome data — the campaign
was destroyed by the workaround, not by the bug. A rescue that ran the same pipeline would hang the
same way. This is why it is offered on the safe-mode screen, BEFORE any retry.
BLAST: adding assets/bundling to this path would reintroduce the dependency. Keep it dumb.

### UI-L8 IN A HIDDEN BROWSER PANE A CSS TRANSITION NEVER ADVANCES, SO ANIMATED GEOMETRY READS FROZEN
BUCKET: PLATFORM (the agent browser pane) - it is E7 in a new costume, and it lies in the one
direction that matters: the DOM and the cascade are correct and the MEASUREMENT is wrong.
WHERE: any `transition:` on a measured property. Found on `components/BottomSheet.svelte`
(`transition: height 0.22s`), measuring the phone sheet during A84.
RULE: before believing ANY geometry read out of a hidden pane, kill animation:
`*,*::before,*::after{transition:none !important;animation:none !important;}` injected as a style
element. Without it a transitioned property reports its START value for ever, because the
transition clock is the frame clock and the frame clock is stopped (E7).
WHY: A84. The sheet's inline style said `height: 406px` - Svelte had computed the promotion
correctly - and `getComputedStyle().height` said `86px`, the pre-transition value. Setting
`height: 500px !important` inline changed nothing, which reads exactly like a cascade fight and is
not one: a control element with the same rules and NO transition measured 500 px immediately. The
wrong conclusion available at every step was "my change did not work", and acting on it would have
meant rewriting a fix that was already correct.
BLAST: also affects `scroll-behavior: smooth`, view transitions, and anything measured after a
class change that animates. **NEVER `await requestAnimationFrame` in a hidden pane** - it never
resolves and the tool call times out at 45 s; use `setTimeout`. Screenshots still need the pane
DISPLAYED; this only makes DOM geometry trustworthy while it is not.

### UI-L9 A CONTROLLER CHANGE IS NOT CONSENT
BUCKET: PLATFORM (service workers: `skipWaiting()` plus `clients.claim()` fires `controllerchange`
on every open page, and on a first visit) + ARCHITECTURE (product contract) - DATA-R23 again: a
control that ends a conversation must record something.
WHERE: `lib/util/swUpdate.ts` (`wireServiceWorkerUpdates`), the install handler in `static/sw.js`,
`lib/util/beforeReload.ts` (`settleBeforeReload`); pinned by `lib/util/swUpdate.spec.ts`, which
executes the shipped `sw.js`, and `lib/util/beforeReload.spec.ts`.
RULE: the page reloads itself only for a yes given to the update prompt ON THAT PAGE. The worker
never calls `skipWaiting()` of its own accord; it waits for the `SKIP_WAITING` message. A no is
remembered for the tab, a page under 60 s old is not asked, and an "update" found within 60 s of an
accepted one is not offered. Every app-initiated reload first awaits `settleBeforeReload`.
WHY: B3 and B2. The worker skipped its wait at install and the layout reloaded on every
`controllerchange`, so Cancel reloaded the page exactly as OK did, nothing recorded the answer, and
a first-time visitor was reloaded when the first worker claimed the page. `npm run manifest`
restamps `sw.js` on every version, so every beta push did this to every open tab - mid-edit, and
mid-load, which tripped the load guard (UI-L2).
BLAST: restoring `skipWaiting()` at install, or an unconditional reload on `controllerchange`,
brings all of it back. A declined or unasked worker stays waiting until every tab has closed; that
is intended, because the worker is a network-first cache and not the app. `importOrReload` (A68) is
the other app-initiated reload: it takes the same wait, and does not reload at all when its
sessionStorage guard cannot be stored. The comment at
`scripts/shipped-manifest/build-shipped-manifest.mjs:157` ("prompt fires on every release") is now
true only of tabs that were already open.

### UI-L10 AN AUTOMATIC RE-OPEN IS A ONE-SHOT: DISARM BEFORE THE ATTEMPT, RE-ARM ONLY ONCE IT HAS STAYED UP
BUCKET: ARCHITECTURE (product contract) - anything start-up does BY ITSELF with what the last visit
left behind can turn one crash into a crash loop, and removes the reload as the way out. UI-L2 is
the same law for the campaign load; this is it for the VIEW. + PLATFORM (SvelteKit: `page.state` is
empty on every reload by design; sessionStorage is per tab and survives a reload and a discarded tab).
WHERE: `lib/viewRestore.ts` (`createViewRestore`, `decideStartupView`) +
`routes/+page.svelte` (`restoreViewAfterStartup`, `noteSystemOpen`, `enterSystem`, and the
`viewRestore.forget()` in the reactive block that watches `currentSystemId`). Pinned by
`lib/viewRestore.spec.ts` and the "after a reload" block in `routes/page.spec.ts`.
RULE: the tab remembers the campaign id, the system's map-node id and whether that open SETTLED -
nothing else. Every open is written UNSETTLED, the GM's own click included. It settles after
`VIEW_SETTLE_MS` of VISIBLE time counted from the first timer after the open, with the system view
actually bound and no `webglcontextlost` seen; the GM using a system they opened themselves settles
it sooner, but an open the APP made is never settled by a tap. Start-up re-opens a settled record
only, rewrites it as unsettled BEFORE the attempt, and forgets it on every other path. An unsettled
record found at start-up means the last open did not survive: starmap, one line, forgotten.
Nothing is restored behind the safe-mode screen or a stopped load, for a `?hub=` / `?open=` link,
for a record from another campaign, or for a system that is gone (those last two silently).
WHY: owner's yes, 2026-11, to the item the v3.1.78 bug run left for him. A phone that reloaded
mid-edit kept its edit (DATA-R54, UI-L9) and lost its place every time. The guard is why it needed
his word: a huge system on a phone, a lost graphics context or a save that throws would otherwise
be re-entered on every start, and the app's own advice for a lost context is "reload".
BLAST: sessionStorage, NOT localStorage - two tabs share one stored campaign and one must not drag
the other into a system. The restore enters with `replaceState`, because the reload left the page
ON the system's history entry; `pushState` there stacks a second one and Back needs two presses.
The restore names a load-guard stage (`re-opening <name>`) because the guard is still armed when it
runs (UI-L1): a hang in the open shows on the safe-mode screen under its own name. Any new exit
from a system that does not go through `$page.state` must call `forget()`; `handleDeleteSystem`
set `currentSystemId` alone and left the id in the state until this entry. KNOWN LIMIT: a system
that kills the tab LATER than the dwell is indistinguishable from an ordinary reload and is
re-entered; the GM has those seconds to press "<- Starmap", which forgets it. A reload inside the
dwell of the GM's own open lands on the starmap with the line - quiet, and the price of the rule.

### UI-L7 A loop sized in MAP units is unbounded, because zoom is fitted to the map's own extent
BUCKET: ARCHITECTURE - durable and general: a loop that steps in WORLD units under a FITTED zoom is
bounded by the DATA's extent, not by anything on screen. And a GATE and a CAP are two different
things - the cap must sit ABOVE honest use or it truncates real work instead of catching runaways.
WHERE: `components/Grid.svelte` (the `MIN_CELL_PX` gate + `MAX_CELLS` cap); pinned by `Grid.gate.spec.ts`
RULE: any draw loop that steps in MAP units over `view / zoom` runs a number of times set by the
DISTANCE BETWEEN THE FURTHEST TWO SYSTEMS, not by anything on screen. It must be gated on the cell's
SCREEN size before the loop is entered. `starmapScene.renderMapGrid` already does this for the 3D
map ("too dense to be useful"), which is why that view never had the fault.
WHY: measured on the reported map (two systems 85,103 ly apart, auto-fitted to zoom 2.6e-4): the
square grid asked for 61,422 x 46,066 lines and built a 4.95 MB path string; the HEX grid asked for
81,896 x 53,193 = **4.36 billion** iterations — at the 664k hexes/sec measured on a fast desktop,
1.8 hours of blocked main thread growing a ~670 GB string, so it OOMs on any device. The user could
never load the app again and cleared browser data to escape, destroying the campaign. THE GIVEAWAY
WAS A LIE: this runs after the physics pass, so the progress bar reads 100% and the fault reads as
"the physics is slow" — see UI-L1.
BLAST: the same shape is anywhere a loop steps in map/world units under a fitted zoom — grids,
lattices, rulers, scale bars, tick marks, snap overlays. Note `Starmap.svelte` passes Grid a
HARDCODED `viewWidth={800} viewHeight={600}` rather than the real viewport, so the loop bound is not
even the true visible area; that is a separate latent bug, left alone.
GATE VS CAP, and do not collapse them into one number: the gate is a judgement about what is worth
drawing, the cap is a guarantee no future gate change can reintroduce an unbounded loop — so the CAP
MUST SIT ABOVE HONEST USE or it silently truncates real grids instead of catching runaways. The
first pair tried here (3 px / 40,000) failed exactly that way: the densest legible hex view genuinely
wants 82,112 cells. The spec asserts the two constants against EACH OTHER for that reason.
BLAST: THE 2D SYSTEM VIEW HAD THE SAME LOOP (found 2026-11, 3.1.1 fix batch). `SystemVisualizer
drawSystemOverlay` steps a PINNED cell (`gridScaleAu`, e.g. 1 AU hexes) over view/zoom, and that
view's widest zoom is now fitted to the system's reach (`viewport/camera.setWidestView` from
`system/systemReach.placementLimitAu`, never under 1e6 AU) - over 10^12 hexes a frame. It now has
the GATE (`map/niceInterval.gridCellLegible`, 3 px, the figure `Grid.svelte` holds privately) and NO
cap; a ladder-chosen cell is 36-90 px and never trips it. The gate's call site is in a canvas path
and is not covered by a test.

### UI-L6 A load-failure bundle needs the STORED map and the LIVE one, and they answer different questions
BUCKET: ARCHITECTURE - ask whether the object you are exporting is the INPUT or the STATE, and say
which in the file. A mutating pipeline's in-memory copy is a state nobody can reproduce and no code
path ever created.
WHERE: `io/diagnosticBundle.ts` (`starmap` vs `liveStarmap`, `map.source`, `map.hasInMemoryCopy`)
RULE: `recalcAllSystems` rewrites `node.system` IN PLACE, so mid-load the in-memory map is a half
re-derived mixture that never existed on disk. Ship BOTH: the stored copy is the reproducible INPUT
(test-load it — if it loads elsewhere, the fault is the device or the scale, not the data); the live
copy shows how far the engine got and what it produced. `starmap.json` is ALWAYS the loadable one so
the file to reach for never depends on which failure produced the bundle.
WHY: shipping only the live map hands a debugger a state nobody can reproduce and that no code path
ever created; shipping only the stored map throws away the evidence of where processing stopped. The
first version of this bundled whichever map the caller happened to hold, which during a stop was the
half-derived one — presented as if it were the input.
BLAST: any new "here is the data" export from a mutating pipeline. Ask whether the caller's object
is the INPUT or the STATE, and say which in the file. If storage cannot be read, the live copy takes
the loadable name and `map.source` must say `in-memory` — never let a fallback impersonate the input.

### UI-L5 A diagnostic that carries a user's campaign is built on consent, not on convenience
BUCKET: ARCHITECTURE (product contract) - four consent properties, all pinned by a spec: built only
on ASK, nothing uploaded, a README that states what is inside, and the campaign confined to ONE
deletable file so a user can still send a useful report.
WHERE: `io/diagnosticBundle.ts` (+ `diagnosticBundle.spec.ts`); offered after Stop load, in safe mode,
and on demand from Settings → System
RULE: four properties, all load-bearing, all pinned by the spec: built ONLY when the user asks;
downloaded to their own device with NOTHING uploaded from here; a `README.txt` that states what is
inside; and the campaign confined to `starmap.json` so they can delete that one file and still send a
useful report. The per-system summary carries shapes and counts, never bodies.
WHY: the zip contains the whole campaign including GM notes, because the map IS the reproduction of a
load hang — there is no useful diagnostic without it. That makes the honesty of the README the thing
standing between "helpful" and "took their data", and it is why the campaign is one deletable file
rather than smeared through the report.
BLAST: adding a field → ask whether it belongs in `report.json` (shape, timing, environment) or is
campaign content (which already travels once, in `starmap.json`). Any upload, telemetry or "send it
for me" convenience breaks the consent property and needs the owner's decision, not a refactor.
Also: a missing map must degrade to a SMALLER bundle, never to no bundle — storage failing is when a
diagnostic matters most.

### RENDER-S49 THE SCENE FRAME IS A MIRROR OF THE MAP'S EQUATORIAL FRAME, AND THE SKY MUST NOT INHERIT IT
BUCKET: PLATFORM + ARCHITECTURE - platform: THREE is Y-up and right-handed; the map is Z-up and
right-handed, so any (x, y, z) -> (x, z, y) carry-across is an improper rotation. Architecture: one
conversion per frame pair, named, gated - never an inline swap.
WHERE: `holo/scene.ts` positionToScene (bodies, deliberately left as the swap) and `rebuildSkyStars`;
`map/skyStars.ts` skyDirToScene; `import/realsky/positions.mjs` radecToXyzLy (the frame's definition).
RULE: a sky direction reaches the scene ONLY through `skyDirToScene`, which is a proper rotation
((x, y, z) -> (x, z, -y)). Bodies keep the historic (x, z, y) swap: it mirrors the whole system
consistently, which is invisible for fiction, and changing it would flip every orbit's on-screen sense.
WHY: A93 (2026-09-02). A user entered Orion's real RA/Dec and the sky showed it reversed - Betelgeuse
right of Rigel. The sky was reusing the body swap; measured by `skyChirality.spec.ts`, which asks the
one absolute question a photograph answers (from Sol, north up, east is LEFT) and went red at -0.175
before the fix.
BLAST: any NEW consumer that places sky-frame directions in the scene (constellation lines, a compass
rose, the anomaly badges of G54) must go through skyDirToScene, or it will be mirrored against the
stars it sits beside. And do NOT "fix" positionToScene to match - it is the 2D canvas's convention too
(map-y drawn downward), so 2D and 3D agree with each other today; flipping one alone breaks that.

### DATA-*  (starmaps, import, rulepacks)
_Partly written. STILL UNWRITTEN: `tests/fixtures/*` and `tests/output/*` are GENERATED, never
hand-edited._

#### Backfilled from closed inbox items — added 2026-08-07 by the engine-map backfill session

### DATA-G1 A new random draw takes its OWN id-seeded stream, or every written-down seed stops reproducing
BUCKET: ARCHITECTURE - with PHY-1, the other property a generator has from its first commit or
retrofits for a year. A draw takes its OWN id-seeded stream; anything that must survive
re-processing uses a deterministic hash rather than an rng at all, because a per-run stream's order
depends on iteration order and that is not a promise.
WHERE: `generation/star.starTiltFromPack` / `starFieldFromPack` (callers pass
`new SeededRNG(\`${id}-tilt\`)` / `-mag`); `generation/planet.ts:269`; the deterministic
`hash01(body.id + '|…')` in `SystemProcessor.ts:37` and `import/realsky/positions.mjs:17`.
RULE: never add a draw to the SHARED per-run rng. Its stream position depends on how many draws ran
before it, so one insertion shifts every subsequent draw and silently re-rolls every planet in every
saved seed. Seed from the BODY ID. For anything that must also be stable across re-processing, use
`hash01(id + '|<purpose>')` rather than an rng at all — a per-run rng's order depends on iteration
order, which is not a promise this codebase makes.
WHY: B9a had to add a stellar field draw and verified byte-identical output for three legacy seeds
BEFORE shipping it; had it drawn from the system stream, every existing campaign's planets would have
moved and nothing would have reported it. Same family as TAG-8, different mechanism: TAG-8 is the rule
LIST re-ordering, this is the STREAM being displaced.
BLAST: DATA-R2 depends on this — `hash01(id + '|i')` is the SEED for inclination, argument, node and
phase, so the recipe is load-bearing for the bundled maps. THERE ARE THREE `hash01` COPIES AND THEY DO
NOT ALL AGREE: `SystemProcessor.ts` and `positions.mjs` are both `% 100000`, `transit/autopilotPlanner.ts`
is `% 1_000_000`. The first two MUST stay identical (DATA-R5 forbids `positions.mjs` importing from the
app, which is why it is copied — the comment says "same recipe", nothing enforces it). There are also
two DIFFERENT classes both exported as `SeededRNG` (`lib/rng.ts`, `lib/traveller/rng.ts`); check which
one an import resolves to before reasoning about a stream. `Math.random` is fine for one-shot AUTHORING
(a GM clicking "add a planet"), never on a path that must replay.

#### Ship-model binaries (G3) — added 2026-08-04 by the ship-appearance stream

### DATA-M1 A model binary never rides the node
BUCKET: ARCHITECTURE - the document carries a content-addressed REFERENCE; the bytes travel on
demand. Content addressing also means two things sharing a hull cost one entry.
WHERE: `src/lib/constructs/modelStore.ts`, `modelTransfer.ts`, `broadcast.ts` (`REQUEST_MODEL`)
RULE: the node carries a `ModelRef` (hash + attribution) ONLY. The GLB lives in a hash-addressed
IndexedDB store; it reaches a saved file by explicit embedding at export, and a remote player by an
on-demand fetch keyed on the hash. Inlining it as a data URL is the trap.
WHY: `sendIfChanged` re-stringifies and re-sends the WHOLE snapshot on any change. A photo (30-80 KB)
survives that; a 500 KB model multiplies every resend until the GM's tab stalls.
BLAST: any new place a model is attached; anything that puts bytes on a node. Content addressing
means two ships sharing a hull cost one entry — do not "clean up" the store per construct.

### DATA-M3 A save is a bundle or plain JSON, and the MAGIC NUMBER decides
BUCKET: ARCHITECTURE - format is decided by the BYTES, never by the extension, and the readable
document sits BESIDE the binaries rather than base64'd inside them.
WHERE: `src/lib/io/bundle.ts` (`sniffBundle` / `packBundle` / `unpackBundle`); callers in
`routes/+page.svelte` and `components/SystemView.svelte`
RULE: a campaign or system carrying assets saves as a zip (`.sse.zip`) - a readable
`starmap.json`/`system.json` beside `assets/models/<hash>.glb` and `assets/images/<nodeId>.<ext>`.
With no assets it stays plain `.json`. On load the format is decided by the zip signature, NEVER
the extension, so a renamed file still opens. `packBundle` returns null when nothing needs
extracting - that null IS the "write plain JSON" signal.
WHY: base64-in-JSON cost 33% on the biggest bytes in the file and made a save unreadable and
un-hand-editable, which is what GMs actually do with them. Owner decision, 2026-08-04.
BLAST: adding a new asset kind (extract it in `packBundle`, restore it in `unpackBundle`, add a
round-trip case, AND teach `io/attributions.ts` about it - an asset with no provenance path is one
nobody can credit). Only DATA-URL images are extracted - an http(s) url is someone else's server
and must survive untouched. `.ubox`/`.sc`/`.pak` are zips too: the importer adapters are matched
BEFORE the sniff, so do not reorder that check.

### DATA-M4 Provenance travels with the art, and the gaps are named
BUCKET: ARCHITECTURE (product contract) - provenance travels with the art, and a GAP is named as a
gap rather than omitted. CC-BY with no credit is called out as a breach, not left blank.
WHERE: `src/lib/io/attributions.ts`, written into every bundle as `ATTRIBUTIONS.md`
RULE: each uploaded model/image is listed once with what uses it and its credit/licence/source.
An asset with NOTHING recorded is listed as such; CC-BY with no credit is called out as a breach
rather than a gap. `collectAttributions` reads only assets the bundle CARRIES (an `assets/` path),
never a remote url or an unpacked data: url - so it must run AFTER packing has rewritten them.
WHY: a save gets handed to a player or posted publicly. Provenance buried in JSON is provenance
nobody honours, and CC-BY is an obligation, not a preference.
BLAST: changing the asset paths (the collector matches on the `assets/` prefix). Adding an upload
surface: fill the ImageRef/ModelRef provenance fields or every asset it creates reports blank.

### DATA-M6 What a save file IS is decided ONCE, before any validator speaks
BUCKET: ARCHITECTURE - classify the bytes ONCE, before any validator speaks. Classification NAMES a
sister file; it does not replace validation, and it must not stamp anything on a document it is only
inspecting.
WHERE: `src/lib/io/classify.ts` (`classifySaveFile` / `classifyJsonDoc`); callers in
`routes/+page.svelte` (Load Starmap), `components/SystemView.svelte` (Load System) and
`components/GenerationWizard.svelte` (load saved system)
RULE: every loader classifies the bytes FIRST — bundle kind from the zip member name, plain-JSON
kind from shape (`systems[]`+`routes[]` = starmap, `nodes[]` = system), else unknown — and only
then hands the doc to its own validator. Classification NAMES a sister file in plain words;
it never replaces `validateStarmap` or `isLoadableSystem`, which still gate what actually loads.
`classifyJsonDoc` is read-only by contract: it runs on files that are then refused, so unlike
`isLoadableSystem` it must never stamp anything on the doc.
WHY: each loader used to sniff for itself, so a file on the wrong loader died inside that
loader's validator — "Missing 'systems' array" for what was a perfectly good system save (G42:
"an esoteric error rather than identifying it as a sister file").
BLAST: any new loader or save shape. A fourth shape-sniff written inline in a component is this
rule being broken; extend `classify.ts` instead. If a new top-level save kind is added, teach
`classifyJsonDoc` its shape and every wrong-loader message names it for free.

### DATA-M7 A save screen names the world it saves, and there is ONE campaign save
BUCKET: ARCHITECTURE (product contract) + IMPLEMENTATION - durable: a save screen states in plain
words what IS and IS NOT in the file, and there is ONE live path per scope. A second, unreachable
save path had already grown and drifted.
WHERE: `src/lib/components/SaveSystemModal.svelte` (`scope` / `subjectName` / `showOptions`);
callers in `SystemView.svelte` (scope 'system') and `routes/+page.svelte` (scope 'starmap')
RULE: every save screen states in plain words what IS and IS NOT in the file — a system save is
that one system, explicitly not the campaign; a campaign save is everything — and shows the
filename stem it will write. `showOptions` is false for the campaign save because that path has
only ever written the full GM file: offering GM/Player there would promise a handout it does not
make. The LIVE campaign save is `handleDownloadStarmap` in `routes/+page.svelte` and nothing else;
`BaseMapUpgradeModal`'s backup calls it DIRECTLY, deliberately skipping the screen, because it is
already inside a modal that marks "Saved" the moment it fires.
WHY: G42, the owner's report — users "may save a system map thinking they are saving everything".
Nothing on either screen said which world it acted on. A second, unreachable campaign save had
also grown in `Starmap.svelte` and drifted (no `stripStarmapForExport`, no bundling, no models);
it was removed rather than synced.
BLAST: a new save surface must pass a scope, not default into 'system'. If the campaign save ever
gains a Player handout, `showOptions` becomes true there and the redaction must be implemented in
`handleDownloadStarmap` — the removed dead copy is NOT a working reference.

### DATA-M5 A map-fixed image lives INSIDE the world transform, and its anchor is campaign content
BUCKET: ARCHITECTURE - georeferenced content lives INSIDE the world transform and decoration lives
outside; every surface asks ONE function for the rectangle. Parity is a correctness requirement, not
polish: a player looking at borders in the wrong place is looking at a wrong map.
WHERE: `src/lib/map/mapBackground.ts` (the only place the rectangle is worked out), `Starmap.svelte`
(the `<image>` inside the `translate(pan) scale(zoom)` group), `starmapScene.ts` (`setMapBackground`,
the quad in the map plane), `starmapDocument.ts` (the figure at the foot), `types.ts` (`MapBackground`).
RULE: the GM's own picture behind the stars attaches one of TWO ways, and the difference is structural
rather than cosmetic. **screen-fixed** is decoration and lives OUTSIDE the world transform - a CSS
background on the `<svg>` element, which is why it holds still while the stars move. **map-fixed** is
GEOREFERENCED and must be drawn INSIDE the same transform the systems use, first, behind the grid and
the routes; registration is then automatic and free rather than something to maintain. Every surface
asks `backgroundRectMap` for the rectangle in MAP COORDINATES and then applies only its own view
transform - none of them re-derives it. The anchor (`widthUnits`, `offsetX/Y`, `rotationDeg`) is read
in the CAMPAIGN'S OWN unit via `pixelsPerUnit`, never light years by assumption (A43), and a unit
CONVERT must call `rescaleMapBackgroundForRuler` or the picture jumps while nothing on the map moved.
WHY: it is [[A4]] running in reverse - A4 had to DIVIDE zoom out of label fonts because they sat inside
the world transform, and this deliberately wants to be inside it. And in map-fixed mode a surface that
computes the rectangle even slightly differently is not "a bit off": a player looking at borders in the
wrong place is looking at a WRONG MAP, so parity is a correctness requirement, not a polish one. That
is also why the anchor is CAMPAIGN content (`Starmap.mapBackground`) rather than per-preset chrome - it
has to ride the save bundle, the player snapshot and the broadcast, and a second copy is a copy that
can disagree with the GM's own map.
BLAST: a new starmap surface must resolve through `resolveMapBackground` + `backgroundRectMap` rather
than reading the fields; the 3D form is a flat QUAD IN THE MAP PLANE and never a sky sphere (owner
decision - warping a sector map onto a sphere was refused, the sky stays procedural), rebuilt after
every `setData` because that is where the fit transform is recomputed. The starmap DOCUMENT has no map
coordinates at all, so both modes collapse there to one printed figure. The image rides `SYNC_STARMAP`,
NOT `SYNC_PRESET` - `SYNC_PRESET` carries `{presetId, overrides}` only, and a 2 MB background measured
2,097,819 bytes on the starmap message, gated by `sendIfChanged`'s fingerprint.

### DATA-M2 Imported model bytes are verified against their own key
BUCKET: ARCHITECTURE - content addressing means RE-HASH ON IMPORT and drop a mismatch, or a payload
filed under someone else's hash poisons every reference to it.
WHERE: `modelTransfer.importEmbeddedModels`; pinned by `modelTransfer.roundtrip.spec.ts`
RULE: an embedded blob is re-hashed on import and DROPPED if it does not match the key it arrived
under. A ref whose binary this machine never had exports ref-only and degrades to the icon glyph.
WHY: the store is content-addressed; mis-filing a payload under someone else's hash would poison
every construct pointing at it.
BLAST: adding another transport (the broadcast path shares this function deliberately).

#### Real-sky import and the bundled starmaps — added 2026-08-04 by the importer stream

### DATA-R1 A correction to a bundled map belongs in the KIT, never in the JSON
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a GENERATED artefact is regenerated, and the
failure mode is a build that SUCCEEDS, prints its usual two lines, and quietly reverts twelve fixes.
WHERE: `scripts/starmap-build/build-starmaps.mjs`; pinned by `scripts/starmap-build/buildKit.spec.mjs`
RULE: the three files in `static/example-starmaps/` are GENERATED. The pin test rebuilds into a temp
directory and compares byte for byte, normalising only line endings and the `appVersion` stamp — so
indentation and key order count. Fix the roster, the fiction overlay or the generator, then rebuild.
The one honest exception is a stable-id rename, which cannot be regenerated (see DATA-R2).
WHY: the two drifted for a month unnoticed (D4). Twelve fixes were applied straight to the JSON, so a
routine `node build-starmaps.mjs` would have SUCCEEDED, printed its usual two lines, and silently
reverted C3's ecliptic frame flags, Adrian's radius, both Project Hail Mary drives and a re-parenting.
A working build that quietly undoes work is the failure mode here — not a broken one.
BLAST: anything under `src/lib/import/realsky/` that the kit imports changes generator output, so the
shipped maps must be regenerated in the SAME commit. Adding a planet host to the roster also
regenerates `src/lib/generated/bundledArchiveHosts.mjs` (D15) — never hand-edit that file.

### DATA-R25 A DESTRUCTIVE OFFER ITEMISES WHAT IT DESTROYS, or it is not informed consent
BUCKET: ARCHITECTURE (product contract) - a destructive offer ITEMISES what it destroys.
Over-warning costs a second look; under-warning costs the campaign - so name-based over-reporting is
the deliberate safe direction.
WHERE: `src/lib/map/rebase.ts` (`lossesOf`), shown by `BaseMapUpgradeModal.svelte`'s review stage
RULE: a screen that warns work will be lost must NAME the work. `lossesOf` reports constructs, a
GM-pinned name, GM notes, and — since B88 — every BODY the replacement has no counterpart for by
name. It still refuses to diff masses or orbits on a body both sides carry, because that difference
is indistinguishable from the data correction the rebuild exists to deliver.
WHY: B88, measured on a real campaign. The user's Procyon held eighteen bodies he had generated and
the bundled replacement holds one that matches; because none of them was a CONSTRUCT, the itemised
list came back EMPTY under a warning that said his work would be dropped. A scary sentence with no
evidence under it is worse than either half alone: it reads as boilerplate, so it gets clicked past.
BLAST: name-based, so a rebuild that RENAMES a body over-reports it. That is the deliberate safe
direction — over-warning costs a second look, under-warning costs the campaign. Anything that adds
a new node kind must decide whether its absence is a loss and say so here, not silently omit it.

### DATA-R23 A GM's answer about their OWN campaign is recorded ON the campaign
BUCKET: ARCHITECTURE (product contract) - an answer ABOUT a campaign is stamped ON the campaign, so
it rides saves and other devices. Every control that ends a conversation must record something: one
that closes a dialogue and stores nothing is an infinite loop with a polite face.
WHERE: `src/lib/map/upgradeOffer.ts` (`recordUpgradeAnswer`, the guards in `shouldOfferUpgrade`),
`types.ts` (`baseMapUpgradeDeclined` / `baseMapUpgradeDismissed`), `BaseMapUpgradeModal.svelte`
RULE: when the app asks the GM a question ABOUT THEIR CAMPAIGN, the answer is stamped on the
campaign, not filed in this browser. A decline then rides saves, bundles and other devices, exactly
as the campaign does. Every button that ends the conversation must record something: a control that
closes a dialogue while storing nothing is an infinite loop with a polite face. 'Not now' records
the edition declined (a LATER edition may ask again); the never-ask tick records a flat boolean.
WHY: B88. The decline lived only in `localStorage` keyed by campaign id, and 'Not now' dispatched a
bare `close` that stored nothing — so a user whose 51-system campaign matched the bundled map on
THREE ids was re-offered a work-destroying rebase on every single refresh, forever, and the only
control that ever silenced it was an easily-missed quiet checkbox.
BLAST: the localStorage key is still READ, additively — never swap it out, or everyone who already
dismissed gets re-asked once. Any new campaign-scoped question follows this rule rather than adding
a second preference key. `stripStarmapForExport` and the persist path both deep-clone, so top-level
fields ride for free; a future normaliser that PICKS fields instead of spreading would drop them.

### DATA-R2 Node ids are stable REFERENCES, and they feed the orbital phase hash
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: an id used as a SEED is content, not a label, so a
rename silently moves the body in its orbit; and a generator that quietly de-duplicates a clash
hides the next one exactly as well as silence did.
WHERE: `build-starmaps.mjs` (`hash01(id + '|i')` …), `assertUniqueIds`; WS8 rebase reads `sys-*`
RULE: `sys-sol`, `barnard-star` and friends are load-bearing: parents, barycentre members, orbits,
routes, constructs and the campaign rebase all key on them. They are also the SEED for each body's
inclination, argument, node and phase — so renaming an id silently moves the body in its orbit.
Never renumber; a rename is a deliberate, reviewed act, not tidying.
WHY: two duplicate-id pairs shipped for four months because nothing looked (D3) — `nodeById` is a
`.find()`, so the second node is simply unreachable and anything pointing at that id resolves to the
other one. The build now throws rather than de-duplicating, because a generator that quietly renames
a clash hides the next one exactly as well as silence did.
BLAST: any id change → expect element churn in the rebuilt map and check the pin-test diff is only
what you intended. Imported systems reuse a bundled id ONLY via the collision path (DATA-R4).

### DATA-R3 Inclinations are MUTUAL, never the catalogue's sky-plane value
BUCKET: DOMAIN - a published inclination is quoted against the SKY; a system's own plane is a
different frame, and the catalogue column is the wrong one. Move verbatim; any real-sky import in
any engine meets this.
WHERE: `src/lib/import/realsky/convert.mjs` (`mutualIncMax`), `data/systems-real.mjs` header
RULE: SSE's reference plane is the SYSTEM's own plane, so planets get a near-zero mutual inclination
(default spread 1.2°). Discovery papers quote inclination against the SKY, where a transiting system
reads ~90°. The two numbers are not interchangeable and the catalogue column is the wrong one.
WHY: importing the published value stands a transiting system on its edge — every TRAPPIST-1 planet
in a vertical line. Spotted in the old hand-built map by the owner before the rebuild.
BLAST: any new orbital-element source (Gaia, WDS, VizieR). Satellites are a separate question — see
`orbit.frame` and C3, which is about a moon's parent equator, not this.

### DATA-R24 A SKIP REASON NAMES THE CAUSE, and a class-typical figure is flagged as data
BUCKET: ARCHITECTURE + DOMAIN - architecture: a substituted figure carries its provenance as a
FIELD, not as prose, and a skip reason names WHICH cause. Domain: brown-dwarf radii really are
near-constant across L, T and Y because degeneracy sets them, so the identical number was honest and
the SILENCE was the fault.
WHERE: `convert.mjs` (`starNodeFromCensus`), `stars.mjs` (`starParamsFromType`), `types.ts`
(`CelestialBody.typicalForClass`), pinned by `substellarImport.spec.ts`
RULE: two halves of DATA-R4's honesty that were being lost on the way out.
  (1) When an import skips an object, the reason names WHICH cause. `no stellar parameters for this
      spectral type` was emitted both when the type was unusable AND when the rule pack simply was
      not loaded - so a whole import failing for a missing pack accused every object's spectral type.
  (2) `starParamsFromType` returns `typicalForClass: true` for figures taken from the pack's band,
      and the node must KEEP it. It was computed and dropped, so the only record that a mass or
      radius was class-typical rather than observed was prose in the description - which no numeric
      surface reads. Same convention as `ageEstimated` on the system.
WHY: B89. A user's two brown dwarfs carried the IDENTICAL radius, 80,006 km. That is the midpoint of
`radius_solar [0.08, 0.15]`, which `star/L`, `star/T` and `star/Y` all declare - and their masses are
their own bands' midpoints too. SIMBAD carries a spectral type and NO radius, so nothing was read and
dropped: the whole figure set is class-typical, and only the description said so.
NOT A PHYSICS BUG: brown-dwarf radii really are near-constant at about one Jupiter radius across L, T
and Y, because degeneracy pressure sets them rather than mass. Do not 'fix' the identical radius by
tuning the bands apart - the fault was the silence about where the number came from, not the number.
BLAST: an unresolved pair (`L7.5+T0.5`) is ONE catalogue row and imports as ONE body; the description
now names the companion it does not represent. Splitting it needs a mass ratio and separation the row
does not carry, so it stays unsplit rather than invented. If a real catalogue radius ever starts
arriving for these objects, it wins - and `typicalForClass` must not be set for it.

### DATA-R4 The importer never invents and never overwrites — and both must reach the user
BUCKET: ARCHITECTURE - an importer neither invents nor overwrites, and BOTH the skips and the
collisions must reach the user, or a silently short import reads as a complete survey.
WHERE: `convert.mjs` (`convertRegion` step 4 and `starNodeFromCensus` for the stars-first path,
`starNodeFromRow` skips in `convertArchiveRows`, `BUNDLED_ARCHIVE_HOSTS` collisions), `RealSkyImportModal.svelte`
RULE: a star NEITHER catalogue can describe is SKIPPED with a named reason rather than guessed into
existence, and a host is treated as a COLLISION only when the TARGET MAP already holds it —
under the id this import would mint, or under the bundled maps' stable id for the same star, which
callers supply via `existingSystemIds`. Both converters return `{systems, collisions, skipped}`
and the caller must SHOW the last two; filtering them away to tidy the dialogue defeats the design.
CORRECTED (2026-11-13, the 3.1.1 importer pass): THIS ENTRY USED TO SAY "a host missing mass,
radius or temperature is SKIPPED", AND THAT IS NOW TRUE OF ONLY ONE OF THE TWO CONVERTERS. On the stars-first path
(`convertRegion`, the one the dialogue calls - D18) the star comes from the CENSUS and the archive
is an enrichment, so a matched archive row with a gap in its stellar figures no longer costs the
star: it is built by `starNodeFromCensus` like any planet-less star, keeps its planets, and its
description says which catalogue fell short. The old rule still holds for `convertArchiveRows`
(specs only), which has no census to fall back on.
WHY: a silently short import reads as a complete survey. And the first version got the collision test
wrong in the other direction — it skipped any host curated on a BUNDLED map whether or not the GM was
importing into one, so "Local Neighbourhood" into a new starmap imported ZERO systems and 16.5→18 ly
imported exactly one. Curation elsewhere is not a reason to withhold a star from a map that has none.
THE CORRECTION'S CASE IS GJ 667 C (`HD 156384C` in SIMBAD): the archive gives it no `st_rad`, so a
real M dwarf 24 ly away was skipped "missing stellar radius" and ALL FIVE of its confirmed planets
went with it - while the same star with no planets would have imported from the census untouched.
BLAST: any new consumer of `convertArchiveRows` — passing no `existingSystemIds` means "empty target",
which is right for a new map and wrong for an append. The host→bundled-id map is generated from the
roster, so it is only as current as the last kit run (D15). The fallback star's figures are derived
or class-typical and SAY so (DATA-R42), which is estimating openly, not inventing; the archive's own
measured mass and temperature for that star are NOT merged onto it. Gated in `bareStar.spec.ts`
against the committed cache, which must keep a host with a gap for the gate to mean anything.

### DATA-R46 AN EQUILIBRIUM TEMPERATURE IS A FLOOR ON A SURFACE TEMPERATURE, NEVER A CEILING
BUCKET: DOMAIN - the two temperatures are different quantities and the gap between them is set
entirely by the air, which the thing being placed does not have yet.
WHERE: `worlds/orbitSolver.ts` (the whole module), `worlds/mainWorldPlacement.ts` (which aims at the
LOW end of a declared range for exactly this reason); gated by `orbitSolver.spec.ts`.
RULE: solving "where does this star heat a body to T" gives the EQUILIBRIUM temperature. An
atmosphere in this engine can only warm a world, never cool it - so that figure is a FLOOR on what
the surface will read, and a caller fitting to a range of SURFACE temperatures aims at the range's
BOTTOM and lets the greenhouse carry the world up into it. Aiming at the middle guarantees
overshooting whenever the air is thick.
WHY: G87, and both extremes were measured on real imports rather than reasoned about. A dense
nitrogen-oxygen world gained 0.35 K from its greenhouse - nothing - so placing it by the conservative
habitable zone's OUTER half left it at 204 K with no surface liquid and a habitability temperature
score of zero, which is the user's original complaint arriving by a new route. A corrosive Venusian
world gained about 650 K, so aiming at its template's stated 700-750 K put its surface past 1300 K.
THE SAME MODEL, OPPOSITE ERRORS, BECAUSE THE ONLY VARIABLE IS THE AIR.
BLAST: a THICK atmosphere cannot be landed inside a narrow surface range in one pass. The honest fix
is two passes - place, build the atmosphere, re-fit against the greenhouse the body then actually
has - and that is the ordering behind the owner's note, 2026-09-08: "you need an atmo before the
goldilocks zone works". Not built; the overshoot is confined to hostile atmospheres nobody lives on.
AND A BREATHABLE WORLD IS THEREFORE PLACED BY THE BAND, NOT BY ITS TEMPLATE: a standard atmosphere
declares 280-310 K, which is a SURFACE range it reaches only with a greenhouse, so solving it as an
equilibrium lands it too close. The habitable zone is the right authority for atmospheres 4-9 and the
template is the right authority for everything else, which is the split the code makes.

### DATA-R45 A TRAVELLER MAIN WORLD BECOMES A MOON BY TWO DIFFERENT ROUTES, AND THEY ARE NOT THE SAME
BUCKET: DOMAIN - a designation and a consequence can produce the same shape and must not be merged.
WHERE: `worlds/mainWorldPlacement.ts` (`giantOccupyingBand`, and the host in `MainWorldPlacement`),
`traveller/importer.ts` (`applySatelliteTradeCodeIfNeeded`); gated by `mainWorldPlacement.spec.ts`.
RULE: trade code `Sa` is TRAVELLER DECLARING the main world a satellite. It is data, it is the
authority, and it holds whatever the habitable zone looks like. A GIANT OCCUPYING THE BAND is a
different thing entirely: Traveller's own generation says that when the habitable orbit is already
taken by a gas giant the UWP does not break - the main world becomes a moon OF THAT GIANT and still
sits inside the star's habitable zone, which is what preserves every environmental figure the UWP
states (atmosphere 4-9 needs those temperatures or the profile invalidates itself). One is stated,
one is derived. Both end at the same answer shape - a host that is not the star - which is exactly
why the placement model returns a HOST rather than an orbit, and exactly why they are easy to merge
by accident.
WHY: G87, and the owner asked for the second one by name because it is the trickier half. Merging
them loses information in both directions: an `Sa` world whose band happens to be empty would stop
being a satellite, and a world displaced by a giant would start claiming Traveller said so.
AND `Sa` DID NOTHING AT ALL UNTIL v3.1.27, measured rather than assumed: the method runs BEFORE
infill - deliberately, so its host counts toward `W` - which means the system holds the stars and
the main world and nothing else, so its search for a sibling to orbit always came up empty and it
returned. Every satellite main world ever imported came out as an ordinary planet round its star,
untagged. It now CREATES the giant, at the orbit the placement model chose for the world, so the
world becomes its moon and stays in the band.
BLAST: `W` is a HARD world count and NEVER includes moons (G32) - WITH EXACTLY ONE EXCEPTION, and it
is the owner's own ruling, 2026-09-08: "that is the one edge case allowed... it is a moon!", and
"For a satellite homeworld we can count that as 2 worlds". So the satellite main world AND its giant
both count. Every other moon stays uncounted. `isPlanet` in `generation/infill.ts` reads `roleHint`
and therefore counts a planet-sized moon, which is WHY that arithmetic comes out right - do not
"fix" it to count primaries only, which is what I nearly did before he ruled. The observable form,
gated in `mainWorldImport.spec.ts`: a satellite system ends with exactly ONE FEWER primary planet
than the identical non-satellite one.
The giant is chosen by MASS then by id, never by array order, because the answer must be identical
for two GMs importing the same sector.

### DATA-R43 A CATALOGUE ROW IS A CONTAINER OR A STAR, AND THE OTYPE ALONE NEVER SAYS WHICH
BUCKET: DOMAIN - a catalogue's type codes describe an OBJECT, not a record, and the same code means
different things depending on what else the row says. Move verbatim; any importer reading SIMBAD
meets this.
WHERE: `import/realsky/census.mjs` (`isContainerRow`, and the components-present filter in
`normaliseStarRows`), `stars.mjs` (`companionSpectralType`), `convert.mjs` (the unresolved-pair
sentence); gated by `multiples.spec.ts` against the real 16.5 ly census in `skyFixtures.ts`.
RULE: `**` is SIMBAD's multiple-star SYSTEM entry and is always a container. `SB*` is NOT - it means
"this star IS a spectroscopic binary", which is a statement about a STAR - so an `SB*` row is a
container only when its spectral type names a SECOND OBJECT. And that question has ONE answer,
`companionSpectralType`, because `parseStellarType(...).companion` returns whatever followed the
'+' and that is not always a companion.
WHY: D29, the owner's own report. `CONTAINER_OTYPES = /^(\*\*|SB\*)$/` matched Sirius A
(`* alf CMa`, SB*, spectral type `A0mA1Va` - a single star's type), so the PRIMARY was dropped as a
container because its component B was present. B then inherited the primary slot and a system called
Sirius contained one white dwarf. In the same census `* alf Cen` is ALSO `SB*` and IS a true
container, because its type reads `G2V+K1V` - so the otype cannot separate them and the spectral
type must. `HD 239960` is the other direction: `**` with the single type `M3`, and still a container.
THE SECOND HALF COST A SHIPPED BUG OF ITS OWN: SIMBAD writes `M2+V` for Lalande 21185 to mean "M2 or
later, luminosity class V". Read as a companion, it told GMs that a single red dwarf was an
unresolved pair with a companion called "V". A real companion starts with a spectral letter
(OBAFGKMLTY) or D for a white dwarf; a bare Roman numeral is a luminosity class.
BLAST: the components-present filter still drops a container only when component rows are actually
in the result, which is what keeps Ross 614 and three others on the map at all - they come back as a
container with no components. A container whose companion the census does NOT resolve stays one
body and SAYS so; splitting it needs a separation the row does not carry (DATA-R24, DATA-R4).
Procyon is the case nobody reported: `* alf CMi` is `SB*` with `F5IV-V+DQZ` and Procyon B is not in
the census, so it correctly imports as one body that names its missing companion.

### DATA-R44 THE REAL-SKY SUITE BEGINS AFTER THE FETCH, SO EVERY FAULT IN THE FETCH IS INVISIBLE TO IT
BUCKET: ARCHITECTURE (test coverage) - a suite that starts downstream of a boundary cannot see
anything wrong at it, and a green suite over a blind spot reads exactly like a green suite over
working code.
WHERE: every `*Adql` builder in `import/realsky/query.mjs` and the loaders in `catalogue.mjs`;
the fixtures they are NOT tested through are `skyFixtures.ts`.
RULE: the realsky specs feed `convertRegion` rows DIRECTLY. Nothing in the suite runs a query, and
nothing asserts what a query ASKS FOR - so a wrong SELECT, a wrong WHERE, or a row limit that does
not scale is green. When you change a query, the gate is on the QUERY (what it names, what it omits,
how its bounds move with the region), because no transform test will ever reach it.
WHY: D29 was FOUR faults and THREE of them were in the fetch, which is why it survived a 4,500-test
suite and a year of use.
  (1) THE SELECT. `SIMBAD_STAR_COLUMNS` never asked for a size, so every real star imported at its
      class-band midpoint - and `stardefaults.ts` opened by DOCUMENTING that the catalogues supply
      those figures. The assumption was prose in a header, so nothing could go red.
  (2) THE WHERE. `plx_value > 0` is correct for "which stars are in this volume" - a star with no
      distance cannot be placed - and WRONG for "who are the members of this system", where the
      distance is the parent's and already known. One clause, copied into three queries, right in one.
  (3) THE LIMIT, and this one was shipped by the session fixing the other two. `top 40` is ample for
      the 16.5 ly census the fixtures are cut from (NINE containers) and silently truncates the 41 ly
      fetch the dialogue actually makes (SIXTY-SEVEN). It returned exactly 40 rows, Luhman 16's
      members were not among them, and all seventeen tests still passed. **A LIMIT SIZED FOR THE
      FIXTURE IS INVISIBLE TO THE FIXTURE.** It was caught by importing in a browser, not by the suite.
  Only the fourth - the container rule - lived in the transform, and that one the fixtures DID catch
  the moment they held real catalogue rows instead of synthesised ones.
THE TWO RULES THAT FALL OUT: a row limit is bounded by the same thing its result must COVER (per
object, or per set - `simbadComponentsAdql`'s 8 is per-star and correct; `simbadComponentsOfAdql`
must scale with the number of parents). And THE DIALOGUE FETCHES AT A WIDER RADIUS THAN THE ONE
IMPORTED - `Math.max(r, 41)` in `RealSkyImportModal`, so a slider move never refetches - so the
region a query actually sees is never the region under test.
BLAST: swept 2026-09-08, and there are exactly three row limits in the query layer; the other two
are bounded per-object and are correct. Any NEW query that answers about a SET must state what
bounds it. And the standing verify-in-the-browser rule is not decoration here: it is the only thing
that exercises this layer at all.

### DATA-R42 A REAL STAR'S SIZE IS DERIVED, WITHIN A DECLARED DOMAIN, OR IT IS NOT CLAIMED
BUCKET: DOMAIN + ARCHITECTURE - domain: the catalogue that names a star does not measure its size,
and the relation that recovers one is calibrated over a RANGE that must be enforced rather than
assumed. Architecture: a substituted figure carries its provenance PER FIGURE, because the three
numbers can come from three different places on the same star.
WHERE: `import/realsky/starSize.mjs` (the relations, their domains and the precedence),
`query.mjs` (`simbadStarFluxAdql`, `simbadStarTeffAdql`), `catalogue.mjs` (`loadStarSizes`),
`convert.mjs` (`starNodeFromCensus`, `figureSourceSentence`), `types.ts` (`FigureSource`);
gated by `starSize.spec.ts` against twelve stars with independently determined radii.
RULE: SIMBAD's `basic` HAS NO MASS, RADIUS OR TEMPERATURE COLUMN and SIMBAD publishes no stellar
mass anywhere - so there is nothing to "just add to the SELECT", and anyone told otherwise should
re-read TAP_SCHEMA before believing it. A size is DERIVED from what is measured (a temperature from
`mesFe_h`, magnitudes from `allfluxes`, the parallax from the census row, a direct diameter from
`mesDiameter` for about one star in seven) and every relation states the range it is allowed to
answer in. OUTSIDE ALL OF THEM THE CLASS BAND STAYS, flagged `typical`. Degenerate and substellar
objects are excluded from every relation - their bands are the honest answer (DATA-R24).
WHY: D29, the owner's report off the live 3.1.0 - "the importer still not adding the radii or masses
for real stars". Every imported star carried its band midpoint: Proxima at 0.400 Rsun against a true
0.154. AND THE DOMAIN IS THE WHOLE LESSON, not a detail of it: Flower's bolometric correction
recovers Sirius A to 1.740 Rsun against 1.711, and hands that same Proxima 0.887 - 476% out, and
confidently. One relation applied everywhere is worse than the band it replaced, because a band
midpoint at least says it is one.
BLAST: `figureSources` is per figure and `typicalForClass` is COMPUTED FROM IT in one place
(`starNodeFromCensus`), so the two cannot disagree - do not set the boolean directly. A star whose
radius or temperature is replaced must have its THERMAL luminosity recomputed (PHY-34), while a band
that DECLARES a non-thermal output keeps it: `luminosityDeclared` is what tells them apart. The
parallax comes from the CENSUS row and not from the size query, which is why `deriveStarSize` looks
like it silently does nothing if you hand it only a size record. `loadStarSizes` must keep swallowing
its own errors - a missing size is a less good star, never a failed import.
NOT A LICENCE TO WIDEN A DOMAIN TO COVER A STAR YOU WANT ANSWERED. The bands exist for that.

### DATA-R5 The shared real-sky core must stay plain, dependency-free ESM
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: code shared by two runtimes must be written for the
POORER one, and a violation type-checks, bundles and passes every test on the richer one while
breaking the other.
WHERE: `src/lib/import/realsky/{constants,positions,stars,planets,convert,query,clusterGate}.mjs`
RULE: these files are imported by BOTH the Vite app and `scripts/starmap-build/build-starmaps.mjs`,
which runs under plain `node`. No TypeScript, no `$lib` alias, no Svelte imports — use relative
paths. App-only logic (`fillout.ts`, `stardefaults.ts`) is `.ts` and may use `$lib` freely.
WHY: a `$lib/…` import inside `convert.mjs` type-checks, bundles and passes every browser test while
breaking the build kit — and the kit is what regenerates the shipped maps, so the damage surfaces
later, as DATA-R1's failure mode.
BLAST: `node -e "import('./src/lib/import/realsky/convert.mjs')"` is the cheap check.

### DATA-R6 The Exoplanet Archive is ALWAYS CORS-blocked in a browser; the proxy is the live path
BUCKET: PLATFORM (browser CORS; a named external service) + ARCHITECTURE - the 'which source
answered' label must stay honest, because a stale offline snapshot must never read as live data. It
had been serving every browser import, silently.
WHERE: `src/routes/api/realsky-tap/+server.ts`, `src/lib/import/realsky/catalogue.mjs`
RULE: the archive's TAP endpoint sends no `Access-Control-Allow-Origin`, so a direct browser fetch
fails deterministically — SIMBAD does send it and works direct. `loadArchiveRows` tries direct (for
node, where CORS does not exist), then the same-origin proxy, then the bundled snapshot, and reports
which answered. The proxy forwards SELECT-on-`pscomppars` only; it is not an open proxy.
WHY: measured from the deployed origin after it looked like flaky availability. It was not
intermittent: every region import in the browser had been served by the offline snapshot, silently.
BLAST: adding Gaia or VizieR — check their CORS before assuming direct fetch works, and keep the
"which source answered" label honest, because a stale snapshot must never read as live data.

### DATA-R7 The archive's DENSITY is usually not evidence — it is the mass again, in disguise
BUCKET: DOMAIN + ARCHITECTURE - domain: above the giant threshold a high density means hydrogen
squeezed by self-gravity. Architecture, and this is the portable half: A CATALOGUE COLUMN CAN BE
COMPUTED FROM OTHER COLUMNS AND STILL LOOK INDEPENDENT - check provenance before treating it as
evidence.
WHERE: `src/lib/import/realsky/planets.mjs` (`defaultMakeup`, `estimateRadiusRe`); the `pl_dens` column
RULE: pscomppars BACK-FILLS `pl_rade` from `pl_bmasse` when no radius was measured, using essentially
the same Chen-Kipping relation `estimateRadiusRe` implements four lines above — 135 of the 182
committed cache rows reproduce it to within 1%, most to within 0.3%. `pl_dens` is then computed from
that pair (174 of the 179 rows carrying one reproduce exactly from the row's own mass and radius). So
for three quarters of the catalogue a density test is a MASS test wearing a density costume:
`pl_dens > 4` is true over 0.162–3.50 Me and false everywhere else below the giant threshold. Treat
`pl_dens` as evidence only once the radius is known to have been MEASURED, and never as a proxy for
"rocky" above the giant threshold, where a high density means hydrogen squeezed by self-gravity.
WHY: the density branch was tested before mass, so eps Ind A b — 6.5 Jupiter masses at 1.16 Jupiter
radii, a genuine 5.56 g/cc, all three figures correct — imported as 62% rock while the classifier,
reading the same mass and radius, called it a Super Jupiter (D17). The same circular number underlies
the uniform 55% ice every 4–40 Me planet receives (D7): the map cannot express a rocky super-Earth,
by construction, and no measurement in it disagrees.
BLAST: any new consumer of `pl_dens`, and any second catalogue — computed/back-filled columns are a
convention of these archives, not an accident of this one, so check provenance before trusting a
column that looks independent. `estimateRadiusRe` is currently DEAD for both bundled maps for the
same reason: every row already carries a `pl_rade`, so the fallback never fires.

### DATA-R8 NEVER CONCLUDE ANYTHING ABOUT A BODY FROM A FIELD YOU READ DIRECTLY — find who reads it
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable and first-order for any engine with a load-path
strip and derive-on-absence accessors: A STORED FIELD IS NOT WHAT THE APP SEES. Also the map's best
lesson about ITSELF - a rule named after the field it was learned from only catches that field; name
it after the MISTAKE.
THE CUE, and it is the whole point of this entry: **you are about to say "field X is unset / wrong /
contradictory" on the strength of having read X out of a JSON file or off a node.** Stop there. Ask
who READS X in the running app. If the answer is "an accessor that derives X when it is missing", or
"nobody, the load path deletes it first", then what you measured is not what the app sees and the
conclusion is wrong — not approximately, but backwards.

AMENDED BY B82 (v2.1.851): STEP (1) WAS UNSAFE IN THE OTHER DIRECTION TOO. `DERIVED_FIELDS` had
drifted eight releases behind the engine, so "is it in the strip list?" answered NO for sixteen
fields the processor writes — a reader checking the list would have concluded the stored value was
authored and trusted it. Measured, not read: `orbitalRadiation`, `irradiationDose`, `volatiles`,
`surfaceSpectrum`, `vegetation`, `beltInnerEdgeRadii`, `auroraEmitters`, `flareActivity`, the three
`resonance*`, `starTidallyLocked`, `orbitalStability(+Details)`, `magneticField` and `tidallyLocked`,
plus the whole `hazard/*` tag namespace. All now stripped or declared. **The list is no longer the
authority — `derivedFieldDrift.spec.ts` is.** It diffs a body's key set across `process()`, both
added keys AND overwritten ones, and fails on anything neither stripped nor declared in
`NOT_STRIPPED` with a reason. So step (1) is now: read that test's two lists, not the strip list
alone, and if a field is in neither the test is already red.
AND THE CONVERSE BIT: three fields are derived for MOST bodies and authored for some, which no flat
list can express — a star's `magneticField` (never re-derived, so stripping it zeroes every star),
a GM's manual field or manual tidal lock, and `rotation_period_hours`, which the engine rewrites for
a locked body but which is INPUT for a spin-orbit resonance. Stripping that last one cost Mercury
its real 1407.6 h day and reclassified it `planet/terrestrial` -> `planet/hot-eyeball`. B82
recommended stripping it; the measurement said no.
THE TEST, in order: (1) does the load path STRIP this field (`DERIVED_FIELDS` in `importFixup.ts`)?
(2) is there an ACCESSOR — `makeupFractions(body)`, not `body.makeup` — that derives it when absent?
(3) only if both are no, is the stored value the answer.

THIS ENTRY EXISTS IN THIS FORM BECAUSE ITS FIRST FORM FAILED. It was written after the `classes`
case, titled and scoped around `classes`, and filed here in the DATA (import) section — so when the
same worker hit the identical fault ONE DAY LATER on `makeup`, none of that matched what they were
looking at, and they shipped a wrong finding and had to retract it (v2.1.532). A rule named after the
field it was learned from only catches that field. It is named after the MISTAKE now, and the two
instances are demoted to examples. There are pointer comments at `makeupFractions` and at
`DERIVED_FIELDS` for anyone who never reaches this file at all.

EXAMPLE 1 — a stored `classes` array is a FOSSIL.
WHERE: `src/lib/system/importFixup.ts` (`stripBody`, the `autoClassify` branch);
`src/lib/system/classification.ts` (`classifyByFingerprint`)
RULE: `fixUpImportedSystem` sets `body.classes = []` for every body EXCEPT one pinned with
`autoClassify: false`, and the processor re-derives from scratch. So the `classes` array sitting in
`static/example-starmaps/**` and `static/examples/**` records what some earlier build believed, not
what the app shows today — and the same goes for every other name in `DERIVED_FIELDS`. An audit of
classification MUST run the real load path (`systemProcessor.process(fixUpImportedSystem(sys, pack), pack)`),
because reading the file answers a different question. The one exception is a body pinned with
`autoClassify: false`, which really does keep what it was authored with.
WHY: D11 reported four bodies carrying a rocky AND a giant base class at once (`planet/desert +
planet/cloudless-gas-giant`, `planet/ice + planet/ice-giant`, …) and offered two candidate causes.
Measured on loaded data, all four contradictions turned out not to exist — the pairs are stale strings
the load path deletes, and Iota Horologii b loads as `planet/super-jupiter` alone. Both candidate
causes were also wrong: `classifyByFingerprint` takes `[0]` of the sorted bases and then appends only
`kind === 'modifier'`, so it cannot emit two bases at all.
EXAMPLE 2 — a stored FIELD where the app calls an ACCESSOR that derives when it is absent.
`body.makeup` is empty on 107 of the 226 non-star
bundled bodies including Jupiter — and it does not matter, because every consumer calls
`makeupFractions(body)` (`physics/makeup.ts`), which infers a composition from mass and radius when
the field is missing and returns gas 0.80 for all four Sol giants. An audit of `n.makeup?.gas ?? 0`
concluded the giant test was dead for Jupiter; through the accessor it is true for every giant. Before
concluding a field is unset, check whether anything reads it directly at all.
BLAST: any audit of `classes` or `image`. (The second answer to "which classes are mutually
exclusive" — a hand-maintained `baseArchetypes` Set in the legacy rules path listing ~17 of the
rulepack's 64 `kind: 'base'` fingerprints — is GONE with that path, v2.1.890-beta / B67.)

### DATA-R18 A BAND is a range to draw from; a DESIGNATION is what a star IS. Bodies hold designations
BUCKET: DOMAIN + ARCHITECTURE - domain: a BAND is a range to draw from and a DESIGNATION is what an
object turned out to be, and a designation is COMPUTED from position so there is nothing to author.
Architecture: one string is the template, the picker entry, the description key and the class.
WHERE: `physics/starDesignation` (`starClassKeyFor`, `isBandKey`, `bandKeyOf`); the pack's
`statTemplates`; `system/importFixup.resolveLegacyStarClass`.
RULE: the pack keeps BANDS — `star/G`, `star/K-III` — and a pick chooses one. A BODY holds the
designation the draw produced: `star/G2V`, `star/M6V`, and for an imported star its own catalogue
type, `star/M1.5Iab`. No body may hold a bare letter; owner, 2026-08-16: *"O is dead, O1a is valid."*
A GIANT KEEPS ITS BAND KEY and that is not an exception: the subclass ladder is main-sequence, so
`star/K-III` states everything that can honestly be said, and `K III` is exactly how it reads.
WHY: a bare letter as a body's class was two claims in one string — the range it came from and what
it turned out to be — so every G dwarf a GM placed was the same star, and the engine could not say
what any of them was. Splitting the two is what let the full designation space in without a 700-key
pack (B46b's grid trap): a designation is COMPUTED from position, so there is nothing to author.
BLAST: any lookup keyed on `classes[0]` must resolve through `bandKeyOf` — stat template, class
portrait and the editor's dropdown all do, and a supergiant that resolves by LETTER alone gets the
red dwarf's band and the red dwarf's picture (D19 by another route). `bandKeyOf` folds II up to I and
IV down to V through the importer's own `LUMINOSITY_BAND`, because the pack states three positional
bands per letter and not seven. The load path migrates saved files; an AUTHORED star keeps its letter
and gains only the digit, on the same `autoClassify` test `SystemProcessor` uses to decide whose data
a class is.

### DATA-R10 A star's class is (LETTER, LUMINOSITY CLASS). The letter alone determines nothing but colour
BUCKET: DOMAIN + ARCHITECTURE - domain: an M dwarf and an M supergiant share a temperature and share
NOTHING ELSE; and the catalogue's own notation is full of traps (a companion after '+', a lowercase
'd' that is not a white dwarf, '+V' meaning 'or later'). Architecture: parse ONCE at the boundary
into a structured field.
WHERE: `src/lib/import/realsky/stars.mjs` (`parseStellarType`, `starClasses`, `starParamsFromType`),
`static/rulepacks/starter-sf/stars.json` (`statTemplates`), `CelestialBody.stellarType`.
RULE: an M dwarf and an M supergiant share a temperature and share NOTHING ELSE. Mass, radius and
luminosity come from the letter AND the luminosity class together, which is why the pack key names
both — `star/M-I`, not `star/M`. Parse the class ONCE, at import, into the structured `stellarType`;
never re-read the MK string at a use site.
WHY: D19. Antares (`M1.5Iab+B2Vn`) imported at 0.265 Msun against a real ~12-15, 1.24e-2 Lsun against
~75,000, and 0.4 Rsun against ~680 — mass out ~50x, luminosity ~6 million, radius ~1,800. It lands on
exactly the stars a user will check, because bright stars are overwhelmingly NOT main sequence.
BLAST: **THREE TRAPS, ALL OF WHICH BITE SILENTLY.**
(a) **ORDER.** `starClasses` returns `[star/<letter>, star/<full MK string>]` — LETTER FIRST. So
`classes.map(...).find(Boolean)` matches the letter on element 0 and never reaches anything behind
it. A luminosity lookup inserted AFTER that find does nothing at all and looks like it works. It has
to go first.
(b) **THE COMPANION MUST BE SPLIT OFF BEFORE THE CLASS SCAN.** `M1.5Iab+B2Vn` read left to right
gives `V` from the companion and turns the supergiant back into a dwarf — the original bug, exactly.
And `+` is not always a companion: SIMBAD's `M2+V` for Lalande 21185 means "M2 or later, V".
(c) **CASE.** The white-dwarf test was `/^D/i`, and SIMBAD writes a LOWERCASE `d` prefix for an
ordinary dwarf. `dM6` (Wolf 359), `dM4` (Ross 128), `dM3` (AD Leo) were all classified `star/WD` —
four stars inside 16.5 ly imported as white dwarfs. An uppercase D is a white dwarf; a lowercase d is
a class-V marker. Never fold case on a spectral type.
ALSO: `starParamsFromType` has a SECOND caller inside `convertRegion` that feeds star mass to
`groupIntoSystems`, so changing a mass band can MERGE two map systems. Re-measure the system count
across a fixed set of census rows before and after — it was unchanged here (55 / 159 / 716 systems at
16.5 / 25 / 41 ly), but that was measured, not assumed.

### DATA-R15 TWO GENERATORS SHARING AN ID NAMESPACE WILL COLLIDE, AND IT FAILS SILENTLY
BUCKET: ARCHITECTURE - two id rules over one namespace must be UNABLE to collide, not merely
unlikely to. Nothing errors: one node wins, the other's relationships resolve to it, and the map
looks plausible and is quietly rearranged.
WHERE: `src/lib/import/realsky/convert.mjs` — the star id and the planet id.
RULE: if two different KINDS of node are given ids by two different rules, the rules must be unable
to produce the same string. Not unlikely to — UNABLE to.
WHY: companion stars were numbered by POSITION (`<slug>-b`, `<slug>-c`) and planets by their
catalogue LETTER (`<slug>-b`). **Proxima Cen b and Alpha Cen B are the same id**, so the most
recognisable system in the catalogue imported wrong.
BLAST: **NOTHING ERRORS.** A duplicate id throws nowhere. The processor's lookups are keyed by id, so
one of the two simply wins and the other's relationships resolve to the wrong node: measured, the
planet came out of `process()` re-parented onto the PRIMARY, 10,400 AU from the star it orbits, while
the companion was shunted into an auto-barycentre. The map looks plausible and is wrong. This is the
failure mode to fear from an id scheme — not a crash, a quietly rearranged system.
FIX SHAPE: make the collision impossible by construction (`<slug>-star-b` cannot be a planet letter),
then add a uniqueness assertion over a REAL import rather than a fixture — the fault only appears
when a multi-star group also has planets, which no hand-built fixture had. Keep a defensive
uniquifier that REPORTS: silently renaming would hide the next one.
ALSO: the primary keeps `<slug>-star`, so every `parentId` and `orbit.hostId` built from it is
unchanged — renaming the primary would have been a far larger change for no gain.

### PHY-17 A LUMINOSITY CLASS IS RADIUS AT A TEMPERATURE, never brightness
BUCKET: DOMAIN + ARCHITECTURE - domain: a luminosity class is RADIUS AT A TEMPERATURE, and
brightness alone can never tell you a B0V is a dwarf. Architecture, and this is the shape to copy:
THE CLASSIFIER TESTS THE SAME BANDS THE GENERATOR DRAWS FROM, so 'pick X, get X back' is structural
rather than hoped for.
WHERE: `system/starBandMatch.ts` (`matchStarBand`, `luminosityClassFromPosition`), consumed by
`classifyStar` when a pack is passed; pinned by `starBandMatch.spec.ts` and
`physics/starClassification.reference.spec.ts`.
RULE: classify a star by its POSITION against the pack's own bands — radius at a given temperature —
not by how luminous it is. That makes classification the exact INVERSE of generation: the same bands
the generator draws from are the ones the classifier tests, so "pick X, get X back" is structural
rather than hoped for. Radius comes from the pair already present: `R = sqrt(L) / (T/Tsun)^2`.
WHY: `classifyStar` cut on ABSOLUTE luminosity (`logL > 4` supergiant, `> 1.5` giant) and got FIVE OF
TEN published reference stars wrong — Vega came back "III Giant", B1V and O5V "I Blue Supergiant".
The fault is conceptual, not a bad threshold: **a B0V genuinely IS 10^4.5 Lsun, so brightness alone
can never tell you it is a dwarf.** What separates a K dwarf from a K giant is 40x in radius at the
same temperature, which is what surface gravity — and therefore a luminosity class — actually means.
BLAST: **THE CHEAP FIX WAS MEASURED AND DOES NOT WORK, so do not retry it.** Making the test relative
to a main-sequence line needs a ZAMS proxy, and of the two candidates the linear-in-logT line breaks
Proxima into a false subdwarf while the mass-luminosity relation collapses Rigel and Betelgeuse below
any threshold that keeps Vega on the main sequence. The failure modes sit at opposite ends of the
sequence; no single relative threshold classifies all ten. **The `pack` argument is OPTIONAL and the
legacy cuts still run without it** — every caller that can pass a pack should, and the reference
fixture asserts BOTH paths so the difference is provably the pack and nothing else.

### PHY-14 A REMNANT'S MASS AND ITS PROGENITOR'S ARE TWO FRAMES, AND ONE PARAMETER CARRIED BOTH
BUCKET: DOMAIN - present state (T, L, R, M) is a POSITION; (initial mass, age) is a TRACK; a
remnant's identity lives on the track and cannot be read off the position. Move verbatim - an
evolution engine meets this on day one.
WHERE: `physics/stellar-evolution.ts` — `classifyStar`'s remnant branch and `deriveStarFromHR`;
pinned by `starClassification.reference.spec.ts`.
RULE: `massKg` is the object's OWN mass, always. A remnant's IDENTITY is a fact about the star it
came from, so it is decided by `progenitorMassKg` when that survived generation — thresholds ~8
solar (supernova to a neutron star) and ~25 (collapse to a black hole). With no progenitor recorded,
fall back to the REMNANT limits: Chandrasekhar ~1.4 and Tolman-Oppenheimer-Volkoff ~2.2-3, which are
real physics and agree with the pack's own bands (WD 0.6..1.4, NS 1.4..2.2, BH 3..100).
WHY: the remnant branch tested the object's `massKg` against PROGENITOR thresholds. It was correct
for its only caller — `deriveStarFromHR` passes the progenitor mass as `massKg` — and wrong for the
reading every other caller would make. **Measured: hand it the pack's own `star/NS` band midpoint of
1.80 solar and it returns WHITE DWARF, because a real neutron star (1.4-2.2) can never satisfy
`> 8`.** `star/BH` passed only because its band midpoint happens to be 51.5.
BLAST: **this is the frame error the owner named — *"the HR surface alone can't do stellar remnants
as that requires star type + TIME"*.** Present state (T, L, R, M) is a POSITION; (initial mass, age)
is a TRACK; a remnant's identity lives on the track and cannot be read off the position. **Anything
that generates a remnant must carry the progenitor mass forward, or the round-trip fails for every
one of them.** The signatures already took the inputs; only the branch read the wrong one.

### PHY-15 THREE THINGS A BODY RADIATES, ONE SOURCE FIELD EACH — never conflate them
BUCKET: DOMAIN + ARCHITECTURE - domain: three independent radiative mechanisms, one source quantity
each, and A GAS GIANT IS A RADIATION SOURCE WITH ZERO LUMINOSITY. Architecture: one source FIELD is
not one source SET; and before fixing a physics branch, check that something READS its output.
WHERE: `radiationOutput` on a star; `physics/radiation.ts` (`calculateTotalStellarRadiation`,
`photonParticleSplit`, `beltParticleFlux`); `physics/ionisingOutput.ts`; `flareActivity` +
`overrides.flareActivity`.
RULE: a body irradiates its neighbours by THREE independent mechanisms, and each has exactly one
source quantity. Reading one where another is meant is the recurring fault here.

  1. **BOLOMETRIC LUMINOSITY** — `radiationOutput`, in L(sun). DERIVED from radius and temperature
     (`L = 4piR^2 sigma T^4`, exact) for every thermal emitter; a BAND states it only for the four
     non-thermal classes whose output is accretion- or magnetosphere-driven (`BH`, `BH_active`, `NS`,
     `magnetar`). Flux is `radiationOutput / d^2` and there is ONE function that sums it.
  2. **IONISING OUTPUT** — `L_bol x (L_X/L_bol)`, where the FRACTION is the magnetic dynamo's, not
     the star's size. Driven by `flareActivity` (class and age), spans 1e-7 (quiet Sun) to 1e-3
     (saturation, an observed ceiling). **This is why a flare barely changes brightness and changes
     ionising output a thousandfold**, and why the two have separate controls with a lock between.
  3. **TRAPPED-PARTICLE BELTS** — a magnetised, rotating host bombarding a close moon. The source is
     the host's FIELD STRENGTH and SPIN PERIOD, and NOT luminosity at all. **A gas giant is a
     radiation source with zero luminosity** — Io is not lit by Jupiter, it is bombarded by it.

WHY: three separate faults, all from conflating these. `radiation_output` was a free band that drifted
60,000x from the radius and temperature beside it (B57). The star editor labelled bolometric
luminosity "Ionising Radiation Level", so the only lever for "make this star dangerous" also made it
brighter — and taking a red giant up in it produced a contradiction complaint instead of a flare.
And the flare tag was once gated on LUMINOSITY, which is backwards: a luminous O star is not
especially flare-prone and an M dwarf, which is, is feeble.
BLAST: **one source field is not the same as one source SET, and that is the trap that survived
longest.** Two copies of `radiationOutput / d^2` existed, agreeing on the formula and disagreeing on
who counts: `isLuminousSource` (stars AND self-luminous brown dwarfs) against `roleHint === 'star'`.
A moon of a brown dwarf was irradiated for its temperature and radiation, and not for its
atmosphere-retention check. Deleted; `calculateTotalStellarRadiation` owns the set as well as the sum.
**CORRECTED 2026-08-16 — the "atmosphere retention reads starlight only" note above was WRONG, and
the way it was wrong is worth keeping.** That check computed `retainsAtmosphere` and NOTHING READ THE
RESULT: dead since the real model landed. It was convincing enough that the belt term was added to it
before anyone noticed the variable was unused — a fix to a dead branch, which would have looked like
progress and changed nothing. Deleted. **The live model is `physics/atmosphere.ts`** (Jeans escape
plus XUV and wind erosion, scaled by magnetic shielding), and that is where belt bombardment belongs
if it is ever modelled as a stripping term. **The lesson generalises: before fixing a physics branch,
check that something reads its output.**

### PHY-16 An ageing profile is keyed on MASS, never on the star's TYPE
BUCKET: DOMAIN + ARCHITECTURE - domain: a star does not evolve as it does BECAUSE it is a G dwarf;
it is a G dwarf because of the mass that also sets how it evolves. Architecture: ageing PRODUCES
state, classification READS state, nothing reads the class back out. First-order for an evolution
engine.
WHERE: the [[B48]] star-classification workstream; `docs/dev/type-vocabulary-prev4.md` section 9.4.
The pattern it protects is PHY-1's corollary — a derived CLASS is never a physics input.
RULE: **ageing PRODUCES state (T, L, mass, radius); classification READS state; nothing reads the
class back out.** An ageing profile is selected by the star's MASS, never by `body.classes`, and
classification may not consult anything ageing wrote downstream of it.
WHY: **THE REQUIREMENT'S OWN WORDING POINTS THE WRONG WAY, WHICH IS THE ONLY REASON THIS ENTRY
EXISTS.** The owner's form is *"each star has an ageing profile"*, which reads naturally as
profile-keyed-by-TYPE — and that closes the loop. The physics says otherwise and resolves it: a star
does not evolve as it does BECAUSE it is a G dwarf; it is a G dwarf because of the mass that also
sets how it evolves. Mass is upstream of both, so keying on it is both correct and one-way.
The same class-from-class direction is already the fault in three shipped places — `starCategory =
categoryForClass(classes[0])` ([[B51]]), `stardefaults.ts:27` reading `classes[0] ?? 'star/M'`
([[B49]]) and mk-lum 6.4 — so it is a habit, not a slip.
BLAST: rolling ageing into classification puts the two in one room. If the loop closes,
`src/lib/system/idempotence.test.ts` is the only thing that will tell you, and it will tell you late.
Settle the direction before writing code, not after.

### PHY-28 "Has ground" is `hasSolidSurface`, and it is the ONLY one of the four gas-threshold questions with a predicate
BUCKET: DOMAIN + ARCHITECTURE - domain: 'has ground', 'is a giant', 'draws as a giant' and 'has a
surface to rust' are FOUR questions sharing one boundary; and a dense star infers as rocky, so 103
of 141 stars passed the bare test. Architecture: one predicate turns a coincidence into a guarantee.
WHERE: `physics/makeup.hasSolidSurface` / `makeupHasSolidSurface` / `SOLID_SURFACE_MAX_GAS`
RULE: every site that asks "is there somewhere to stand" calls the helper — the habitability gate, the
geology/volatiles/cryo/ascent branches, the classifier feature zeroing, the cloud saturation floor, the
radiation place label, and the rule DSL via the `hasSolidSurface` FEATURE. A caller holding a bare
`Makeup` with no node uses `makeupHasSolidSurface`; that is the only other entry point, and
`hasSolidSurface` is defined in terms of it, so one comparison against 0.5 exists in the codebase.
It lives in `makeup.ts` beside `rendersAsGiant` deliberately: M1 records that those two can disagree
about an ice giant, and a reader comparing them needs both on one screen. It used to live in
`physics/radiation.ts`, which made the cloud model and the body editor import the RADIATION module to
ask a composition question.
WHY: B36 — nine inline copies of `makeupFractions(x).gas <= 0.5`, agreeing only by luck. The version
B11 replaced had been silently wrong for months. THE STAR EXCLUSION IS THE PART THAT MATTERS: a dense
star infers as ROCKY, so measured across every bundled map and example, **103 of 141 stars passed the
bare inline test as having solid ground** — including Sirius B and Proxima. None of them reaches those
gates today, because each caller happens to check `roleHint` first. The helper turns that coincidence
into a guarantee. Sol never showed it because the Sun is low-density enough to infer as a giant, which
is why the derived baseline is byte-identical and proves nothing on its own.
BLAST: **read M2 before adding a caller.** `makeup.gas` against 0.5 answers at least four questions —
*has ground*, *is a giant*, *draws as a giant*, *has a surface to rust*. They share a boundary; they
are not one question in four spellings. B36 closed the has-ground list ONLY; the other three are still
inline on purpose. Do not route them here on the strength of the shared constant, and never substitute
`isGiant` for this (different boundary, and B33 records what happens when the two are confused).

### DATA-R17 ONE spelling of "what is this star class", and 'B' is why it must be a SHAPE
BUCKET: ARCHITECTURE + DOMAIN - architecture: resolve EXACT first, then by SHAPE, and returning
undefined is a real answer. A LATENT FALLBACK FAULT PRODUCES NO DIFF, which is exactly why nobody
finds it by looking at output. Domain: 'B' begins both a spectral class and a black hole.
WHERE: `src/lib/system/starImage.ts` — `spectralLetterOf`, `resolveStarImage`; pinned by
`starImage.spec.ts`. Callers: `BodyStarTab.updateImage`, `generation/star.ts` (both the portrait and
the base-class derivation), `generation/generateFromConfig.ts`.
RULE: a star class key resolves EXACT FIRST, then its spectral letter, then nothing. Returning
undefined is a real answer — a remnant with no portrait of its own gets NO picture rather than a
misleading one. The letter is extracted by the DATA-R13 shape test and never by taking `[0]`.
WHY: the lookup existed three times and disagreed everywhere except the exact hit, so the drift sat
in the fallback that no test walks (UI-C3's lesson, different table). The editor missed subtype keys
entirely (`star/G5V` matched nothing, so it set no portrait while the generator resolved `star/G`);
`generateFromConfig` indexed `split('/')[1][0]` unguarded and THREW on any class with no slash.
**AND THE OBVIOUS FIX IS THE TRAP: 'B' begins "BH" and is also a real spectral class**, so
"first character in OBAFGKMLTY" maps `star/BH` onto `star/B` and pictures a black hole as a hot blue
star. DATA-R13 counts three shipped bugs from that one letter; this would have been the fourth.
BLAST: **no fixture moved when this landed, and that is the point to carry forward** — every remnant
has its own pack key, so the exact hit always won and the fault was one pack edit away rather than
live. A latent fallback fault produces no diff, which is exactly why nobody found it by looking at
output. Deleting a pack key is the move that would have exposed it.

### DATA-R13 A LIST OF EXCEPTIONS GOES STALE; A TEST FOR THE PROPERTY DOES NOT
BUCKET: ARCHITECTURE - a list of exceptions goes stale and a test for the PROPERTY does not;
categorise from the parsed SHAPE, never from membership. A hardcoded exclusion list is correct only
until someone adds a class, and nothing tells them the list exists.
WHERE: `generation/star.ts` (the base-spectral-class derivation and `starCategory`),
`physics/stellar-evolution.ts` (`flareActivity`).
RULE: when the question is "does this class have a spectral letter", ask THAT, rather than keeping a
list of the classes that do not. A hardcoded exclusion list is correct only until someone adds a
class, and nothing tells them the list exists.
WHY: B46a. `star.ts` built a body's class array as `[star/<first letter>, <class>]` unless the class
appeared in `['star/red-giant', 'star/brown-dwarf', 'star/sub-brown-dwarf', 'star/magnetar']` — a
list that never mentioned WD, NS, BH or BH_active. Measured over 2,000 generated stars: **1.8%
carried a class `star/W`, 0.5% `star/N`, and a feeding black hole carried `star/B`.** None of those
three classes exists anywhere in the engine.
BLAST: **`B` IS THE THIRD COLLISION OF THE SAME LETTER, AND IT IS WORTH RECOGNISING ON SIGHT.** 'B'
begins "BH" and is also a real spectral class. It has now caused: a quiescent black hole drawing a
B-star flare rate (`/[WNB]/` minus the spectral letters cancelled itself); a fabricated `star/B`
class on every generated feeding hole; and a prefix test that matched `star/BH_active` as a B star
while extracting a base letter. **A LETTER IS NOT A TYPE.** Test the whole name, or test a SHAPE —
`/^star\/([OBAFGKMLTY])(?:\d|-(?:I|III)$|$)/` says "a spectral letter followed by something that
continues a spectral type", which `star/BH_active` fails and `star/M-III` passes.
ALSO: the same file categorised `star/red-giant` as `main_sequence_star`, which it is by definition
not, and gave `star/M-III` no category at all because it matched no list. Categorise from the parsed
shape, not from membership.

### DATA-R16 A PACK'S `liquids.json` IS AN OPTIONAL OVERRIDE, AND ITS 404 IS THE DESIGN WORKING
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: an absence deliberately tolerated must SAY it is
deliberate somewhere a reader of the SYMPTOM will look; and shipping an empty override to silence
the noise SETS an override, which is worse than the noise.
WHERE: `src/lib/rulepack-loader.ts:73-79`, `src/lib/constants.ts:36-41`, `src/lib/data/liquids.json`.
RULE: the solvent definitions are a BUILT-IN engine default, `import`ed at build time from
`src/lib/data/liquids.json`. They are never fetched and cannot go missing. The loader's separate
`fetch` for a pack-level `liquids.json` is a speculative probe for an OVERRIDE that most packs do
not ship; it is already inside a `try/catch` and a miss is normal. **Do not "fix" the 404, and do
not make the pack ship a no-op override** — `mainPack.liquids = {}` SETS an override rather than
leaving the default, which is worse than the noise.
WHY: D20 was raised as a FIX-NOW bug reading "the file does not exist and 5+ loaders ask for it".
Every part of that was wrong: the file exists, the loaders are test harnesses and all of them are
`existsSync`-guarded, and the one real fetch is deliberately optional with a comment saying so.
The console line is the browser logging a failed request — `try/catch` cannot suppress it, so it
will keep reappearing in diagnostic bundles and keep looking like breakage to whoever reads one.
BLAST: any future "clean up the console" pass. The honest fix, if it is ever worth doing, is to
have a pack DECLARE its files in the manifest so nothing speculative is fetched at all — which is
a schema change, not a loader tweak. Same shape as PHY-9: **an absence deliberately tolerated is
not a fault, but it must SAY it is deliberate somewhere a reader of the symptom will look.**

### DATA-R21 A CLASS TEST ANCHORED AT THE END SILENTLY EXCLUDES EVERY SUBTYPE
BUCKET: ARCHITECTURE + DOMAIN - anchor a match on a hierarchical vocabulary at the START. Real
members carry subtypes, and the bare form is the one nothing actually holds.
WHERE: `physics/starPlausibility.starImplausibilities` (`isSubstellar`), and anything else matching a
class name with a regex.
RULE: anchor a class test at the START — `/^star\/[LTY]/` — never at the end. Classes carry a SUBTYPE
in real data (`star/L7.5`, `star/T6`, `star/Y4`, `star/M8.5V`) and `classes[0]` is the subtyped one;
the bare `star/T` is `classes[1]`.
WHY: `/star\/(L|T|Y)$/` required the name to stop at the letter, so it matched none of the brown
dwarfs in the bundled map. Every one of them was then told it was "a brown dwarf rather than an L7.5
star" — the fault the owner reported as "undermassed brown dwarfs, so they are either defined wrong or
we are tagging wrong". The bands were also wrong (B74), but fixing them alone would have changed
nothing: this law does not read the bands.
BLAST: the sibling `isRemnant` on the next line is UNANCHORED and so was never affected — two tests
one line apart, written to different rules. Check both when either changes.

### DATA-R22 A BROWN DWARF HAS ONE DEFINITION, REACHABLE FROM BOTH ROLES
BUCKET: DOMAIN + ARCHITECTURE - domain: the star/planet boundary for a brown dwarf is genuinely
DISPUTED and some definitions go by formation, so every PHYSICAL quantity keys on mass and none on
role. Architecture: one object reachable down two paths must be identical either way; PRESENTATION
is the only permitted difference.
WHERE: `physics/substellar.ts`, `physics/luminosity.ts`, `cloudDecks.spaceWeathering`, the
`star/L,T,Y` bands in `rulepacks/*/stars.json`, the `planet/*-dwarf` fingerprints in
`classification.json`.
RULE: a brown dwarf may legitimately be filed as EITHER a star or a planet — the boundary is disputed
and some definitions go by formation rather than mass — so every PHYSICAL quantity must key on mass
and none on role. Presentation is the only thing allowed to differ.
WHY: two definitions of one object is this codebase's most recurring fault, and a brown dwarf is the
one thing that can arrive down either path. Pinned by `brownDwarfDualRole.spec.ts`, which files a
35-M_Jup object at 1300 K both ways and requires Teff, luminosity and weathering to be identical.
BLAST: mass bands are GENERATION bands as well as match bands in `statTemplates` (stars have no
match/range split, planets do), so widening one widens the other. That is correct here — a brown
dwarf's type genuinely does not follow from its mass — but it is not correct in general.
BLAST: the PLANET side stops at ~20 M_Jup (6,400 M_E), the ceiling core accretion can build to.
Heavier companions are `star/L,T,Y` however they are filed. Do not widen it back to the hydrogen
limit: that would make the planet side claim objects that cannot have formed as planets.

### DATA-R28 A MOMENTARY EVENT CANNOT DRIVE A LASTING MODE WITHOUT A LATCH AND A NAMED WAY OUT
BUCKET: ARCHITECTURE + PLATFORM (Svelte reactive-block self-invalidation) - durable: a MOMENTARY
event driving a LASTING mode needs a latch and a NAMED way out, and prefer a release the reader
performs to an invented interval nobody can defend.
WHERE: `player/clockOwnership.ts` (`gmClockTouched`, `gmHoldsClock`, `canReclaim`) and the latch
beside `gmTime` in `routes/catalogue/+page.svelte`.
RULE: when a rule reads "X takes the controls" and X is INSTANTANEOUS, the rule is incomplete. State
the latch that remembers X happened AND the condition that releases it - and prefer a release the
reader performs to one on a timer, because an invented interval is a number nobody can defend.
WHY: "any GM clock activity disables the player's time controls" plus "a stationary GM clock frees
them" is unambiguous while a clock RUNS and a flicker for a single drag: the controls vanish and
return within one frame, because a scrub ends with a still clock. Three releases were put to the
owner - a quiet period, the player takes it back, snap-without-locking - and he chose the second.
See `docs/dev/player-clock-ownership-design.md` section 10 for the whole rule as a table.
BLAST: the detector needs the PREVIOUS heartbeat, so it cannot live in a `$:` block that also stores
that heartbeat - the assignment invalidates the block's own dependency and it re-runs itself. It
belongs at the single point the value is assigned.
BLAST: two cases must NOT count as activity, and both are load-bearing: the first heartbeat of a
session (no predecessor, and counting it would lock out every player the moment a GM connected) and a
repeat of an identical heartbeat (the beat is periodic; the lock would never lift).
BLAST: `gmTime` is never cleared when a GM disconnects, so the latch survives them leaving. That is
survivable ONLY because the release is a button. A timer-based release would have hidden it.

### DATA-R29 A STORED ORBIT DESCRIBES A SHIP ONLY IF IT CARRIES THE PHASE AS WELL AS THE RADIUS
BUCKET: DOMAIN + ARCHITECTURE - domain: a circle is not an orbit without a PHASE, and elements must
be derived in the frame they will be READ in. Architecture: when one thing is described twice,
derive the second FROM the first at a known instant, rather than again from the same inputs.
WHERE: `transit/scheduler.reconcileConstructArrival`, `physics/orbits.circularElementsAtState`,
`transit/scheduler.samplePostJourneyState`.
RULE: when one thing is described twice - here by the journey sampler, which the GM draws from, and
by the elements on the node, which is all a player has - the second description must REPRODUCE the
first, not merely resemble it. Derive it FROM the first at a known instant rather than deriving it
again from the same inputs.
WHY: the heal wrote a radius and kept whatever `M0_rad`/`i_deg`/`Omega_deg` the ship was authored
with, so the two agreed about the circle and disagreed about where on it the ship was - measured at
12,951 km on a 6,536 km orbit, very nearly a diameter. It stayed invisible while a stamped vector
overrode the orbit on both sides, and would have appeared the instant that vector was dropped.
Now: ask the sampler where it puts the ship at the arrival instant, and store the circular orbit
through that state. Measured agreement 0.0 km at arrival, +1 h, +1 day and +1 year.
BLAST: the elements must be derived IN THE FRAME THEY WILL BE READ IN. A satellite's are quoted in
its parent's EQUATORIAL frame (C3/C9, `system/satelliteFrame.ts`), and `computeWorldPositions3D`
rotates every propagated offset by the parent's axial tilt on the way out. Deriving in the system
plane and storing without the inverse rotation came out 23.44 degrees wrong around Earth - the
planet's tilt exactly, and a 1,163 km miss.
BLAST: the radius must come from the sampler too, not from a second `parkingOrbitRadiusKm` call -
and note that `getOrbitOptions` reads the `system` argument, so omitting it derives a DIFFERENT
orbit from the one the sampler parks at. Two answers to one question is the [[B92]] fault again.
BLAST: a MASSLESS construct is propagated at its epoch forever (`worldPositions`, `isStationary`),
so any fixture without `physical_parameters.massKg` has a ship that never moves - and every phase
check then passes for the wrong reason. It cost an afternoon here.

### DATA-R30 A REPAIR THAT ONLY CHECKS THE HOST CANNOT SEE A CHANGE OF ORBIT
BUCKET: ARCHITECTURE - an idempotence test must compare EVERYTHING THE OPERATION WRITES; a subset
makes it a no-op for exactly the cases where the rest of the state is what changed. And widening a
self-heal needs a second guard, or 'heal on sight' becomes 'overwrite on sight'.
WHERE: `transit/scheduler.reconcileConstructArrival`, the idempotence test.
RULE: an idempotence test must compare everything the operation WRITES. Comparing a subset makes it
a no-op for exactly the cases where the rest of the state is what changed.
WHY: the test read `parentId === hostId && orbit.hostId === hostId` - true of every orbit change
ever flown, because a high-to-low transfer ENDS AT THE HOST IT STARTED FROM. So a ship that had just
lowered itself to 6,536 km kept a stored orbit of 767,944 km, a hundred and seventeen times out, and
its panel read "Earth: High Orbit" beside a transfer whose own tags said LOWERING ORBIT.
BLAST: widening the test needs a second guard or "heal on sight" becomes "overwrite on sight" - an
orbit whose epoch is LATER than the arrival was written by a GM who knew what they wanted, and a
journey that finished before they did does not get to undo it. Without that the repair fights a
hand-placed ship every tick and `placementHealCount` climbs, which is meant to mean something else.

### RENDER-S40 A SAMPLER THAT ANSWERS FOREVER MUST NOT BE WRITTEN DOWN FOREVER
BUCKET: ARCHITECTURE - stamp a derived value onto a record only while NOTHING ELSE CAN DESCRIBE the
thing; ask the STATE, never merely whether the sampler answered. ** ID COLLISION: this id is claimed
again at the methane entry below (search 'HOW MUCH METHANE'). Code comments cite both. **
WHERE: `SystemView.syncScheduledJourneysAtDisplayTime`, `transit/scheduler.needsStampedPosition`,
`holo/scene.setSystemBuild`.
RULE: stamp a derived position onto a node only while nothing else can describe the thing. A parked
ship has a host and an orbit; a ship in transit or adrift does not. Ask the STATE, never merely
whether the sampler answered.
WHY: `sampleJourneyKinematicsAtTime` keeps answering past the last arrival - it returns a live
parking orbit, which MOVES. Stamping it meant every ship that had ever arrived anywhere rewrote its
own node several times a second for the rest of the campaign. A changed node is a changed broadcast
snapshot, and a player's 3D scene rebuilds on every one: `setSystem` bumps `buildGen`, which discards
any ship-model load still in flight. ONE cause, three reported faults - the model never appeared on
the player view, the camera reset while following, and the ship sat at a GM instant instead of
orbiting on the player's own clock. Pinned as a FIXED POINT: 200 ticks, 0 rewrites (was 200).
BLAST: dropping the stamp is only safe because DATA-R29 made the stored orbit reproduce the sampler.
Do them in that order or the ship teleports to the far side of its orbit the moment the stamp goes.

### RENDER-S39 DRAW AN ORBIT FROM WHATEVER PLACES THE BODY, NOT FROM ITS ELEMENTS BY DEFAULT
BUCKET: ARCHITECTURE + DOMAIN - architecture: draw a path from the same function that PLACES the
thing on it, and key on WHICH placer, never on the node's kind. Domain: an inclined circle projects
to an ellipse of semi-minor a*cos(i).
WHERE: `SystemVisualizer.drawSystem` (the orbit-ellipse pass), `physics/orbits.orbitPathProjected`,
`physics/worldPositions.computeWorldPositions`.
RULE: a drawn orbit must be sampled from the SAME function that places the thing on it. When a view
places different nodes by different means, the line has to key on WHICH - never on what kind of node
it is.
WHY: the plan view drew every orbit as an ellipse from `a`, `e` and OMEGA alone. That is right for
anything the FLAT propagator also places, which is what the plan-view convention means. But a
construct with journeys is not one of those: the orrery injects `sampleJourneyKinematicsAtTime`,
which parks a ship on the plane it actually ARRIVED on, inclination and all. So the ship rode an
inclined circle while its line was drawn as a flat one, and the two met at two points and nowhere
else. Owner: *"the only orbit line missing is when a construct establishes an orbit - it shows on the
3D player view but NOT on the GM view"*, with a station's line correct beside it because the station
had never flown anywhere and so WAS placed by the flat propagator. Measured, on one Earth low orbit:
projected line 0.0 km from the ship, flat ellipse 342.6 km; and for the station, flat 0.3 km,
projected 112.0 km. Both are needed, which is the point.
BLAST: `computeWorldPositions` (the flat walk) has NO `frame` step - it never applies the parent's
axial tilt, while `computeWorldPositions3D` always does. So a projected path is right only for a node
the SAMPLER places (whose answer is already absolute) and wrong by the tilt for anything else. That
asymmetry is why the choice is made on who places it.
BLAST: an inclined circle projects to an ellipse of semi-minor `a cos i`. For an Earth low orbit at
6,536 km and a 23.4-degree tilt that is 5,999 km - INSIDE the planet's 6,371 km disc - so part of a
correct line is behind the planet graphic, which is drawn after it. Not a fault; expect it.
BLAST: the path is 128 Kepler solves and the pass is per frame, so it is memoised on the ORBIT
OBJECT. That is only a sound key because a parked ship stopped rewriting its node (RENDER-S36).

### RENDER-S37 "HAS A ROUTE" IS NOT "IS FLYING", AND THE DIFFERENCE IS A CLOCK
BUCKET: ARCHITECTURE - state outlives the event that produced it, so a question about TIME must be
asked live rather than answered once at build time. ** ID COLLISION: this id is claimed again at the
auroral-oval entry below, and it is cited from code with BOTH meanings. **
WHERE: `holo/scene.setSystemBuild` (orbit-ring build), `holo/scene.updateOrbitRings`,
`constructs/shipRoute.routeStateAt`.
RULE: a construct's orbit ring is suppressed while it is ON its course, which is a question about
TIME and must be asked per frame. Build the ring whenever there is an orbit; decide visibility live,
exactly as the surface lock beside it already does.
WHY: the ring was omitted at BUILD time for any construct that HAD a route - but a route outlives the
journey that made it (`routeOf` packs the path whether or not the ship is still on it), so a ship
that had finished a course drew no orbit line for the rest of the campaign. Owner: *"parked in low
orbit but does not have an orbital line"*. `routeStateAt` already answers the live question by
returning null outside the window - ask it rather than writing the window test a second time.
BLAST: `compactRoute` packs EVERY journey into one window, gaps included, so a ship idle between two
journeys still reads as "on route" - see the board.

### DATA-R26 A DERIVED READING NEVER JOINS A HOST FROM ONE SOURCE TO A NUMBER FROM ANOTHER
BUCKET: ARCHITECTURE + DOMAIN - architecture: before joining a NAME from one source to a NUMBER from
another, check they DESCRIBE EACH OTHER; neither half looked wrong on its own, which is why it
survived. Domain: a semi-major axis is an altitude above the host it was measured from and above no
other.
WHERE: `construct-logic.calculateFullConstructSpecs` (`orbit_string`), and any derivation that takes
an entity from its caller and a measurement off a node.
RULE: before combining them, CHECK THEY DESCRIBE EACH OTHER. A semi-major axis is an altitude above
the host it was measured from and above no other; if `orbit.hostId` is not the host being named, the
altitude is unknown and must be left unclaimed rather than computed.
WHY: `altitudeKm = a_AU * AU_KM - hostBody.radiusKm` took the host from the panel's resolver (Earth)
and the axis from the ship's stale record (3.05 AU, heliocentric). The subtraction gave ~456 million
km, which falls past every band, so the panel read **"Earth: Far Orbit"** with complete confidence -
Earth's NAME beside the radius of the Sun orbit the ship left months earlier. Neither half looked
wrong on its own, which is why it survived so long. B97; pinned in `construct-logic.spec.ts` by
reinstating the join and requiring that exact string back.
BLAST: the star branch one line above blends the same two sources the other way round - it prints
`a_AU` raw, so a ship parked 6,536 km above Earth reads "Sol: 0.00 AU" to anything that asks against
the star. One guard covers both; do not fix only the branch you were looking at.
BLAST: the same function was handed a DIFFERENT host by each of its four callers (the ship panel
resolved it, the transit planner read `parentId` raw, two others passed null). That is the visible
"Callisto: High Orbit" against "Jupiter: High Orbit" for one ship at one moment. One resolver,
every caller - and note that passing null is fine for a caller that only reads fuel and thrust.

### DATA-R27 A REPAIR KEYED TO A CLOCK NOTHING MOVES NEVER RUNS - AND AN UNCOUNTED REPAIR HIDES ITS CAUSE
BUCKET: ARCHITECTURE - key a self-healing pass to the clock the app actually ADVANCES, and make the
repair COUNT ITSELF on the record it repairs. Idempotence is what makes the count mean something.
WHERE: `transit/scheduler.reconcileConstructArrival`, called from `SystemView`'s display-time tick.
RULE: key a self-healing pass to the clock the app actually advances - DISPLAY time - and make the
repair COUNT ITSELF on the record it repairs. Idempotence is what makes the count mean something: a
heal that fires every tick reads in the thousands within a minute and says nothing.
WHY: the reconcile existed, was correct, and had never once run in ordinary play. It read the
ACTUAL/master clock, and `temporal.masterTimeSec` is written by exactly one control in Settings -
playing or scrubbing moves `displayTimeSec` and never touches it. So every ship that had ever arrived
anywhere was still carrying the orbit it departed from, and that ONE stale record produced four
unrelated-looking symptoms: a five-year orbital period beside a low parking orbit, a picker and a
panel naming different hosts, a ship frozen in space on every player view (B96), and an apparent need
to lock players to the GM's clock for any of it to look right. Owner, 2026-08-27: *"Display Time is
our main 't' for player/GM visualisation"* and *"record how many times you do this on the ship - if
it happens loads of times we still have outstanding issues"*. `placementHealCount` is that record:
0 or absent is healthy, a climbing count means something upstream is still writing ships wrong.
BLAST: the cost of display-keying is real and was accepted deliberately - scrub forward past an
arrival and it is committed, so a later scrub back to before the departure draws the ship at its
destination. The journeys still carry the truth for every moment in between.
BLAST: re-parenting is not enough on its own. `computeWorldPositions3D` prefers a stamped
`vector_position_au` OVER the orbit, so a healed ship still hung motionless at the point it stopped -
exactly 0 km per hour. The heal must drop the vector too, but ONLY for a parked ship: a drifter's
vector is the honest answer and a ship under way is being placed from its journey.
BLAST: the run-once autopilot backstop and the flown-past trim in the same tick still key off ACTUAL
time, and should - they commit the campaign forward. Only the placement repair moved.

### DATA-R14 EDIT A RULE PACK AS TEXT
BUCKET: IMPLEMENTATION (repo practice) - durable half: a load-and-re-dump makes the diff the WHOLE
FILE, so a reviewer cannot see what changed. Check the diff stat against what you intended to add.
WHERE: `static/rulepacks/**/*.json`.
RULE: load-and-re-dump rewrites the whole file to change one key. It reflows every line, so the diff
is the entire pack and a reviewer cannot see what actually changed — and any formatting the pack
relies on for readability is gone. Do a targeted string replacement and CHECK THE DIFF STAT: adding
fourteen distribution entries should be about fifty lines, not six thousand.
WHY: it happened here (coordinator, 2026-08-14 — 6,385 lines rewritten to add one key), and the
pack is the file most likely to be edited by someone who is not looking at it closely.

### PHYS-S1 A MULTIPLIER IS NOT A LIMIT, AND A GATE IS NOT A GUARD
BUCKET: DOMAIN + ARCHITECTURE - domain: the Hayashi limit is a real floor, and rotational shape is
geometry from spin and density that a STAR has too. Architecture: when the physics says FLOOR the
code must contain a floor; A PHYSICAL MODEL SHOULD NEVER REACH ITS OWN SAFETY NET, and a measurement
landing on a guard means the model above it failed.
WHERE: `physics/stellar-evolution.ts` (`ageStar`'s giant branch, `hayashiLimitK`),
`core/SystemProcessor.ts` (`applyRotationalShape` and the planet/moon gate above it).
RULE: when the physics says "there is a floor", the code must contain a floor. A RATIO that happens
to land near the right value for one calibration case is not the same statement, and it fails
silently everywhere else.
WHY: B40. The giant branch cooled a star to `T = T_ms * (1 - 0.55e)`, with a comment claiming it
"cools toward ~2600-3500 K". True for a Sun-like progenitor and nonsense elsewhere, because the
endpoint scales with the STARTING temperature. Measured across 0.2-8 Msun before changing anything:
a 0.2 Msun progenitor reached **1,500 K**, a 0.5 Msun **2,019 K**. The Hayashi limit is the actual
rule — a fully convective star in hydrostatic equilibrium has a MINIMUM effective temperature, which
is why the red-giant branch is nearly vertical on an HR diagram and why real giants converge on
3,000-4,000 K whatever they grew from.
BLAST: **A PHYSICAL MODEL SHOULD NEVER REACH ITS OWN SAFETY NET, and that is the tell.** 1,500 K is
not a temperature the giant branch computed; it is the `Math.max(1500, T)` numerical guard inside the
HR call, which exists for the radius/class maths and carries no physical claim. When a measurement
lands exactly on a guard, the model above it has failed, not succeeded. Do not read a clamp as a law.
ALSO, the bound has to work at BOTH ends: a floor that can push a temperature UP is a new fault. A
giant is cooler than the star it grew from, so the floor is bounded above by the progenitor's own
temperature — they only conflict for a star that could never have become a giant at all.

AND THE SECOND HALF, same file family, same shape: **A GATE INHERITED BY SOMETHING THAT SHOULD NOT
BE BEHIND IT.** `rotationalDeform` sat below `processClassification`'s
`if (roleHint !== 'planet' && roleHint !== 'moon') return`, so no star ever reached it and Vega — 20%
oblate in reality — was drawn as a sphere. Rotational shape is not classification: it is geometry
from spin and density, and a star has both. `applyRadiationHazardTags` was hoisted above the same
gate for the same reason and its comment says so; that precedent is the pattern.
NOTE B43's own diagnosis names `processEnvironment`'s `roleHint === 'star'` early return as the
blocker. That return is real but it is NOT this one — trust the call graph over the report.

### DATA-R12 A DESTINATION THAT EXISTS IS NOT A DESTINATION ANYTHING REACHES
BUCKET: ARCHITECTURE + DOMAIN - architecture: before adding a class, a band or a template, ask WHAT
ROUTES TO IT. An unreachable destination never errors - the lookup falls through to something
plausible, and the plausible answer is the whole problem. Domain: the catalogue often already tells
us and we throw it away.
WHERE: `src/lib/import/realsky/stars.mjs` (`starClasses`, `OTYPE_CLASS`),
`static/rulepacks/starter-sf/stars.json`, and every consumer keyed on `classes[0]`.
RULE: before adding a band, a class or a template, ask WHAT ROUTES TO IT. The pack has defined
`star/red-giant`, `star/NS`, `star/BH`, `star/BH_active` and `star/magnetar` for a long time, with
real figures, and NOTHING COULD REACH ANY OF THEM from a catalogue row. The same shape three times:
D19 (the giant band unreachable from an MK string), B44 (the luminosity class parsed into a FIELD but
never emitted as a CLASS, so consumers still saw "an M star"), and the compact objects below.
WHY: it fails silently and confidently. An unreachable destination does not error — the lookup falls
through to something plausible, and the plausible answer is the whole problem. **A pulsar's spectral
type is EMPTY, and an empty string does not fall to `star/default`: it falls to `star/M`**, because
the letter regex fails and the letter defaults to M. Every neutron star, pulsar and black hole in
range imported as a 0.265 Msun red dwarf with the red-dwarf picture. Reachable, not theoretical:
PSR B1929+10 at 152 ly, RX J1856.6-3754 at 400 ly, six compact objects inside ~326 ly.
BLAST: **THE CATALOGUE OFTEN ALREADY TELLS US AND WE DROP IT.** SIMBAD's `otype` was fetched and used
ONLY as a filter (census.mjs drops planets, clusterGate trips on containers); it never reached the
classifier. That is the same fault as D19's luminosity class and D24's identifier — the third time a
field we already had was thrown away. When something classifies wrongly, check what the source said
before adding a model.
ALSO: `otype` must NOT override a real spectral type. An X-ray binary's `sp_type` describes the
DONOR (`* gam Cas` is `B0.5IVpe`), and the visible star is what it should classify as. And SIMBAD has
NO magnetar type — magnetars are filed as `Psr` — so `star/magnetar` stays unreachable from a
catalogue string, deliberately, rather than being routed to on a guess.
ONE SPELLING: the class emitted IS the pack's band key (`star/M-I`), not a parallel
`star/M-supergiant`. One string is the stat template, the picker entry, the description key and the
class. A second spelling for one thing is the duplication D22 existed to remove.
WATCH FOR: a first-LETTER test standing in for a class. `flareActivity` excluded remnants with
`/[WNB]/.test(sp) && !'BAFGKM'.includes(sp)` — and 'B' is both the initial of "BH" and a real
spectral class, so the exclusion cancelled itself and a BLACK HOLE drew the B-star flare rate. It sat
latent for as long as nothing routed to `star/BH`, and went live the moment something did.

### DATA-R11 A name the app SHOWS must be one it can FIND — and the catalogue service is ASCII-only
BUCKET: ARCHITECTURE + PLATFORM (browser CORS/preflight; a named external service) - architecture:
any prettifier ships with its INVERSE, or it creates a bug by existing - a user copies the name the
app just showed them. The measured query costs are a snapshot of a third-party service and will go
stale.
WHERE: `src/lib/import/realsky/starNames.mjs`, `properNames.mjs`, `query.mjs:runTap`.
RULE: any prettifying of a catalogue identifier must ship with its inverse. Build the map two-way
from the start; a display-only prettifier CREATES a bug, because a user copies the name the app just
showed them, pastes it into the search box, and gets an error.
WHY: SIMBAD's TAP service REJECTS NON-ASCII OUTRIGHT — `α Scorpii` returns HTTP 400, "Impossible to
normalise the identifier ... unsupported character encoding". So a Greek symbol is fine to DISPLAY
and must NEVER be SENT. Everything going to the service passes `toAsciiQuery` first.
BLAST: **NEVER SET A CUSTOM REQUEST HEADER ON A TAP CALL.** `runTap` used to set `User-Agent`, which
a browser must not let script set. Where a browser DOES allow it, the request stops being simple and
gets a CORS PREFLIGHT — and SIMBAD answers `OPTIONS` with HTTP 400 and no
`Access-Control-Allow-Headers`, so the whole query dies as a bare "Failed to fetch" with nothing
useful reaching the app. Chromium drops the header silently, which is why imports still worked and
the fault stayed invisible.
ALSO, TWO THINGS MEASUREMENT SETTLED THAT GUESSING WOULD NOT:
(a) **SIMBAD ALREADY RESOLVES THE FRIENDLY FORMS.** `Antares`, `alpha Scorpii`, `Alpha Sco`,
`alf Scorpii`, `61 Cygni`, `Lalande 21185` and `Gliese 411` all return the right object. Its `ident`
match is neither case- nor prefix-sensitive. So rewriting a query INTO the catalogue's designation
buys nothing — do not build it. The query side needs ASCII and nothing else.
(b) **A PARENT'S PROPER NAME PLUS A COMPONENT LETTER IS NOT A NAME.** "Keid B" and "Achird B" resolve
to nothing, though "Keid" and "omi02 Eri B" both do; and "Omicron 2 Eridani" fails where
"Omicron2 Eridani" works. Use a proper name only where the catalogue has one for THAT EXACT object,
and expand the designation otherwise. Verified by sending every displayed name back to the live
service: 434 of 434 resolve.
LEAVE SURVEY DESIGNATIONS ALONE. `2MASS J09205549+4539058` has no friendly name; showing it as it is
is honest, and mangling it would be inventing.

COST, WHICH IS NOT VISIBLE IN THE QUERY. SIMBAD's TAP is fast on some shapes and pathological on
others, and reading the ADQL will not tell you which. Measured against the live service:
`id = '<term>'` 70-310 ms; `main_id like 'eps%'` + order by 200 ms; **`main_id like '* alf Cen%'` +
order by EIGHTEEN SECONDS**; `select count(*)` over the same prefixes ~6 s; the `ident` alias join
1.1 s for `eps%` and **120 s** for `61 Cyg%`; `top 100` 1.3 s but `top 200` **16 s**.
THE RULE: a `LIKE` prefix CONTAINING A SPACE defeats the index. A count costs as much as the rows, so
answer "are there more than N?" by asking for N+1 rows. `top 100` is a cliff, not a round number.
And a prefix matching NOTHING can still scan: "zzznotastar" took 20 s, so any optional lookup needs a
timeout rather than a promise that it will be quick.

### DATA-R9 Cross-matching star catalogues: DISTANCE discriminates, POSITION does not — and never subtract two parallaxes
BUCKET: DOMAIN - positions disagree by ARCMINUTES and worst for the famous stars, because the offset
is proper motion times the epoch gap; and a 3D separation built from two parallaxes is NOISE. Move
verbatim.
WHERE: `src/lib/import/realsky/convert.mjs` (`matchHostToStar`), `census.mjs`
(`projectedSeparationAu`, `groupIntoSystems`)
RULE: two facts about the nearest stars, both measured (2026-08-13) and both counter-intuitive.
(a) POSITIONS DISAGREE BY ARCMINUTES, and worst for the famous stars. Catalogues quote positions at
different EPOCHS, so the offset is proper motion times the epoch gap — and the stars a local map is
made of are precisely the high-proper-motion ones. Measured against SIMBAD: Barnard's star is out by
161 arcsec, Kapteyn's by 134, Proxima by 60. Match on DISTANCE (every true match agreed to better
than 1.5%; 10% is a wide margin) with a GENEROUS angular gate of ~300 arcsec, and take the closest.
(b) A 3D SEPARATION BUILT FROM TWO PARALLAXES IS NOISE. Each star's distance carries its own
parallax error, so differencing two positions inside one system amplifies it: Sirius A and B differ
by 1.2% in parallax, which at 8.6 ly fabricates 6,856 AU of separation for a pair genuinely ~20 AU
apart, and eps Ind's brown-dwarf companion reads 11,698 AU against a true ~1,460. Use PROJECTED
separation — angular separation times the MEAN distance — which cancels the shared error and
recovers both (16 AU, 1,475 AU). Then require the parallaxes to AGREE (~10%) before calling two
stars companions at all, or a chance line-of-sight alignment becomes a binary (Wolf 28 + HD 4628 did).
WHY: an arcsecond-scale position tolerance silently drops exactly the stars a user would notice —
Alpha Centauri came back with none of Proxima's planets on the first run — and a distance-difference
grouping invents companions while missing real ones.
BLAST: any second catalogue (Gaia, VizieR, WDS) joined to another; anything deciding whether two
stars share a system. The period tier that makes that decision is `clusterGate`'s
`ORBIT_AUTHOR_MAX_PERIOD_YR`, and it is calibrated: with projected separation it reproduces the
hand-curated bundled groupings and puts Proxima in Alpha Centauri at 0.977 Myr.

### GEN-*  (generation engines, seeds, system creation)

### GEN-1 The evolutionary / Accrete generator is GONE, and the preservation order that kept it is SUPERSEDED
BUCKET: IMPLEMENTATION - DOES NOT CARRY: it records an absence from THIS repo. Its one durable
sentence: a stale in-code instruction to delete something is the most expensive kind of wrong
comment - and so is its inverse, which is why this entry is kept rather than deleted.
WHERE: nowhere in this repo any more. It lives on as its own project, https://system-lab.starsystemx.com/.
Removed at v2.1.898-beta: `physics/accrete-adapter.ts`, `vendor/accrete-js` (4.3 MB),
`components/EvolutionaryWizard.svelte`, `components/EvolutionTimeline.svelte`, the
`SettingsModal` option and its alpha disclaimer, and the `routes/+page.svelte` branch.
RULE: **THIS ENTRY USED TO SAY THE OPPOSITE, AND THE REVERSAL IS DELIBERATE.** It carried the owner's
2026-08-07 order that the whole chain be KEPT — "do not delete, prune, tree-shake or fold it into
another generator". The same owner superseded that on 2026-08-21 (inbox G35): *"ditch accrete, shrink
our program"*, because the work now has a home of its own where it can grow. Do not restore it here,
and do not read the old order in a git history as still standing.
WHY: the entry is kept rather than deleted precisely BECAUSE it once said the opposite. Two people in
one conversation had already believed the path was gone when it was not; an entry that simply vanished
would leave the next reader to rediscover the same question from an old comment or an old commit. The
lesson that produced it still holds — a stale in-code instruction to delete something is the most
expensive kind of wrong comment — and so does its inverse, which is this.
BLAST: `Starmap.generationEngine` survives in `types.ts` as a DEAD, untyped key so a starmap saved by
an older build still parses; `routes/+page.svelte` drops it on load, and marks the map changed when it
does so, or a map needing no other normalisation would take the early return and keep it forever.
Nothing reads it. `physics/tidalLock.ts` mentions "freshly-accreted" in a comment and is not a hit.
The Accrete.js attribution stays in `AboutModal.svelte`, reworded to point at the external project —
the code left, the credit did not. [[G17]]'s "builds WITH the accrete engine" now means that project.

### GEN-2 THE MASSES THAT SET PLANET SPACING ARE A PROXY, AND NOTHING RECONCILES THEM WITH THE MASSES ACTUALLY ASSIGNED
BUCKET: DOMAIN + ARCHITECTURE - domain: mutual Hill spacing needs the masses of BOTH neighbours, and
position is chosen before either body exists. Architecture: do not read a spacing MODEL as a
stability CONSTRAINT - the new code LOOKS like it enforces stability and the old code did not, which
is why this is written down.
WHERE: `generation/placement-strategy.ts` (`drawSpacingMassEarth`, and the packing loop that uses it)
vs the three callers that then create the bodies -- `generation/generateFromConfig.ts:352`,
`generation/planet-generation.ts:44`, `traveller/importer.ts:435`.
RULE: `calculateOrbitalSlots` sizes every gap in MUTUAL HILL RADII, which needs the masses of the two
planets either side of it. Those planets do not exist yet: position is chosen first, then the caller
draws a TYPE from the equilibrium temperature at that position and a mass from the type. So placement
draws its own PROXY masses purely to size the gaps, and the body that actually lands there may be a
hundred times heavier. DO NOT READ THE HILL SPACING AS A STABILITY GUARANTEE. It is a spacing MODEL,
not a constraint on the finished system.
WHY: measured over 200 seeds per anchor at v2.1.751, the closest adjacent pair in a generated system
sits at 0.1 to 1.7 mutual Hill radii against a stated stability floor of 10 -- because a gas giant
lands in a gap that was sized for a one-Earth-mass pair. THE SAME WAS TRUE BEFORE THIS CHANGE (0.8 to
1.4 under Titius-Bode), so it is a long-standing property of the engine and NOT a regression B58
introduced -- which is exactly why it is worth writing down: the new code LOOKS like it enforces
stability and the old code did not, so the next reader is far more likely to assume a guarantee that
was never there.
BLAST: the honest fix is to make the slot carry its proxy mass and have the body generators honour it
as a target -- which is also what "peas in a pod" wants, since it constrains what goes IN the slots as
well as where they go. That touches all three body-creation routes, so it is scoped work, not a
tidy-up. Until then, any plausibility tag or test asserting mutual-Hill stability on GENERATED systems
will fail, and it will be right to. See [[B58]], `generation-duplication-map.md`.

### GEN-3 PLANET SPACING IS A RATIO DRAWN ONCE PER SYSTEM; MUTUAL HILL RADII ARE THE FLOOR UNDER IT, NOT THE RULE
BUCKET: DOMAIN - spacing is far more uniform WITHIN a system than between systems, so a per-gap draw
averages two real populations into a third that matches neither; one drawn RATIO reproduces both Sol
and TRAPPIST-1 where one drawn Hill separation reproduces neither. Move verbatim - it took three
attempts, and each earlier one looked principled and passed its own tests.
WHERE: `generation/placement-strategy.ts` (`sysRatio`, the floor block); pack
`generation_parameters.orbital_spacing.spacing_ratio` + `stability_floor_hill_radii` (+ `separation_gap_spread`).
RULE: the spacing rule is the RATIO of successive orbits, drawn ONCE per system and varied modestly per
gap. The mutual Hill radius is kept only as a stability FLOOR: where the drawn ratio would put a pair
closer than the pack's floor, the gap widens to it. Two things here look like arbitrary implementation
choices and are not. (a) ONCE PER SYSTEM: spacing is far more uniform within a system than between
systems, and a per-gap draw averages two real populations into a third that matches neither. (b) RATIO,
NOT HILL SEPARATION: Sol's adjacent pairs run 8 (Jupiter-Saturn) to 63 (Mercury-Venus) mutual Hill radii
because the Hill term contains the planet masses and Sol's span four orders of magnitude -- but Sol's
successive orbit RATIOS are near-constant (1.85, 1.39, 1.52, 1.84, 1.86, 1.83, 2.02, 1.57, mean ~1.7),
and so are TRAPPIST-1's (~1.32). One drawn ratio reproduces both anchors; one drawn Hill separation
reproduces neither.
WHY: this entry has been rewritten once already, and the history is the lesson. First cut (v2.1.751):
constant mutual-Hill separation drawn per gap -- 13% of Sun-like systems had a giant, at a median 1.0 AU,
INSIDE the frost line, because a chain of typical gaps never reached it. Second cut (v2.1.760s):
separation drawn once per system -- 19% with a giant, but Sun-like systems still ended at a median
1.14 AU against Sol's 30, because a single separation cannot serve giants and terrestrials at once (the
giants blow the chain apart at k >= 1 while the terrestrials crowd). Third cut (v2.1.772): ratio with
Hill floor -- median 7 planets, outermost 10.8 AU, 45% with a giant beyond the frost line, and both the
compact and the Sol-shaped populations present. That is the version that stands, and it took three
attempts because each earlier one LOOKED principled and passed its own tests.
BLAST: anything that "simplifies" the ratio back to a Hill-radius spacing rule, or draws it per gap,
will not fail loudly -- Sun-like systems will just quietly compact and stop reaching their frost line.
`placement-strategy.spec.ts` guards the ratio band and the floor separately ("widening the pack band
widens the system"; "the mutual-Hill FLOOR still holds the chain apart when the ratio would crowd it"),
but the giant-occurrence and outermost-orbit numbers are the real signals. GEN-2 still applies: the
floor uses PROXY masses. See [[B58]].

### GEN-4 A FROST LINE IS A PROPERTY OF THE STAR'S LUMINOSITY, ASKED AT A HELIOCENTRIC DISTANCE — AND THE LEGACY PATH GOT BOTH HALVES WRONG
BUCKET: DOMAIN - d_frost is proportional to sqrt(L), and for main-sequence stars L goes as M^3.5, so
a sqrt(M) form is a DIFFERENT CURVE and wrong in opposite directions at the two ends. Two frost
lines exist by design (formation ~170 K, current ~125 K) and are not interchangeable.
WHERE: `physics/zones.ts` (`stellarContextFor`, `calculateAllStellarZones`) is the single source.
The faults were at `generation/planet.ts:133` and `generation/placement.ts:9`, both since routed.
RULE: never derive a frost line from a MASS, and never ask the question of the immediate host.
`d_frost ∝ sqrt(L)`; for main-sequence stars `L ∝ M^3.5`, so a `sqrt(M)` form is not a rough
approximation of it — it is a different curve (`M^0.5` against `M^1.75`) and it is wrong in opposite
directions at the two ends. Use `stellarContextFor(host, aAU, allNodes)`, which walks the parent
chain to the STAR and returns the body's distance from IT.
WHY: the legacy form was `frost_line_base_au * sqrt(M_host / M_sun)`. Measured against the
luminosity-derived line: 12.9x TOO FAR OUT for an M8 dwarf, 42.6x for an L dwarf, 2.3x for a K5, and
10x TOO CLOSE for a hot B star. Sol came out at 2.700 against a true 2.261 — 1.2x, near enough to
look right, which is exactly why it survived: THE ONE STAR ANYBODY CHECKS IS THE ONE STAR THE BUG
DOES NOT SHOW ON. The second fault compounded it: for a MOON the host is the PLANET, so the code
derived a frost line from Jupiter's mass (0.083 AU) and compared it against the moon's distance from
Jupiter (~0.003 AU) — so a moon was almost always "inside the frost line" and generated moons of cold
giants were essentially never icy.
BLAST: two frost lines exist by design and they are NOT interchangeable — `formationFrostLine`
(~170 K, disc ice during formation) decides what a body could form AS and is what the type draws
want; `currentFrostLine` (~125 K) is where ice is stable TODAY and is what present-day iciness wants.
Sol's are 2.26 and 4.97 AU, so picking the wrong one moves the giants. Guard:
`generation/frostLine.spec.ts`, whose load-bearing case is two stars of EQUAL MASS and different
luminosity — identical under any mass-based form. See [[B80]], [[B58]].

### GEN-5 THE STARS GREW ARMS AND LEGS; A CLASS-KEYED LOOKUP MUST READ THE LETTER, AND THE LETTER MUST COME FROM THE PACK
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: when a VOCABULARY GROWS, every class-keyed lookup
that predates the growth fails differently and silently, and none of them fails a test written
against the old members. Read the letter through one function, and take the letter from the DATA.
WHERE: `generation/star.ts` `starFamilyOf()` + `planetCountTableKey()`; `physics/stellar-evolution.ts`
`determineSpectralClass(tempK, pack)` and the temperature floor before `deriveStarFromHR`; consumers in
`generateFromConfig.ts`, `planet-generation.ts`, `setupStars.ts`.
RULE: the pack now carries `G-I`, `G-III`, `M-I` (luminosity-class suffixes) and `L`, `T`, `Y` (brown
dwarfs) beside the seven old letters, and every one of the three shapes of class-keyed code that predate
them was wrong in a different way. (1) A whole-string comparison -- `['A','F','G','K'].includes(cls)` --
is false for `G-III`, so it falls to whatever the last branch is; a G GIANT took the low-mass binary
odds. (2) A letter list with no branch for L/T/Y falls to the ELSE, which was the remnant table: brown
dwarfs got 95% zero planets. (3) `determineSpectralClass` was a hardcoded ladder ending at M, so every
brown-dwarf temperature came out `M`, and a `Math.max(1500, T)` floor in `ageStar` promoted every T and Y
to L on top of that. Read the LETTER through `starFamilyOf`; derive the letter from the pack's
`stellarClassification.subclass_anchors`, which already declared every letter's temperature range;
never floor a temperature at anything but zero.
WHY: none of it failed a test, because every existing test used a G, K or M seed. The wizard could
not generate a brown dwarf from a seed AT ALL, and every "L dwarf" and "Y dwarf" measurement quoted in
B58 and after was an M dwarf mislabelled -- the M results stand; the labels below M were wrong. Found
only because the owner said "stars recently grew many arms and legs and may need a data fix".
BLAST: the next new class -- a `D` white-dwarf subtype, an `S` or `C` carbon star, a Wolf-Rayet -- will
hit the same three shapes again unless it enters `LETTER_ORDER` in stellar-evolution.ts, gets a family
in `starFamilyOf`, and has anchors in the pack. `starFamily.spec.ts` pins the current set (L/T/Y from
the pack; a brown-dwarf seed GENERATES as one; -I/-III resolve to their letter; remnants stay remnants);
extend it when the pack grows. See [[B58]] (measurements to relabel).

### UI-*  (panels, editors, player views)
_Unwritten. Candidates: which surfaces read the player snapshot; the four explanation surfaces that
drift silently (physics page, Newton explainer, tags guide, classification doc)._

#### The player view (A42/A47) — added 2026-08-16 by the player-view closeout

### UI-P1 There is no preset-less path through `/catalogue`, and the FALLBACK is what makes that true
BUCKET: IMPLEMENTATION - one route's state machine. Durable half: an UNREACHABLE 'none' branch does
not render nothing, it renders whatever the legacy default happened to be.
WHERE: `routes/catalogue/+page.svelte` — `FALLBACK_PRESET`, `resolvedPreset`, `presetMissing`,
`pendingPreset`.
RULE: `activePresetId` defaults to `'guide'` when the URL carries no `?preset=`, and an id that fails
to resolve falls back to the same shipped preset. So `activePreset` is null in exactly ONE window: after
mount and before the first `SYNC_STARMAP`, and the page shows the waiting interstitial there anyway. Do
not add a branch for "no preset" — it is unreachable, and the last one that existed rendered the
retired Field Guide.
WHY: every preset-driven branch is guarded on `activePreset`, so a null one did not render nothing, it
rendered whatever the legacy default happened to be. That is how a broken custom-preset link opened a
different tool with no error (A47).
BLAST: the fallback DELIBERATELY WAITS FOR `starmap` rather than applying immediately, for two reasons
and both are load-bearing. (1) "Not yet arrived" is the normal state for the first second of every
CUSTOM-preset window — customs ride `starmap.playerPresets` — so warning before the campaign lands
would cry wolf on every open. (2) Applying it early would count as the FIRST application, and
`firstApply` is what lets a width this reader dragged outrank the preset's; the real preset would then
arrive second and overrule a drag it was never meant to touch (A32's rule, one indirection away).
A built-in id resolves with no data at all, so the ordinary no-URL case never waits.

#### Construct appearance (G3) — added 2026-08-04 by the ship-appearance stream

### TRANSIT-4 A TRANSIT IS PLANNED IN THREE DIMENSIONS, AND `z` IS OPTIONAL BUT NEVER IGNORED
BUCKET: DOMAIN + IMPLEMENTATION - domain: planning between two bodies' SHADOWS on the reference
plane is planning the wrong journey (Main Belt +2,390,850 km). Implementation: an optional z on a
type still called Vector2 is a convention every literal must remember, and forgetting it does not
throw - it draws a plausible wrong picture.
WHERE: `transit/types.ts` (`Vector2`, which carries an optional `z`), `transit/math.ts` (`zOf` and
every helper that goes through it), `transit/physics.ts` (`getGlobalState`), and by inheritance every
plan builder. `physics/driftIntegrator.ts` and `physics/systemGravity.ts` follow the same convention.
RULE: read a height as `v.z ?? 0`, never as `v.z`. Write one whenever you build a vector from
components — an object literal with x and y and no z is how a course gets silently flattened, and it
will not throw, it will just draw a plausible wrong picture. The type is still called `Vector2`
because renaming it would have touched several hundred literals for no gain; the optionality is what
makes a 2D caller and a 3D one interchangeable.
WHY: `getGlobalState` used to call `propagateState`, which applies ONLY the argument of periapsis —
the flat projection the 2D orrery draws — so every transit the engine ever planned was planned between
the SHADOWS of two bodies on the reference plane. `propagateState3D`, with the full Rz(Omega)Rx(i)Rz(omega)
rotation, had existed all along for the holo view. Owner, 2026-08-26: transit "didn't really think in
3D, so some distances may be a bit longer now, but the maths should be no different" — right on both
counts. MEASURED on Sol Expanse from a ship at 3 AU: Earth (i=0) unchanged at 0 km, Mars +79,242 km,
Jupiter +122,349 km, Saturn +633,416 km, and the Main Belt (i=10 deg) **+2,390,850 km**.
BLAST: only TWO places in the solver were ever dimensional. The transfer ANGLE in `solveLambert` was a
difference of `atan2(y, x)` bearings — a statement about the reference plane, not about the transfer —
and is now `atan2(|r1 x r2|, r1 . r2)` signed by that cross product's z, which is ALGEBRAICALLY
IDENTICAL for coplanar radii, so a flat system plans exactly the journeys it always did. The other was
the assembly of the final velocities. Everything else — Stumpff, the f and g series, the RK4, the phase
schedule, the time stamps — never asked how many components a vector had. The 2D orrery is a PLAN VIEW
and correctly reads x and y only; the holo view now receives real heights through `shipRoute`, which
had been reading a `z` that was always zero. A parking orbit rides in a plane PARALLEL to the reference
plane at its host's height — its own inclination is not modelled anywhere and must not be invented.
`starmapSanitizer` preserves z; stripping it would flatten a course on its way through a snapshot.

### TRANSIT-6 ONE DERIVATION SAYS HOW HIGH AN ORBIT IS, AND THE ARRIVAL IS BUILT FROM THE FLIGHT
BUCKET: DOMAIN + ARCHITECTURE - domain: orbit altitudes are DERIVED from the body (atmosphere sets
where drag stops, rotation sets geostationary), and a rendezvous with a world arrives at ORBITAL
speed because matching its velocity at low altitude is hovering. Architecture: one derivation read
by planner, aim point and sampler, and the parked orbit is built on the ARRIVAL so position and
velocity both close.
WHERE: `physics/orbits.ts` — `parkingOrbitRadiusKm`, sharing `getOrbitOptions`'s derivation. Read by
the planner panel, by `calculateTransitPlan` (the aim point) and by `scheduler.samplePostJourneyState`
(the parked orbit).
RULE: `lo` / `mo` / `ho` / `geo` are DERIVED from the body — its atmosphere sets where drag stops, its
rotation sets geostationary, its mass and host set how far its grip reaches. Never a multiple of its
radius. And a parking orbit is built on the ARRIVAL: one axis toward the point the flight ended at,
the other along the velocity it ended with, so position and velocity both close at the changeover.
WHY: this is [[B92]], and it was three disagreements at once. `transit/scheduler.ts` carried its own
table of radius multipliers — twice, a `Record` and the same four numbers as a ternary chain ten lines
from the sampler that used them — while the panel offered the derived figures. MEASURED: Earth low
orbit 6,536 km derived against 8,282 assumed, Jupiter low 70,076 against 90,884, Jupiter HIGH
26,668,664 against 279,644 — a factor of ninety-five; Luna, too small to have a high orbit at all, was
offered one at four times its own radius. The sampler then phased that orbit off a HASH OF THE
JOURNEY'S ID, unrelated to where the ship arrived, so the step was a chord of the parking orbit. And
the circle was drawn in the reference plane, which since TRANSIT-4 would have flattened any ship that
arrived from out of it. The measured seam went 90,884 km -> 0.0 km on every case tested.
BLAST: `geo` was missing from the aim-point test in BOTH plan builders, so a geostationary arrival
aimed at the planet's centre — a full 42,241 km at Earth. A rendezvous with a WORLD now correctly
arrives at ORBITAL speed rather than at rest (42,517 m/s at Jupiter low orbit, against sqrt(mu/r) =
42,519): matching a planet's velocity at low altitude is hovering, which is not a manoeuvre. A
rendezvous with no placement named still arrives at rest, because then there is no orbit to enter.
`arrivalSnap.spec.ts` is the tripwire and now asserts ZERO rather than pinning the size of a step.

### TRANSIT-5 THE FRAME IS THE LOWEST COMMON ANCESTOR, AND THE PATH IS COMPOSED ONTO IT PER SAMPLE
BUCKET: DOMAIN + ARCHITECTURE - domain: a moon-to-moon transfer solved heliocentrically is a
two-body problem with the WRONG TWO BODIES. Architecture: compose the local arc onto the parent's
motion PER SAMPLE at its own time, never by index.
WHERE: `calculateTransitPlan`'s frame block (`lcaId`, `frameParentId`, `frameMu`), and the `toGlobal`
composition in both `calculateLambertPlan` and `calculateFastPlan`.
RULE: a transfer is SOLVED in the frame of the lowest common ancestor that is a real body or
barycentre — the star for interplanetary, the planet for moon-to-moon — and the resulting local arc is
composed onto that parent's own motion SAMPLE BY SAMPLE, each at its own time. Never compose with a
uniform time step: per-phase sampling means index and time are no longer proportional, and the error
slides the whole local path along the parent's orbit.
WHY: a moon-to-moon transfer solved heliocentrically is a two-body problem with the wrong two bodies.
The composition-by-index bug was live until G46 and invisible while the grid was uniform.
BLAST: `hostId` on a segment records the frame, and `shipBurn`, the holo route and the arrival sampler
all assume it. The DRAWN path is global, which is why a local transfer looks like a long smear at
system zoom — Jupiter moves 11.9 million km during a 10-day moon hop — and why drawing an orbit change
in the body's own frame is a separate piece of work rather than a consequence of solving in it.

### TRANSIT-7 A MANOEUVRE IS A SHAPE, AND IT IS DRAWN IN THE FRAME IT HAPPENS IN
BUCKET: DOMAIN + ARCHITECTURE - domain: two radii determine a Hohmann transfer COMPLETELY, so there
is nothing to search for, and an aerobrake is a phase in which the drive is DARK. Architecture:
regenerate the PICTURE in the host's frame from radii; keep the FLOWN path global.
WHERE: `transit/orbitChange.ts` (the closed forms and the geometry), `buildOrbitChangePlan` and
`appendAerobrakeSegments` in `calculator.ts`, and the `plan.orbitChange` branch of `drawTransitPlan`.
The contract is `TransitPlan.orbitChange` and the `Aerobrake` segment type.
RULE: an orbit change and an aerobrake pass are CLOSED FORM - two radii determine a Hohmann transfer
completely, so there is nothing to search for - and both are drawn in the HOST's frame, regenerated
from radii and a plane against the host's live position. Do not bake point arrays for the context
orbits: the host moves, and journeys ride the player snapshot. The FLOWN path stays global, because
that is what the samplers read; only the PICTURE changes frame.
WHY: neither manoeuvre could be drawn, and the orbit change could not even be FLOWN. The general
solver treats every journey as a Lambert problem and sweeps departure windows, which has nothing
sensible to sweep between two points a few planetary radii apart - so a ship asking to raise its
Jupiter orbit was offered the torch at 45.44 km/s and no efficient option at all. The Hohmann answer
is 19.55. And a ship lowering its orbit over three days is, heliocentrically, a 3.6-million-km streak
trailing after Jupiter, because Jupiter travelled that far while the ship went round: drawn globally
the figure is a smear beside two rings it never touches. Host-frame drawing is exact rather than
approximate, because the map draws ONE instant and at that instant host-now plus host-relative is the
ship's global position - so the ship sits on the line it is flying.
BLAST: `Aerobrake` is a phase in which the ATMOSPHERE brakes, so anything deciding whether a ship is
thrusting must treat it like `Coast` and not like `Brake` (`shipBurn.ts`) - the drive is dark while
the ship decelerates hard. The dip EXTENDS the journey: the passes were costed in `aeroTimeSec` and
reported in the ship's log while `totalTime_days` stopped at the moment the ship reached the planet,
so a Mars arrival was drawn parked for the 615 days it was still aerobraking. Repeated passes draw as
one dip because the loops coincide, and the drawn count is CAPPED at 24 with the real count in the
label rather than silently truncated.

### UI-C17 A FLOATING CONTROL IS BOUNDED BY THE BOX THAT CLIPS IT, AND REMEMBERS ITS EDGE, NOT ITS OFFSET
BUCKET: ARCHITECTURE - the shape (one behaviour module; a host owns only its anchor) carries; the pixel numbers are implementation.
WHERE: `src/lib/ui/floatingControl.ts` (`nearestClippingAncestor`, `bounds`, `settle`; pinned by `floatingControl.spec.ts`), its hosts `BodyPicker.svelte`, `TimeControls.svelte`, `UndoPill.svelte`, and the handle components `FloatGrip.svelte` / `FloatPin.svelte`; `ui/widthGrip.ts` for the pill's width.
RULE: the stored `dx/dy` is what the DOM renders and is RELATIVE TO THE HOST'S ANCHOR, which moves (a 50% anchor moves when its column narrows). What survives a change of shape is `ex/gx/ey/gy`: the nearest edge of the clipping box and the gap from it. `settle(true)` (mount, stage resize, window resize, open/lock) re-places the control FROM THE EDGE; `settle(false)` (drag release) takes the current place as truth and re-reads the edge from it. The bound is the nearest ancestor with any overflow but `visible`, intersected with the viewport, inset 4 px; a host may pass `stage` to override. Everything is per-browser localStorage and never rides the campaign file.
WHY: A98. The picker was clamped to the WINDOW, so a control clipped by `.main-view` (`overflow: hidden`) at `left: 100` looked fine to the clamp and vanished under the rail; and it was placed from an offset against a 50% anchor, so opening the detail pane moved it. "Keep the screen place" was the first design and was replaced before it shipped: it needs an absolute anchor no host has, and a right-hand control covered by a pane would be pushed to the pane's edge with its gap lost. Edge + gap answers both and is what a GM means by "pin it to the right".
BLAST: a drag release MUST settle with `fromEdge = false`, or the control snaps back to its old gap the moment it is let go (the spec's "never snaps back" case). `set()` re-settles only on open/lock changes, never on a plain move, or the per-frame drag fights itself. `ResizeObserver` is absent in jsdom and guarded. The lock is a drag handle (`use:ctl.grip` on `FloatPin`) and its click goes through `didDrag()` exactly as the puck's does - a lock that toggled on the click ending a drag would unpin the control you had just moved. A host whose visual box IS the transformed element (the undo pill) carries both the anchor transform and the drag translate INLINE; its CSS must not also set `transform`, or the two fight. **A HOST-LEVEL GATE NEEDS `await tick()` AFTER `vi.runAllTimers()`:** `settle` is scheduled as a MACROTASK (the timers) but the offset reaches the DOM as a Svelte MICROTASK, so a rect mocked off the element's own `style.transform` is one settle stale without the tick and the assertion reads the anchor rather than the settled place. `TimeDisplayOverlay.spec.ts` is the worked example. The hosts are FOUR now: the time READ-OUT joined at v3.0.361 and it has no lock, because `pinned` means only "suppress auto-close" and a control with no puck has nothing to close to.

### UI-C18 A DOCKED GROUP IS ONE BOX, AND EVERY MEMBER PLACES ITSELF IN IT
BUCKET: ARCHITECTURE - the shape carries (a registry, a group id and an OFFSET per member, one shared edge, each member placing itself); the 12/24 px are implementation.
WHERE: `src/lib/ui/floatingControl.ts` (`members`, `apart`, `groupMembers`, `redock`, `shareEdge`, and `settle`'s group box), pinned by `floatingControl.spec.ts` "two controls dock, move as one".
RULE: controls stay INDEPENDENT - a host knows nothing of any other host - and docking is the one thing they share: each registers itself in a module-level set while its root action is mounted, and a group is every registered control with the same `dock` id ON THE SAME STAGE. Each member also stores `ox`/`oy`, its place inside the group, recorded once when the group forms. **The group's box is built from those offsets and the members' live SIZES, never from where the members happen to be** - positions drift, sizes do not lie. One member settles, computes the group's origin and edge, and hands the EDGE to the others (`shareEdge`); each of them then re-settles and places ITSELF at that origin plus its own offset. An undocked control is a group of one, its offsets are zero, and the identical code runs - there is no second path, which is why the A97 gates still pin the old behaviour exactly.
WHY: G81, the owner's *"allow them to be pinned together"*. **THE MEMBERS DO NOT SHARE AN ANCHOR, and that is the whole difficulty.** The clock read-out hangs off its stage's top-left, the undo pill off its CENTRE, the picker off a 50% of its own: narrowing the canvas by 260 px moved the pill 130 px and the clock not at all. Two designs were built and measured before this one. (1) **Nudge every member by the settling member's delta** - preserves nothing, because the anchors moved by different amounts before the settle even ran, and the settling member, seeing itself exactly where it wanted to be, moved nobody. (2) **Place every member absolutely from the settling member** - correct in principle and wrong in practice: a member's offset can only be turned into a position through ITS OWN anchor, and that anchor is read as `rect.left - dx` from a DOM box that this pass may already have written to. Two settles in one task each applied the same correction, and a docked pill ended 120 px past where both had put it. Handing over the EDGE and letting each member do its own arithmetic is the form that survives, because the edge is a number, not a measurement.
RULE ADDENDUM - WHO MOVES WHEN A ROW IS DRAGGED (owner, 2026-09-07): **an END of the row comes away in your hand; a MIDDLE one carries the row.** A member touching exactly ONE other leaves the group the moment its press becomes a drag; one touching two or more drags everybody. Neighbours are counted in GROUP space - the offsets and the live sizes - because this is asked mid-drag, when positions are the one thing that cannot be trusted. It answers the question the design had left open (with one grip moving all, nothing could take a control OUT) and it costs one thing, which is stated on the G81 row and in the tests: **in a PAIR both members are ends, so a pair cannot be moved by one grip.**
BLAST: **A CONTROL'S PLACE IN A GROUP IS RECORDED ONCE, WHEN IT JOINS, AND FROM THE MEMBER IT LANDED ON.** Re-deriving every member's offset from where the members happen to BE looks equivalent and is not: on release they are mid-correction, because each places itself in its own settle. Measured in the browser - dragging the middle of a row of three re-recorded its offset as 512 instead of 382, so the group measured 600 px wide instead of 512, so two members that were touching read 130 px apart, so the drift check threw one out. One stale read, four wrong answers, and the row came apart. A joiner takes its place from the anchor member's place plus the difference between their two boxes; landing at the left end shifts the whole row's origin rather than recomputing it.
BLAST: **ONE settle per member per move, and never a settle per member per FRAME.** A group drag calls `nudge` on the others - `set(..., false)`, no re-settle - because a settle per member per frame is exactly the fight UI-C17 warns about; the anchors do not move during a drag, so a shared delta is right THERE and only there. **`redock` runs on RELEASE and in a LATER MACROTASK**, never per frame and never inside `pointerup`: not per frame or a control dragged past a neighbour snaps to it in passing, and not in `pointerup` because the offset that drag just wrote reaches the DOM as a Svelte microtask - a pill dropped 5.75 px from the clock measured itself 120.75 px away, its own starting distance, and nothing ever docked. **THE 24 px IS A QUESTION ABOUT THE GROUP'S LAYOUT, NOT ABOUT POSITIONS.** Asked of positions it undocks a perfectly good pair mid-correction, because during a re-layout "where the members are" is exactly what is wrong; asked of the offsets and the live sizes it answers the thing it is for, which is a member that has grown or shrunk away from its neighbours. **A control leaving a group must re-read its own edge and gap** (`settle(false)`) or it keeps the group's, which for the member that was not at the group's edge means inheriting its neighbour's distance from the wall - and the two then settle on top of each other. A group of ONE is dissolved when a pair separates. **Undocking is a drag on an END, and the menu item is what a MIDDLE one has instead** (the first design had only the menu item, because with one grip moving all nothing could be dragged clear; the owner's end/middle rule replaced it).
**AND NONE OF THIS IS VISIBLE HEADLESSLY.** Four faults survived a green suite of twenty gates and were found in ten minutes of driving the real app. In jsdom the mocked rect follows the store synchronously, so every "the DOM is one flush behind" fault is invisible by construction, and no mocked box has a fractional width. **`ResizeObserver` never fires in the browser pane either** - not even its initial callback - because delivery is part of the same rendering steps that suspend `requestAnimationFrame` ([[E7]]), so the detail-pane path has to be driven through the window `resize` listener there.

### UI-C19 A RANGE INPUT BOUND TO AN ABSENT FIELD WRITES ITS MIDPOINT INTO THE DATA AT MOUNT
BUCKET: PLATFORM (Svelte 5 and the browser) - a range input always has a value and the framework's
two-way binding writes it back. The fix shape carries: bind one-way, write in the handler.
WHERE: `components/BodySpinEditor.svelte` (the tilt slider, `onTiltSlider` / `onTiltInput`; it was in
`BodyBasicsTab` until A105 moved the spin block to the Orbit tab - UI-C22); Svelte's
`bind_value` (`internal/client/dom/elements/bindings/input.js`, the branch that fires when the bound
value is nullish and `input.value` is not). Gate: `components/BodyOrbitTab.tilt.spec.ts`.
RULE: never `bind:value` a `type="range"` input to a field that may be undefined. Give it a one-way
`value={field ?? resting}` and write the field in the `on:input` handler, so the data changes only
when the thumb is moved. An unset field must READ as unset, and clearing its number box must delete
it (PHY-9).
WHY: B21, four reporters: "the axis tilt always sets to 90 degrees". A range with nothing to show
rests at its midpoint - 90 on a 0..180 slider - and Svelte 5 writes the DOM value back at mount when
the bound value is nullish and the input has one. So merely OPENING the tab that held the slider
(Basics then, Orbit now) gave every
tilt-less world a 90 degree axis, and the next edit of anything saved it. It read as a physics
default and nothing in the engine ever chose 90. Every body from the type picker was tilt-less -
`SystemView.placeBodyOfType` was a fourth creation route the tilt model had not reached, and now
calls `importFixup.inferMissingAxialTilt` - so every new world showed it.
BLAST: A NUMBER INPUT IS SAFE (its empty string is falsy, so the branch does not fire); only ranges
do this. A GATE MUST ASSERT `undefined`, NEVER "not 90": jsdom rests a range at 50, so a test for 90
passes with the bug fully present. A local initialised to a number (`massSliderPos = 0.5`) is safe.
`BodyStarTab`'s star-tilt slider has the same markup and tested clean in jsdom (an effect re-seeds
its local state from the body), so it was left alone; that is not proof for a browser.
BLAST: OTHER SITES OF THE SAME SHAPE, FOUND BY READING AND NOT VERIFIED. Each binds a range to a
field its own label defaults with `??`, which is the tell: `PlayerPresetEditor.svelte`
(`starmapGridFalloff ?? 0.5`, `gridFalloff ?? 0`, `orbitOpacity ?? 1`, `constellationBoost ?? 0.35`,
`constellationLabelSize ?? 11` - its neighbours in the same file already use the one-way form);
`ConstructFuelTab.svelte` (`tank.current_units`); `EditBiospheresModal.svelte` (`defaultCoverage`,
`pigmentDriven`, `opacity`). Where the stated default is not the midpoint, opening the editor may be
changing the value. Measure each before fixing it.

### UI-C22 THE SPIN BLOCK RIDES THE ORBIT TAB, AND WHO GETS IT IS THE COMPOSITION TAB'S OWN PREDICATE
BUCKET: ARCHITECTURE - a block moved between tabs keeps its audience only if the audience is stated
once; and a control that leaves its host takes its script, its base styles and its gate with it.
WHERE: `components/BodySpinEditor.svelte` (Day Length with the tidal-lock notch and the break-up
note, Retrograde spin, Lobes, Axial Tilt); mounted by `components/BodyOrbitTab.svelte` under
`showSpin`; `components/BodySidePanel.svelte` passes `showSpin={!isBeltOrRing && !isStar &&
!isBarycenter}`. Gates: `BodyOrbitTab.tilt.spec.ts` (UI-C19's gate, moved with the slider, plus the
arrival / departure / two-retrogrades cases) and `BodyOrbitTab.elements.spec.ts` (A106).
RULE: the Orbit tab is opened by THREE kinds of node - an ordinary world, a star with a parent and a
barycentre with a parent - and only the first has a spin block. `showSpin` defaults to OFF and the
side panel turns it on with the SAME expression that guards the Composition button, so a star's
Orbit tab cannot grow a second tilt beside the one on `BodyStarTab` (a different block, left alone).
The block sits OUTSIDE the tab's co-orbital / no-orbit / orbit branches: a trojan and a rootless
world still spin. The tab now carries TWO retrogrades, so each says which it is in its label
("Retrograde orbit (circles its host backwards)", "Retrograde spin (turns backwards)") and has its
own id (`#retrograde`, `#retrograde-spin`); the "Spin and shape" heading is the other half of that.
WHY: A105, the owner with a screenshot: *"move the planet edit settings ... to orbit controls - more
space than composition"*; A106, the same day: *"as we have 3d - we don't need advanced orbital
controls - we need those in the open now."* Inclination and the ascending node are first level and
the "Show Advanced Orbital Elements" checkbox is gone.
BLAST: RE-HOME (G64, DATA-R39) shared that disclosure on the owner's EARLIER word that it "does not
deserve 1st level appearance". His later word was about the elements, so re-home kept a disclosure
of its own - a "Re-home..." button at the foot of the tab, below the spin block. Flattening it is
his call, not a tidy-up.
BLAST: THE BLOCK'S DENSITY IS READ OFF THE BODY, not off the Composition tab's state. It was
`isPlanetMoon ? pDensity : densityValue` there; only planets and moons ever reached it, so the
component uses `densityGcc` over the body's own mass and radius - the same expression `pDensity` is.
The break-up floor still HARD-CLAMPS a typed day length, which predates "steer, do not stop" and
moved unchanged; and the track's zone stops are still the literals 0.8 / 0.5 / 0.25 beside
`physics/rotation.ts`'s `NEAR_BREAKUP_AT` / `ELLIPSOID_AT` / `OBLATE_AT` - two spellings of three
numbers, reported rather than folded into a move.
BLAST: THE STYLES CAME ACROSS WITH THEIR BASE RULES (UI-C8). The Orbit tab styles a bare
`input[type="number"]` at 80px and the Composition tab at 100px with the same specificity as
`.rot-num input`, so pasting the markup inline would have re-sized three boxes by source order.
A component of its own keeps the Composition tab's resolved rules, including the `.link-btn` that
tab declared twice. Not seen in a browser by the session that moved it.
BLAST: OTHER CODE CITES "the Day Length control" AS THE HOUSE SLIDER IDIOM (gradient painted into
the runnable track, a notch ON the track): `BodyOverridesTab.svelte` in three comments. They point
at `BodySpinEditor` now; anything new that cites the idiom should too.

### UI-C23 A FILTER WITH NO CONTROL OF ITS OWN MUST SAY IT IS ON, AND MOST OF ALL WHEN IT MATCHES NOTHING
BUCKET: ARCHITECTURE - an emphasis driven by state set somewhere else, and persisted, is invisible
at exactly the moment it is most total.
WHERE: `components/Starmap.svelte` (the `.hl-key` box in its `hl-note` form: `highlightNames`,
`fadedSystemCount`, `clearHighlights`, `highlightNoteDismissedFor`); `tags/mapHighlights.ts`
(`describeHighlightRef`, `presentTagKey`). Gates: `components/Starmap.highlightNote.spec.ts`,
`tags/mapHighlights.spec.ts` (`describeHighlightRef`).
RULE: while a tag highlight is fading systems the key says so: "Highlighting: <the selection>",
how many systems that has faded, a Clear (which empties `liveOverrides.mapHighlights`, the one
selection every map shares - the GM's and the players'), and an X that hides the NOTE and never the
highlight. The count is taken with `systemMatches`, the same call `class:hl-dim` makes, so the
number in the note and the number of dimmed systems cannot differ. GM starmap only: the players'
starmap (`starmap/Starmap2DView`, `starmapScene`) draws the badges and does not fade.
WHY: a user: *"why are stars faded in the starmap?"* The selection lives in `localStorage`
(`liveOverrides`), is chosen in Find by tag or the Player Views panel, and survives a reload. The
key used to render only when `highlightKey.length` - that is, when something MATCHED - so a
selection nothing on the map carried dimmed EVERY system to 22% and drew nothing at all.
BLAST: THE BOX IS `pointer-events: none` so it never eats a map drag; its two buttons opt back in.
A new control inside it is dead until it does the same.
BLAST: THE DISMISSAL IS KEYED TO THE SELECTION (`highlightSelectionKey`), in memory only. A
different selection is a different question and brings the note back; so does a reload, on purpose -
a persisted fade with a persisted "do not tell me" is the original fault again.
BLAST: WHAT A SELECTION ENTRY IS CALLED HAS ONE ANSWER NOW, `describeHighlightRef`. It was spelled
twice and the two disagreed: `PlayerViewModal.hlStyle` asked only the GM's categories (an engine tag
such as `biodiversity/land-cover` was a grey chip named from its raw key) and `TagFinder.hlChip`
asked only the presentation layer (a faction the GM had recoloured kept the category colour). Both
call the one function, and a tag entry resolves exactly as its MARKER does (`presentTagKey`, which
`markersFor` uses too) - so the two chips in those panels may have changed colour or wording for
some tags. Not seen in a browser.

### UI-C24 A MONTH IS A DATE, NOT A LENGTH - AND THE RESOLVER IS THE ONLY THING THAT KNOWS WHICH DATE
BUCKET: DOMAIN + ARCHITECTURE - domain: a calendar's second, minute, hour and day are lengths it
states; its month and year are not lengths at all. Architecture: calendar arithmetic that re-derives
month lengths or leap placement is a second copy of the resolver, so ask the resolver instead.
WHERE: `temporal/step.ts` (`clockStepUnits`, `stepClockSeconds`); the control is the step panel in
`components/TimeControls.svelte` (`stepBy`, the `.tt-stepper` button). Gates: `temporal/step.spec.ts`
(Gregorian checked against JavaScript's own `Date.UTC`, which shares no code with the resolver) and
`components/TimeControls.step.spec.ts`.
RULE: a FIXED step is `count x the calendar's own multiplier` - the CALENDAR'S day, never 86,400 by
assumption, and a ratio calendar (a stardate) is offered its own counting unit and nothing else. A
MONTH or YEAR step WALKS whole calendar days and asks `resolveCalendar` what date each instant is:
same day of the month (or of the year, with no month table), same time of day, clamped to the last
day of a shorter month, with the wanted day REMEMBERED across the walk (31 Jan + 2 months is 31
March, not 28). Nothing in `step.ts` knows how long a month is or where a leap unit lands.
A step SEEKS, as the jog does (A60): it moves the displayed time through `scrubDisplay` and leaves
the play state and the campaign's "now" alone.
WHY: a user: *"a forward ticker that moves the time forward by X amount then stops ... if I want to
go forward exactly one month"*; the owner agreed to "turn the clock into a time selector". The
temporal module exposed a resolver and no arithmetic - Settings' own year control shifts the clock
by a MEAN year (`SettingsModal.applyBucketYearOverride`: the plain year plus `drift_per_year_t`),
which is a length and so not the same date in general; read, not measured, and not touched.
BLAST: THE WALK HAS TWO GUARDS AND NEEDS BOTH. `MAX_LOOKS` bounds new days resolved; `MAX_ASKS`
bounds questions asked, remembered or not. With only the first, a year of a quadrillion one-second
days put the day count past 2^53, where `k++` leaves `k` unchanged, and the loop asked for the same
remembered day for ever - the gate's first run hung for ten minutes on exactly that. A calendar the
walk cannot finish returns `null` (no step, and the panel says so); it never throws and never
invents an instant (the resolver's own promise, `calendarSafety.spec.ts`).
BLAST: A YEAR NEED NOT BE A WHOLE NUMBER OF DAYS (328.96 of them on the world in that spec), so the
year turns over part-way through a day and whole-day walking lands at a shifted clock time. The
result is shifted back by the difference in seconds-into-the-day and then nudged a second or two
until hour, minute and second read the same - a calendar's own second need not be one clock second.
BLAST: COST. About 14 microseconds a resolve (measured): a month is a few dozen, a year a few
hundred WHATEVER the count (it jumps by the plain year first, then settles), and months are capped
at `MAX_MONTH_STEPS` because each one is walked. Do not call this per frame.
BLAST: NOT BUILT - TYPING A DATE. "A time selector" in the sense of entering a target date and time
needs the inverse of the resolver (fields to instant) for every calendar a GM can author, which is
the calendar work the owner has planned. This is the step half only. Not seen in a browser: the
extra button widens the transport pill by one button, on the phone bar too.

### UI-C16 A POINTER CAPTURE ON A CONTAINER SILENTLY KILLS EVERY BUTTON INSIDE IT
BUCKET: IMPLEMENTATION - a browser rule nobody remembers, whose symptom is "nothing happens" with a
clean console, no error, no warning and a hit test that measures perfectly.
WHERE: `components/SizeComparisonView.svelte` (`capture`, `onPointerDown`, `onPointerMove`); the
same shape is available to any component that pans a surface with controls inside it.
RULE: `setPointerCapture` RETARGETS the compatibility events, and `click` is one of them. While a
container holds the capture, a click anywhere inside it is delivered to THE CONTAINER, not to the
button under the finger. So capturing on `pointerdown` - the obvious place, and the place every
example puts it - disables every control the container contains, for pointers, while leaving them
perfectly visible, hoverable, focusable and keyboard-operable.
CAPTURE AT THE SLOP THRESHOLD INSTEAD. Take the capture the moment the gesture is known to be a
DRAG (travel past `TAP_SLOP_PX`), and for a two-finger gesture at once, since that is never a tap.
Nothing is lost: the capture exists so a finger that slides OFF the surface keeps driving the pan,
and until the slop threshold the pointer is still over it anyway.
WHAT IT COST, and the shape is worth remembering. v3.0.304 fixed a reported fault - the size
comparison could not be scrolled on a phone - by adding pointer events, a drag, a pinch AND the two
stepper buttons the reporter had asked for by name. The capture it added on `pointerdown` killed
those same steppers, the body hit areas and the hide menu in the same commit. Every unit gate stayed
green, because the laws were right and it is the DELIVERY of the event that broke; the session had
driven the view in a browser and read the layout back, but had not pressed anything. Recorded as
[[B128]]. **The lesson under it is [[B124]]'s, one turn further on: a layout check is not an
interaction check, and an interaction check is not a check of the OTHER interactions in reach.**
THE TELL, if you ever meet the symptom again: put a capturing `click` listener on `document` and
read `event.target`. If it is the container rather than the control, this is what you have.
AND WHILE YOU ARE THERE, PICK AGAINST THE DATA. A surface that draws through a renderer should hit
test the LAYOUT (`comparison/layout.ts` `slotAt`), not a stack of invisible DOM boxes: the boxes
overlap, they decide by document order, and they cannot follow a filter's warp at all.

### UI-C15 A RULE THAT WRITES A CONTROL'S STATE MUST EDGE ON THE CONTENT, NEVER RUN ON THE LEVEL
BUCKET: PLATFORM (Svelte reactivity) + ARCHITECTURE - durable and general: a rule that both
READS and WRITES a piece of UI state will undo the user, because their change is one of its own
inputs. "Never move it against them" is two promises, not one.
WHERE: `ui/sheetSnap.ts` (`contentKey`, `nextSnap`; pinned by `sheetSnap.spec.ts`), wired in
`components/SystemView.svelte` via `lastSheetKey`. Same shape as `wasOpen` in
`SettingsModal.svelte` and `lastSyncedBodyId` in `BodyStarTab.svelte`, and all three exist for
this reason.
RULE: hold the last CONTENT KEY and act only when it changes. Do not compare the wanted VALUE:
two different bodies both want the same sheet height, so a value comparison reads a fresh
request as "nothing changed" and leaves the user looking at a stale control. Compare what the
thing IS, not what size it wants to be.
WHY: A92, reported by the owner within a day of A84 shipping - *"Collapse does not collapse it
all the way back to name tab"*. The phone sheet's promotion was guarded by a monotonic
`promoteSnap` so it could never shrink under a GM. It also ran on every reactive pass, and
`sheetSnap` was one of its own dependencies: the instant Collapse set `peek`, the rule ran
again, saw a body still selected, and put it back to `half`. Measured at 375x812: Collapse
left the sheet at 407 px and the tap cycle could not move it either - the control was inert.
BLAST: any host-driven control state - a drawer, a rail, a zoom, a selected tab. The tell is a
reactive statement whose assignment target also appears in its own dependency list. A guard
that only limits DIRECTION (monotonic, clamped, min/max) does not fix it; only a guard on
WHEN it fires does.

### UI-C14 A DIALOG DECLARED INSIDE CHROME IS HIDDEN BY THE RULE THAT HIDES CHROME
BUCKET: ARCHITECTURE - durable: a rule that hides a whole SUBTREE is unsafe the moment the thing
it is protecting can be IN that subtree. The general form: any "hide X while Y" rule must be able
to state that Y is never a descendant of X, or move Y where it cannot be.
WHERE: `ui/foreground.ts` (`foreground` now re-parents its node to <body>; pinned by
`foreground.spec.ts`) and `ui/foregroundContract.spec.ts`, which enforces registration across the
tree. Joined by the one rule at the foot of `styles/tokens.css` (UI-C6).
RULE: `use:foreground` PORTALS its element to `<body>`, and only ever when the element computes
`position: fixed` - for a fixed box the move cannot change layout, because its geometry never
depended on its parent. A dialog is a document-level thing wherever it is declared. Do not
"fix" a case like this by gating the chrome rule on which modal is open: that is the list UI-C6
rejected, wearing a new hat.
WHY: A84. UI-C6 was built on the assumption - stated in `foreground.ts`'s own header - that
modals are rendered OUTSIDE `<AppShell>` as siblings. True of the ones declared in `+page.svelte`;
FALSE of any modal a panel opens for ITSELF. `AIExpansionModal` is rendered by `DescriptionEditor`,
which on a phone lives inside the bottom sheet, so opening it set `data-foreground`, the rule put
`display: none` on `.sse-chrome`, and the sheet took the modal down with it. MEASURED at 375x812:
the backdrop computed `width: 100%; height: 100%` and its box was 0 x 0, with `.bottom-sheet`
`display: none` three levels up. The owner reported it as "the LLM description screen is broken on
mobile"; the transit planner's blocked-journey dialog had the identical fault.
BLAST: **a portalled node is no longer where Svelte left it**, so the action removes it on destroy
rather than trusting the framework to find it. A backdrop that relied on DOM event BUBBLING to an
ancestor outside itself would stop working - none does; component events (`createEventDispatcher`)
are unaffected. Scoped styles ride on the element's own hash class and travel with it. THIRTEEN
backdrops were found never registering at all, which is why the contract is now a GATE and not a
convention: a new full-viewport fixed layer is RED until it registers or is listed as not-a-dialog
with a reason.
BLAST (3.1.1): A PORTALLED DIALOG COMPETES AT THE ROOT WITH EVERY OTHER DIALOG'S NUMBER. Declared
inside its opener it was simply the last thing in that opener's stacking context; on `<body>` its
z-index is compared directly with the opener's. So a dialog that OTHER DIALOGS OPEN must carry a
number above all of them. `HelpModal` inherited the shared `.modal-overlay` 1000 and opened BEHIND
three of its four openers - Find by tag (1500), the tag category editor and the ship panel (2200) -
which was reported as "the tagging guide opens behind everything"; only the Help menu, itself 1000
and earlier in the document, still showed it. It now takes the top of the modal tier
(`--z-modal` + 2). Gate: `components/HelpModal.spec.ts`, whose table of openers is RED for any new
file that mounts the guide. Other dialog-opened-by-a-dialog pairs have not been audited.

### UI-C13 A SLIDER AND THE BAND PAINTED BEHIND IT ARE ONE AXIS, AND THE AXIS IS DATA
BUCKET: IMPLEMENTATION - durable: two halves of one control must not each decide their own scale.
The general form is the standing rule about a quantity correct for its purpose being published
against a neighbour measured differently (A33, B27, B28) - here the neighbour is one pixel away.
WHERE: `physics/starBounds.ts` (`STAR_BOUNDS[k].log`, `boundPos`, `boundValue`, `bandPct`; pinned
by `starBounds.spec.ts`), consumed by `components/BodyStarTab.svelte` - the slider input and
`getRangePct` now read the SAME `log` flag off the same record.
RULE: where a control draws a typical-for-class band behind its track, the band and the thumb take
their mapping from ONE declaration. Never a `Math.log` in the band code beside a `min=`/`max=` on
the input: those are two independent decisions about one axis, and nothing in a build, a type or a
test can notice when they disagree.
WHY: A85, found by the A83 extraction rather than by anybody looking. The star editor drew the
rotation band on a LOG axis over 0.1..10,000 h while the slider under it was `min="0.1"
max="10000"` - LINEAR. A G star states 24..1,000 h: the band start painted at 48% of the track
while the thumb for 24 h sat at 0.24%. The GM saw a green stripe in the middle of a slider whose
matching value was jammed against the left stop, on every star, for as long as the control has
existed. **This is the argument for the scattered-constant rule stated as a measurement:** the two
numbers were 770 lines apart and identical (`0.1` and `10000` both times), so reading either one
told you nothing was wrong. Putting them in one table made it a one-line question.
BLAST: the fix moved the SLIDER, not the band - five decades cannot go on a linear track, and on
one every period under a hundred hours (most stars, every pulsar) is unreachable. The rotation
input is a 0..1 position now like its five neighbours, with `rotationHours` still legitimately
`undefined` for an unset spin (B9a) and the thumb parked at the track midpoint when it is. Any new
slider in this editor gets a `STAR_BOUNDS` record rather than a fresh pair of consts.

### UI-C12 A PLAYER EITHER STEERS THE CLOCK OR IS TOLD WHOSE CLOCK IT IS — NEVER NEITHER, NEVER BOTH
BUCKET: ARCHITECTURE (product contract) + DOMAIN - the domain enables the product: a body's position
is CLOSED-FORM IN TIME, so a scrubbing reader draws every world correctly and a free clock is
legitimate. onGmClock is not !canScrub and must not be simplified into it.
WHERE: `player/clockOwnership.ts` (`resolveClockOwnership`), read by `routes/catalogue/+page.svelte`
for both the time controls and the campaign readout.
RULE: gate the controls on `canScrub` and the readout on `onGmClock`, and decide neither anywhere
else. A running GM clock is the GM saying THIS MOMENT MATTERS and locks an interactive view;
pausing hands the freedom back. `followGM` locks standingly. A display-only view follows when there
is a GM to follow.
WHY: owner, 2026-08-27 — "unless the GM says time is important by RUNNING TIME, or it is follow GM,
so the GM view and player view align. Otherwise the players are free to play with it as a tool."
A free clock is ALLOWED because a body's position is closed-form in time, so a scrubbing reader
draws every world correctly for the time they chose. `SYNC_TIME` has carried `isPlaying` since it
was written and nothing read it: the player knew the GM was running and did nothing with the fact.
BLAST: **`onGmClock` IS NOT `!canScrub`** and must not be simplified into it. A display-only view
with no GM connected has neither controls nor a GM clock — it keeps its own, and the readout stays
BLANK rather than naming a campaign time it is not showing, which is the lie the blank readout was
put there to prevent. A ship standing still on a free clock is the honest consequence of a clock the
GM does not own, not a fault — its course lives in journeys the player snapshot does not carry. That
is [[B96]], and it is fixed by publishing a parked descriptor, not by locking the clock harder.

### UI-C11 ONE PICKER ANSWERS "WHICH BODY?", AND ITS LIST RULE IS A PURE FUNCTION
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: a list rule lives OUTSIDE its component so it can
be tested without a DOM; an ancestor of a surviving node is kept as unselectable CONTEXT; and a
search honours the same exclusions as the browse list, or typing hands back what the caller ruled
out.
WHERE: `ui/bodyPickerList.ts` (`buildPickerRows`, `buildCategoryChips`) and the one component that
reads it, `components/BodyPicker.svelte`. Mounted by `SystemView`, `Starmap`, `TransitPlannerPanel`
and `InterstellarTransitModal`.
RULE: every "which body?" is this component. It shows the system as a HIERARCHY with type toggles
above it, and the list rule lives OUTSIDE the component so it can be tested without a DOM. Do not
add a bespoke `<select>` for a body, a system or a ship; pass `filterItems` / `categorize` /
`excludeIds` instead. The origin of a journey is passed as `excludeIds`, never filtered out of the
node array — the picker needs it to keep placing whatever still hangs off it.
WHY: there were three answers. `BodyPicker` offered a flat list of categories you DRILLED INTO one
at a time, so finding a station meant knowing it was a Construct rather than knowing it was at
Earth, and only one category could be shown at once. The interstellar modal had no picker at all —
three bare `<select>`s, no search, no types, and a body list that faked a hierarchy with leading
spaces in the option text. Owner, 2026-08-26: "Reuse and refine, and ONE interface for the user to
learn."
BLAST: THE PART THAT IS EASY TO GET WRONG is what a filter does to a hierarchy. Toggling
"Constructs" must still show Sol > Earth > ISS, not a bare ISS with nothing to say where it is — so
an ancestor of a surviving node is kept as unselectable CONTEXT, rendered as a `div` rather than a
`button` so it cannot be tabbed to or clicked. The same applies to an excluded origin and to a
barycentre, which is not itself a destination but holds two bodies that are. A SEARCH is flat and
capped, and it honours the toggles and the exclusion — filtering the browse list but not the search
box would hand back by typing what the caller ruled out. Authored data can contain a parent LOOP;
anything the tree walk cannot reach is emitted at the top level, because an empty picker reads as
"nowhere to go" rather than "this map has a cycle in it".

### UI-C1 One colour drives a construct's whole look
BUCKET: IMPLEMENTATION - one authored colour, everything else derived. Durable half is one sentence:
before adding a second authored field, ask whether it can be DERIVED from the first.
WHERE: `ConstructBasicsTab.svelte` (Appearance block), `constructIcon.ts`, `modelViewer.ts`
RULE: `icon_color` is the single authored colour: the 2D marker, the hull tint for material-less
models, and the seeded livery all derive from it. The livery's CONTRAST accent is DERIVED from it
too (seeded complementary rotation) unless a GM pins `ModelRef.accentHex`.
WHY: an owner decision — one colour to set, variation for free. A second required slider was
considered and rejected; if per-faction control is ever wanted, the lever is pack DATA.
BLAST: adding another colour field to a construct. Ask whether it can be derived first.

### UI-C8 Lifting a control OUT of the component that owns the data breaks two things silently
BUCKET: PLATFORM (Svelte binding and scoped styles) + ARCHITECTURE - durable: AN EMPTY LIST IS NOT
AN ABSENT KEY, so strip before diffing (PHY-9's placeholder zero, one type over); and check a save
by reading STORAGE, not by looking at the screen.
WHERE: `components/AbsorptionBandsEditor.svelte` (+ its spec), used by `EditBiospheresModal` (pigment
bands) and `EditAtmospheresModal` (per-gas `absorptionBands`). Both traps are pinned by tests.
RULE: a shared editor bound to a list must (1) RE-ASSIGN on every edit, never mutate a member, and
(2) tell the parent it changed. Mutating `bands[i].centreNm` in place does not propagate out through
`bind:bands`, so the number in the box changes while everything derived from it goes stale; and a
parent whose reactivity keys off a CONTAINER (`pigments`, `gases`) has to nudge that container itself,
because only it knows what the container is. The inline version had neither problem — its bindings
reached the parent's own array directly — which is exactly why extracting it is where they appear.
WHY: A56. The pigment swatch and score stopped recomputing while a band was edited; the same shape
would have left the gas preview curve frozen. **AND A SECOND, WORSE ONE THAT REACHED THE SAVED DATA:**
`bind:bands` on a gas with NO authored bands wrote the editor's `[]` default into the record, and `[]`
is not the same JSON as an ABSENT key — so `handleSave`'s diff-against-the-pack judged 17 of 33 gases
changed and wrote overrides for every one of them. **A GM who merely OPENED the editor and pressed
save got a campaign pinned to today's pack for gases they never touched**, which is precisely what the
delta design exists to prevent (UI-C5). Nothing reported it: the build was green and the UI looked
right. It was found by reading the SAVED CAMPAIGN after a save, which is the only place it shows.
BLAST: any editor that binds to an optional list. Give the component a default of `[]` if you like,
but STRIP THE EMPTY LIST BEFORE DIFFING or absent and empty become two states of one thing. Check a
save by reading storage, not by looking at the screen. And when extracting a control, the STYLES must
travel with it — Svelte scopes per component, so markup lifted out of a parent loses the parent's CSS
silently and the acceptance test 'unchanged' quietly fails.
ALSO: **ONE CHART AT A TIME.** The gas cards are all expanded at once (no accordion, unlike the pigment
list), so a `SpectrumChart` per card renders 33 plots on open. The band ROWS are cheap; the plot is not.
The component takes its `absorbed` series as a PROP and derives nothing — same rule `SpectrumChart`
states for itself — which is also what lets the pigment curve keep its flat baseline term while the
gas curve, which has no such term, does not.

### UI-C10 A SKIN MOVES CHROME TOKENS ONLY; COLOUR-AS-INFORMATION NEVER RIDES A SKIN
BUCKET: ARCHITECTURE (product contract) - colour that ENCODES MEANING may never ride a theme. A skin
moves chrome tokens only, and the domain palette is off limits to every skin.
WHERE: `styles/skins.css` (the skin definitions), `styles/skinStore.ts` (data-skin on <html>,
localStorage, per viewer), `styles/tokens.css` (the CHROME/DOMAIN split it obeys, and the
`--group-*` related-data edge tokens), `rendering/colors.ts` (canvas caches invalidate on skin
change as well as palette change).
RULE: a skin is a set of CHROME-token values plus a density layer, selected by `data-skin` on
<html>. PER-VIEWER chrome, persisted locally - never campaign data (the asymmetry with unitPrefs,
which players inherit, is deliberate). The DOMAIN section of tokens.css (body types, spectral
classes, zones, hazard ramps, tiers) is colour that ENCODES MEANING and no skin may redefine it.
The `--group-*` edge tokens colour RELATEDNESS between info cards (bulk/orbit/climate/air/life/
hazard/infra) - decoration a skin may restyle, but one family = one colour on any given skin.
A user's /palette overrides are inline :root styles and therefore beat any skin.
WHY: G34 phase 4, owner direction 2026-08-21: modern (compact, light-blue, lighter grey) is the
DEFAULT; classic (the shipped orange-on-black) is the tokens.css defaults themselves, so absence
of overrides IS that skin and it stays pixel-familiar. The owner's hard rule in the same message:
"when colour is used to indicate something (rather than decoration) it cant be swept".
BLAST: a new BUILT-IN skin = a new `:root[data-skin=...]` block in skins.css + a SKINS entry in
skinStore.ts, nothing per-component. Density rules use `html[data-skin] body ...` to outrank
scoped styles WITHOUT !important, and control shrink-rules sit behind (pointer: fine) so the
coarse-pointer 44px floors (touch-overrides.css, UI-C6) stay honoured. Canvas/SVG reading tokens
goes stale on skin change unless it hangs off the THREE subscriptions in colors.ts (palette,
skin, customSkins). CUSTOM skins (skinStore createCustomSkin/updateCustomSkin, edited in
SkinEditorModal from Settings > Appearance) are name + BASE built-in + a token override map,
localStorage per device; applied as data-skin=<base> plus an injected `:root[data-skin]` style
element that TIES the base's specificity and wins by source order - /palette inline overrides
still beat both. Token names and values are regex-validated before injection. The two shell
columns are individually skinnable via --bg-rail / --bg-side (default: var(--bg-app), so classic
is untouched).
### UI-C9 A fragment link into ASYNC content silently does nothing, and a refresh hides it
BUCKET: PLATFORM (browser) - a fragment is resolved ONCE, early, so a deep link into async content
is simply dropped; and getElementById merely misses where querySelector THROWS on a
legal-but-unselectable id.
WHERE: `routes/discgallery/+page.svelte` (`scrollToHash`, called after `buildGiantLab`); the link that
needs it is the atmosphere tab's `/discgallery#giant-lab`.
RULE: the browser resolves `#anchor` ONCE, early. If the element it names is rendered from data fetched
in `onMount`, it does not exist yet and the scroll is simply dropped — no error, no console line. Any
deep link into content that arrives asynchronously must re-apply the fragment itself after the data
lands (`await tick()`, then `getElementById(...).scrollIntoView()`).
WHY: reported live. `/discgallery#giant-lab` landed at the top of the page on a first visit and worked
on a REFRESH — because by then the rule pack and the Sol example are cached and arrive before the
browser gives up. **That asymmetry is the tell, and it is why it reads as flaky rather than broken:**
the person who wrote the link tests it twice and it works the second time. Suspect load ordering
whenever a thing fails once and then behaves.
BLAST: every other in-app fragment link, and any new one into a page that fetches. Use
`getElementById`, NOT `querySelector`: a fragment is arbitrary text, and `#3-body` is a legal id but an
illegal selector, so `querySelector` THROWS where the id lookup merely misses. Note this is invisible
to a green build and to jsdom — nothing computes scroll position there — so it is an eyes-only fault,
like UI-C8's flex/grid mismatch found in the same hour.

### UI-C6 On a small screen an open dialog gets the screen; BOTH SIDES declare themselves
BUCKET: ARCHITECTURE - durable and one of the best shapes in the file: NEITHER SIDE KEEPS A LIST.
Both parties mark themselves and one CSS rule joins them, so next month's dialog and next month's
floating control are both covered at birth. The rejected first fix - a condition in each piece of
chrome - is a list of chrome by another name.
WHERE: `src/lib/ui/foreground.ts` (`foreground` and `chrome` actions, pinned by `foreground.spec.ts`),
joined by ONE rule at the foot of `styles/tokens.css`. Chrome markers: `AppShell.svelte` (strip, bar,
menu FAB, FAB layer), `BottomSheet.svelte` (so every use is covered at source), and the floating time
control in `Starmap.svelte` / `SystemView.svelte`.
RULE: a dialog marks its backdrop `use:foreground`, which sets `data-foreground` on `<html>`. Persistent
chrome marks itself `use:chrome`, which adds `.sse-chrome`. One CSS rule joins them:
`:root[data-foreground][data-app-mode='phone'] .sse-chrome { display: none }`. **NEITHER SIDE KEEPS A
LIST** - not of modal names, and not of chrome names either. A dialog added next month is covered
because it registers; a floating control added next month is covered because it marks itself.
**IT HIDES, IT DOES NOT UNMOUNT.** The bar carries the starmap description and the GM notes; destroying
it throws away whatever it was holding, and "take over the screen" only ever meant stop drawing it.
WHY: A52, user-reported with a screenshot showing TWO overlaps at once - the bottom bar over the foot of
the import dialog AND the floating time control across its middle. **THE FIRST FIX WROTE AN `{#if}` GATE
INTO EACH PIECE OF CHROME AND THE OWNER REJECTED IT, CORRECTLY: that is a list of chrome by another
name.** Every new floating control would have had to remember the condition, and it treated the time
control as a special case when it is not special - his words, "it can move ... it is just allowing a
modal to take over when it is more practical on mobile". The gates also UNMOUNTED the bar, which was
never asked for. Same fault on both sides of one problem: the modal side had already been de-listed and
the chrome side had not.
BLAST: **`data-app-mode` IS THE SHELL'S OWN DECISION MIRRORED ONTO `<html>`, AND IT REPLACES A SECOND
BREAKPOINT ON PURPOSE.** `AppShell.mode` already folds width, pointer type AND the `?mode=` override
together; a CSS media query beside it would be a 26th breakpoint value that disagrees the moment someone
forces phone on a wide screen - verified: forced phone at desktop width still yields, which a media query
would have missed. **DO NOT reach for "just hide `.app-shell`"** - measured, and it fails: the reported bar
and every modal are rendered OUTSIDE `<AppShell>` as siblings, so it would miss the one thing reported
while risking the canvas-resize trap (RENDER-B1). **A floating control takes `use:chrome`, never
`use:foreground`** - G28's undo/redo pill is the next one; registering it as foreground would make the
chrome hide itself whenever it was visible. The foreground count is a COUNT, not a flag (modals stack -
Settings opens the A43 unit confirmation) and it clamps at zero, because chrome stuck hidden is worse than
the bug: two GM fields become unreachable.
ALSO: the z-index ladder is now NAMED in `styles/tokens.css` (`--z-map` < `--z-chrome` < `--z-panel` <
`--z-modal` < `--z-toast`). Components still carry raw values - measured at 1, 1400, 1500, 2000 (nineteen
of them), 2100, 2200, 2300, 3000, 5000 up to 99999 - and adopt the tokens as each surface is touched.
Reach for the tier whose NAME fits; never invent a bigger number to win a fight.

### UI-C7 The undo history is GM-PRIVATE: it lives in the local autosave, and every path OUT strips it
BUCKET: ARCHITECTURE (product contract) + IMPLEMENTATION - durable and first-order: IF DERIVATION IS
A PURE FUNCTION OF AUTHORED STATE, process() IS THE REDO FUNCTION and undo needs only the authored
slice. Also: ship memory-only first and persist second - the only order that cannot leak.
WHERE: `lib/undo/` - `undoHistory.ts` (the stack, copied from Mappadux's `CanvasUndoManager`),
`systemUndo.ts` and `starmapUndo.ts` (the two bindings), `campaignHistory.ts` (persistence),
`describeChange.ts` (the labels), `historyKey.ts` (the ONE name and the ONE strip);
`components/UndoPill.svelte`. The strip is called from `system/importFixup.stripSystemForExport` and
`stripStarmapForExport` (both save paths) and from `system/utils.computePlayerSnapshot` and
`computePlayerStarmapSnapshot` (the player redaction, [[TAG-9]]). Pinned by
`undo/historyStrip.spec.ts`, `undo/campaignHistory.spec.ts` and a case in `io/bundle.spec.ts`.
RULE: an undo log is a record of what a GM CHANGED, including what they deliberately DELETED. A save
in this product is a SHARED ARTEFACT and the project itself ships bundled example starmaps, so the
history is treated exactly as `gmNotes` is: it rides the campaign object into IndexedDB (the owner's
"last 20 undos in the save file") and the four outbound paths strip `undoHistory` before anything
leaves the browser. If you add a fifth outbound path, call `stripUndoHistory`.
**IT SHIPPED MEMORY-ONLY FIRST AND WAS PERSISTED SECOND, DELIBERATELY** - every strip was in place
and tested before the first entry was ever written, which is the only order that cannot leak.
WHY: G28. The cost of getting it wrong is publishing the very edits a GM backed out, in a file they
hand to another GM. Two measured consequences shape the persistence: it is written onto the campaign
object IN PLACE with no store emission (every starmap emission recomputes the whole redacted player
snapshot), and it caps on BYTES as well as on the owner's twenty - 20 authored slices is 1.4 MB for
Sol but 14.8 MB for a 400-node system, rewritten on every autosave.
BLAST: four traps, each of which cost real time to find.
(1) **A SNAPSHOT IS THE AUTHORED SLICE, DEFINED BY `stripSystemForExport` AND NOWHERE ELSE**
(`DERIVED_FIELDS` + `stripBody`, [[PHY-1]]) - `process()` is the redo function, so nothing derived is
ever stored. Do not write a second list of authored fields.
(2) **COMPARE THE SLICE WITH A DEEP EQUAL, NEVER WITH ITS JSON TEXT.** `process()` deletes and
re-adds fields, so an identical authored state serialises with its keys in a different ORDER; string
comparison recorded an undo entry for a re-process that changed nothing.
(3) **A STORE WRITE THAT RETURNS ITS ARGUMENT UNCHANGED EMITS THE SAME OBJECT**, and the recorder
uses exactly that (reference equality) to ignore the clock's several-per-second no-op writes. Every
write site in the app returns a fresh object; if you add one that does not, its edit is invisible to
undo until the next one.
(4) **CLOCK-DRIVEN WRITES GO THROUGH `silentSystemWrite`** - `maybeTopUpAutopilot` and
`syncScheduledJourneysAtDisplayTime` in `SystemView`. Time is out of undo's scope; without the wrap
the stack fills while a system sits idle.
(4b) **THE CAMPAIGN HISTORY'S GATE IS A SHELL, NOT THE CAMPAIGN.** `starmapStore` ticks with EVERY
`systemStore` emission, so its gate runs on every step of every slider drag inside a system.
Measured on the bundled 42-system map: the authored campaign is 227 KB and 7.5 ms, the shell (the
same map with every `systems[].system` removed) is 7.66 KB and 0.03 ms. The shell is also BLIND to
system contents by construction, so a body edit cannot produce a map entry however hard it churns.
The one thing a shell cannot carry is a DELETED system's bodies, so the shadow holds a reference to
each live system and clones just that one into the entry when an id disappears; everything else is
read from the LIVE map at apply time, which is what stops an undo of a move from also winding back
body edits made since.
(5) **AN EDITOR THAT SEEDS ITS FIELDS ONCE PER BODY MUST ALSO RE-SEED ON AN UNDO.** `BodyStarTab`
deliberately reads the body into its local fields only when a DIFFERENT body is selected, so that
typing a precise mass is not snapped back by the next store tick - and an undo, which replaces the
model underneath the open panel, left it showing the pre-undo numbers over a correct model. It now
also watches `undoEpoch`. Found by driving the real app; no unit test could have seen it. Any future
editor with the same seed-once guard needs the same second reason to re-read.
ALSO: the stack caps on entries (200, Mappadux's number) AND on BYTES (32 MB), because one SSE
snapshot is 70.9 KB for Sol against a fog polygon set in Mappadux - 200 entries of a 400-node system
would be 144 MB. And the action boundary is `BodyBasicsTab.finalizeEdit()`, the release the editor
ALREADY had for autoClassify: one question, one answer, so an undo step always lines up with the
type change the GM watched commit. The 250 ms idle gap is the fallback for controls with no release.

### UI-C5 A rule-pack override is a DELTA, and an editor must open on the EFFECTIVE list
BUCKET: ARCHITECTURE - an override is a DELTA. A whole-list copy FREEZES the shipped defaults at the
moment of the edit, so every later improvement silently stops reaching that campaign and nobody is
told.
WHERE: `lib/rulepackDelta.ts` (`makeListDelta` / `applyListDelta`); `EditBiospheresModal`; the
override merge in `routes/+page.svelte`.
RULE: store the keys and fields the GM changed, plus the key order when it moved. An editor opens on
`applyListDelta(base, stored)` — the pack's list with the campaign's delta laid over it — and saves a
fresh delta against the base. Never open on the stored override directly.
WHY: three costs, and the second is the one that bites. (1) Size — seven pigments with their bands is
a few kB in every save and export, against ~450 bytes for a real edit. (2) A whole-list copy FREEZES
the shipped defaults at the moment of the edit: every later improvement to the pack silently stops
reaching that campaign and nobody is told. (3) A diff of two campaigns cannot show what the GM did.
BLAST: **opening on the stored override is the trap** — a delta has no `.length`, so the old
`overrides.x?.length ? overrides.x : base` idiom silently falls back to the base and the next save
wipes everything the GM had not re-typed. `applyListDelta` still accepts a whole list, because
campaigns saved before this carry one. A key absent from `order` is a DELETION; a field stored as
`undefined` is a field the GM removed. **CORRECTED 3.1.1 - this used to say `liquids` and `gasPhysics`
still store whole lists, and neither does.** `liquids` is a delta (the reader since D25, its editor
since R-19). `gasPhysics` is a keyed record of only the gases that DIFFER - a new shipped gas still
arrives, but a tweaked shipped gas is stored as a whole record, so its other fields are frozen.
**`atmosphereCompositions` is the one section that still stores the whole list** (the effective pack
REPLACES the distribution's entries with it) - same fault, not yet converted.

### UI-C2 The picture chain is model > photo > glyph, on every surface
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: a capability is not keyed on a ROLE. The subject of
a photo can be a planet, a star or a construct, and the display side never asks which.
WHERE: `catalogue/document/guideDocument.ts` (imagery branch), `ConstructPortrait.svelte`
RULE: a construct with a 3D model shows the model; without one, its uploaded photo; without that,
its authored `icon_type` glyph. Same order in the GM pane and the player document. `imagery: 'none'`
still means none.
**A PHOTO IS NOT A CONSTRUCT FEATURE — the subject can be a planet, a star or a construct, and the
display side never asks which** (G20). `catalogue/document/bodyImage.ts` reads `image.url` off any
node and gates on SAME-ORIGIN only; the photo branch in `guideDocument` gates on the imagery mode and
a loaded image, never on `roleHint`. So the model>photo>glyph ordering above is the CONSTRUCT arm of
one chain, not the whole of it — a star's uploaded picture reaches the info panel, the document and
the catalogue with no rendering work at all, which is why G20 was a UI job plus a guard and nothing
more. Pinned by `bodyImage.spec.ts` and the star case in `guideDocument.spec.ts`.
WHY: the order was photo-first and was corrected by owner steer ("if a construct is told to be 3D,
display it first"). A28/A30 are the history: the wrong picture is worse than no picture.
BLAST: any new construct-showing surface. Do not re-derive the chain locally — read these two.

### UI-C4 ONE upload block, three subjects — and `custom` is what holds three DIFFERENT writers off
BUCKET: IMPLEMENTATION - one flag honoured SEPARATELY by three unrelated writers, so a reviewer who
checks one concludes the flag is respected everywhere. Exhibit 5 in faults-the-old-shape-allowed.md.
WHERE: `components/CustomImageBlock.svelte`; mounted by `BodyBasicsTab`, `BodyStarTab` and
`ConstructBasicsTab`; pinned by `CustomImageBlock.spec.ts` and the G20 block in `BodyStarTab.spec.ts`.
RULE: `ImageRef.custom` is ONE flag read by three unrelated passes, and adding a fourth picture
subject means finding that subject's deriving writer and teaching it the flag:
  planet    `SystemProcessor.ts` type image — `roleHint !== 'star' && !image.custom`
  star      `BodyStarTab.updateImage()` class portrait, called from the sync `$effect`
  construct nothing derives one; the photo simply outranks the icon glyph (UI-C2)
Removing clears the WHOLE `ImageRef`, never just the flag — a stale url left behind is still drawn by
every generic `image.url` reader. **And the deriving writer must be re-run by the REMOVE itself**
(`BodyStarTab.onPictureChange`), not left to the next render: the guard makes that call a no-op while
a custom picture is set, so it is idempotent on upload and is the whole of the fallback on remove.
WHY: **the star's writer runs from an `$effect` that re-fires on every pass by design, so an
unguarded custom star image is overwritten before the GM lets go of the mouse** — a feature that
appears to work and silently does not ([[RENDER-S19]]'s failure mode in a different costume). The
three-writers-one-flag shape is the trap: a reviewer checks the processor, finds `custom` honoured,
and concludes the flag is respected everywhere. It is not; each writer honours it separately.
BLAST: a fourth subject; any new writer of `body.image`. **Leaving the fallback to a render passed a
unit test and was wrong in the app** — with the clock paused nothing re-renders, so Remove left a
blank where the portrait should be. Test the BUTTON, not the next class change.

### UI-C3 One shape TABLE, two emitters — and a duplicated table drifts at its FALLBACK first
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable, and the best line in the file: WHEN YOU DUPLICATE A
LOOKUP, THE BRANCH THAT DIVERGES FIRST IS THE ONE NO AUTHOR EVER SELECTS. Review of a duplicated
table looks at the entries; the drift is under them.
WHERE: `constructs/constructIcon.ts` — `constructIconShape` (resolver), `traceConstructIcon` (canvas
path), `constructIconPath` (SVG string), `CONSTRUCT_ICON_SHAPES`; pinned by `constructIcon.spec.ts`.
Six consumers: `holo/scene.ts`, `SystemVisualizer.svelte`, `Starmap.svelte`, `ConstructPortrait.svelte`,
`ConstructModelGraphic.svelte`, `catalogue/document/renderDocument.ts`.
RULE: the vector surface shares the shape TABLE and gets its own EMITTER; it does not get its own
table. A sixth shape must fall out of both emitters at once. Never trace a construct glyph at a call
site — RENDER-S13's rule for hulls, one layer down for markers.
WHY: A34 filed this as "four copies, they agree today, nothing enforces it". They did not agree.
`Starmap.svelte`'s SVG copy fell back to a DIAMOND where the resolver and both canvas copies fall back
to a TRIANGLE — so a construct with no authored `icon_type`, THE COMMONEST CASE, drew as a different
shape on the starmap than everywhere else. The drift the item was filed to prevent had already
happened and nobody had noticed, because it only showed on the DEFAULT.
BLAST: this is the general lesson, not a construct-icon one. When you duplicate a lookup, the branch
that diverges first is the one no author ever selects — the fallback, the empty case, the "or else".
Review of a duplicated table looks at the entries; the drift is under them. The spec asserts the
triangle fallback explicitly for that reason.

#### Body facts (G8) — added 2026-08-04 by the frame/suite-hygiene session

### UI-E3 A bad identifier in a Svelte SCRIPT block survives the build and the whole unit suite
BUCKET: PLATFORM (Svelte + Vite: an undefined identifier is a runtime error the build never sees) +
ARCHITECTURE - a component with branching render paths needs a test that RENDERS each path; assert
it does not throw, not the wording.
WHERE: any component script; the guard is `components/BodyTechnicalDetails.spec.ts`.
RULE: `npm run build` compiles an undefined identifier happily — it is a RUNTIME ReferenceError,
not a compile error — and a unit suite that never MOUNTS the component cannot see it either. A
component with branching render paths therefore needs a test that renders each path, however
shallow. Assert that it does not throw and that its cards exist; do not assert wording or layout,
which churn.
WHY: `ReferenceError: NL is not defined` shipped to beta in this panel's STAR branch and reached
the owner, who found it by clicking a star. The build was green, 2840 tests were green, and
nothing anywhere mounted `BodyTechnicalDetails` — the product's densest read-only surface, forty
cards, several branching on role, with no render test at all. The identifier got there because a
scripted edit wrote a helper's NAME into the source instead of the value it stood for.
BLAST: the same hole exists for every component with no `.spec`. When you add a branch to one
(a new role, a new card, a new tooltip built by string concatenation), render it once in a test.
AND: a browser check skipped is not a browser check deferred — this was reported as "verified by
build and suite but not seen in the browser" one release before it was reported as broken.

### UI-E1 The GM technical block is NOT built from `bodyFacts`, so a shared row must share its BUILDER
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: a fact that must read the same on two surfaces is
shared as THE FUNCTION THAT WORDS IT, not by adding it to one side's data source - which is what the
next person will reach for.
WHERE: `components/BodyTechnicalDetails.svelte` vs `catalogue/bodyFacts.ts`
RULE: the player surfaces (document, panels, printed report) render rows from `bodyFacts`; the GM's
read-only block is its own hand-written markup and always has been. A fact that must read the same in
both therefore cannot be shared by adding it to `bodyFacts` — the shared thing has to be the function
that words it, called from both. `describeEclipse` is the worked example: three surfaces, one string.
WHY: G8 wrote `describeEclipse` precisely so "the same string reaches the GM panel, the printed player
report and the info panels", then only the player-facing surfaces were wired — the GM block had every
other orbital row and not that one, for 30 versions. The next person to add a shared row will hit the
same shape and reach for `bodyFacts`, which does not reach the GM.
BLAST: adding a row that both sides must show → put the WORDING in a function, call it twice, and
check the two against each other with a real body. Do not copy the format string.

### UI-E2 A panel showing a clock-driven derived value samples the clock on WALL time
BUCKET: ARCHITECTURE - the SIMULATION clock and the SAMPLING clock are two clocks. Sample on wall
time, re-sample on selection change, and null means NO ROW rather than a guess.
WHERE: `components/BodyTechnicalDetails.svelte` (the 1 Hz `eclipseNowMs` sampler), mirrored from
`routes/catalogue/+page.svelte` (`docNowMs`)
RULE: pass the display clock in as a prop, but do not react to it directly. Sample it on a wall-clock
interval, and re-sample immediately when the SELECTED BODY changes so a new selection never waits for
the tick. `nowMs === null` means the caller handed over no clock, which means NO ROW — never a guess.
WHY: the GM clock is broadcast to the player views (`SYNC_TIME` in `SystemView`), so it changes every
frame while playing and jumps arbitrarily while scrubbing. Reacting to it directly re-runs the derived
value per frame; for anything cached forward-only (PHY-6) a backwards scrub then costs a full
recompute per frame.
BLAST: any other panel row derived from a search or a propagation rather than from stored fields.

### DATA-R19 THREE code paths change a campaign's distance unit, with OPPOSITE conventions
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: RELABEL and CONVERT are two operations over one
ruler, both reachable without touching a coordinate, and the app must not GUESS which the user
meant. Neither path here was wrong on its own; the PAIR was.
WHERE: `map/distanceUnits.ts` (`applyUnitChange`, `campaignUnit`, `normaliseCampaignUnit`);
`SettingsModal.svelte` asks, `routes/+page.svelte:handleSaveSettings` applies, and the Traveller branch
at `Starmap.svelte`'s `effectiveGridType === 'traveller-hex'` is the third.
RULE: changing the unit is a change of RULER, not of layout. Positions are stored in map units and a
distance is `mapUnits / pixelsPerUnit`, so BOTH outcomes are reachable without rewriting a single
coordinate - the z/depth annotation included, for free. Which outcome is meant is the GM's call and the
app must not guess: **relabel** (the numbers were right, the unit was wrong) or **convert** (the map was
right, express it the other way). The arithmetic lives in ONE function; a caller supplies only the mode.
WHY: A43. The three paths disagreed and nothing said so. Settings ALWAYS converted (since v2.1.276); the
Traveller hex grid ADOPTS A RULER FROM GEOMETRY (1 hex = 1 pc, so it writes both the unit and
`pixelsPerUnit` from hex spacing), which as far as the stored figures are concerned is a RELABEL. Load a
light-year map with Traveller mode on and it is stamped `pc` with its light-year figures intact; pick
light years afterwards and Settings converts them - x3.26, and Alpha Centauri reads 14.33 against a true
4.37. **Neither path was wrong on its own; the PAIR was.** Note the inbox row's own diagnosis said "no
conversion", the opposite of the truth, so the fix looked like "add conversion" when RELABEL was the
unreachable case. Re-read the code before trusting a diagnosis, however confidently it is written.
BLAST: the Traveller path is a THIRD legitimate operation and must NOT be folded into `applyUnitChange`
- it answers "what ruler does this grid define", not "what did the GM mean". Keep it stated in place.
Any new writer of `scale.unit` goes through `applyUnitChange` or explains why it is a fourth.
**AND THE UNIT LIVES IN TWO FIELDS:** `Starmap.distanceUnit` and `Starmap.scale.unit` both exist and a
save can carry them DISAGREEING; three sites had each written out their own precedence. `campaignUnit()`
is the single answer (`scale.unit` wins - it sits beside the `pixelsPerUnit` it must change with), and
`withStarmapDefaults` folds them on load so nothing downstream has to care. Readers still spelling it by
hand are a latent third copy: 16 files read `.distanceUnit`, 6 read `scale.unit`, and only the three that
implemented the precedence were migrated - the rest are safe ONLY because the load-time fold makes them
agree. Do not delete that fold thinking it is redundant.

### DATA-R20 UNIT PREFS RELABEL PER QUANTITY x BODY TYPE; STORED VALUES NEVER LEAVE SI
BUCKET: ARCHITECTURE - stored values never leave SI. A preference RELABELS a display, display
converts on the way out, and an edit field converts back exactly ONCE, on commit, never mid-typing.
WHERE: `units.ts` (the ladders, `UNIT_QUANTITIES`, defaults, `migrateUnitPrefs`), `unitPrefsStore.ts`
(`cycleUnitPref` - the ONE writer), `types.ts:Starmap.unitPrefs`, `routes/+page.svelte:
withStarmapDefaults` (load-time migration). Consumed by `components/UnitValue.svelte` /
`UnitInput.svelte`; specs in `units.spec.ts`.
RULE: `unitPrefs` is a SPARSE record `${quantity}:${bodyType}` -> ladder stop, ON THE STARMAP -
campaign data, so it rides save, bundle and the player snapshot, and players inherit the GM's units
non-interactively (`unitPrefsLocked`). Values are validated on READ against the quantity's stops and
fall back to the defaults in units.ts (stars K, worlds C; masses M-Sol/M-Earth/t; orbits 'auto' =
the km-below-`ORBIT_KM_BELOW_AU` magnitude rule). A pref RELABELS a display; storage stays SI
(K, kg, km, km/s) - display converts on the way out, edit fields convert back exactly ONCE, on
commit, never mid-typing. PRESENCE of the record (even empty) is the migration mark for the two
legacy fields (`measurementUnits`/`temperatureUnit`), which coexist until the Settings selector
retires (G34 phase 5): swept panels read prefs, unswept panels still read the legacy stores.
WHY: G34. Built against the A43 scar (DATA-R19): convert-vs-relabel must be explicit, and a unit
choice that touched stored numbers would silently corrupt every campaign it loaded. The migration
takes two conscious losses, recorded on the G34 row: an explicitly-`C` map now shows stars in K,
and an imperial map's sub-threshold PLANET orbit reads km via 'auto' rather than miles.
RULE (amended A80, v3.0.203 - THE 'auto' STOP IS A RULE, NOT A UNIT, AND WHICH RULE IS THE
QUANTITY'S OWN DATA): `UNIT_QUANTITIES[q].autoRule` names it, `resolveAutoUnit(unit, si, q)` takes
the quantity because of that, and there are exactly TWO rules which must never be folded together.
`orbit-threshold` is the pinned ORBIT_KM_BELOW_AU choice; `ladder` walks the quantity's own metric
stops for the one nearest a human-scale reading (1 to 1,000), preferring the SMALLER stop on a tie
so an authored figure stays in the unit it was typed in until it actually overflows.
FOUR THINGS THAT ARE NOT OBVIOUS AND EACH COST SOMETHING TO FIND:
 1. IAPETUS, NOT LUNA, IS WHERE THE TWO RULES DISAGREE. At 0.0238 AU the ladder walk prefers AU
    while the threshold holds it in km - and "keeps every one of Sol's major moons in km" is a
    promise the threshold makes out loud. Luna (0.00257 AU) lands on km under BOTH, by half a
    percent, so a fold checked against Luna alone looks harmless. The gate uses Iapetus.
 2. THE WALK IS NEAREST-WINDOW, NOT "the largest stop still at or above 1". The tonnage ladder tops
    out at Gt (1e12 kg) and the next stop is M-Earth (5.97e24 kg), TWELVE DECADES on. A Dyson shell
    at 1e23 kg is over every tonnage stop, so "largest stop still >= 1" prints 1e11 Gt. Nearest-
    window reaches across the gap and reads 0.01674 M-Earth, which is the comparison A80 asked for.
    Any ladder with a gap wider than three decades has this property; do not add stops to close it.
    (3.1.1: `M-Luna` now sits IN that gap as a stop a reader can cycle to, and the walk never lands
    on it - `CHOSEN_ONLY_STOPS` in `units.ts`. As an auto stop it would take every reading from a
    fiftieth of a lunar mass to a thousand of them, this shell included: 1.362 M-Luna in place of
    0.01674 M-Earth. Offering a unit and defaulting to it are two decisions.)
 3. AN AUTO STOP CHOOSES DECIMALS; IT NEVER ROUNDS INTEGER DIGITS. Rounding to significant figures
    instead turned every planetary orbit from "1.000 AU" into "1 AU" and a barycentre member from
    "7,465,000 km" into "7,400,000 km". Show enough decimals to reach SIG_FIGS, never fewer than the
    stop's own DEFAULT_DECIMALS asks (AU keeps its three), and let unneeded trailing zeros simply
    not appear. Integer digits are real digits; FIXED_NOTATION_MAX handles the fake ones.
 5. A GROUP SHARES A RUNG AND THE MIDDLE OF IT PICKS THAT RUNG - but only on a READOUT. Several
    readings of one quantity (a hull's three axes, a current/max pair) go through `groupRefValue`,
    which takes the GEOMETRIC MEAN of the non-zero magnitudes: the middle on a LOG scale, which is
    the scale a ladder works on. Taking the LARGEST instead keeps the headline figure clean and
    pushes everything smaller off scale with it - a 3 km tether 20 m thick then reads
    "3 x 0.02 x 0.02 km" rather than "3,000 x 20 x 20 m", and a 5 t load in a 5,000 t hold reads
    "0.005 / 5 kt". A group is only worth sharing a unit if EVERY member of it stays readable.
    THE EDIT SIDE IS THE OPPOSITE AND MUST STAY SO: `UnitInput` resolves auto from ITS OWN value,
    never from the group, because a 3e11 m spine 73 m thick would otherwise put its short axes at
    "4.879e-10 AU", which is not a number anyone can type into a box. Two jobs, two answers.
    BOTH of these were found by USING the thing, not by reasoning about it: the shared-rung editor
    and the largest-picks-it readout each passed every unit test and each looked wrong on screen
    within a minute. `ConstructBasicsTab.spec.ts` and `ConstructDerivedSpecs.spec.ts` now pin the
    difference so a tidy-up cannot quietly unify them.
 4. AN AUTO WALK STAYS METRIC. km and mi are the SAME magnitude in two systems, so a walk allowed to
    choose between them hands a metric GM miles for a 6,371 km radius purely because 3,959 sits
    nearer 1,000. `IMPERIAL_STOPS` excludes them; an imperial GM pins the stop, which is the shape
    the orbit rule always had.
SIGNIFICANT FIGURES LIVE IN `formatUnitNum` AND NOWHERE ELSE. A per-tile `Math.round(t)
.toLocaleString()` is the A80 fault verbatim: a kg->t division leaves float dust in the low digits
and toLocaleString prints every spurious one as if it had been measured
("100,000,000,000,000,010,000 t"). Three rules, one function: SIG_FIG_STOPS (relative and prefixed
stops) print significant figures, an auto-chosen stop prints SIG_FIGS of them, and NOTHING is
printed in fixed notation above FIXED_NOTATION_MAX (1e15) because a double cannot carry those
digits. SIG_FIGS is 4 because that is what the shipped relative-mass rule already used
(`toPrecision(4)`, pinned as "317.8" and "1.000"), not a fresh choice.
WHERE (A80 additions): quantities `dimensions` (a construct hull, m/km/AU - kept OFF `radius` so a
body radius never cycles into metres or AU and so the construct ORBIT-radius edit field keeps a
concrete stop), `volume` (m3/km3) and `power` (MW/GW/TW/L-Sol); `mass` gained the tonnage rungs
kt/Mt/Gt and an auto stop, and `mass:construct` now DEFAULTS to auto rather than 't'. Body defaults
are untouched and `units.spec.ts` pins their rendered strings so drift is caught rather than
eyeballed - that pin is what caught fault 3 above, one commit after it was written.
NOTE FOR G53 BEFORE ANYTHING IS WIRED TO THE POWER LADDER: `megaTypes.ts` publishes
`powerHarvestedLstarFrac`, a fraction of the HOST STAR's output. It is not watts and it is not a
fraction of L-Sol. It must be multiplied by that host's luminosity (`luminosityWattsFromRT`, the one
B110 unified) before it can be shown, or a K-dwarf's harvest reads as the Sun's.
BLAST: the interstellar MAP unit (DATA-R19, `map/distanceUnits.ts`) is a different concept - never
fold these ladders into it. A new quantity key goes in `UNIT_QUANTITIES`, never as cycle logic in a
component. Anything that builds a snapshot or bundle must keep carrying `unitPrefs` - it rides the
starmap object today, so a field WHITELIST anywhere on that path would sever the inheritance.


---

### TRANSPORT-*  (broadcast.ts — same-machine channel + PeerJS)

### TRANSPORT-1 A broker id collision is RETRIED before it is BELIEVED, prompts ONCE per id, and is never silently re-hosted
BUCKET: ARCHITECTURE + PLATFORM (PeerJS broker) - durable: RETRY BEFORE YOU BELIEVE a collision,
prompt once per id, never silently re-host - and GUARD THE AWAIT, not only the outcome, or a
re-entrant async initialiser collides with ITSELF.
WHERE: `src/lib/broadcast.ts` `initPeerHost` (retry ladder `HOST_RETRY_MS`, `blockedIds`,
`promptedIds`, pagehide release), `initSender` (skips a blocked id), `enableRemote(explicit)`
(the only thing that lifts a block); the GM route's `onHostIdUnavailable` (`+page.svelte`).
RULE: on `unavailable-id` re-register the SAME id with a short back-off (1.5 s, 3 s, 5 s) before
treating it as taken; a holder that survives the ladder gets ONE prompt, after which the id is
blocked from AUTO re-hosting until it changes (the OK path mints a new one) or the GM re-enables
sharing EXPLICITLY (Player Views launcher / `REQUEST_REMOTE`). Release the registration on
`pagehide`. Do NOT auto-host from a dev/localhost origin. Every attempt/outcome is a `perfEvent
('peer', …)` — `__ssePerf.events(60,'peer')` is the one action.
WHY: A57 — the PeerJS broker HOLDS a just-dropped id for a timeout, so a reload of the same map
collided with the tab's OWN previous registration and told the GM "another session is hosting";
OK minted a new id and hosted it silently (looked like a no-op); Cancel left `hostRequested` set
and `SystemView` calls `initSender` on every system entry, so the same id was re-attempted and the
prompt came back on every click. Two users on beta saw it inside a day. The id scheme itself was
never wrong (crypto-random, unique by construction) — the collision was always with oneself, or a
dev preview holding a bundled map's id on the PUBLIC broker.
RULE (amended v2.1.817 - the actual root cause): `initPeerHost` is ASYNC and awaits the lazy PeerJS
import before `this.peer` exists, so it is RE-ENTRANT - every same-tick caller (reactive
enableRemote, onMount initSender, SystemView initSender) opened its own socket for the SAME id and the
broker refused the later ones as `unavailable-id`. A fresh id collided with itself on every load.
Guard the AWAIT (`hostInFlight`: one registration per id), not only the outcome; an id change cancels
the old id's retry ladder; a collision reported for a superseded id never prompts.
BLAST: `initSender` is called from many places (route, `SystemView`, `PlayerViewModal`) — none may
be allowed to re-host a collided id, or the loop returns; and none may start a SECOND registration
while one is mid-await, or the id collides with itself. The prompt handler must never mint on
Cancel. A future SECOND transport (self-hosted broker) keeps this state machine; only the broker
address changes.

## OPEN MISALIGNMENTS

**READ THIS BEFORE YOU DECIDE A SUBSYSTEM IS CLEAN.** These are places where one concept has two or
more implementations that AGREE TODAY. Nothing here is a bug; a working mess is fine. They are listed
because agreement is being held by something incidental — an ordering, a repair, a coincidence of
data — and the failure, when it comes, will look like a fault in whichever copy you did not know
about. NOT a work list. Resolve one only when you are in that area for another reason, and if you do,
say so here.

Format: **WHAT** / where / **WHY IT HOLDS TODAY** / **WHAT WOULD BREAK IT**.

### M1 "Is this a giant?" and "does this have a surface?" are two helpers with overlapping answers
BUCKET: DOMAIN + IMPLEMENTATION - domain: an ICE GIANT is exactly the body two definitions of
'giant' disagree about. Implementation: which repair currently holds them together, and where it
stops (anything drawing from raw or partly-processed data steps outside it).
`physics/makeup.rendersAsGiant` (`gas > 0.5 || isFluidGiant`, i.e. mass > 8 M⊕ AND density < 2.5) vs
`physics/radiation.hasSolidSurface` (`gas <= 0.5`). An ICE giant is ice-dominated with a low gas
fraction, so it is exactly the body the two could disagree about.
HOLDS because `SystemProcessor.reconcileGiantMakeup` runs TWICE (`:455` and `:849`, idempotent) and
rewrites a gas-poor fluid-giant makeup to gas 0.6–0.92 before either helper is consulted; where the
makeup is absent entirely, `makeupFractions` infers it and lands gas-dominated anyway - from density
below 2.5 g/cc, and BY MASS past ~1.9 M_Jup (PHY-41). Until B18 the second half was missing, so this
clause was false for any dense heavy giant: a makeup-less super-Jupiter or brown dwarf inferred as
rock or iron and both helpers called it solid. An AUTHORED gas-poor makeup at that mass is outside
the repair by design (`isFluidGiant` is still mass AND density) and both helpers agree it is solid.
Checked on the bundled Sol: Uranus and Neptune correctly carry NO `hazard/radiation` tag.
BREAKS IF: `rendersAsGiant`'s consumers are RENDERING code (`planetAppearance`, `apparentColor`,
`holo/scene`, `catalogue/smallBodyShape`) and none of them requires the body to have been through
`process()`. Anything that draws a body from raw or partly-processed data steps outside the repair.
Also breaks if the reconcile is moved, made conditional, or its 0.6 floor is lowered towards 0.5.

### M2 One expression, `makeup.gas` against 0.5, answers at least FOUR different questions
BUCKET: DOMAIN + IMPLEMENTATION - domain: four questions share ONE BOUNDARY and are not one question
in four spellings. Implementation: 30 executable sites across 14 files.
30 executable sites across 14 files. The questions are: *has ground* (`radiation.hasSolidSurface`,
`SystemProcessor:1345`, `cloudDecks:226`, `tagDefaults.SURFACE`), *is a giant* (`albedo:126`,
`SystemProcessor:1036,1163`, `makeup:37,63,102`), *draws as a giant* (`rendersAsGiant`, `apparentColor`),
and *has a surface to rust / to weather* (`cloudDecks:299,363`, `temperature:280`).
HOLDS because the threshold happens to be the same number for all four — see PHY-4's caveat for the
two places it already is NOT.
BREAKS IF: anyone "unifies" them on the strength of the shared constant. They are four questions that
share a boundary, not one question in four spellings, and B36 is scoped as the has-ground one only.

### M3 THREE incommensurable word-vocabularies sit in one info block, and B28's inbox entry is stale
BUCKET: DOMAIN + IMPLEMENTATION - domain: time-to-lethal-dose, an irradiation index and a surface
age answer genuinely different questions, which is PHY-2's whole point. The risk is a reader
treating three vocabularies as comparable.
On Mars: `hazard/radiation = years`, `surface/irradiation = high`, `surface/age = old`. On Io:
`hazard/radiation = hours` beside `surface/irradiation = low`. The first is TIME-TO-LETHAL-DOSE
(`RadiationHazard = 'hours'|'days'|'weeks'|'months'|'years'|'chronic'|'background'`,
`radiation.ts:126`), the second a low/moderate/high index (`SystemProcessor:993`), the third
young/moderate/ancient (`:983`).
HOLDS because each is individually correct and they genuinely answer different questions — which is
PHY-2's whole point, and B28 chose deliberately not to feed the belt into the weathering model.
BREAKS IF: someone reads them as comparable, which a GM scanning tags will. NOTE FOR WHOEVER OPENS
THIS: **B28's own closing note describes a five-word set (`background/elevated/high/severe/lethal`)
that no longer exists** — the vocabulary has already turned over once since the entry was written, so
trust `radiation.ts:126`, not the inbox. B20/B29 own the settlement.

### M4 CLOSED (v2.1.861, properly) One preset field, `draft.grid`, bound by BOTH stages
BUCKET: IMPLEMENTATION (CLOSED) + ARCHITECTURE - durable: A SHARED FIELD AND AN INCOMPATIBLE
VOCABULARY ARE TWO FAULTS THAT LOOK LIKE ONE. When a symptom has two candidate causes and one is
cheaper, check whether the cheap fix merely stops the symptom being OBSERVABLE.
WAS: `PlayerPresetEditor` rendered `MAP_OVERLAY_OPTIONS` (7, hexes included) for the starmap and
`SYSTEM_OVERLAY_OPTIONS` (4, hexes filtered) for the system, both `bind:value={draft.grid}`. It held
at RENDER time because `forSystemScale` folded a hex to `square`, and broke in the EDITOR: choose
Traveller hex for the starmap, open the system tab, and that `<select>` had no matching option — so
touching it wrote the system's choice back over the starmap's. A37 recorded it unnumbered.
CLOSED ONCE, WRONGLY, at v2.1.854, by making the two option sets identical. That was a real fix to the
LOSSY half and it left the SHARING untouched — one field still meant one choice, so setting the
starmap to hexes now cleanly and visibly changed the system map as well, and back again. The owner
reported it within the hour: "they are independent" was the requirement, and identical option sets are
the opposite of independence. The entry's own prescription was "two fields or one filtered writer, not
a third option list", and the v2.1.854 note argued that away as more code than deleting a filter. THE
ENTRY WAS RIGHT. Both halves needed doing and only one was done.
FIXED at v2.1.861 by the split: `starmapGrid` beside `grid`, falling back to it in `normalizePreset`
exactly as `starmapOverlay ?? overlay` does three lines above, so a preset written before the split
opens unchanged. Every other twin in this file was already split — `gridDepth`/`starmapGridDepth`,
`gridFalloff`/`starmapGridFalloff` — and the type was the last one sharing. Keeping the sets identical
is still right and still stands; it is what makes the split lossless in both directions.
LESSON, and the reason this entry keeps its history rather than being rewritten clean: A SHARED FIELD
AND AN INCOMPATIBLE VOCABULARY ARE TWO FAULTS THAT LOOK LIKE ONE. Fixing the vocabulary made the
sharing MORE visible, not less — before, the fold hid it. When a symptom has two candidate causes and
one is cheaper to fix, check whether the cheap one merely stops the symptom being observable.

### M5 Three generation paths seed an rng from `Date.now()`, inside a codebase built on reproducibility
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: DATA-G1's boundary. A one-shot AUTHORING action may
use wall-clock randomness because nothing replays it; anything on a load, import, rebuild or replay
path may not.
`system/modifiers.ts:55`, `:215`, `:429` — `new SeededRNG(sys.seed + Date.now())`, with the comment
"Use a new RNG seed to avoid determinism issues".
HOLDS because these are one-shot AUTHORING actions (a GM adding or re-rolling a body); the result is
stored, and nothing replays them. Same licence as the `Math.random` sites in `SystemView.svelte`.
BREAKS IF: any of it is ever called from a load, an import, a rebuild or a replay — then the same
input produces a different system every time and no test can pin it. DATA-G1 is the rule these sit
outside of; the comment is the honest signal that someone already met the tension and moved on.

### PHY-21 A SEA'S OWN VAPOUR IS DERIVED, AND ITS SATURATION CURVE IS SHARED WITH THE CLOUD MODEL
BUCKET: DOMAIN + ARCHITECTURE - domain: a saturation curve goes to nothing SMOOTHLY, including by
sublimation from a frozen sea, so there is no branch to fall off; and the column mean and the
near-surface fraction are legitimately different numbers. Architecture: one curve, two consumers,
and an authored value is a FLOOR on the derived one.
WHERE: `physics/liquids.ts` `surfaceVapourSource` (the shared answer), `physics/atmosphere.ts`
`evaporatedVapourFraction` (column mean, feeds the greenhouse), `physics/cloudDecks.ts`
`evaporationFraction` (near-surface, feeds the decks). Constants:
`climateModel.greenhouse.vapourColumnMeanHumidity` / `vapourColumnMaxFraction`.
RULE: nothing may invent a second saturation curve, a second liquid-to-gas lookup, or a hardcoded
H2O. The two consumers legitimately want DIFFERENT numbers — the cloud model wants the fraction at
the ground, because that is what condenses at the lifting condensation level; the greenhouse wants
the COLUMN MEAN, because that is what absorbs through the column, and it is several times smaller.
So they keep their own humidity factors and share everything else. An authored composition value is
a FLOOR on the derived one, never a ceiling and never an off-switch.
WHY: the term used to be gated `surfaceTemp > 273 && < 373`, which put a ~10 K STEP into a loop that
feeds itself — a world a hair below freezing lost its whole vapour greenhouse, and losing it is what
kept it below freezing. Measured on the reported world (Traveller "Standard - Earth-like", 0.95 bar,
70% hydrographics, Sun): the greenhouse collapsed 35.3 K -> 24.7 K across one 0.1 AU step and the
world went +16.9 C -> -2.4 C and froze. A saturation curve goes to nothing smoothly, INCLUDING by
sublimation from a frozen sea, so there is no branch to fall off. Do not put a liquid-only phase gate
back on the greenhouse side: that is the same cliff wearing a different hat.
BLAST: calibration is Earth and only Earth (288 K, 1 bar, 71% ocean -> the 0.4% its composition
declares), and it is calibrated against THE PACK'S saturation curve, which reads about 24% low at
288 K versus measurement because it log-interpolates three anchors. Change `liquids.json`'s water
anchors and `vapourColumnMeanHumidity` must be re-derived or every wet world shifts. The bundled
Earth is pinned only because its authored 0.00398 sits just ABOVE what the derivation returns at its
own converged 287.4 K — a ~5% margin, not a wide one.

### PHY-22 -1 IS A SENTINEL ON THE FLIGHT BUDGETS, AND `ascentBudgetApplies` IS THE ONLY READER OF IT
BUCKET: ARCHITECTURE - a SENTINEL in a numeric field is a claim four consumers will each read
differently (-1 is truthy). Publish a PREDICATE and its reason, and keep the row visible either way
- a vanished row reads as a bug.
WHERE: `physics/orbits.ts` `calculateDeltaVBudgets` (writes -1) and `ascentBudgetApplies` (decides).
Consumers: `catalogue/bodyFacts.ts`, `reports/ReportDocument.svelte`,
`components/BodyTechnicalDetails.svelte`, `core/SystemProcessor.ts` (the `flight/ascent` tag).
RULE: never test `loDeltaVBudget_ms` for truthiness and never compare it to -1 by hand. Ask the
predicate whether a surface budget MEANS anything on this body; publish the figure if it does and the
predicate's `reason` if it does not. The row stays visible either way - a vanished row reads as a bug.
WHY: -1 is truthy. Two of the four consumers tested it that way, so every belt and ring in the app
published "Ascent Dv -0.0 km/s"; a third printed "-1.0 m/s"; and only the tag gated properly, so the
tag said nothing about Jupiter while the info block beside it read 50.3 km/s. Four consumers, four
different ideas of what -1 meant (inbox B37).
BLAST: the predicate asks `hasSolidSurface`, NOT a `classes` regex on "gas-giant". The technical panel
used the regex, so ICE giants fell through it and published a surface-to-LO figure for a world with no
surface - the B11 class-regex fault, alive in a copy. If you add a fifth consumer, the danger is that
`calculateDeltaVBudgets` returns EARLY without writing anything when `calculatedGravity_ms2` or
`radiusKm` is missing, so the field can also be `undefined` rather than -1.

### CLASS-1 THERE IS ONE CLASSIFIER, AND A PACK WITHOUT FINGERPRINTS GETS ONE BASE CLASS BY MASS
BUCKET: ARCHITECTURE - one classifier, an explicit named fallback, and a warning that names the
pack. The deleted rival was never REACHED and was not inert: measured, the two engines disagreed on
essentially every body and no test could have told you which was right.
WHERE: `system/classification.ts` `classifyBody` / `fallbackBaseClass` / `warnIfLegacyRules`;
`rulepack-loader.ts` calls the warning. `ClassifierSpec.rules` survives in the type as `unknown[]`
so an old pack still PARSES, and is read by nothing.
RULE: do not reintroduce an additive-score seam beside the fingerprint engine, and do not treat
`classifier.rules` as a fallback. A pack with no fingerprints classifies to `fallbackBaseClass` —
terrestrial or gas-giant by mass, `planet/unclassified` when even the mass is missing — and its
author gets a console warning naming the pack.
WHY: the seam was never REACHED (every shipped pack carries fingerprints and the early return took
them) but it was not inert: measured over the 167 planets and moons in the bundled examples through a
fingerprint-stripped pack, 43 of its 50 rules fired and the output was worse on every body compared.
`planet/silicate` (density > 1.5) hit 136 of 167; Io lost its sulfur, Europa its subsurface ocean,
`hot-eyeball` landed on a gas giant. It also held a copy of the classifier predating B6 (eyeballs
moved onto surface temperature) and B25 (the surface gate), and a rule calling any body under 10
Earth masses with irradiation over 1000 a stripped gas-giant core (inbox B67, D12).
BLAST: `minScore` went with it — nothing reads it. If you ever need a fingerprint-less pack to
classify richly, the answer is to GENERATE fingerprints, not to restore scoring: the two engines
disagreed on essentially every body and there was no test that could have told you which was right.

### CLASS-2 WHERE A TYPE FORMS AND WHAT A BODY IS ARE TWO BANDS - AND WIDENING `match` RELABELS GENERATED WORLDS TOO
BUCKET: DOMAIN + ARCHITECTURE - domain: a planet can end up somewhere it could not have formed
(migration, a GM's hand, a measured exoplanet), so "born at" is narrower than "found at".
Architecture: one band answering both questions is a hidden coupling between the classifier and the
generator; and the classifier cannot tell a generated body from an authored one.
WHERE: `classification.json` `planet/ice-giant` (`match.Teq_K [0, 700]`, `formation.Teq_K [0, 200]`);
the temperature gate in `generation/generateBodyOfType.judgeTypesAt`; `system/modifiers.
preferredOrbitBandAU`. Gates: `generation/warmIceGiant.spec.ts`, `createdPlanetPlacement.spec.ts`.
RULE: a BIRTH question reads `formation.Teq_K` where the type declares one and falls back to the
match band (then `range`) only where it does not. There are two birth readers - the viability gate
(generator AND picker) and the orbit band a newly created type is placed in - and both must prefer
it. `match` is the classifier's alone; `range.Teq_K` is the editor's "is this type reachable for
this body" and follows `match`, not `formation`.
WHY: a Uranus-mass body at 1 AU read "gas giant". It matched NOTHING: ice-giant stopped at 200 K
(soft edge 230), hot-neptune starts at 700 (soft edge 595), and between them 13.8-17 Earth masses is
outside every other Neptune-class band, so `fallbackBaseClass` named it by mass. The band was doing
the generator's job (where ice giants form) inside the classifier.
BLAST: **"THE GENERATOR IS UNTOUCHED" IS TRUE OF THE DRAW AND FALSE OF THE LABEL.** With the birth
band held, the viable set at every temperature is identical and so is every drawn body - measured
over 300 systems / 4,185 bodies, not one field outside the label moved. But generated bodies are
`autoClassify`, so the processor re-derives their class from the same widened band: 27 of the 4,185
(0.65%) became ice giants. Four were the fault itself; 23 were drawn as mini-/sub-/super-Neptune or
protoplanet and are now out-scored, because ice-giant carries FOUR match bands against their two or
three and the specificity bonus is per band. That is not new behaviour - the same four bands already
take those bodies on a cold orbit - but widening any band extends its steal to wherever it now
reaches. Run a before/after dump of generated systems before believing a band change is label-neutral.
BLAST: THE LABEL DRAGS THREE THINGS WITH IT. (1) Tags keyed on `isGiant`, which is "class NAME
contains a giant type OR gas >= 0.4": a super-Neptune relabelled ice giant gains `resource/helium-3`
and `frontier/gas-skimming` with no change to the body. (2) The picture. (3) PROPER NAMES in
generated systems: `generateSystemFromConfig` rolls a name per planet AFTER processing with a chance
set by the final class's rarity tier, and a hit consumes extra draws, so one relabel can rename every
later world in that system (6 of 300 systems). A seed's bodies are stable across a classifier
change; its names are not.
BLAST: the warm edge (700) is hot-neptune's cold edge on purpose, and the spec pins them equal. Move
one without the other and the gap reopens, silently, as a fallback gas giant. Bundled content that
moved: GJ 674 b and GJ 687 b in both starmaps, and Conquestor and Mors in the e Eridani example
(642 K hot-neptune and 205 K super-neptune before). None of the four stores a class - the maps ship
`autoClassify` bodies and the label is derived on load - so no shipped file changed.

### GEN-6 ONE STAR-HIERARCHY PLANNER, AND THE TRAVELLER PATH WIDENS IT RATHER THAN REPLACING IT
BUCKET: DOMAIN + ARCHITECTURE - domain: a hierarchy is not a set of orbits round one centre, and a
TIGHT pair is the wrong answer when the ruleset mandates a habitable-zone main world. Architecture:
PLAN, then WALK, with the callers differing only in a factory; and look a leaf up by ID, because the
planner sorts by mass and an index is a rank.
WHERE: `generation/generateFromConfig.ts` `planStarHierarchy` (the plan) + `buildStarHierarchy` (the
walk, exported for this); `traveller/importer.ts` calls both with its own star factory.
RULE: never lay stars out by hand. Plan, then walk. The two callers differ ONLY in how a plan LEAF
becomes a body - the generator evolves a `StarSeed`, the importer resolves Traveller's stated class
("F7 V") through the shared resolver - and that difference is the `makeStar` factory argument.
**LOOK A LEAF UP BY `seed.id`, NEVER BY `leaf.index`:** the planner SORTS seeds by mass before
numbering them, so an index is a mass RANK and matches an input listing only by luck.
WHY: the importer had its own layout - one barycentre for the first pair, further stars appended
round that same centre at `1000 * 1.5^k` AU with `e` 0.1-0.6 and **`i_deg` uniform on 0-180**. On the
owner's Caladbolg that put B and C round one centre at 1,024 and 1,342 AU with e ~0.5-0.6 (crossing
orbits, not a hierarchy) at 96.8 and 79 degrees, period ~33,000 years (inbox D27).
BLAST: the planner's default pair is TIGHT (`closeSepAU` ~1.4 AU at 1.7 solar) because the generator
puts its own planets CIRCUMBINARY. Traveller cannot: its UWP mandates a Main World in the primary's
habitable zone, so a tight pair is a WORSE answer than the crossing orbits it replaced - Caladbolg's
Main World at 2.23 AU inside a 1.34 AU pair. The importer therefore scales every separation by ONE
factor until the primary's S-type bound (`S_TYPE_FRAC * sep`) clears the Main World. One factor is
what keeps it honest: all level ratios, and so the ~7x margin, survive untouched. If you add a third
caller with planets on a star rather than on a barycentre, it needs the same step.

### GEN-7 WHOEVER CALLS `infillSystem` FROM A UI MOUNTS `GenerationDials` AND PASSES ITS KNOBS
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: a UI that runs a generator WITHOUT its knob panel
silently chooses the flavour for the user; and a band that narrows under a slider must RE-CLAMP what
the slider already holds.
WHERE: `components/GenerationDials.svelte` (the one panel) mounted by `GenerationWizard`,
`ImportModal` (file / SpaceEngine / Universe Sandbox), `RealSkyImportModal` and
`AddTravellerSystemModal`. Threaded via `realsky/fillout.ts FillOutOptions` and
`TravellerImporter.generateTravellerSystem(data, pack, opts)`.
RULE: a UI that runs infill without the panel is silently choosing the GM's flavour for them. Both
new mounts thread `knobs`; the age is bound to the SYSTEM's age, not only to the generated bodies,
or the system card disagrees with the slider that set it.
WHY: the dials were on one path of three. The catalogue path called `infillSystem(system, pack,
{ seed })` and the Traveller path passed nothing - while `importer.ts`'s own comment promised "the
panel lets them adjust" of a panel that did not exist there (inbox G33).
BLAST: THE TWO NEW MOUNTS ARE NOT COPIES OF THE FIRST, and the differences are deliberate. (a) The
catalogue path shows NO age control: a region brings back every star within N light years and they
are not the same age, so one slider would be wrong for most - each system keeps the guess from its
own star. (b) The Traveller panel appears only when `W > 1`; MEASURED, the importer gates infill on
`totalWorldsCount > 0` and W parses to 0 when blank, so a blank W generates nothing and the field's
own "Auto / generated from PBG" hint is a promise nothing keeps. (c) The Traveller age band comes
from `travellerAgeGuess`, which re-reads the star list on every keystroke - so it must also RE-CLAMP
the chosen age, because narrowing the band under a slider the GM already moved (typing "A2 V" over
"G2 V" drops the ceiling from 12.3 Gyr to 2.47) otherwise hands the generator an age past that
star's whole life, and the panel clamps its DISPLAY so the fault would not show on screen.

### UI-B1 A REALISM BAND SAYS UNLIKELY, NEVER INVALID, AND ITS EDGES ARE PACK DATA
BUCKET: ARCHITECTURE (product contract) - the house rule as a control: a band says UNLIKELY, never
invalid; its edges are DATA, not code constants; and an edge value reads as the KINDER band so
nudging onto a boundary never scolds.
WHERE: `components/BandedSlider.svelte` (`realismBandFor`, `realismWording`, `bandOf`);
`generation_parameters.realism_bands` in the pack; mounted through `GenerationDials`.
RULE: the component takes a band and NEVER computes one - no default band, no code constant, no
"sensible middle" if a pack omits it. A pack with no entry renders a plain slider. Amber reads
"few real systems look like this" and RED still says "still allowed, still physical", because
nothing is forbidden at any setting: this is the slider form of "hand authoring is hand authoring -
show the problems in tags and allow it". Green lies INSIDE amber; an edge value reads as the KINDER
band, so nudging onto a boundary never scolds.
WHY: it is a VOCABULARY, not a feature of one control (inbox G24). Writing it for the material
slider alone was the named point-solution trap, and hardcoding the edges would make a GM running a
deliberately fantastical setting fight the UI instead of moving the goalposts.
BLAST: **the strip must be drawn BENEATH the track, not behind it.** Absolutely positioned behind a
native range input it has correct geometry and is invisible - the input's own runnable track paints
over it, which measures fine in the DOM and shows nothing on screen. Found by eye, after the geometry
checked out. Anything reusing this for a physics control inherits that.

### PHY-23 THE KILL ZONE DERIVES, AND IT HAS TWO HAZARDS BECAUSE ONE LETTER COULD NEVER CARRY BOTH
BUCKET: DOMAIN + ARCHITECTURE - domain: photospheric UV alone makes every cool dwarf safe
(contradicting the whole M-dwarf habitability argument) and coronal output alone makes every hot
star safe, which is worse - so the hazard needs BOTH. Architecture: never read a stored dial back in
through the side door, and a quantity the processor writes is NOT STABLE across a pass.
WHERE: `physics/zones.ts` `calculateKillZone`; `physics/spectrum.ts` `blackbodyFractionBelowNm`;
`physics/ionisingOutput.ts` `ionisingOutputSolar`. Constants
`generation_parameters.uv_damage_edge_nm` / `kill_zone_sol_au`.
RULE: everything comes from `getLuminosity` (R^2 T^4) and the star's own temperature and
`flareActivity`. Never `star.radiationOutput`, and never `bodyIonisingOutputSolar` here - that reads
the stored luminosity and would take it back in through the side door. The hazard is the MEAN of two
relative terms, photospheric UV and coronal ionising output, so Sol is exactly 1 by construction.
WHY: it was `0.1 * sqrt(uvFactor * star.radiationOutput * L)`, and all three factors were wrong
(inbox B81, owner decided DERIVE). The stored dial has drifted up to 60,000x (B57) and was
multiplying the COMPUTED luminosity by the STORED one - the same quantity twice. The `uvFactor`
switch tested `classes[0].split('/')[1]` against single letters, so "G2V" matched NOTHING and every
properly classified star fell to 1.0; only a bare BAND key matched, and `star/M` and `star/M4V` came
out 3.2x apart on spelling alone (DATA-R18). Its default handed brown dwarfs, white dwarfs and
neutron stars a Sun-like UV factor.
BLAST: THE KILL ZONE IS NOT STABLE ACROSS A PROCESSING PASS, because `flareActivity` is a field the
PROCESSOR writes. Measured on a Sun-like star: unprocessed it has no activity and the zone is
0.08998 AU; after one `process()` it carries 0.0518 and the zone is 0.09995 — an 11% jump for the
same star. That is not a fault (generation always sees an unprocessed star, and `process` settles
from pass 1), but anything that compares a zone computed BEFORE a pass with one computed AFTER is
comparing two different questions. It cost a real, order-dependent test flake that passed in
isolation and failed under the full suite: a shared star fixture, mutated by the first draw, moved
the floor under every later assertion. Clone the star, or ask at one point in the lifecycle only.
Also TWO HAZARDS IS THE POINT, not a flourish. Photospheric UV alone makes every cool dwarf safe,
which contradicts the whole M-dwarf habitability argument; coronal output alone makes every hot star
safe, which is worse. Measured after: O5V 63 -> 301 AU, neutron star 0.018 -> 0.090, Sol 0.100 ->
0.090, every cool dwarf about 0.56x. **No body stores a kill zone** - it is computed on demand for
the UI and for `generation/placement.ts`, so the derived fixture does NOT move and an empty diff
there is the correct result, not a sign the change did nothing.

### GEN-8 A BODY'S AIR IS CHOSEN FOR THE ORBIT IT IS BORN AT, SO WHERE IT IS BORN IS A PHYSICS DECISION
BUCKET: DOMAIN + ARCHITECTURE - domain: orbital distance is a RATIO quantity so it is drawn
log-uniform, and the inner limit is the Roche limit and the kill zone rather than the stellar
surface. Architecture: the air is chosen for the orbit a body is BORN at and moving it never
re-rolls - correctly - so a body born in the wrong place is permanently wrong in a way no dragging
repairs.
WHERE: `system/modifiers.ts` `addPlanetaryBody` (`logUniform`, `preferredOrbitBandAU`, the inner
limit); `generation/planet.ts` selects the atmosphere by filtering the pack's entries on the body's
`Teq_K`, which comes from the orbit it was handed.
RULE: never treat "which orbit" as cosmetic. The atmosphere draw is downstream of it, and MOVING a
body afterwards does NOT re-roll its air — correctly, because authored data stands. So a body born
in the wrong place is permanently wrong in a way no amount of dragging repairs.
WHY: inbox B84, reported as "a freshly created planet is too cold until well inside the goldilocks
zone". Everything downstream was honest; the orbit was drawn UNIFORMLY from a gap running 0.009 to
172 AU on a bare Sun-like system. Measured, same seed and same final orbit of 1.2 AU: born there,
+28 C with 4.2 bar; born at 40 AU and dragged in, -28 C with no atmosphere. 56 K, decided by nothing
but where it appeared.
BLAST: three separate corrections, and each is derived rather than preferred. (1) LOG-UNIFORM, not
uniform: orbital distance is a ratio quantity and every spacing law in this engine is geometric, so
a linear draw over four decades buries 99% of results at the far end. (2) The non-giant branch now
prefers INSIDE the ice line, which is the exact mirror of the giant branch that already preferred
outside it, for the same reason. (3) The inner limit is the ROCHE LIMIT and the KILL ZONE, not the
stellar surface — `placement.ts` already refuses one and warns about the other. A gap that STRADDLES
the ice line used to be dropped by both buckets, so a bare single-star system could not take a
planet at all; it is split at the line now. Measured after: median orbit 72.5 -> 1.53 AU, worlds
with an atmosphere 15% -> 43%.

### RENDER-S30 A COVERED VIEW IS NOT AN UNMOUNTED ONE, AND A 0x0 MEASUREMENT IS NOT A SIZE
BUCKET: PLATFORM (browser layout / ResizeObserver) + ARCHITECTURE - a 0x0 measurement is NOT A SIZE,
and a COVERED view is not an unmounted one, so 'the observer ought to have fired' stops being
reliable exactly there.
WHERE: `starmap/Starmap3DView.svelte` and `holo/HoloView.svelte` (`push`, `revalidate`, `onReveal`);
`routes/catalogue/+page.svelte` `dismissCover`.
RULE: never hand a renderer a content rect below 1 px — a container that is momentarily unlaid-out
reports 0x0, and taking that as a size sets a 2x2 backing store that the next real frame draws
stretched across the viewport. And re-read the container on REVEAL: a ResizeObserver is the only
thing watching, and a view that was covered rather than unmounted is exactly where "the observer
ought to have fired" stops being reliable.
WHY: inbox A62 — resize while the player's COVER PAGE is up and the starmap revealed afterwards is
stretched, intermittently. The stage is `position: absolute` UNDER the cover, so it stays laid out
and the observer ought to fire; the fault is that nothing re-measures when it comes back.
BLAST: `dismissCover` fires a WINDOW RESIZE EVENT rather than calling into each view. That is
deliberate — the page must not need to know which renderers exist, and a view that does not listen
is simply unaffected. If you add a renderer with its own observer, add the listener too or it will
not be revalidated. NOT REPRODUCED on the live surface: reaching the player catalogue view needs a
broadcast session between two windows, so the guards are unit-tested (`starmap/revealResize.spec.ts`)
and the live check is still owed.

### NET-1 A LOCAL LINK HAS NO BYTES, AND PRESENCE IS THE ONLY WAY TO COUNT ONE
BUCKET: ARCHITECTURE (instrumentation) + PLATFORM (BroadcastChannel structured clone) - durable:
measure only where the bytes are ALREADY being computed; never stringify a payload to print a number
about it; and a zero meaning 'not measured' must not read as a zero meaning 'nothing sent'. Also: an
id must live in the SAME SPACE the other side already knows that window by.
WHERE: `broadcast.ts` (`TransferMeter`, `announcePresence`, `connectionCounts`, `peerLinks`);
`transferReport.ts` (the one formatter); `playerConnections.ts` (the store the rail reads).
RULE: measure bytes only where they are ALREADY being computed — `sendIfChanged` serialises for its
dedupe, `sendPeer` for the frame limit, and a large inbound payload arrives in chunks that carry
their own strings. Never stringify a payload to print a number about it: that is the cost this
feature exists to expose. A same-machine BroadcastChannel hands over a structured clone, so it has
NO bytes and must say so rather than report 0.
WHY: a GM needs to tell over-transmission (many bytes) from slowness (few bytes, long wait), and a
zero that means "not measured" reads identically to a zero that means "nothing sent".
BLAST: three traps, each of which silently produced a plausible wrong answer.
(1) **Presence is keyed on a WINDOW id, not `sessionId`.** On a receiver `sessionId` is the id being
LISTENED TO, and a player opening a bare `/catalogue` link has none — so keying on it disabled the
whole count for exactly the case it exists to serve, with no error anywhere.
(2) **Meter at `sendMessage`, never at both it and `sendIfChanged`** — the latter CALLS the former,
so recording in both double-counts every throttled message, and recording only in the latter makes a
player window report that it has sent nothing (the join burst and every player request go out raw).
(3) **A GM has no meter for a LOCAL window** — there is no connection object to attribute to — so
its per-link figures come from what the player REPORTS about itself. That is the only source, not a
fallback. Remote links are the other way round: known directly, and countable the instant they
connect, whereas a local one appears within a heartbeat and drops after `PRESENCE_TTL_MS`.
(4) **A REMOTE window must announce under its BROKER id, a local one under its window id** — the id
in the announce must live in the SAME space the GM already knows that window by. The first cut
announced the windowId for both, so one remote guest existed twice (once as its connection's
`conn.peer`, once as `w-…` in presence): `connectionCounts` unioned the two and the rail icon
counted every remote guest twice while the list — which skips remote presence entries — stayed
right, and `peerLinks` could never find the reported stats it looked up by broker id. Owner-caught
(list 2, icon 3). Fixed v3.0.10.

### M7 The Hill radius has TWO formulas, and they disagree by (1-e)
BUCKET: DOMAIN + IMPLEMENTATION - domain: the Hill radius at PERIAPSIS and at the SEMI-MAJOR AXIS
are two defensible answers to two questions, and they part at eccentricity. Implementation: five
copies, and the one that must not be recomputed is the one a drawn boundary and a judged one share.
`physics/stability.ts:hillRadiusAU` uses `a*(1-e)*cbrt(m/3M)` — PERIAPSIS, the host's weakest grip,
which is what a "is this orbit safely inside" verdict should be judged at. `physics/twoBodyCoast.ts`
(`hillCandidates`, both wrappers) uses `a*cbrt(mu/3hostMu)` — SEMI-MAJOR AXIS, no eccentricity term.
Two further copies exist (`orbits.ts:425` SOI, and the mutual-Hill pair form in `infill.ts:70` /
`placement-strategy.ts:151`, which is a different quantity); the ubox importer's copy was deleted at
v3.0.288 (B114) - `import/ubox/hierarchy.ts` now reads `hillRadiusAU`, against the ACTUAL host's mass.
HOLDS because the two never had to agree: the periapsis form only ever produced verdicts and the
semi-major form only ever produced drawings, and on the circular orbits most bundled pairs have they
are the same number. Pluto-Charon at e=0.249 is where they part — 4.0e-2 AU judged, 5.3e-2 AU drawn.
BREAKS IF: someone draws a boundary the physics also judges against, which is exactly what G45's
display half is for. That is why `Barycenter.circumbinary.outerAU` is PUBLISHED (PHY-30) instead of
the overlay computing its own: a ring drawn from the a-based formula around a verdict made with the
periapsis one puts a condemned planet visibly inside the safe zone. Also breaks if anyone "unifies"
them without deciding WHICH question each caller is asking — PHY-29 is the precedent for keeping two
answers on purpose.

### M6 Cross-references — recorded as caveats on the entries they falsify, listed here so the sweep is one place
BUCKET: (map apparatus - not an engine entry) - the cross-reference index for falsified WHEREs. The
PRACTICE carries into any long-lived map: record a contradiction as a caveat ON the entry it
falsifies and index them in one place. The contents do not carry. Its last bullet is now STALE - see
the correction below.
- **PHY-4 CAVEAT**: B36's "they all use the same BOUNDARY" is false twice — `SURFACE()` is strict
  `< 0.5` where `hasSolidSurface` is `<= 0.5`, and B25's classifier gate is a BAND, so `bandFit`'s
  15% soft edge means it really closes at 0.575, not 0.5.
- **TAG-1 CAVEAT**: `SystemProcessor.ts:899` is a hand-rolled NAMESPACE strip outside
  `stripForReprocess` (for a stated reason), and four sites strip "legacy" against three different
  definitions of legacy.
- **DATA-G1 BLAST**: three `hash01` copies, one at a different modulus (`1e6` vs `1e5`); two different
  classes both exported as `SeededRNG`.
- **PHY-8 BLAST**: `calculateTotalStellarRadiation` survives as a third, flare-less sum — deliberate,
  it feeds atmospheric escape, and it must not be promoted into a dose.
- **PHY-13 BLAST**: eight hand-written belt exclusions with no shared predicate, plus three MORE
  `roleHint === 'belt'` tests that answer unrelated questions.
- **PHY-29 CAVEAT**: "the one shared formula" is scoped to `twoBodyCoast`; `stability.ts` has a
  second Hill radius that differs by (1-e). Recorded as M7, not resolved.
- ~~**ID COLLISION**: `PHY-17` is used TWICE — "A luminosity class is radius at a temperature" and
  "Has ground is hasSolidSurface".~~ **RESOLVED, and this bullet was stale.** The 2026-08-26
  renumbering at the head of this file moved the second claim to `PHY-28`; grep confirms exactly one
  `### PHY-17` and one `### PHY-28` at v3.0.149. Struck 2026-08-28 by the carry-forward sort.
- **ID COLLISION, LIVE, TWO OF THEM** — found 2026-08-28 by the carry-forward sort, FLAGGED NOT FIXED
  (the criterion doc forbids renumbering). `RENDER-S36` is claimed by "A SAMPLER THAT ANSWERS FOREVER"
  and by "HOW MUCH METHANE YOU SEE"; `RENDER-S37` by ""HAS A ROUTE" IS NOT "IS FLYING"" and by "AN
  AURORAL OVAL". **`RENDER-S37` IS CITED FROM CODE WITH BOTH MEANINGS** — `planetTexture.ts:667` means
  the aurora, `SystemVisualizer.svelte:1072` means the route — and the inbox splits the same way (B101
  aurora, B104 route), so a reader following either citation reaches a coin toss. `RENDER-S40` and up
  are free. This is the third and fourth collision this month, which is what makes the "grep BOTH
  forms" rule at the head of this file worth ENFORCING rather than stating.

### Checked and NOT a misalignment, so nobody re-checks it
- `attachHullVolume` and the read-time path at `holo/scene.ts:3529` both write `v.shipLen`, but they
  cover DISJOINT populations (model-less constructs vs model-carrying ones) and compute it from the
  same `shipLenScene(node)`. Two writers, no overlap.
- `hasSolidSurface` on an ICE giant: the B11 class-regex bug is genuinely gone. Uranus and Neptune
  infer gas-dominated from density and correctly take no surface hazard tag.

### LGR-1 One Lagrange convention, one module — and the l1/l2 hostMu is scaled ON PURPOSE
BUCKET: DOMAIN + ARCHITECTURE - domain: l3/l4/l5 are the secondary's ellipse rigidly ROTATED in
omega, l1/l2 scale BOTH a and hostMu so a standard propagator returns the right period and the
co-rotating velocity exactly, and an M0-shift is NOT a rotation for e>0. Architecture: one
convention, one module, never restated - five rival conventions shipped before this.
WHERE: `physics/lagrange.ts` (the whole module); every consumer of "where is an L-point".
RULE: all five points derive from the secondary via `coOrbitalRelState`/`deriveCoOrbitalOrbit`:
l3/l4/l5 = the secondary's ellipse rigidly rotated in omega (+180/+60/-60, sign flipped for a
retrograde secondary) with the SAME mean anomaly and epoch; l1/l2 = a_AU scaled by (1-/+k) AND
hostMu scaled by (1-/+k)^3, k the Hill cube-root factor. Never restate either transform anywhere,
and never "fix" an l1/l2 orbit's hostMu back to G*M — the scaling is what gives the standard
propagator the secondary's period AND the co-rotating velocity (1-/+k)*v, both exact.
WHY: five independent conventions shipped before G43 (overlay ellipse-at-f+-60, authoring M0-shift,
transit-phantom M0-shift, scheduler omega-rotation, planner-dropdown SOI radii) and eccentric L4
arrivals teleported up to ~0.5 AU between two of them; a panel Mars L1 plan flew to 0.007 AU from
the SUN because a planet-centric distance was read as a heliocentric a_AU. An M0-shift is NOT a
rotation for e>0 (the gap is order 2*e*a).
BLAST: transit calculator + scheduler still hold their local copies until G43 P4 deletes them;
`lagrange.spec.ts` pins the exactness claims. If a test asserts hostMu == parent mass * G for a
co-orbital node, the test is wrong.

### LGR-2 A co-orbital orbit is DERIVED from a SIBLING, which parent-before-child does not order
BUCKET: DOMAIN + ARCHITECTURE - domain, and this is first-order for a new pass model: THE DEPENDENCY
IS ON A SIBLING, so parent-before-child does not order it. The derivation graph of a star system is
not a tree. Read beside PHY-1 and PHY-12.
WHERE: `physics/lagrange.ts deriveCoOrbitalOrbits` (Pass 0c), called from `SystemProcessor.process`
after the barycentre passes and before physical basics.
RULE: a node with `coOrbital` gets its `orbit`, `parentId` and `ui_parentId` REWRITTEN from its
secondary every pass. The dependency is on a sibling (both orbit the same host), so the usual
parent-before-child iteration says nothing about it — ordering lives inside the pass (recursive,
cycle-guarded). Do not read a co-orbital node's orbit in any pass that can run before 0c, and do
not hand-edit its elements (the next process() reverts them; the marker is the authored record).
WHY: the pre-G43 authoring model copied the secondary's orbit ONCE at placement, so every later
edit of the secondary silently stranded its L4/L5 riders off the point — the bundled Uggi map
ships fifteen constructs that had this fault latent.
BLAST: a dangling marker (secondary deleted) is self-healed by DELETING the marker and keeping the
last derived orbit as authored. `importFixup.migrateLagrangePlacements` upgrades legacy placement
strings (L4/L5 + ui_parentId) to markers on load, marker-guarded.

### LGR-3 Flying to an L-point: the solver phantom and the parked point must be ONE object
BUCKET: ARCHITECTURE + DOMAIN - architecture: the target a plan brakes against and the point it
parks on afterwards must be ONE derived object; two constructions of one geometry is a teleport.
Domain: velocity cancelling is what rendezvous with a massless phantom already MEANS.
WHERE: `transit/calculator.ts` (the `isLagrange` arrival block, and the `r2` baseline below it);
`transit/scheduler.ts samplePostJourneyState`. Both call `deriveCoOrbitalOrbit`.
RULE: the target a plan brakes against and the point the ship is parked on afterwards are the same
derived orbit. Velocity cancelling is not a step — it is what "rendezvous with a massless phantom"
ALREADY means, so it is correct exactly while both sides share one geometry. Never reintroduce a
local L-point construction on either side, and never feed `parkingOrbitRadius_au` into an L-point:
the derived orbit already carries the radius, scaled by (1-/+k) for the collinear points.
WHY: they used to differ — a MEAN-ANOMALY shift in the solver against a rigid OMEGA rotation in the
sampler — so a plan braked to 0 m/s relative to a place the ship was then teleported away from.
Measured before the fix on the Sol fixture: Jupiter L4 0.31-0.48 AU of jump with a 0.6-13.3 km/s
velocity step; a Mars L1 plan terminated 0.0066-0.0075 AU from the SUN and 1.4 AU from Mars,
because the planner passed the dropdown's PLANET-CENTRIC L1 distance and the solver read it as a
HELIOCENTRIC a_AU. After: 0 km and 0.0 m/s on every Efficiency/Speed plan to l1..l5.
BLAST: `lagrangeArrival.spec.ts` is the gate and carries the before-numbers. `targetOffsetAnomaly`
is RETIRED from the solver params — the geometry is not a caller's business. The `Complex`
gravity-assist family is EXCLUDED from those assertions and is a separate known fault ([[B86]]):
it publishes `arrivalVelocity_ms = 0` with no Flyby warning while arriving km/s fast, on ordinary
destinations too.

### LGR-4 AN ADD AT AN OCCUPIED L-POINT IS A COMPANION OF THE RIDER, NEVER A SECOND RIDER
BUCKET: ARCHITECTURE + DOMAIN - architecture: when a position is fully DERIVED, a second record
with the same derivation inputs is not a second object at a place, it is the same place twice - the
degeneracy is invisible precisely because the derivation is correct. Domain: two bodies sharing one
L-point are a BINARY AT the point, which is a pair riding it (PHY-32), not two riders.
WHERE: `physics/lagrange.placeBodyAtCoOrbitalPoint` (the decision), consumed by
`SystemView.placeBodyOfType` (the trojan branch); the gate is `coOrbitalCompanion.spec.ts`.
RULE: before stamping a `coOrbital` marker for a new BODY, ask the decision. An empty point takes a
rider; an occupied one takes a companion OF the rider - parented to it, orbiting at a quarter of
its Hill radius, carrying NO marker - and the reconciler does the rest (comparable mass promotes
into a pair whose barycentre rides the point; a small body stays the trojan's moon). A pair already
at the point IS the rider (its barycentre carries the marker), so a third body joins the pair.
Constructs at the point are not riders: massless chrome binds nothing, and a body parented to one
inherits the massless-stationary trap (DATA-R29 BLAST).
WHY: [[B111]] third part, root-caused by the owner: he placed a second trojan inside an existing
trojan's Hill sphere and got a second marker instead - which LGR-1 derives onto the SAME ellipse at
the SAME phase and epoch, exactly on top of the first (measured under 1e-12 AU apart at every
sample), while both stayed children of the STAR so no mass ratio ever compared them and the
barycentre he was building could not form by any amount of fiddling. His clicked position also
never existed in the data flow (the L-zone hit carries only `{secondaryId, point}`), and a rider's
own position is derived (LGR-2), so a rider has nowhere for an offset to live - the companion's
separation is where the GM's intent goes, and the pair-distance control makes it theirs afterwards.
BLAST: old saves can hold several riders on one point; the decision picks the HEAVIEST as the
companion's host rather than healing the stack - repairing authored data is the steer-do-not-stop
line and nothing here crosses it. The picker caption reads the marker for its "with X (L4)" clause
and falls back to the PARENT's marker for a pair member, because PHY-32 strips markers off members.

### PHY-29 Hill spheres are asked TWO questions, and the answers must stay different
BUCKET: DOMAIN + ARCHITECTURE - domain: 'what bounds this body's gravity' and 'where does the
propagator switch frames' are different questions with different floors. Architecture: two answers
kept apart ON PURPOSE, both stated - and a display gate that is GEOMETRIC (the Hill radius must
clear the body's own surface) is self-scaling and needs no constant.
WHERE: `physics/twoBodyCoast.ts` — `hillCandidates(system, rootId, includeMoons)` with two wrappers:
`soiCandidates` (coast, moons EXCLUDED) and `hillSpheresAu` (display, moons INCLUDED).
RULE: "what bounds this body's gravity" and "where does the propagator switch frames" are not the
same question. The patched-conic coast hands off at planets and companion stars only — a moon SOI
handoff is NOT modelled — while the display wants a moon's bubble precisely because that is where a
submoon could live. Do not re-merge them, and never widen `soiCandidates` to fix a display gap:
that silently changes every coast in the game and no transit spec necessarily catches it.
WHY: they were one function until G44, so the display inherited the coast's moon exclusion and the
one class of body a GM most wants to hang something off never drew a bubble.
BLAST: the two floors also differ, and that is deliberate and MEASURED. `MIN_SOI_MASS_KG` (3e23) is
roughly MERCURY's mass — the "big enough to bend a heliocentric coast" bar — and it excludes every
major moon in the solar system (Ganymede 1.48e23, Titan 1.35e23, Callisto 1.08e23, Io 8.9e22, Luna
7.3e22). Keeping it on the display side would draw NO moon bubble on any bundled map. A displayed
moon bubble is gated geometrically instead: the Hill radius must clear the body's own surface, which
is self-scaling, needs no constant, and answers the real question ("is there room out there to orbit
in"). Planets and stars are untouched by both changes, so the coast is bit-identical — the Sol
fixtures stay byte-unmoved, which is the gate. Radii come from the one shared formula: Luna 61,525 km
and Titan 52,290 km against textbook ~61,500 and ~52,000.

### RENDER-S31 A dash pattern is charged per SEGMENT over the whole path, not the visible part
BUCKET: PLATFORM (canvas 2D dash patterns) - carry-forward criterion's example. A shape is charged
for its ENTIRE path even when nearly all of it is off-screen, and astronomical radii make the
pathological case ordinary. ** Its trailing CAVEAT is MISFILED: it is about the two Hill-radius
formulas and belongs on PHY-29 / M7. **
WHERE: any dashed canvas stroke in `SystemVisualizer.svelte` at astronomical scale. Live example:
the L-point co-orbital track (`lagrangeTrack`), which guards itself with a circumference budget.
RULE: before `setLineDash` on a path whose length scales with the view, work out how many segments
the pattern implies — `pathLengthPx / dashPeriodPx` — and fall back to a SOLID stroke past a few
thousand. Solid costs the same at any scale. Use dashes sparingly and never on many paths at once.
WHY: owner, 2026-08-26 — dashes "mess up rendering budgets due to some of our crazy scales". The
trap is that a shape is charged for its ENTIRE path even when nearly all of it is off-screen: a
full circle drawn at 100x zoom implies ~45,000 dash segments and at 10,000x about 4.5 million, for
a line the user can see perhaps a tenth of. This engine routinely draws circles whose radius is
astronomical and whose zoom range spans many orders of magnitude, so the pathological case is
ordinary here rather than exotic.
BLAST: the same applies to orbit paths, zone outlines and range rings if any of them ever take a
dash. A solid line at reduced alpha reads almost as well and has no such cliff.
CAVEAT (G45, 2026-08-26): "the one shared formula" is true INSIDE this file and false across the
engine. `twoBodyCoast` computes the Hill radius from the SEMI-MAJOR AXIS; `physics/stability.ts`
computes it from PERIAPSIS (`hillRadiusAU`, see PHY-30). On a circular orbit they agree exactly; on
Pluto's e=0.249 the drawn bubble is 33% larger than the judged one. Both are defensible — see M7 —
but they are two numbers, and anything that draws a boundary the physics also JUDGES must take the
published field rather than recompute.

### PHY-32 A CO-ORBITAL NODE'S ORBIT AND PARENTAGE HAVE EXACTLY ONE OWNER, AND A PAIR RIDES THE POINT
BUCKET: DOMAIN + ARCHITECTURE - domain: the chord across a 60-degree L4 offset is EXACTLY the
orbital radius, which is what named the fault; and a pair AT a point is judged on the combined mass.
Architecture: exactly one owner for a derived orbit AND its parentage, and the marker rides the
thing that is at the point.
WHERE: `physics/lagrange.ts` `deriveCoOrbitalOrbits` (owner of the rider's orbit + parentId),
`physics/barycenterReconcile.ts` `promoteMassiveCompanion` (hands the marker UP on promotion),
`Barycenter.coOrbital` in `types.ts`.
RULE: whatever carries `coOrbital` is the thing AT the point, and the L-point derivation owns its
`orbit` and its `parentId`; nothing else may re-home it. The converse is half the rule and is what
was missing: a node that is a MEMBER of a barycentre never carries `coOrbital` - the PAIR does, and
`deriveCoOrbitalOrbits` strips the marker off any member it finds one on. On promotion the marker
moves UP from the primary to the new barycentre, because the barycentre has already taken the
primary's orbit and host. The members then simply orbit the barycentre and nothing touches them.
**AMENDED at v3.0.183 (B111): MEMBERSHIP MOVES UP TOO, and it is the same sentence.** If the primary
was itself a MEMBER of an outer barycentre, that barycentre's `memberIds` must now name the new pair,
for the identical reason the marker does - the pair has taken the primary's place. This was the one
item missing from the list and it cost the second half of B111: an outer pair went on naming a star
that had become half of an inner one, so its `effectiveMassKg` was short by a whole star and it was
1811x out of balance. `resyncStaleMembership` is the heal for files already saved that way.
WHY: [[B98]]. With the marker on a member, `reconcileBarycenters` (SystemProcessor:179) promoted the
pair and re-homed both members; `deriveCoOrbitalOrbits` (:189) then rewrote the member's `parentId`
back to the secondary's host, tearing the pair apart; and the next pass rebuilt it from the wreckage.
**The companion's semi-major axis climbed on every process - 2.5e-6, 2.91, 4.55, 5.46, 5.97, 6.26,
6.42, 6.51 AU - and the number is the diagnosis: the chord across a 60-degree L4 offset is EXACTLY
the orbital radius, so the reconciler was reading the Lagrange OFFSET as the pair's SEPARATION.**
Silent, too: the member lost its `coOrbital`, so `assessCoOrbitalStability` never spoke for it.
BLAST: a co-orbital pair shares its secondary's semi-major axis BY DEFINITION, so the crossing tests
must exempt it - G43 P2 did that for a single trojan (`coOrbitalExempt`) and
`assessBinaryPairStability` did NOT, which called a correct Patroclus-scale binary "very unstable"
for overlapping with Jupiter. Fixed in the same commit. A pair at a point is judged by
`assessCoOrbitalPairStability`: Gascheau on the COMBINED mass (a pair is heavier than either member,
so a trio one body would survive can fail once doubled), plus the criterion only a pair has - its own
separation against the Hill radius it has at the point, on the same 0.3/0.4/0.5 sep/Hill bands the
binary-tightness test uses. That fate is deliberately NOT directional (contrast B19): when a point
stops holding a pair, BOTH members leave, and there is no lighter one being thrown by a heavier one.

### PHY-35 A PROMOTE/DEMOTE PAIR IS A HYSTERESIS BAND, AND INVERTING IT FAILS SILENTLY
BUCKET: ARCHITECTURE - a threshold PAIR has an ordering invariant, and the moment the numbers become
data a human can invert them. Guarantee the ordering AT THE READ, where it cannot be skipped, never
by documenting it at the write.
WHERE: `physics/barycenterReconcile.pairThresholds` (the reader and the clamp),
`generation_parameters.barycentre_promote_ratio` / `barycentre_demote_ratio` in the pack.
RULE: whatever reads a promote/demote pair returns them already ordered, with demote STRICTLY below
promote, and falls back to the defaults for anything absent, non-finite or outside (0, 1]. A pack
that inverts them is honoured on the promote figure and has its demote pulled one double under it.
WHY: [[B111]]'s third part made the 8%/5% double-planet thresholds tunable, which is right - there
is no physical discontinuity at any mass ratio, and where the line sits is a GM's judgement. But a
tunable pair can be inverted, and THE FAILURE MODE IS NOT THE OBVIOUS ONE. It does not oscillate
visibly: promotion and demotion both fire on the same pair in the same pass, the reconciler burns
its whole eight-iteration budget flipping it, and because that budget is EVEN the state that
survives is always the demoted one. Measured with a probe, not assumed. So an inverted pack makes
the promote threshold do NOTHING - no pair forms however massive the companion - and every
structural assertion still passes. A guard at the read is one line; finding this on a GM's map is
not.
BLAST: the same shape wherever a pair of thresholds is extracted to data next. The general form is
that the ORDERING is part of the contract, so it belongs in the reader's return type rather than in
a comment above the numbers. `pairThresholds.spec.ts` pins the defaults unchanged (a companion
crossing 8% still promotes, crossing back below 5% still demotes) beside the proof that a pack can
genuinely move them - the two halves of a move-it-without-changing-it commit.

### PHY-34 HOW BRIGHT A STAR IS HAS ONE ANSWER, AND THE GATE THAT PROVES IT NEEDS AN ABSOLUTE ANCHOR
BUCKET: DOMAIN + ARCHITECTURE - domain: a star's output is one quantity that reaches the engine in
two unit conventions, and INTRINSIC output is not what a body RECEIVES. Architecture: two correct
implementations of one law are still a fault, and an equivalence gate that compares two things
through the SAME function cannot see a factor applied to that function.
WHERE: `physics/luminosity.ts` (`luminositySolarFromRT` is the primitive, `luminosityWattsFromRT` is
derived from it; `SOLAR_LUMINOSITY_W` is defined there and `SOLAR_TEFF_K` is RE-EXPORTED from
`import/realsky/constants.mjs` since D29, because the import core cannot import this module and a
third 5778 over there was the alternative); its callers in
`physics/zones.ts`, `physics/temperature.ts`, `physics/starPlausibility.ts`, `generation/star.ts`,
`BodyStarTab.svelte`, `BodyTechnicalDetails.svelte`, `physics/substellar.ts`,
`physics/stellarOutflows.ts`. The gate is `physics/luminosityUnification.spec.ts`.
RULE: nothing computes `R^2 T^4` for a star anywhere else. The WATTS form is DERIVED from the solar
form by one multiplication, not computed again, so a factor applied to the primitive - occlusion by a
Dyson swarm, a dust lane, an eclipse - reaches every consumer or none. When occlusion arrives it is a
SECOND quantity beside this one (what a body RECEIVES) derived FROM it, never a second R^2 T^4 with a
coefficient bolted on.
WHY: [[B110]]. The sweep found EIGHT sites in three unit conventions, two of them with a bare 5778
rather than a named constant, where the row that raised it had named two. They all agreed, which was
never the question - the standing rule asks whether they COULD answer the same question differently,
and the answer became yes the moment anything dims a star: a world dimmed for its habitable zone and
not for its temperature, silently and incoherently.
BLAST: THE FIRST VERSION OF THE GATE PASSED WITH THE BUG FULLY PRESENT, and this is the reusable
lesson. Dimming `zones.getLuminosity` alone - precisely the reported hazard - left every equivalence
assertion GREEN, because each compared one star against another THROUGH THE SAME FUNCTION and a
common factor cancels. Catching it needed an ABSOLUTE anchor the two subsystems reach from opposite
directions: the runaway-greenhouse edge is a TEMPERATURE (285.904693697 K for a Sun-like star,
273.413778070 K at 3200 K, 296.124004421 K at 7000 K), identical whatever the star's SIZE, because
the luminosity cancels between the zone's distance and the flux at it - and it only cancels while
both sides use one luminosity. Any ratio test between two stars is blind to a constant divergence.
BLAST: BIT-FOR-BIT WAS NOT ACHIEVABLE AND THAT IS A FACT ABOUT THE INPUTS, not a shortcut. The two
conventions were `(R/Rs)^2 (T/Ts)^4` and `4 pi R^2 sigma T^4` over the same for the Sun - the same
algebra, different roundings, so no single implementation can be bit-equal to both. The ratio form
won (no constants, no 1e26 intermediate, exactly 1.0 for the Sun by construction) and the cost is
MEASURED at 5.9e-16 relative worst case over a sweep from an O5 to a Y dwarf, under three units in
the last place, against the 1e-12 `SystemProcessor.settled` already calls "not a change". Every
PUBLISHED figure is pinned unchanged to twelve significant figures.
BLAST: THE ENGINE STILL HOLDS FOUR OPINIONS ABOUT HOW BRIGHT THE SUN IS, and they differ by 0.6%,
which is a VALUE change and deliberately not in that commit: `luminosity.SOLAR_LUMINOSITY_W` derives
3.851e26 W from this engine's own R and 5778 K; `stellar-evolution.ts` carried `3.828e26` (the IAU
nominal, which corresponds to 5769.35 K - it was DEAD and is deleted); `BodyStarTab.svelte:595` has
`3.828e26` live, for the black-hole accretion disc; `import/ubox/convert.ts:16` has `3.846e26`. The
same file also keeps `SB_SIGMA = 5.670374e-8`, a truncated copy of the exact SI constant. Unifying
those MOVES NUMBERS, so it wants its own commit and its own gate.

### PHY-33 A STORED PHASE IS MEANINGLESS WITHOUT ITS EPOCH, AND A PAIR HAS ONE OF EACH
BUCKET: DOMAIN + ARCHITECTURE - domain: `M(t) = M0 + n*(t - t0)`, so `M0` and `t0` are ONE FACT and
moving either alone moves the body. Architecture: when a derived relationship has a single owner,
that owner must write EVERY field the relationship is made of - a field left out is not "kept", it is
owned by nobody. Read beside DATA-R29, which states the same rule for ships.
WHERE: `physics/orbits.rephasedM0` + `orbitMeanMotion` (the helper and the one authority on `n`);
`SystemProcessor.processBarycenters` (the pair's single owner); `physics/barycenterReconcile`
`promoteMassiveCompanion` and `swapDominantChild` (both re-stamp an epoch).
RULE: anything that changes an EXISTING orbit's `t0` must recompute `M0` through `rephasedM0`, or it
teleports the body by `n*dt` while every element still reads correctly. The one exception is a
relationship's single owner CHOOSING a phase rather than keeping one: the barycentre coupling pass
writes `t0` and `M0_rad` together onto both members from the reference, because putting them opposite
each other is the whole job. A pair therefore has ONE epoch, ONE mean anomaly, ONE mean motion and
opposed arguments of periapsis - and a promotion must hand out all four, not leave three to a later
pass.
WHY: [[B111]], reported as *"they are not at the right point on their orbital paths... they rotate at
the same time and not AROUND each other"*. The coupling pass had owned every element of the relative
orbit for a year EXCEPT `t0`, and `promoteMassiveCompanion` gave the heavy member the HOST-TRACK
epoch while the light one kept its own. Same `M0`, different `t0`, identical `n`: a FIXED 240.7-degree
error, constant rather than drifting, which is exactly why it looked like two stars turning in step
instead of around each other. Measured on the reporter's file at 49.9 / 30.6 / 132.1 / 121.9 degrees
across one period where 180 is the only correct answer; 180.000 at every sample after.
BLAST: `n` has ONE reader-facing authority, `orbitMeanMotion`, and it RESPECTS a stored
`n_rad_per_s` rather than recomputing `sqrt(mu/a^3)` - LGR-1's l1/l2 points scale `hostMu` on
purpose, so recomputing would silently be the wrong number there, and a binary member's `n` is the
pair's relative motion rather than anything derivable from its own semi-major axis. A `t0` that is
not a wall clock is normal: these are campaign-clock milliseconds (the reporter's file sits at
2.75e13, about 873 years in), so never sanity-check an epoch against `Date.now()`.
BLAST: the fix is INVISIBLE through `process()` for the promotion half - the coupling pass repairs
the epoch later in the same call - so a gate on the promotion must call `reconcileBarycenters`
directly. `pairPhase.spec.ts` does, and every gate in it was run with its fix removed and seen red.
BLAST: STILL TWO CONVENTIONS FOR ONE GEOMETRY, reported rather than fixed. `promoteMassiveCompanion`
offsets the second member's `M0` by pi; `processBarycenters` gives both the SAME `M0` and flips
`omega` by 180, and its own comment explains why the pi offset only lines up a CIRCULAR pair. The
coupling pass overwrites the promotion within the same `process()`, so nothing is wrong today - this
is the [[B110]] test, not the duplication test: could these two answer the same question differently.
They already do, for e > 0, and anyone reading `reconcileBarycenters` alone gets the wrong answer.
Unifying them means deciding where a promoted pair's SHAPE comes from, which today is the primary's
orbit around the STAR (`hostTrackOrbit.elements`) rather than the pair's own relative orbit - a
separate and larger question, because changing it moves bodies in existing maps.

### PHY-30 A barycentre PUBLISHES its circumbinary annulus; nothing may re-derive either edge
BUCKET: DOMAIN + ARCHITECTURE - domain: a P-type body lives in an ANNULUS with two real edges, and
the fit is valid only over a stated range. Architecture: the pair PUBLISHES both edges and nothing
re-derives either, because a drawn boundary and a judged one must be the same number.
WHERE: `physics/circumbinary.ts` (the fit, the bands, the validity range) and
`physics/stability.ts` — `hillRadiusAU`, `barycenterHillRadiusAU`, and the publish loop at the head
of `annotateGravitationalStability`. The contract is `Barycenter.circumbinary`.
RULE: a P-type body lives in an ANNULUS with two edges, and both are DERIVED FIELDS on the pair.
`innerAU` is the Holman & Wiegert (1999) critical semi-major axis; `outerAU` is half the pair's
combined-mass Hill radius, the same 0.5 that `assessHostBindingStability` already calls "stolen by
external tide". Read those fields. Do not restate the polynomial, do not re-multiply the Hill
fraction, and do not compute an inner edge from a bare coefficient — that is what the two generator
constants were. Publication runs over EVERY barycentre, not just ones with children, and before any
child is judged: the pair is the parent half of parent-before-child (PHY-1).
WHY: the fit existed nowhere in the physics, so a circumbinary planet authored a hair outside its
two suns — the most obviously doomed placement a GM can make — collected no verdict at all, while
the generator held TWO disagreeing corners of the same polynomial (`1.60 * separation` at
`planet-generation.ts`, `P_TYPE_FRAC = 2.3` at `generateFromConfig.ts`: the mu=0 and mu=0.5 ends).
The engine was seeding planets into a zone its own physics now condemns. G45.
BLAST: the fit is valid only for 0.1 <= mu <= 0.5 and 0 <= e_b <= 0.7 — outside that
`fitExtrapolated` is set and every explainer must keep saying so, because an extrapolated limit
printed bare is PHY-2's lie. `outerAU` is ABSENT for a root barycentre (no parent, no tide, no
in-system outer wall) and a reader that treats absent as zero inverts the annulus. Any new derived
field on a barycentre must join `DERIVED_BARYCENTER_FIELDS` in `importFixup.ts` or it fossilises
into every save — `derivedFieldDrift.spec.ts` is the guard and it caught this one. See M7 for the
two Hill formulas. Finally, B24's "Driven by:" restates the fate's own reason, which was written when
reasons were short ("Critical Hill spacing (Delta=2.31)"); the reasons here are full explanations, so
a criterion with a long reason must set `fateShort` or the paragraph is printed twice, two lines
apart. Criteria that set nothing behave exactly as before.

### RENDER-S32 A SEGMENT OWNS ITS OWN PATH, AT ITS OWN RESOLUTION, IN ITS OWN FRAME
BUCKET: ARCHITECTURE - every sample carries its OWN TIME. Never generate one path across a whole
journey and slice it by comparing timestamps, and if points are pruned the stamps go with them - two
arrays of different lengths silently revert every reader to even spacing.
WHERE: `transit/pathSampling.ts` (the schedule, the slicing, the one reader), `transit/math.ts`
(`integrateBallisticPathAtTimes`), and the three plan builders that use them — `calculateLambertPlan`,
`calculateFastPlan` and `assist.ts`. The contract is `TransitSegment.pathTimes`.
RULE: a phase generates its OWN points over its OWN duration, and every point carries its OWN time.
Never generate one path across a whole journey and slice it by comparing timestamps afterwards, and
never assume sample i sits at fraction i/(n-1) of a segment — read the stamps through
`pathSampleTimesMs` or `samplePathAtTime`. If points are dropped or pruned, the stamps go with them;
two arrays of different lengths silently revert every reader to the even-spacing assumption.
WHY: the old shape generated one uniform path (a sample per two days) and sliced it into Accel /
Coast / Brake by time, so a sub-hour burn inside a three-year transfer caught NO samples and a
fallback handed it the last two COAST samples instead. Measured on the Sol Expanse fixture at 0.3 g:
the drawn accel implied 1,366 km/s and the brake 1,223 km/s, for a ship that reaches about 10 km/s in
an hour — worst exactly where the eye is, because the engine is lit. After the change the same
segments draw at 19.4 and 10.9 km/s. G46.
BLAST: FOUR readers independently re-derived 'where is the ship at t' from `pathPoints` and all four
assumed even spacing — `scheduler.samplePlanPathAtTime` (the flight), `constructs/shipRoute.ts` (the
drawn route line, which even documented the assumption), `transit/telemetry.ts` (the HUD) and
`TransitPlannerPanel.svelte` (the preview marker). They now all come through one function; two
answers to that question would slide the ship off the line it is drawn beside. `SystemView.svelte`
prunes a completed journey's points and `starmapSanitizer.ts` filters unreadable ones — both must
carry the stamps in lockstep. Journeys saved before this carry no stamps at all and fall back to even
spacing, which is correct for them, so the fallback is not dead code.

### RENDER-S33 THE TRANSIT SPECS PIN DELTA-V AND TIMING; NOTHING PINNED THE DRAWN PATH
BUCKET: ARCHITECTURE + DOMAIN - architecture: a correct total says NOTHING about whether the line
beside it is possible, and a gate must be CHECKED AGAINST THE FAULT rather than watched to pass.
Domain: a fixed time step falls off an eccentric conic near periapsis, so cap by swept ANGLE, not by
the clock.
WHERE: `transit/pathGeometry.spec.ts` is the gate. The gap it fills is everywhere else in
`src/lib/transit/*.spec.ts`.
RULE: a change to how a journey is DRAWN must ship with a geometric assertion in the same commit. A
correct Delta-v total says nothing about whether the line beside it is possible, and a green suite is
not evidence about geometry. The two cheap gates are: no consecutive pair of drawn points may imply a
speed beyond the ship's own ceiling (derived per plan — escape speed at the path's closest approach
plus the plan's whole Delta-v budget — because a torch doing 548 km/s is telling the truth and a
Hohmann freighter doing 1,366 km/s is not), and no single drawn step may swallow a large fraction of
its own segment.
WHY: this is HOW the 1,366 km/s burn shipped and stayed. Every transit spec was green throughout. The
gate has been checked against the fault rather than merely watched to pass: reinstating the
borrowed-sample fallback makes it fail at 1,366 km/s against a ceiling of 68 — a factor of twenty —
and eleven of its twelve assertions go red. G46.
BLAST: two further faults were invisible for the same reason and surfaced the moment the drawing
became honest. The assist family's arrival brake was drawn at 109.6 km/s; and the display integrator
marched at a flat two-day step, which falls off an eccentric conic near periapsis — a valid
long-way-round Lambert leg with e=0.9986 was being drawn as a 53 AU excursion at 313 km/s. The step
is now capped by swept ANGLE (`MAX_STEP_RAD`), not by the clock. That correction in turn revealed
that the assist search never checks where its heliocentric legs GO: it rejects a flyby that would
clip the flyby body, but offers a leg whose perihelion is 0.0037 AU, inside the corona. Pinned by
`calculator.belt.test.ts`. FIXED at v3.0.86 on the owner's word: the search now drops a candidate whose
legs dive inside the star's KILL ZONE — the line the generator already refuses to place a body across,
0.0899 AU for Sol — exactly as it already dropped one whose flyby would clip the planet. It then finds
a safe candidate instead, so the family is still offered: closest approach moved 0.0302 AU -> 1.5537 AU.

### RENDER-S34 A BURN PUBLISHES HOW HARD AND WHICH WAY IT PUSHES; NOTHING MAY INFER EITHER
BUCKET: DOMAIN + ARCHITECTURE - domain: a burn's delta-v is what CHANGES the velocity, so it is not
generally parallel to it, and an efficient arrival burn is frequently PROGRADE despite being
labelled Brake. Architecture: PUBLISH how hard and which way; inferring it from a placeholder zero
recovers the whole orbital velocity instead.
WHERE: `TransitSegment.deltaV_ms` and `TransitSegment.thrustDir`, written by all three plan builders.
Read through `constructs/shipBurn.ts` (`burnEffort`), which feeds the 3D hull heading and plume in
`holo/scene.ts` and the acceleration arrow in `SystemVisualizer.svelte`.
RULE: take the published figures. Do NOT difference `startState.v` against `endState.v` to recover a
burn — most builders leave `endState.v` as a literal zero placeholder, so that difference is the
ship's whole orbital velocity and not the Delta-v at all. Do NOT aim a thrusting hull down its course
line either: a burn's Delta-v is what CHANGES the velocity, so it is not generally parallel to it.
WHY: measured against a commanded 0.3 g, the inferred thrust came out at 2.4x on a Hohmann departure,
2.8x on its brake, and 0.03x on a 57-hour torch burn — a drive plume that was effectively dark through
the longest burn in the game. And measured against the drawn course, the published direction sits 61.7
degrees off on the Most Efficient departure; aiming down the course and flipping for a brake (what the
renderer did) would have drawn that plan's arrival burn 107.3 degrees wrong and the gravity assist's
153.2 degrees wrong, very nearly backwards. G46, owner 2026-08-26: orientation "is ONLY important when
the engines are firing", and then "pointing in direction of desired vector".
BLAST: an efficient arrival burn is frequently PROGRADE despite being labelled `Brake` — arriving at
the top of a transfer ellipse you are slower than the orbit you are joining and must speed up to stay
there — so `braking` is a plume-and-fallback concept and must not be used to derive geometry where a
`thrustDir` exists. A TORCH burn is the case where the old inference was fine (0.1 and 177.4 degrees,
i.e. within 2.6 of prograde/retrograde), which is why this went unseen: nothing drew a ship's heading
at all until the 3D models arrived. The acceleration ARROW showed net gravity alone, which during a
burn is four orders of magnitude too small and points at the star — correct for what it measured and a
lie about what it was labelled (see the standing rule on published quantities). Journeys committed
before this carry neither field and fall back to the old inference, so the fallback is not dead code;
`burnVectors.spec.ts` pins both paths.

### TAG-23 A CLOUD-DECK TAG CARRIES THREE TOKENS, AND ALL THREE OLDER FORMS MUST KEEP PARSING
BUCKET: DOMAIN + ARCHITECTURE - domain: a BUCKET cannot express how NEARLY a deck exists, which is
the exact quantity a renderer must fade on. Architecture: every older form of a published value
keeps parsing; undefined must stay distinguishable from zero; and the RESOLUTION is chosen coarse
enough that floating-point hair cannot rewrite the record and break idempotence.
WHERE: `physics/cloudDecks.ts` — `cloudDeckTags` (emit) and `parseCloudDeckValue` (read), consumed
through `decksFromTags` by `apparentColor.ts`, `planetAppearance.ts`, `surfaceSpectrum.ts` and
`visibility.ts`.
RULE: the value is `"<species> <bucket> <coverage>"`, and the bucket token is what anchors the parse —
coverage is taken ONLY when the token before it is a real bucket name. Three forms exist in the wild
and every one of them is load-bearing: the current three-token form; the two-token `"ammonia broken"`
that every pre-B95 save carries AND that a GM types by hand, which must fall back to the bucket's
centre; and the bare V1 colour word `"white"`. `parseCloudDeckValue` returns `coverage` as
`undefined` rather than a default for the older forms on purpose, so a consumer can tell "no figure
was published" from "the figure is 0".
WHY: a bucket cannot express *how nearly a deck exists*, and that is precisely the quantity a renderer
must fade on. Five buckets over 0..1 means a deck at 1.5% of sky and one at 11% both read `wisps` and
are both republished as the bucket's 8% centre — a 5x inflation of the fainter one. Mars is the
measured case: its real water-ice cloud is 2.4% of sky and was being drawn at 8%. B95 is the same
quantisation seen from the other side: a deck appearing at 1.5% coverage was admitted at FULL strength
as a chromophore stripe and flipped a giant's whole banding.
BLAST: publishing the exact figure moves everything downstream of cloud COVER, not just banding —
Venus's sulphuric veil went 0.92 -> 0.995 and took 15% off its modelled surface light; Earth's water
went 0.68 -> 0.664 and added 0.9%. Both are *more* accurate, and both move `tests/output/`. Do NOT
"fix" that churn by rounding coverage back to the bucket centre — that is the bug. The resolution is
three decimals deliberately: finer than any renderer resolves, coarse enough that floating-point hair
between passes cannot rewrite a tag and churn a save (which would break `idempotence.test.ts`).

### RENDER-S35 A GIANT'S CHROMOPHORE LIST IS A CONTRAST SWITCH, NOT A DECORATION
BUCKET: DOMAIN + ARCHITECTURE - domain: a chromophore band IS a deeper deck seen through the one
above, so the UPPER deck's cover is LINEAR and must never be clamped while the chromophore's own
cover saturates. Architecture: an empty list must land on the SAME look at zero strength, never on a
different look - a presence test standing in for a strength is a cliff.
WHERE: `apparentColor.ts` pushes `"<species> band"` stops from `giantDecks.slice(0, -1)`; both
painters in `planetTexture.ts` read them back as `palette.filter(role === 'cloud').slice(1)` and run
them through `giantBandRamp`.
RULE: the chromophore stops do NOT merely add stripes on top of a giant. Their presence sets the
CONTRAST OF EVERY BAND ON THE PLANET, and it used to do so as a boolean — `chromo.length === 0` chose
between shade pairs `0.985/1.015` (±1.5%, reads featureless) and `0.86/1.06` (−14%/+6%, reads as
Jupiter), and separately gated the Great-Red-Spot oval. So a stack gaining or losing ONE deck at a
condensation threshold moved the whole planet between those two looks at once. Measured on the
painted pixels: row-to-row contrast SD 2.91 against 18.92 for a 0.001-percentage-point ammonia edit,
a 6.5x jump. It now ramps with the strongest stop's weight, normalised by `CHROMOPHORE_MAX_WEIGHT`:
2.91, 3.00, 3.37, 4.54, 6.19, 9.15, 12.45, 16.60 across weight 0 to 0.7.
WHY: `slice(0, -1)` is right and is not the trap — a chromophore band IS a deeper deck seen through
the one above, so a one-deck stack genuinely has none. The trap is that "none" was wired to a
DIFFERENT look rather than to the same look at zero strength. An empty list must land exactly on the
smooth pair, which is what keeps every ice giant and every single-deck giant unchanged.
BLAST: the rule lived TWICE, once per projection (disc and equirect), each with its own copy of the
two pairs — so the 3D globe and the 2D disc could have disagreed about whether a world was banded.
Unified into `giantBandRamp`/`chromoAlpha`; the DRAWING still differs legitimately (orthographic disc
against a wrapped 2:1 sheet, whose spot is drawn three times for the seam) and that is the right
seam. If you add a third projection, call the ramp — do not copy the numbers.
PAIRS WITH PHY-31: this removed the RENDERER's cliff and PHY-31 removed the one underneath it — an
abundance floor that was deleting whole decks. Both were needed; fixing either alone leaves the other
visible, and the ramp here is still what keeps a genuinely marginal deck from popping.
THE TWO COVERAGE TERMS ENTER DIFFERENTLY AND THE ASYMMETRY IS LOAD-BEARING. In `apparentColor`, a
band's strength is `coverAbove * min(1, ownCover / BAND_FULL_COVER)`. The cover of the deck ABOVE is
LINEAR and must never be clamped: belts and zones exist because the upper deck covers part of the sky
and not the rest, so how much of it there is IS how much banding you see. The chromophore's OWN cover
saturates, because once it holds about half the sky it is showing all the colour it has. Clamping the
first one is a real bug that shipped for one version: Jupiter's ammonia holds 88% of its sky and
Saturn's 54%, both clamped to 1, which left PLANET MASS as the only thing telling them apart and drew
Saturn at 73% of Jupiter's contrast. Saturn is a pale ball with muted belts and Jupiter is not; the
owner spotted it on sight. Unclamped it lands at 36% (painted SD 9.0 against 25.2), with the ice
giants still nil.

### PHY-31 A CLOUD DECK IS ADMITTED ON OPTICAL DEPTH. NEVER ON ABUNDANCE
BUCKET: DOMAIN - a deck is admitted on WHAT YOU COULD SEE (optical depth), never on how much gas is
present; the floor was in the wrong currency. Its CORRECTION carries too: ruling out the exotic
explanations is not the same as finding the cause, and a DISCONTINUITY should send you looking for a
BRANCH before it sends you looking for physics.
WHERE: `cloudDecks.ts`, the per-gas loop in `deriveCloudDecks`.
RULE: whether a deck exists is decided by what you could SEE - its optical depth, computed from the
condensed column - and never by a floor on how much of the gas is present. There WAS such a floor
(`cloud.minFraction`, per gas in the rule pack) and it was the root cause of inbox B95. It was a hard
`continue`, so a deck did not thin out as its gas ran low, it blinked out; and it was in the wrong
currency, because abundance does not decide visibility. The optical-depth guard twelve lines below it
was always the correct one and this merely shadowed it.
WHY: measured on the reporter's Jupiter - effective NH3 9.9909e-5 gave NO deck, 1.0091e-4 gave a deck
of 0.906 coverage, and the floor sat at 1.0e-4. With the floor bypassed the deck below it was real and
OPTICALLY THICK the whole way down (tau 44 where the floor was deleting it outright, against a
`TAU_OPAQUE` of 5). It was not suppressing a negligible haze; it was suppressing a cloud.
THE ANCHOR SETTLES IT: our own SATURN failed the floor. Its authored NH3 is 0.0120% and the
hydrosulphide reaction takes NH3 and H2S one for one, so 0.0040% of H2S left 0.008% effective - under
the 0.01% floor - and Saturn was drawn with NO AMMONIA DECK. Saturn's clouds are ammonia. Removing
the floor changed exactly ONE body across the 40 atmospheres in both bundled starmaps: Saturn, which
gained `ammonia broken 0.538`.
BLAST: `GasCloud.minFraction` is gone from the type and from the shipped pack. A campaign whose
`gasPhysics` override still carries the key is harmless - nothing reads it.
CORRECTED 2026-08-27, SAME DAY IT WAS WRITTEN, AND THE WRONG VERSION IS WORTH KNOWING ABOUT: this
entry first said the opposite - "a deck does not fade in, it arrives ~20x past opaque, and that is the
model's shape" - and scoped a subsaturated-haze term to fix it. The measurement behind that was
correct and the conclusion was not. Seeing a deck appear at tau 100 in one step, I attributed the step
to the condensation integral, having already ruled out the pressure grid and the campaign's rule-pack
data. I had not ruled out a plain `if` twenty lines earlier. The lesson is narrow and worth keeping:
ruling out the exotic explanations is not the same as finding the cause, and a discontinuity should
send you looking for a BRANCH before it sends you looking for physics.

### RENDER-S36 HOW MUCH METHANE YOU SEE IS A CLOUD QUESTION, NOT A TEMPERATURE ONE
BUCKET: DOMAIN + ARCHITECTURE - domain: methane condenses coldest, so where it forms a deck that
deck is the TOP of the stack and nothing is above it - which is why an ice giant sees all of its
methane and Jupiter and Saturn are gold. Architecture: a PROXY can be retired the moment the engine
publishes the thing it was proxying. ** ID COLLISION: see the sampler entry above ('A SAMPLER THAT
ANSWERS FOREVER'). **
WHERE: `apparentColor.ts`, the giant branch - `methaneSeen` feeding `methaneStrength`.
RULE: a giant's methane tint is scaled by how much of the methane column the DECKS ABOVE IT leave
visible, taken as the product of (1 - coverage) over every deck above. Methane condenses coldest, so
where it forms a deck at all that deck is the TOP of the stack and nothing is above it - an ice giant
sees all of its methane. On a warm giant methane never condenses and the whole ammonia stack sits
over it, which is exactly why Jupiter and Saturn are gold rather than green.
WHY: this was `teq < 80 ? 1 : teq < 110 ? 0.6 : 0.35`, a three-way step standing in for the sentence
the comment above it already stated in words. Two things were wrong with it. It was a PROXY for a
quantity the engine did not publish - and since B95 it does, so the proxy can be replaced by the
thing itself. And it was a CLIFF, which bit the moment the decks were fixed: giving Saturn back its
ammonia deck raised its albedo and dropped its equilibrium temperature 81.1 K -> 78.1 K, crossing the
80 K rung and swinging its methane tint by two thirds, from a 3 K change. It painted Saturn grey.
MEASURED, on the bundled Sol: Jupiter #c8b59f -> #d6b699 and Saturn #b4b1a4 -> #d4b294, both warmer
and both closer to life (real Jupiter is about RGB 216,178,137). Uranus and Neptune do not move at
all, because their methane IS their top deck. Painted contrast, four giants: Jupiter 27.4, Saturn
15.2, Uranus 2.4, Neptune 1.8 - Saturn banded at a little over half Jupiter's strength, which is
what Saturn looks like, and the ice giants featureless.
BLAST: a giant with NO decks now shows its methane in full rather than at the old 0.35 floor. That is
the right answer - there is nothing there to hide it - but it is a change for hot cloudless giants.
STILL A STEP, LEFT ALONE DELIBERATELY: `methaneHue` picks between two fixed colours at `teq < 52`,
and the ice-giant `iceHue` picks between three at 60 K and 160 K. Neptune (46.6 K) and Uranus
(58.5 K) sit either side of the first. Smoothing them moves BOTH ice giants, which is an anchor
change and wants its own item rather than a ride on this one.

### RENDER-S41 AN AURORAL OVAL LIVES IN A NARROW POLAR BAND. STRENGTH MOVES IT INSIDE THAT BAND, NOT OUT OF IT
BUCKET: DOMAIN - the oval marks where the LAST CLOSED FIELD LINE comes down, so its colatitude is
set by the SHAPE of the magnetosphere: a stronger field pushes the magnetopause out and if anything
CONTRACTS the oval. Brightness may scale with strength; REACH may not. ** ID COLLISION: see the
route/flying entry above, and this id is cited from code with BOTH meanings. **
WHERE: `catalogue/PlanetDisc.svelte` - `auroraColatDeg`, `auroraOval`, `auroraTopCy`/`auroraBotCy`.
The 2D system view promotes big discs to this same component, so it is what the orrery shows too.
RULE: the ring marks where the last closed field line comes down, and that colatitude is set by the
SHAPE of the magnetosphere rather than by how bright the ring is - Jupiter's main oval sits near 16
degrees from the pole, Saturn's near 15, Earth's near 20. A stronger field pushes the magnetopause
further out and if anything CONTRACTS the oval. So brightness may scale freely with strength; REACH
may not. It is clamped to 12-28 degrees. And the ring's radius is geometry, `DISC_R * sin(colat)`,
not a free parameter.
WHY: it used to be `cy = 22 + strength * 9` with the radius growing alongside - an unbounded march
toward the equator. On the r=30 disc that put Jupiter's oval centre at 38 degrees colatitude and its
curtains at 60, two thirds of the way to the equator, and the blurred glow stroke alone was over 4
units wide on a 60-unit disc. Between them they covered about a third of the visible face and
flattened the strongest banding in the map: the owner's screenshots showed Jupiter reading PALER and
less banded than Saturn, when measurement of the texture underneath had Jupiter at 2.3x the contrast.
Now: Jupiter 19.8 degrees, Earth 17.9, Saturn 16.0, still ordered by strength.
BLAST: every body with an `aurora/*` tag, not only giants - Earth moved 34.7 -> 17.9 degrees. Nothing
in `tests/output/` moves, because the appearance model is derived at draw time and never stored.

### RENDER-S38 A GIANT'S STORM AND ITS POLAR VORTEX ARE DERIVED, NOT DECORATION
BUCKET: DOMAIN + ARCHITECTURE - domain: a long-lived anticyclone is what a strongly banded
circulation does at a shear line between two jets, a vortex forms at BOTH ends of the spin axis, and
r = a + b*cos(n*theta) draws an n-LOBED FLOWER rather than a polygon. Architecture: a look is taken
from the BODY, never from a literal in a painter.
WHERE: `planetTexture.ts` - `stormChance`, used by both projections; `planetAppearance.ts` -
`PolarVortexSpec.fillHex`/`rimHex`/`eyeHex`.
RULE: neither is a look a renderer may choose. A long-lived anticyclone is what a strongly banded
circulation does at the shear line between two jets, so its CHANCE follows `bandStrength` and a
smooth ball has none to give - `stormChance` ramps from 0 at 0.45 to 1 at 0.75. Calibrated on the
only pair anyone can check: Jupiter bands at 0.84 and has a Great Red Spot, Saturn bands at 0.38 and
has no persistent spot. It was previously a flat `rnd() > 0.35` on any giant that banded at all,
which gave Saturn a permanent dark oval.
A POLAR VORTEX BOUNDARY IS A POLYGON, AND A COSINE IS NOT ONE. It was
`baseLat + amp * cos(sides * longitude)`, and `r = a + b cos(n th)` in polar coordinates draws an
n-LOBED FLOWER: measured, its sides bow inward by 54% of the apothem and its vertex sits 1.78x an
edge. Saturn's "hexagon" was rendering as a six-petalled star and stayed that way until the owner
sent a close-up. Use `polygonRadiusAt` (exported, shared, pinned): `apothem / cos(phi)` with phi from
the nearest edge midpoint gives straight sides (bow exactly 0) and a vertex 1/cos(180/n) out - 1.1547
for a hexagon. Latitude off the pole IS the polar radius on an equirect sheet, so it applies to y
directly. It is drawn at BOTH poles: a vortex is what a rotating envelope does where the jets
converge, and that happens at each end of the spin axis - Jupiter carries a polygonal cyclone cluster
at both (Juno: eight around a central one north, five south) and Saturn's south has a cyclone with a
clear eye even though only its NORTH is hexagonal. Placement is a colatitude (13 degrees) so it sits
INSIDE the auroral oval of RENDER-S37, which is the right order.
A polar vortex takes its colours from the BODY: the interior is its own cloud colour darkened (a
cyclone clears the upper haze and you see deeper), the rim brightened. Four literal slate blues used
to be spread across TWO painters - `rgba(60,80,120,0.32)` and `rgba(210,222,245,0.6)` in PlanetDisc,
`rgba(48,64,104,0.42)`, `rgba(220,230,250,0.7)` and `rgba(205,218,242,0.42)` in the equirect - which
drew Saturn's hexagon as a grey patch on a gold planet. Same shape as the hardcoded Jovian brown
already deleted from `apparentColor`, and the same duplication: two renderers each inventing a look.
BLAST: a gold giant now gets a gold vortex and a blue one a blue vortex (Saturn #756151/#e6d2c1,
Uranus #336174/#a1d1e5). If you add a third painter, read the spec - do not pick a colour.

### TAG-24 A POLAR VORTEX IS ONE TAG PER POLE, AND THE POLES ARE NOT THE SAME PLACE
BUCKET: DOMAIN + ARCHITECTURE - domain: the two poles are NOT mirror images (Juno counted eight
cyclones north and five south), SPIN decides whether there are vortices at all and AXIAL TILT
decides how ALIKE they are. Architecture: a bare legacy value keeps the meaning it already rendered
with, and 0-means-round is why an ABSENT pole must be null.
WHERE: emitted in `SystemProcessor` (the polar-vortex block), read by `parsePolarVortexTags` in
`planetAppearance.ts`, drawn by both painters.
RULE: `feature/polar-vortex` carries `"<pole> <sides>"` or `"<pole> round"`, one tag per pole. A
count is a POLYGONAL JET; `round` is a plain cyclone with an eye; an absent pole has nothing. The
parser returns null / 0 / 4..9 for those three, and 0-means-round is why an absent pole must be null
rather than 0. A BARE COUNT (`"6"`) is every pre-split save and the obvious thing to hand-type: it
means both poles polygonal at that count, which is exactly how such a save already rendered.
WHY THE TWO POLES DIFFER, and this is the part that is easy to get wrong: they are not mirror images.
Juno counted EIGHT cyclones round a central one at Jupiter's north and FIVE at its south; Saturn has
a hexagonal jet at the north and a plain eyed cyclone at the south. Drawing one count at both makes
Saturn hexagonal at both poles, which the owner spotted on sight.
HOW IT IS ROLLED, because it is a ROLL and the physics page says so under "known fudges": SPIN
decides whether there are polar vortices at all (converging jets make them; a day too long has no
Coriolis to organise the flow) - this replaced a blind `hash01 < 0.7` that left Jupiter and Neptune
with none, which the anchors caught. AXIAL TILT decides how ALIKE the two poles are, not how likely
each is: `alike = 1 - min(1, obliquity/30)`, so a barely-tilted world gets twin poles and a strongly
tilted one gets opposites. The second pole then MATCHES the first with that probability. Getting this
wrong the other way - lowering each pole's chance independently - let Saturn lock a polygon twice on
a 37% roll. Side counts are drawn separately even when both poles lock.
ANCHORS: Jupiter (3.1 deg, alike 0.90) gets 8-gon north and 6-gon south; Saturn (26.7 deg, alike
0.11) gets 6-gon north and round south. Both match life. Do NOT tune further on Neptune, whose poles
are not characterised - it drew matching poles on a 6% roll and that is the model being honest.
BLAST: a manual tag beats the roll (`stripForReprocess` spares it and the generator only fires when
no tag is present), which is the documented GM override in `tags-guide.md`.

### SYNC-1 THE PLAYER SNAPSHOT IS BUILT FROM THE STARMAP'S COPY OF A SYSTEM, NOT THE LIVE ONE
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable and first-order: two holders of 'the same' object
must hold it BY IDENTITY, not merely equal - and A REPETITION TEST IS THE WRONG INSTRUMENT FOR A
TWO-COPY FAULT. This is PHY-1's blind spot, named by the entry itself, and the gate wanted is a
one-line identity invariant.
WHERE: `computePlayerStarmapSnapshot` (`system/utils.ts`) walks `starmapStore.systems[i].system`.
The system a GM is actually looking at lives in `systemStore`, and `src/routes/+page.svelte` copies
the second into the first on every `systemStore` emission (`systemNode.system = system`).
RULE: while a system is open those two must be THE SAME OBJECT, not merely equal. Anything that
replaces `starmapStore.systems[i].system` with its own copy silently forks the campaign in two, and
the fork that reaches players is the one nobody is looking at.
WHY IT IS NOT VISIBLE FROM THE CODE: both stores hold something that looks like the right system,
and every screen the GM can see reads the LIVE one, so a divergence is invisible on the GM side by
construction. It shows up only in what players receive.
MEASURED (inbox B108, 2026-08-27): with Sol open and the clock running, `systemStore`'s Jupiter
carried 20 tags while the starmap's carried 17, `sameObj === false`, for as long as it was watched.
Three tags - a cloud deck, its precipitation and a polar vortex - appeared and disappeared on every
snapshot sent to players as the two copies took turns. NOT ONE of Jupiter's other 221 leaf fields
differed between them, which is the tell: a physics oscillation moves numbers, a forked copy moves
only whatever the pass that forked it had already written.
THE CHECK THAT FINDS IT, and it is one line: in `starmapSnapshotForPlayers`, compare
`get(systemStore)` with the matching `map.systems[...].system` by IDENTITY. `false` is the fault.
BLAST: `system/idempotence.test.ts` cannot see any of this and is not meant to - it gates
`systemProcessor.process()`, which is idempotent here and stayed green throughout. A repetition test
is the wrong instrument for a two-copy fault; the gate wanted is the identity invariant above.

### SYNC-2 TWO PLAYER SNAPSHOT PATHS, AND ONLY ONE OF THEM SLIMS A CONSTRUCT
BUCKET: IMPLEMENTATION + ARCHITECTURE - durable: REDACTING and SLIMMING are different jobs in
different functions, and anything crossing a wire wants BOTH. Two functions named for the same
audience is what hid it. Exhibit 8 in faults-the-old-shape-allowed.md.
WHERE: `computePlayerSnapshot` and `computePlayerStarmapSnapshot`, both in `system/utils.ts`.
RULE: `computePlayerSnapshot` REDACTS (hidden nodes, secret tags, GM notes, anomaly bookkeeping)
and nothing more. Everything that makes a snapshot SMALL - dropping `scheduled_journeys` and
`draft_transit_plan`, publishing `driveBurns` and `route` in their place - lives in `slimNode`,
which only `computePlayerStarmapSnapshot` calls. **Redaction and slimming are different jobs in
different functions, and calling the first does not get you the second.**
WHY IT IS NOT VISIBLE FROM EITHER FUNCTION: both are named for the player and both return
something a player may see, so the per-system path reads as a smaller version of the whole-map
one. It is not: it is the UNSLIMMED one.
THE CONSEQUENCE, measured 2026-08-27 (inbox G51): `SYNC_SYSTEM` is built by
`computePlayerSnapshot` alone, so it publishes the dense `pathPoints` arrays that `slimNode`
exists to keep off the wire - ~245 KB per send on the bundled SciFi map, on the hottest path in
the app. `shipRoute.ts` opens by explaining why those arrays must never be broadcast; the
per-system path broadcasts them anyway.
BLAST: anything new that redacts for players must decide which of the two it is. If it crosses a
DataChannel it wants BOTH, and the slimming is not automatic.

### SYNC-3 A CONSTRUCT'S FLIGHT FIELDS LIVE ON `SYNC_FLIGHT`, AND ABSENCE THERE MEANS PARKED
BUCKET: ARCHITECTURE - SILENCE IS A POSITIVE STATEMENT, so a diff-shaped message would park every
ship it omitted; and a copy-on-write merge is load-bearing, not tidy, when the receiver holds the
very object it merges into.
WHERE: `constructs/flightState.ts` owns the message, its shape and both ends of the merge;
`slimNode` (`system/utils.ts`) strips `FLIGHT_NODE_FIELDS` from every campaign payload.
RULE: `route`, `driveBurns`, `vector_position_au`, `vector_velocity_ms` and `vector_epoch_ms` do
NOT ride the campaign. A construct the flight update does not mention has PARKED, and
`applyFlightUpdate` CLEARS those fields for it — so silence is a positive statement, not "no
change". That is why `buildFlightUpdate` must describe every non-parked ship every time rather
than only the ones that changed: a diff-shaped message here would park every ship it omitted.
WHY: those five fields changed every tick inside a multi-megabyte document, so `sendIfChanged`
could never dedupe the campaign and a ship under way re-sent ~765 KB to every viewer about twice a
second (inbox G51, and the receiving half of B94). The route was ALREADY a time-to-position
function — its knots carry `t` — so the receiver could always have computed the ship itself.
THE TRAP IF YOU ADD A SIXTH FIELD: add it to `FLIGHT_NODE_FIELDS` and to `flightFieldsOf`, or the
strip and the merge will disagree about what "absent" means and a ship will keep a stale value
forever. `flightState.spec.ts` pins the round trip.
AND THE MERGE IS COPY-ON-WRITE, WHICH IS LOAD-BEARING RATHER THAN TIDY. The 3D scene HOLDS the
very system object the receiver merges into - `displaySystem` is `starmap.systems[i].system` by
reference and `setSystem` stores it as `currentSystem` - so an in-place merge makes B94's
motion-only gate compare an object with ITSELF. `onlyFlightVectorsDiffer` then reports "nothing
moved", falls through, and does a full ~103 ms rebuild for five numbers, which is B94's storm
returning through the front door. A changed ship therefore gets a NEW node object and an
unchanged one keeps its identity; an update that changes nothing returns the SAME map.
BLAST: `visibleNodes` had to stop asking "does it carry a stamped vector" (see SYNC-4).

### SYNC-4 ONE PREDICATE FOR "THIS CONSTRUCT IS PLACED ABSOLUTELY", AND IT NEEDS A CLOCK
BUCKET: ARCHITECTURE + DOMAIN - architecture: one predicate for one question, and where a second one
is deliberate BOTH are stated. Domain: a ship keeps the route it flew after arriving, so PRESENCE
alone would leave it free-flying for ever - the window is the question.
WHERE: `isFreeFlying` in `constructs/flightState.ts`, used by `system/visibleNodes.ts`.
RULE: a construct is free-flying if it carries a stamped vector, OR its route covers the instant
being drawn. The WINDOW matters: a ship keeps the route it flew after arriving, so presence alone
would leave it free-flying forever instead of going back to being an ordinary orbiter.
WHY IT IS NOT OBVIOUS: `visibleNodes` used to ask only about the vector, which was a second answer
to the question `worldPositions` answers with "a course OR a vector". They agreed only because the
GM stamped a vector on every transiting ship. The moment that stamp stopped riding the campaign
(SYNC-3) the two diverged and a transiting ship would have gone INVISIBLE on a player view while
being drawn perfectly well — found by reading, before it shipped.
`worldPositions.ts` KEEPS its own presence-only gate on purpose: that module depends only on the
propagator and must not import transit code. Two gates, one deliberate difference, both stated.
BLAST: `getVisibleNodeIds`'s third argument is optional, so a caller with no clock keeps the old
vector-only behaviour rather than silently gaining or losing ships.

### SYNC-5 WHICH CLOCK PLACES A SHIP ON ITS ROUTE — THREE ANSWERS, AND `null` IS ONE OF THEM
BUCKET: ARCHITECTURE - three answers and null is one of them; a boolean could not express the third
case. One clock function with three readers has no way to disagree, which is the whole point.
WHERE: `routeClock()` in `holo/scene.ts`, fed by `setTransitMotion` and `setGmClock`.
RULE: a PLAYER view reads the route at ITS OWN display clock, following the GM or not. A view with
no GM clock known reads `null` - do not place from the route at all, fall back to the stamped vector.
**AMENDED BY G51 Q6, owner 2026-08-27.** This entry used to say a NON-following view read the GM's
last reported instant, preserving the ruling of 2026-08-08 that live traffic is the GM's clock to
run. The owner reversed that ruling on the finding that made it obsolete: the route's knots carry
TIME, so a player view can WORK OUT where a ship is rather than being told, and [[G49]]'s rule (the
clock is the viewer's whenever everything on screen is derivable from it) then applies on its own
terms. The old rule was made when the view could not work it out; that reason has gone.
WHY THE THIRD CASE EXISTS AND MUST NOT BE COLLAPSED: `null` is the GM'S OWN 3D view, which never
receives `SYNC_TIME`. Defaulting it to the local clock would silently change how the GM's own
ships are placed — from their stamp to a re-estimate — which is a different thing to have done and
nobody asked for it.
WHY IT REPLACED A BOOLEAN: the ship, its plume (`shipClock`) and its drawn line (`onRouteNow`) must
all be read at the SAME instant or the torch lights in the wrong place — the bug the `shipClock`
comment already describes. One clock function, three readers, no way to disagree.
THE POLICY IT NOW ENCODES: a scrubbing player sees a ship WHERE IT WOULD BE AT THEIR OWN TIME -
not stale, and not the GM's instant. Still zero bytes, because the viewer computes it. A preset that
FOLLOWS the GM is unaffected, its clock already being the GM's.
THE ONE ROUGH EDGE, and it is worth knowing before someone reports it: scrubbing PAST the end of a
ship's plan leaves `routeStateAt` null with no stamp to fall back on, so the ship draws at the orbit
stored on its node - which for a ship in flight is the one it DEPARTED from. The arrival re-parenting
is a GM event a player cannot derive, so this is a genuine limit rather than an oversight; clamping
to the plan's end would be the fix if it is ever judged worth one.
THE POLICY IT ENCODES, and it is the owner's: a scrubbing player sees transit traffic at the GM's
reported instant, not at their own (2026-08-08). G51 keeps that rule and makes it cost zero bytes
by COMPUTING the stamp instead of transmitting it. Changing it is a product decision (G51 Q6),
not a refactor.

### RENDER-S40 AN EXTENT MUST INCLUDE THE EXTENT OF ITS MEMBERS, NOT JUST THEIR DISTANCES
WHERE: the `rMax` loop in `holo/scene.ts` (`setSystemBuild`), and `physicalRadiusAu` in
`rendering/scaleLaw.ts`, which both it and the `bodies[]` build now share.
RULE: `rMax` is the largest of `|position| + that node's own TRUE radius in AU`. It used to be the
largest `|position|` alone - and a star sits at the CENTRE, so its position magnitude is zero and it
counted for nothing at all.
WHY IT MATTERS BEYOND THE SCREENSHOT THAT FOUND IT (inbox A78): `rMax` is the framing normaliser for
the whole scene. `compressRadius` maps it to `GRID_RADIUS`, `trueScaleFactor` is `gridRadius / rMax`,
and the whole-system shot frames `GRID_RADIUS`. So a lone red supergiant fell through to the 1 AU
fallback while its own radius is 4.19 AU, and drew at ~50 scene units inside a frame of 12 - an
unbroken orange field with no disc and no limb. Everything downstream was solving correctly for a
number that described the wrong system.
TRUE RADIUS, NEVER THE RENDERED ONE, and this is the part that is easy to get backwards: the drawn
size depends on the `bodySize` dial AND on `trueScaleFactor`, which is derived FROM `rMax`. Feeding a
rendered size back in would close a loop. The extent is a fact about the DATA and is dial-independent
by construction.
THE FALLBACK IS KEPT DELIBERATELY. `if (rMax <= 0) rMax = 1` is all but unreachable now, but a system
with no drawable nodes still reaches it and `compressRadius` divides by `rMax` with no guard of its
own. One line against a division by zero.
MEASURED, so nobody re-derives it: across the two bundled starmaps this moves 72 of 74 planeted
systems by a MEDIAN of 0.016% and a worst of 0.309% (GJ 674, a red dwarf whose planet sits at 0.03 AU
so its own radius is a real fraction of its orbit). Sol moves by 2e-7. **The six BARE single-star
systems change completely and on purpose** - Ross 154 goes from the 1 AU fallback to 0.00093 AU -
because those are the case this rule exists for. All of it is at the TRUE-scale end of the dial only;
at the readable default a star still draws `STAR_RADIUS`.
BLAST: `physicalRadiusAu` replaced an inline copy of the same expression in the `bodies[]` build. A
belt carries `radiusInnerKm`/`radiusOuterKm` and no `radiusKm`, so it takes the 3000 km default rather
than its true outer edge - see the A78 row for the separate finding that Sol's Kuiper Belt therefore
draws 21% outside the grid. That is NOT fixed here and wants its own decision.
### RENDER-S41 ONE KIND-BLIND SPAN MAP DECIDES READABLE SIZE, AND ITS MONOTONICITY IS THE ORDERING
WHERE: `readableSpanScene` in `rendering/scaleLaw.ts`. `readableBodyRadius`, `readableShipLength`
and the star branch of `starRadiusScene` are all thin wrappers over it now.
RULE: readable size is a function of PHYSICAL SPAN IN METRES and nothing else - a body's diameter,
a construct's long axis, on one axis. What an object IS never enters the law. So a 940 km station
and a 940 km rock render identically, which is the owner's "you could construct a death star"
decision expressed as arithmetic instead of an exception.
WHY R9 IS NOW STRUCTURAL RATHER THAN TUNED, and this is the part worth keeping: the true-scale term
is exactly PROPORTIONAL to physical span, this readable term is MONOTONE in physical span, and
`dialBlend` is a GEOMETRIC blend of the two. A product of two monotone positive functions is
monotone, so "a larger thing never renders smaller" holds at EVERY dial stop by construction. Break
monotonicity of the span map and you break R9 everywhere at once - that is the invariant to protect.
THE SHAPE: piecewise-linear in log10(metres), continuous at the anchor. Above 2000 km across the
slope is 0.2/decade, which IS the pre-P4 body curve - kept deliberately, so every body 1000 km in
radius or larger renders BIT-IDENTICALLY to before (Luna, Earth, Jupiter and every giant do not
move). Below the anchor it shallows to 0.044/decade, because the old law was FLAT there and
flatness is what made ordering impossible: a 22 km hull cannot be both smaller than a 2000 km moon
and larger than a 10 km moonlet if the two moons render the same size.
WHAT DID MOVE, so nobody reports it as a regression: bodies under 1000 km radius shrink (a 100 km
moon 0.28 -> 0.236 span), every construct shrinks a lot at the readable end (a 46 m corvette
0.226 -> 0.076), and STARS are on the map now instead of a flat `STAR_RADIUS` - Sol 1.0 -> 0.849,
a red dwarf 1.0 -> 0.68, a supergiant 1.0 -> 1.44. Before this, a red dwarf and a red supergiant
were the same size on screen.
TWO THINGS DELIBERATELY LEFT ALONE. The SATELLITE CAP (`min(full, 0.1)` for a non-system-level
body) survives: R9 is about KIND, the cap is about HIERARCHY, and it is a readability device nobody
has objected to. It does mean a capped Luna reads smaller than a system-level 100 km asteroid -
PRE-EXISTING, unchanged, and recorded rather than silently fixed. And `bodyRadiusScene` floors the
RADIUS at `NUMERICAL_FLOOR` while callers double it, so a body bottoms out at 2e-10 span against a
construct's 1e-10; no test reaches it, and changing it would move S2b's shipped acceptance.
BLAST: `STAR_RADIUS` is still exported and still 0.5, but NOTHING IN THE LAW READS IT. It is kept
because `holo/scene.ts` and `/scale-reference` name it and because it is the number every pre-P4
saved look was built around.

### RENDER-S42 THE CONSTRUCT DIAL IS AN OFFSET, AND R9 IS JUDGED AT ZERO
WHERE: `ScaleContext.constructOffset` and `constructDial` in `rendering/scaleLaw.ts`, read only by
`shipLengthScene`; `setConstructOffset` on the holo controller.
RULE: constructs draw at `clamp(bodySize + constructOffset, 0, 1)`. Bodies and stars NEVER see the
offset. It is an OFFSET rather than a second absolute dial for one reason: zero is then today's
look exactly, so no saved preset moves until a GM asks it to.
THE INVARIANT THAT IS EASY TO GET WRONG: **R9 is asserted at offset 0 and nowhere else.** Ordering
is a property of the LAW; sliding constructs apart is a departure the user chooses and can see, and
the design is explicit that a visible choice is not the engine lying. `/scale-reference` therefore
computes its violation count at offset 0 however the slider is set - if you ever make the verdict
follow the slider, the page will start reporting the user's own preference as a fault.
WHY THE ORDER S2-THEN-S2c MATTERED: a labelled departure from truth only means anything once truth
exists underneath it. With the overlapping bands still in place a GM sliding constructs apart could
not tell whether they were correcting a fault or expressing a preference.

### RENDER-S43 A PIXEL FLOOR IS NOT THE SCALE LAW, AND NO DIAL CAN CORRECT ONE
WHERE: `rendering/pixelFloor.ts` (the whole file), read by `holo/scene.ts` at two call sites.
RULE: the scale law decides size in SCENE units; the pixel floors clamp the result in SCREEN units
UNDERNEATH it. A dial is a multiplier and a floor is a clamp beneath it, so **no dial position
corrects a floor** - which is not a fine distinction: the owner went looking for the P4/S2c construct
dial after noticing constructs read over-large until you zoom in, and the dial would not have fixed
it, because the fault was here. Two controls over apparently the same thing, one of which does not
address the complaint.
AND THE FLOORS ARE ALL ON ONE AXIS NOW - EVERY ONE IS A SPAN. A body used to be floored by RADIUS
and a construct by LENGTH, declared 170 lines apart in one file, and nothing said so. Compared
naively that reads as a ship floored six times a planet (14 px against 2.2); the honest comparison,
on one axis, is three (14 against a planet's 4.4 px of DIAMETER). Same fault shape as A33/B27/B28 -
a quantity correct for its own purpose, published against a neighbour measured differently.
`MIN_SPAN_PX` is the table; `bodyMinRadiusPx` converts at the one call site that measures radii.
**`floorScale` takes both arguments on WHICHEVER axis the caller measures on** and does not know
which - passing a span where a radius belongs silently doubles the enlargement cap below.
THE `1e-9` INSIDE `floorScale` IS A CAP ON ENLARGEMENT, NOT A DIVIDE-BY-ZERO GUARD, and this was
learned by extracting it and briefly getting it wrong. Without it a thing measuring 2e-10 px is
scaled by 1.6e10 to meet a 3.2 px floor, and a body sitting on `NUMERICAL_FLOOR` is blown up into a
visible disc. It never fires in practice and fires on exactly the inputs a sweep test uses, which is
how the equivalence spec caught the axis mistake in one run. Do not tidy it away.
THE VALUES, and why a construct is where it is: a focused ship floors at a PLANET span and an idle
one at a MOON's (owner, 2026-08-27: *"2px planet 14px ship seems silly - maybe pin at 2px/1px for
constructs\"*), so a construct joins the marker hierarchy rather than sitting above it. A FRAMED ship
has no floor at all, deliberately: a screen-size floor pins the hull to a constant number of pixels,
so while it is active the camera cannot change the apparent size - the "wrestles the view" fault.
CHECKED BEFORE LOWERING, both of the obvious objections: CLICKING is unaffected (the tap assist picks
the nearest clickable body within 14 px on a raycast miss, and its own comment says it exists for
construct icons already drawn far below that); LABELS are unaffected (`setLabelSize` is a fixed px
font with a global toggle, gated on nothing). The tap radius and the old floor were both 14, but they
are independent literals with no shared constant and the floor gave an unrelated reason for its own
value, so the coincidence is unexplained rather than causal.
MEASURED, so the next tuner does not have to guess: across the 26 bundled constructs carrying
`dimensionsM` the MEDIAN aspect ratio is 1.6, which puts a hull at ~0.8x the lit area of a disc of
the same span. The worry that a hull needs a bigger floor than a planet to read at all is therefore
much weaker than it sounds. **Nobody has yet LOOKED at a 4.4 px hull**; if it does not read, raise
`constructFocused` alone.
BLAST: `pixelFloor.spec.ts` pins the BODY clamp bit-for-bit against the old closure arithmetic - the
extraction had to be behaviour-identical there - while asserting the construct floors as the thing
that deliberately moved.

### DATA-R32 A SAVE CARRIES WHAT THE GM MADE, NEVER WHAT THE APP SHIPS
BUCKET: ARCHITECTURE (file format) - a file must be able to describe itself to a reader who does not
have this repo. Serialising the app's own library as though the GM authored it is a CORRECTNESS bug,
not a size one.
WHERE: `io/shippedDefaults.ts` (`canonicalJson`, `sameAsShipped`, `shippedDelta` - the one test for
"did we ship this?"), `io/saveRegistries.ts` (`registriesForStarmap`, what a save carries beside the
campaign, called by BOTH export paths), `constructs/coi.ts` (`coiForStarmap`),
`physics/reasonsToVisit.ts` (`reasonsConfigForStarmap`), `temporal/defaults.ts`
(`temporalForExport`, `applyTemporalRegistryConfig`), `system/importFixup.ts`
(`stripStarmapForExport` applies the temporal strip so neither save path can forget it). Gated by
`io/saveShape.spec.ts` against `tests/fixtures/b112-pre-delta-starmap.json`.
RULE: an entry identical to what this build ships is NOT the GM's and does not go in the file; an
entry that is new, or that DIFFERS in any way, is written in full. An empty container is not a
statement - omit the key and let absence mean absence. The load path already merges the shipped set
back in (`ensureTemporalState`, `mergeStarmapCoIs`, `applyStarmapReasonsConfig` all fold into an
already-seeded store), which is what makes this a SERIALISATION change and not a data-model one.
APPLY IT FROM DAY ONE to the registries that do not exist yet - gases, liquids, fuels, engines,
reactions, atmosphere mixes (hub R-11). Getting it right at the start costs nothing; retrofitting it
means every consumer needs a baseline list of this repo's static files.
WHY: [[B112]], found by the Creator Hub 2026-08-28 while deriving facets from real saves. Every real
starmap carried the four shipped calendars, the nine shipped tag categories and the enabled-state of
all of them, so a facet counting CUSTOM calendars fired on every map ever made. Nothing reading a
save could tell "this campaign uses a custom reckoning" from "this campaign was saved by Star System
Explorer". NOT a size item and the hub measured it so nobody re-argues: shipped defaults are under 4%
of a 327 KB save, while 45% is the pretty-printing that buys the hand-editable, diffable file
`io/bundle.ts` deliberately set out to produce. Never sell this as a size win; it is not one.
THREE THINGS THAT ARE NOT OBVIOUS, each measured rather than reasoned:
 1. THE BASELINE IS "WHAT AN UNTOUCHED APP WOULD SERIALISE", NOT THE DEFAULTS CONSTANT. Three of the
    nine shipped CoI categories fail a naive deep-equal against their own definitions - the store
    drops `single: false` and re-orders keys inside a tag on the way through. Comparing against
    `DEFAULT_COI_CATEGORIES` would have marked those three as GM-authored and written them to every
    save, leaving the fix two-thirds effective and silently so. `pristineTagCategories()` runs the
    defaults through the SAME pipeline the live store came through. It is deliberately NOT the live
    store: `loadCategories` reads localStorage first, so on a GM's machine the store starts from
    THEIR edits and every edit would be its own baseline.
 2. COMPARE VALUES, NOT TEXT. The plain .json save is the file "GMs hand-edit, diff and swap art in",
    so a save that has been through an editor or a formatter is an ORDINARY input and its keys may
    be in any order. Compared as text, a shipped calendar with reordered keys is a calendar the GM
    wrote, and the app writes its whole library back on the next save.
 3. A DELTA CANNOT KNOW WHAT AN OLDER BUILD SHIPPED. Re-saving a pre-B112 file may carry forward a
    switch nobody moved, because this build ships `intrigue` disabled and the old file has it on.
    That errs towards KEEPING the GM's data rather than dropping it, which is the right way to be
    wrong, and it affects only the first re-save of an old file.
THE CONSCIOUS COST, stated because it is the real trade: an unmodified shipped entry is no longer in
the file, so if a later version CHANGES one, campaigns follow the new definition, and if a later
version REMOVES one, a campaign using it unmodified loses it (`resolveActiveCalendarKey` already
falls back rather than dangling). Same bargain `unitPrefs` takes in DATA-R20 - sparse, validated on
read, defaults filled in - and the case that matters, an entry the GM EDITED, is written in full.
BLAST: `BUNDLE_FORMAT` IS DELIBERATELY NOT BUMPED, and the reasoning is the point. The contract says
bump on a breaking LAYOUT change, and instructs a reader meeting a higher number to REFUSE. This
changes no layout: same keys, same shapes, fewer entries, and a format-1 parser reads a delta file
correctly - the hub's own baseline subtraction still yields the right answer, it simply becomes a
no-op it can delete at leisure. Bumping would strand every new bundle against a hub pinned at 1 for
no reader benefit. A plain .json carries no `bundleFormat` at all (only `packBundle` stamps it), so
a reader wanting to know whether a JSON save is delta-shaped keys on `appVersion` - a one-time
constant, unlike a list of calendar names that must track this repo forever. **THAT LAST SENTENCE IS
NOW ANSWERED BY DATA-R41:** the list a reader would otherwise have to track is PUBLISHED, generated
and pinned, at `/shipped-content.json`.

### DATA-R31 ONE MODULE DECIDES WHETHER A NODE WEARS CONSTRUCT CHROME
BUCKET: ARCHITECTURE - a convention that will exist at 150+ sites gets ONE predicate BEFORE the
first divergent copy, not after the fifth (the G43 lesson, five rival L-point conventions).
WHERE: `src/lib/constructs/chrome.ts` (`showsAsConstruct`, `isArtificial`); the flags
`constructChrome` / `artificial` on `CelestialBody` (types.ts, beside `kind`).
RULE: the two flags are ORTHOGONAL and neither may be inferred from the other: `constructChrome`
governs the VIEW (present as a place - glyph, dock, construct lists), `artificial` governs the
PHYSICS chain (composition DECLARED, never derived). New view code calls `showsAsConstruct()`;
never test `kind === 'construct'` or the raw flags in new code. Existing sites migrate AS TOUCHED,
deliberately - a chrome site not yet migrated shows a hybrid as a sphere in a body list, which is
visibly wrong and gets fixed; re-pointing all 154 in one sweep is the risky move.
WHY: G53's hybrid (mega-constructs, later asteroids-as-places) is `kind: 'body'` so the 209 physics
gates work unedited; the chrome is what gets taught. An asteroid-as-place is natural AND wants
chrome, which is why one flag cannot serve both facts - conflating them was a real error in an
earlier design draft.
BLAST: any new `kind === 'construct'` test in view code forks the convention. Phase 5 (the kind
flip) relies on every site touched between now and then having migrated.

### UI-B2 MEGA PLACEMENT: HARD GREYS ON RELEVANCE, STEER EXPLAINS AND CANNOT REFUSE
BUCKET: ARCHITECTURE (product contract) - the owner's own correction to a draft that misapplied
steer-do-not-stop: not offering a NONSENSE option is not refusing a creative choice.
WHERE: `constructs/megaPlacement.ts` (`megaHardCheck` / `megaSteerNotes`); `requires` on pack mega
templates and registry records (`constructs/megaTypes.ts`); clause interfaces in types.ts.
RULE: the test for which side a clause goes: does the placement have a HOST FEATURE the object
attaches to or depends on - a surface, a star to circle, a real geostationary? Feature ABSENT =
relevance = `hard` = greyed, final, with a sentence naming the host. Feature present but the
numbers are bad = plausibility = `steer` = a tag plus a sentence with the numbers in it, and the
placement proceeds. `megaSteerNotes` returns notes; its type cannot say no. `inHabitableZone` is
ALWAYS steer - the evaluator DEMOTES it if a pack promotes it to hard, because the goldilocks zone
is a recommendation and no pack file may turn it into a wall. An unknown clause PASSES with a
warning: greying on a rule this build cannot state refuses for a reason nobody can read.
WHY: "i cant have a space elevator as an option in deep space - only relevant on a planet. You cant
put a death star on a planet. That simple." (owner, 2026-08-28) - versus the standing rule that a
physics criterion tags and explains and never refuses an authored choice. Both are true; the split
is where they meet.
BLAST: adding a placement rule as a modal branch instead of a `requires` clause; putting any
numbers-are-bad test in `hard`; any code path that blocks creation off the back of a steer note.
AMENDED (3.1.1 fix batch): THE RECORD HAS TWO HALVES AND BOTH SURFACES APPLY BOTH. `requires` is
the HOST half; `allowedPlacements` on the registry record is the PLACEMENT half (an elevator is
Surface or nothing). The create dialog applied both and the EDIT surface (`ConstructGeneralTab`, the
Orbit tab) applied neither, so a standing elevator was offered L1-L5, every orbit band and every
host - PHY-42 is what that cost. Both surfaces now ask `megaPlacement.filterMegaPlacements` /
`megaPlacementAllowed` / `megaIsSurfaceOnly`, and the Orbit tab greys hosts through `megaHardCheck`.
The function folds the two surfaces' vocabularies onto the record's words ('Medium Orbit' is 'Mid
Orbit'; 'Inner System', 'A - B' and 'Outer System' are 'AU Distance'); the spellings themselves are
NOT unified. Gated at the DOM by `ConstructGeneralTab.spec.ts`.
CORRECTION (2026-11, RENDER-S62): the orbit-band spellings ARE unified now - one word each, from
`constructs/placements.ts`, with 'Medium Orbit' the survivor and an old save's 'Mid Orbit' read
through `canonicalPlacement`. The star-distance fold ('Inner System', 'A - B', 'Outer System'
onto 'AU Distance') is unchanged and still lives in `megaPlacementWord`.
BLAST: A HANDLER MUST READ THE PICK, NEVER A `$:` MIRROR OF IT. The Orbit tab read
`selectedLagrangePoint` (a reactive statement) inside the select's change handler, where it still
described the PREVIOUS pick: every L-point choice, for ANY construct, was applied one pick late and
under the wrong label. A `$:` value is one flush behind inside an event handler.

### RENDER-S44 A MEGA IS CENTRED ON ITS HOST, AND ITS DRAWN RADIUS IS ITS OWN ORBIT
BUCKET: ARCHITECTURE - a structure that SURROUNDS its host is positioned and sized differently from
one that orbits it, and getting that wrong draws a ringworld as a lump beside its star.
WHERE: `holo/scene.ts` - `attachMegaVolume` (sets `megaCentred`), the `megaCentred` branches in
`updateConstructs`; `constructs/megaGeometry.ts`.
RULE: a sphere-section mega (ring, torus, shell, swarm) is drawn AT ITS HOST'S POSITION, and its
drawn radius is `b.mesh.position.distanceTo(hostV.mesh.position)` - the distance between its own
projected position and its host's, which IS its orbit's drawn radius. Take it from there rather
than re-projecting `a_AU`: the ring and its own orbit line then cannot disagree at any compression
or dial position, because there is only one projection. Geometry is built at radius 0.5, so the
scale is twice that distance.
WHY: the first cut drew the geometry at the NODE's position (as every construct is drawn) and sized
it by `shipLenScene`, which put a Dyson sphere out at 14 AU as a purple ball beside Sol instead of
around it. The centring was identified while measuring phase 2's extent question and not carried
into phase 3 - the two halves of one fact, landed a version apart.
BLAST: a TETHER is the opposite case and must NOT be centred - it is stood up on its anchor by
`updateSurfaceConstructs` and is exempt from the surface-construct model suppression, because a
beanstalk's whole point is that it leaves the ground.
CORRECTION (2026-11, RENDER-S61): this entry used to end "inclined orbits are NOT yet oriented: a
ring lies in the ground plane whatever its inclination". They are now - the structure's axis is its
orbit normal - and a control authors the tilt. See RENDER-S61.

### RENDER-S45 `bodyById` IS EMPTY WHILE THE BODIES ARE BEING BUILT
BUCKET: IMPLEMENTATION - a lookup map rebuilt AFTER the loop that fills it answers every question
asked during that loop with `undefined`, silently and plausibly.
WHERE: `holo/scene.ts` `setSystemBuild` - `bodyById = new Map(bodies.map(...))` runs after the node
loop; `nodesById` by contrast is built BEFORE it and is safe.
RULE: inside the build loop, ask `nodesById` (nodes) or call the scale law directly. Never ask
`bodyById` for a peer's visual - the map you get is the previous build's, cleared to empty.
WHY: the space elevator asked `bodyById` for its host's `radiusScene` to place geostationary and
always got `undefined`, so every tether was built against a host radius of ZERO - a zero-length
ribbon at the planet's centre. It looked like a missing feature rather than a lookup that was
merely early, which is what makes this worth an entry.
BLAST: anything new in the attach loop that needs a peer's RENDERED size. The host's own radius is
available as `bodyRadiusScene(node, systemLevel)`, which is the same answer its visual will get a
moment later.
CORRECTION (2026-08-30): "ask `nodesById`" holds only for code textually INSIDE the build - the
map is a LOCAL of setSystem, not module state. A helper function defined beside the loop cannot
see it at all, and following this entry's advice from one was the drawn-as-a-blob fault
(RENDER-S46): thread what a helper needs as a PARAMETER.

### PHY-36 A STAR'S LIGHT IS DIMMED IN ONE PLACE, FROM AUTHORED DATA, TIME-FREE
BUCKET: ARCHITECTURE (the transmission convention) + DOMAIN (the band time-share result).
WHERE: `physics/starlightOcclusion.ts` (the ONE place who-shades-whom is computed);
`physics/luminosity.ts` `receivedLuminosityWatts` (the received form, derived from the intrinsic
primitive); wired in `physics/temperature.ts` (both equilibrium functions and
`deriveStarlightDimming`, which stamps `body.starlightDimming` for the trace). Gated by
`starlightOcclusion.spec.ts` (absolute 233 K anchor per PHY-34, seen red first).
RULE: anything asking "how much light lands HERE" multiplies the intrinsic luminosity by
`starlightTransmission`, never its own factor - B110's fork warning, now with the received side
built. The factor derives FRESH each pass from authored data alone (megaType + the instance's real
orbit + registry defaults), never accumulated, so no pass ordering exists to get wrong. The three
§6 rules: an occluder never dims itself; radially inside is undimmed; outside is dimmed by the
fraction - isotropically for a shell/whole-sky swarm (longitude coverage time-averages because the
strip orbits), but a BAND dims only what aligns with its plane. The alignment test is TIME-FREE to
match the a_AU distance convention: an orbit inclined i to a band reaching latitude +/-w is
shadowed for (2/pi)*asin(sin w / sin i) of its period (1 when i <= w), and the temperature RANGE
takes the envelope - aphelion in deepest shadow, perihelion in clearest sky, each end running its
own inside/outside test so an eccentric orbit dipping inside a ring is honestly undimmed there. A
moon's plane is its PLANET's heliocentric edge (the GEN-4 lesson applied to inclination). The
occluder's radius is its ORBIT, not its param seed (RENDER-S44's argument carried into physics).
WHY: a solid ringworld at 1 AU honestly BLACKS OUT a coplanar world beyond it - transmission 0,
equilibrium 0 K - and a 30-degree-inclined one loses under 1%: direction is most of the story, and
an instantaneous-position test would have made temperatures tick with the clock while the orbits
did not (PHY-11's non-settling fault, pre-empted).
BLAST: `deriveStarlightDimming` COMMITS OR DELETES - a removed structure must take its shadow with
it or idempotence catches the ghost. megaPreview says "shadows worlds in its own plane" for bands
because "dims the star 100%" would be the A33/B27 lie.
CORRECTION (same day): the zones gap this entry originally named is PAID - `zones.ts` runs every
line through `occludedZoneDistance` (solve clear; while the edge lands beyond an occluder,
re-solve with its light removed; if the re-solve falls back inside it, the flux jump at its radius
IS the edge - beyond a solid ringworld, in-plane, there is no more zone).
SECOND CORRECTION (2026-08-31, found by the owner's own question): a BAND counts toward zones by
its ALIGNED SHARE against the reference plane, not always in full - the first correction's "bands
included, full fraction" was true only of an UNTILTED band (which IS the plane, share 1, zones end
at it). A ring tilted 30 degrees crosses the plane at two longitudes (share <1%), so the zones
shrink by a whisker exactly as a coplanar world's temperature does; treating it as flat would have
collapsed the drawn HZ while the worlds stayed warm - the two halves of one fact disagreeing.
Isotropic occluders still apply in full regardless of tilt.
Companion flux stays undimmed through the solver. A swarm inside the kill zone is honestly a
radiation shield (both hazard halves are linear in L, so the radius scales as sqrt f).
ADDENDUM (2026-11, PHY-46): the received form now takes a SECOND factor - a mirror's gain - and
"multiplies by `starlightTransmission`, never its own factor" extends to it: the gain comes from
`starlightBoost` in the same module and from nowhere else.

### TAG-25 THE DISCLOSURE LADDER HAS THREE RUNGS AND EXACTLY ONE WRITER
BUCKET: ARCHITECTURE - durable: a redaction that REPLACES rather than removes must build its
replacement from a CONSTANT, never by copying and blanking. The three rung names are this code's.
WHERE: `tags/tagLifecycle.ts` - `tagDisclosure`, `anonymousTag`, `ANONYMOUS_TAG_KEY`,
`redactTagsForPlayers`; the neutral presentation in `tags/tagPresentation.ts` (`unknown` namespace);
the always-match branch in `tags/mapHighlights.markersFor`. Gate: `tags/tagDisclosure.spec.ts`.
RULE: `Tag.disclosure` is `hidden` | `anonymous` | `open`, absent means `open`, and `secret: true` is
the LEGACY spelling of `hidden`. Read either ONLY through `tagDisclosure()` - two spellings of one
idea is the duplication fault, and one reader is what stops them becoming two answers. The
`anonymous` rung is computed inside `redactTagsForPlayers` and NOWHERE ELSE (TAG-9): it replaces the
tag with `anonymousTag()`, a constant, so a field added to `Tag` later cannot leak through a
blanking function that forgot it. Several anonymous tags on one node collapse to ONE - a COUNT is
information the GM did not choose to disclose.
WHY: G54. Redaction was binary - a player saw a tag or had no idea it existed - and the ask needed
"something is here and I am not telling you what". The three leaks a naive implementation has are
the ones worth naming: the tag's VALUE (copied through with the key blanked), its CATEGORY COLOUR (a
placeholder in Faction purple among neutral pills says which category it came from without ever
naming it), and its MONOGRAM (`monogramOf('Undisclosed')` is "UN", which reads as an abbreviation of
something and invites a guess).
BLAST: THE PLACEHOLDER MATCHES NO HIGHLIGHT SELECTION, and a selection-only marker rule therefore
deletes exactly the presence the rung exists to preserve - `markersFor` gives it an always-match
branch, which can only ever fire on redacted data because nothing else emits that key. It still
respects the empty-selection early return: with no highlights at all the surface draws no badges,
and this must not be the one thing that puts one back.
BLAST: `TagDef.secretDefault` is DECLARED AND NEVER READ (`tags/tagCategories.ts`) - "new instances
start redacted" is a comment, not a behaviour. Do not add a `disclosureDefault` beside it until
something consumes one; a second unconsumed field is a second thing that looks implemented.

### TAG-26 A RULE TAG IS THE PASS'S BY NAMESPACE OR BY RULE ID, AND WHAT IS NEITHER IS NOT DELETED
BUCKET: ARCHITECTURE + IMPLEMENTATION - durable: a pass may clear only what it can prove it wrote,
and "this looks like mine" is not proof when the same data arrives from somebody else. The reason
it cannot be proved is this code's: a save carries no tagging rules.
WHERE: `tagLifecycle.stripRuleTags` (the strip), `reasonsToVisit.ruleStripScope` (what the pass
holds), `reasonsToVisit.strandedRuleTags` / `removeStrandedRuleTags` (what is left, and the GM's
removal of it); surfaced in `BodyTagsTab.svelte` ("Left behind") and `TagCategoryEditor.svelte`.
RULE: the rules pass clears a rule-seeded tag (`source: 'rule:<id>'`) when its key sits under a
category that exists, OR when it names a rule the pass holds - wherever that key sits. A rule tag
that is NEITHER is spared by every pass and removed only by a GM's explicit act. "Stranded" is
defined as whatever a rule seeded that the strip leaves standing, so the two cannot drift.
WHY: a GM's report, 2026-10-23, and two faults in one sentence ("how do I REMOVE tags that are
seeded from rules no longer in the pack?"). (1) THE NAMESPACE TEST ALONE PILED TAGS UP: a category
file whose `id` was renamed by hand kept rules writing `old/...` from a category called `new`;
nothing owned `old/`, so the pass never cleared what it pushed again - one more copy on EVERY
pass, a duplicated key, which is one origin of A104. (2) THE LEFTOVERS CANNOT BE DELETED
AUTOMATICALLY: a save carries no tagging rules and no world-only category
(`saveRegistries.registriesForStarmap` writes the old CoI shape and the switches;
`categoriesForStarmap` / `mergeStarmapCategories` have no callers), so ANOTHER GM'S RULE TAGS LOOK
EXACTLY LIKE THE OPENER'S OWN LEFTOVERS. A pass that dropped them would strip an author's tagging
from every shared map on load.
BLAST: "tidying" `stripRuleTags` into delete-everything-a-rule-seeded empties shared maps -
`reasonsToVisit.spec.ts` ("a pass does not delete it") goes red. Revisit only when rules travel
with a save. `importCategory` now re-homes a file into the namespace its `id` names
(`rehomeCategory`), so the pile-up needs an older store or a hand-built one to occur at all; the
rule-id clear is what repairs those. A copied category gets NEW rule ids (`asCategoryCopy`), or
its tags and the original's would be one rule's to this strip. A104's per-group dedupe stays: the
tab is a reader and old maps still carry the copies.

### RENDER-S46 THE GREEN BUILD DOES NOT TYPECHECK - A FREE VARIABLE SHIPS AS A RUNTIME THROW
BUCKET: PLATFORM (vite/esbuild strips types without checking them) + IMPLEMENTATION (the fault).
WHERE: `holo/scene.ts` `attachMegaVolume` - the drawn-as-a-blob fault, diagnosed by the owner's
console line 2026-08-30 and fixed the same hour: it read `nodesById`, a LOCAL of setSystem's build,
from a sibling scope. At runtime that is a free variable, so EVERY mega attach threw
ReferenceError, the try/catch ate it, and every mega fell back to the textured ellipsoid on every
path (setSystem, setCompression, setBodySize) - GM holo and player view alike.
RULE: `npm run build` green means the BUNDLE built, not that the TypeScript is sound - esbuild
does not typecheck, and svelte-check is not in the gate set (it carries ~1300 legacy errors, which
is why). So a scope mistake in canvas-adjacent code has NO gate at all: E7 keeps the attach out of
headless tests, and the build cannot see it. When a fault lands in that shadow, `npx svelte-check
--threshold error` FILTERED TO THE TOUCHED FILE is the cheap detector - it named this fault in one
line (`Cannot find name 'nodesById'`), observed red before the fix and green after.
WHY: three sessions believed the attach was verified because the BUILDER was (headless geometry
gates, dynamic-import bundle checks) - but the builder was never reached: the throw was one line
above it. The one-shot fallback warn (RENDER-S7) is what converted a screenshot into this
diagnosis; keep that pattern on every render-or-not decision path.
BLAST: any helper beside a build loop that quietly reads the loop's locals; any belief that a
green build cleared a TS error. The fix pattern is RENDER-S45's correction: thread the dependency
as a parameter.

### PHY-37 WHAT A WORLD RECEIVES AND WHAT AN OBSERVER MEASURES ARE TWO QUESTIONS OVER ONE GEOMETRY
BUCKET: DOMAIN + ARCHITECTURE - domain: grey attenuation cuts FLUX without touching COLOUR, so a
Dyson swarm makes a star FAINT and never RED, and the absorption lines are the tell that never
lies. Architecture: two consumers of one occluder list, and the difference is the band test.
WHERE: `physics/observedStar.ts` (the observer's side); `physics/starlightOcclusion.ts` (the
world's side, PHY-36) which it CONSUMES rather than re-walks; the colour reaches both starmaps
through `starmap/systemStars.visualStarOf`; the tags are emitted in the SystemProcessor star pass.
Gates: `observedStar.spec.ts`, `starmap/observedStarGlyph.spec.ts`.
RULE: `starOccluders` is the ONE place that decides who shades whom - a second walk keyed on
`megaType` is the duplication that ends with two answers. What differs is the geometry, and only
the geometry: a world is dimmed for the SHARE OF ITS ORBIT it spends inside a band
(`bandAlignmentShare`, a time average for a power balance); an observer on a fixed bearing either
is or is not inside it (`bandCoversBearing`, one dot product against the plane normal). DO NOT
CONFUSE THE TWO - they take the same arguments and answer different questions. The observer's side
also drops rule 2 (nothing radially inside is undimmed): an observer outside the system is outside
every occluder by definition.
RULE: OUT-OF-BAND RE-EMISSION IS A SCALAR PLUS A TEMPERATURE, NEVER A WIDENED GRID. The shared grid
is 280-1400 nm (photochemistry, not vision); a shell at 1 AU re-radiates at 394 K peaking at 7,351
nm, 5.25x outside it. Reaching that would be tens of thousands of samples per spectrum per body per
pass for one feature. `wienPeakNm` gives the peak from the temperature and nothing is sampled where
nothing else in the engine looks.
RULE: THE MAP COLOUR IS SCALED, NOT RECOMPUTED. `getPlanetColor` stays the one authority on what
colour a star is; `observedStarHex` applies a per-channel LINEAR gain derived spectrally. A gain of
(1,1,1) returns the input byte-identical, which is what makes "nothing in the way changes nothing"
true by construction. A second spectral colour derivation would have moved every star on every map
the day this shipped.
WHY: G54. The design's own illustrative figure was CHECKED rather than copied and is wrong - it says
a 1 AU shell sits near 150 K peaking at 19,000 nm; Stefan-Boltzmann from this engine's constants
gives 394.208 K and 7,351 nm (150 K is a shell about seven times further out). The conclusion is
unchanged and stronger, and the anchor rule is why anybody looked.
BLAST: THE ABSOLUTE ANCHOR IS NOT DECORATION AND IT WAS DEMONSTRATED, not assumed. A 100x constant
factor injected into `blackbodySpectrum` fails EXACTLY ONE assertion in the suite - the absolute
in-band radiant power - and all 32 ratio assertions stay green, because `observed/intrinsic` divides
the factor out. That is PHY-34's lesson reproduced deliberately in this territory. The shell
temperature is anchored twice for the same reason: absolutely, and as exactly sqrt(2) times the
equilibrium temperature the temperature chain gives a zero-albedo world at the same distance - two
subsystems reaching one number from opposite directions.
BLAST: `lineOfSightExtinction` IS THE ONLY OVERRIDE THAT CHANGES NOTHING ABOUT THE SYSTEM IT NAMES.
It is dust between the star and an observer, so it has no trace layer and does not touch insolation:
the star's own worlds are not dimmed by it. If interstellar ray-through-volume geometry is ever
built, it COMPUTES this number instead of the GM authoring it and every reader downstream is already
correct - that is the data shape the design asked for.
BLAST: a tag cannot carry a bearing. `stellar/dimmed` states what an observer THE OCCLUDER COVERS
measures (everyone for a shell, the plane only for a ring) because a tag is a property of the star
and travels into every surface; the per-viewer answer belongs where the audience is known (TAG-21),
which is the starmap. Both are true and they are different sentences.

### PHY-38 THE OBSERVED DESIGNATION NEVER OVERWRITES THE SPECTRUM
BUCKET: DOMAIN + ARCHITECTURE - domain: grey attenuation leaves the absorption LINES where they were,
so a swarmed G2V reads G2V from any depth and the designation is the measurement that does not move.
Architecture: one designation builder, and the observed reading is a SECOND FIELD on it rather than
a second builder.
WHERE: `system/starClassExplain.ts` - `explainObservedStarClass` beside `explainStarClass`;
`physics/observedStar.apparentColourTempK`; `physics/starDesignation.spectralLetterForTempK` (the
inverse of `spectralSubclass`, reading the same pack anchors). Gate:
`system/observedStarClass.spec.ts`.
RULE: the designation is what the SPECTRUM says and nothing rewrites it. What changes is what the
other two measurements say, and the three disagreeing is the feature. `apparentColourTempK` is the
temperature PHOTOMETRY ALONE would assign - a bisection on a monotonic short-over-long power ratio -
and its use is to say "colour alone would call it a K star", NEVER to relabel. For a grey occluder it
returns the star's own temperature EXACTLY, because a flat factor cancels out of a ratio, so the
colour sentence cannot appear where nothing moved the colour.
RULE: `cause` is present on the explanation ONLY when the caller passes it, and it never appears
inside the three measurement sentences. Design §6: both readings are always computed and only the
cause is redacted, which is what stops a player surface re-deriving anything.
WHY: G54. The design's whole §2 correction is that "a G star that looks M" is a NEBULA story rather
than a swarm one, and the obvious implementation - take the apparent colour, look up the letter, use
it as the designation - is the exact error it corrects.
BLAST: A FALSIFICATION RUN FOUND A HOLE IN THIS FILE'S OWN GATE AND IT IS THE REUSABLE LESSON. The
"designation does not move" assertion originally tested a SWARM with no apparent temperature passed,
so a deliberately relabelling implementation walked straight through it green - the assertion was
true for a reason unrelated to what it claimed to check. It now tests the case a naive
implementation would actually relabel: dust, reddening the star, with an apparent temperature in
hand whose letter is provably not the star's. Write the negative assertion against the input that
would TRIGGER the bug, not against a convenient one.
BLAST: `apparentColourTempK` runs 60 bisections, each building a blackbody - affordable only because
it runs where a designation is EXPLAINED and never on the map's per-star path. Do not move it into
`observedStarReading`.

### DATA-R33 AN EXOTIC IS WHAT ITS RECORD DECLARES - CONSUMERS DO NOT GUESS
BUCKET: ARCHITECTURE - the G58 rule; the thirteen-seam probe in nonstandard-objects-design.md §2
is the measured case for it.
WHERE: `constructs/exotics.ts` (the capability vocabulary - apparentG, flux, render3d, render2d,
framing); `capabilities` on every `constructs/megaTypes.ts` record; gated by
`exoticsParity.spec.ts`, which pins every declaration to the legacy behaviour it replaces (seen
red on a flipped declaration before first commit).
RULE: a consumer decides how to draw, frame, panel or physically treat a non-standard object by
reading its record's DECLARED capability - never by testing a type key, `kind`, or a scattered
flag. During N2 each seam flips one commit at a time and DELETES the flag or key-test it replaces
in that commit (megaCentred, megaTether, isMegaRing are all scheduled deaths). An axis exists only
when two types disagree on it (menu, panel groups, LOD, disclosure and tag outputs are deliberately
ABSENT until their second value arrives with N2/N3/N5 - a field nothing consumes is a claim, the
`secretDefault` lesson). Packs INSTANTIATE registered types with params; they never remix
capabilities (owner's call, 2026-08-31). Placement gating is already record-owned (`requires` /
`allowedPlacements` / `explain`, UI-B2) and counts as part of this vocabulary.
WHY: the owner's stop/think - "we have all the elements but we are combining them haphazardly...
an if/then/else rat's nest" - plus two shipped assumptions the queue falsifies (the soletta vs the
dims-only clamp; the station-shaped apparent-g that read 12,967,908 g). Declaring first makes G53
phase 5 a data edit instead of thirteen hand-wired seams.
BLAST: any new per-type `if` in a consumer after its seam has flipped forks the convention this
exists to end. `spin-section` apparentG is declared by NO registry type on purpose - the first
station record must flip the crew-tab seam knowingly (the parity gate throws on it).

### DATA-R34 A SAVE SAYS WHAT FORMAT IT IS, IN EVERY CONTAINER, AND AN ASSET NAME IS ITS BYTES
BUCKET: ARCHITECTURE (file format) - a second codebase now reads these files, so what a file CLAIMS
about itself has to be true in every container it can be written in, and a name that is a content
address has to be one.
WHERE: `io/bundle.ts` - `BUNDLE_FORMAT`, `stampBundleFormat` (the stamp, one decision in one place),
`plainSaveJson` (the text of every non-zip save), `takeBundleFormat` (the stamp comes back OFF on the
way in), and the hash assertion inside `packBundle`'s model loop. `io/classify.ts` reports `format`
for BOTH containers. The four call sites that write a save as plain JSON: `routes/+page.svelte`
(`handleDownloadStarmap` no-assets branch, `writeCrashSave`, `downloadStoredStarmap`) and
`components/SystemView.svelte` (`handleSaveSystem` no-assets branch). Gated by
`io/formatStamp.spec.ts` and `io/hubFixture.spec.ts` against `tests/fixtures/creator-hub-bundle.sse.zip`
and `tests/fixtures/creator-hub-system.sse.zip`.
RULE ONE: **every save carries `bundleFormat`, whatever container it is written in.** The stamp is
written by `stampBundleFormat` and by nothing else, it goes FIRST in the document, and an inherited
stamp is dropped before the current one goes on - THIS writer decides what it just wrote. On the way
in the stamp comes straight back off the document (`takeBundleFormat`): it describes the CONTAINER,
not the campaign, and a stamp left on the campaign lands in the autosave and comes back out of every
later export as an inherited claim. Absent means 0, which means "written before there was a format",
which is legacy and never an error.
RULE TWO: **`assets/models/<sha256>.glb` is named after the hash of the bytes written into it, and
`packBundle` refuses to write it otherwise.** The hash has ONE implementation in this repo
(`constructs/modelStore.ts` `hashModelBytes`); the bundle writer is a consumer of it, never a second
copy, because two answers to "what is this file's hash" is the fault rather than the fix.
WHY: hub R-01 and R-03 ([[G57]]). `bundleFormat` shipped at v3.0.179 stamped inside `packBundle`, so
it reached the zip and NOTHING ELSE - and a campaign with no assets does not produce a zip. Those
plain `.json` files are not an edge case: the hub's JSON-only kill switch makes them its only
accepted uploads, so the stamp was absent from exactly the files that would need it most. R-03 is the
same idea from the writing end: a bundle can name a file after ANY hash, and a consumer that keys an
approval or a cache entry on the path-supplied hash lets a crafted bundle inherit that approval while
carrying different bytes.
THREE THINGS THAT ARE NOT OBVIOUS:
 1. **THERE WERE FOUR PLAIN-JSON EXPORT PATHS, NOT THREE, AND THE FOURTH IS THE ONE NOBODY LISTS.**
    `downloadStoredStarmap` - the safe-mode "download the stored map" escape hatch for a campaign
    that will not load - writes a real save document straight from IndexedDB and was carrying no
    stamp at all. It is also the export a distressed GM is most likely to hand to somebody else. The
    fix is not to stamp four call sites: it is `plainSaveJson`, so there is one place to forget.
 2. **THE ASSERTION FORCED THE WRITER ASYNC, AND THAT WAS THE CHEAPER OF THE TWO PRICES.** The
    content address is a SHA-256 and the platform's digest is async, so `packBundle` returns a
    promise now and every caller awaits it. The alternative was a second, synchronous sha256 in this
    repo - which is precisely the duplication the standing rule exists to stop, and it would have
    been a second answer to the one question this rule says must have one.
 3. **A GATE THAT HASHES THE BYTES AND COMPARES THE RESULT TO A PATH BUILT FROM THAT SAME HASH CANNOT
    FAIL** (PHY-34's lesson, in a new subsystem). The fixture gates pin the real SHA-256 of the
    fixture models as STRING LITERALS, and the format gates pin the literal integer 1 rather than
    reading `BUNDLE_FORMAT`, so a change to the digest, the GLB padding or the constant goes red
    against an outside reference instead of agreeing with itself.
RULE THREE (R-12, the revision counter): **the revision in the FILE is the revision the CAMPAIGN
now holds.** It is advanced on the LIVE campaign and the file is written from that - never
incremented on the way out, because a file claiming a number the campaign never held writes the same
number again on the next save, which is the exact loss the counter exists to prevent. Absent,
negative or non-numeric reads as "never saved", so the first explicit save of any campaign - every
campaign in existence on the day this shipped included - writes 1. WHO DOES NOT ADVANCE IT, both
deliberate and both gated: `downloadStoredStarmap` dumps the STORED campaign unchanged (existing
work, not new work), and a single-system save has no revision at all - a system is a slice of a
campaign rather than a separately versioned document, and bumping a counter through `systemStore`
would fire the campaign write-back and broadcast rebuild that P3 exists to avoid. The crash file
advances but persists STRAIGHT to storage, never through the store, for the same reason.
RULE FOUR (R-10, `exportMode`): **a LABEL, never a gate.** It arrives inside a file a stranger sent,
so it is a claim exactly like `ATTRIBUTIONS.md`; detection stays the control and a stamp saying
`player` on a file full of GM notes must lose to the detector, loudly. Nothing in this app reads it,
and `revision.spec.ts` fails if anything starts to. It DEFAULTS TO `'gm'`, which is the safe
direction: a player export mislabelled `gm` is over-cautious, a GM export mislabelled `player` leaks
a campaign. The Save modal speaks `'GM' | 'Player'` and the file speaks `'gm' | 'player'`;
`exportModeFromChoice` is the ONE translation between the two vocabularies.
BLAST: **TWO GATES IN THIS BATCH WERE WRITTEN, PASSED, AND WERE BLIND** - both caught only by running
the mutation, and both the same shape: a unit test of a correct FUNCTION that nothing tied to the
CALL SITE. Hard-coding `'gm'` at the system save left every player export mislabelled with the
translator perfect and the suite green; removing the store write-back from the campaign save left the
revision arithmetic perfect and the counter permanently stuck at 1. The lesson generalises past this
file: when the rule is "the app does X at the moment Y", a test of X is not a test of the rule.
BLAST: the canonical fixture was SYNTHETIC and would have failed R-03 on the day R-03 landed - its
model was `c0ffee.glb`, six hex characters that were never the digest of anything, its GLB was the
ASCII string `RUNNER-GLB`, and it carried no `routes`, so the canonical campaign was a shape this app
would have refused had it arrived as plain JSON. Both fixtures are now real saves: real `glTF`
containers, real content addresses, one hull flown by two ships, one asset fully credited and one
with none, and they classify through this app's own door. `appVersion` in them is a PINNED LITERAL,
not `APP_VERSION` - a byte-pinned fixture cannot carry a field that changes every release, or the
gate becomes noise that gets regenerated unread.

### DATA-R36-CLIP A HUB CLIP IS A BRANCH, AND IT GOES IN WHOLE OR NOT AT ALL
BUCKET: ARCHITECTURE (the funnel) - a second codebase's copy-to-clipboard lands in this engine's
node tree, so what arrives is a HIERARCHY and every reference in it is somebody else's.
WHERE: `io/hubClip.ts` (`parseHubClip`, `insertClip`, `looksLikeHubClip`, `CLIP_FORMAT`), built on
`system/reparent.ts` (G64). Gated by `io/hubClip.spec.ts`.
RULE: the clip is `{ sseClip, source, root, nodes[] }` and `nodes` is the WHOLE subtree. **A target
that takes `nodes[0]` and drops the rest is not this feature** (the owner's words, and the first
gate in the spec is written so that implementation goes red rather than looking like it worked).
Insert every node or none: a refusal must leave the campaign untouched.
IDS ARE RE-MINTED, ALWAYS. They arrive only so `parentId` resolves INSIDE the clip; carrying them
through means one clip pasted twice collides with itself, and a clip pasted into the map it came
from collides immediately. `orbit.hostId` is a reference too and is remapped with the rest - miss it
and a moon orbits a host this campaign has never heard of.
ONLY THE ROOT CHANGES HOST. A moon's orbit about its planet came from a real save and is internally
consistent, so its elements and its `hostMu` are untouched; the root goes through G64's
`reparentBody` rather than beside it, which is what brings the tilt handling, the pair promotion and
the stability tags along. STEER, DO NOT STOP: a 2 Msun star pasted under a pebble is allowed and
tagged, never refused.
WHY: hub R-14 ([[G57]]). Every row of a hub map page has a Copy control and it has led nowhere since
it shipped - both `main` and this branch were grepped, and the gas-giant recipe and the hub link were
the only clipboard readers in the engine.
A PASTE CONTROL APPEARS ONLY WHEN THERE IS SOMETHING TO PASTE, AND IT SAYS WHAT (owner,
2026-09-05, after the first version threw the moment it was pressed). `detectedClip` in
`io/clipDetect.ts` is the one answer to "is there anything in hand": the app's own buffer first,
then the SYSTEM clipboard - and the system clipboard is read ONLY where the browser has ALREADY
granted `clipboard-read`, checked through the Permissions API and abandoned in silence otherwise.
Calling `readText()` unprompted raises a permission dialogue in Chrome and does nothing at all in
Firefox, and a browser prompt appearing because somebody moved the mouse would be worse than a
missing button. Ctrl+V needs none of this: that path is handed the text by the event.
`describeClipRoot` names it the way a GM would - and **a star with things under it is a SYSTEM, not
a star**, because that is what was copied and what will arrive; "Star Sol" would describe one node
of the forty about to land on a moon.
THE CRASH THAT PRODUCED ALL OF THIS, and the process lesson is the durable half. `+page.svelte`
referenced `focusedBodyId`, a name that lives in `SystemView.svelte` and was NEVER DECLARED in the
route. `npm run build` was green - the Svelte compiler does not typecheck (RENDER-S46) - and the app
threw `focusedBodyId is not defined` the instant the paste screen opened, on beta, in front of the
owner. **`svelte-check` had the answer the whole time** ("+page.svelte:2438 Cannot find name") and
nobody ran it, because its output is 1,366 errors long. `scripts/check-touched.mjs` now narrows that
to the files in your own diff. It is a REPORT and not an exit code, and that is measured rather than
lazy: whole-FILE scope fails because a 3,000-line route carries a dozen pre-existing errors; LINE
scope fails because svelte-check's line numbers do not line up with git's hunks in a .svelte file
(an error at 2443 against a hunk at 2491); and the crash's own error CLASS fails because there are
already 147 "Cannot find name" errors repo-wide, 12 in `SystemView.svelte` alone. **Run it and read
it whenever you touch a .svelte file.** Making the baseline clean enough to gate on is a real and
separate job.
COPY AND CUT INSIDE THE CAMPAIGN (owner, 2026-09-05), AND THE CLIP FORMAT SERVES BOTH DIRECTIONS.
`buildClip` produces exactly what `parseHubClip` reads, so a clip this app made and one the hub made
are indistinguishable to the reader - a second internal format would be a second thing to keep in
step. Two differences, both deliberate: **nothing is stripped** (the hub drops `image`, `model` and
`gmNotes` because it publishes to strangers; a GM copying their own work would just be losing a
planet's photograph), and **`source` is absent** because there is no other cartographer. What DOES
travel is `credits` - any `contentCredits` row covering a copied node, ids remapped on insert - so a
body pasted in from somebody's map keeps its attribution when it is copied on. That is the exact
point at which a credit would otherwise quietly evaporate.
UNDO: every one of copy, cut and paste goes through `systemStore.set`, which is the only thing
`systemUndo` watches, so they are undoable WITHOUT knowing anything about undo. What they add is
`endUndoAction()`. **Cut and paste stay TWO steps on purpose** - they are two things a GM did, and
undoing a paste to find the branch back in its old home would be a lie about which was reversed.
TWO THINGS A TEST GETS WRONG HERE, both learned the hard way. (1) **`endUndoAction()` closes the
action in a MICROTASK**, so a test performing two gestures SYNCHRONOUSLY never lets the boundary land
and the two collapse into one step; in the app many event-loop turns separate two gestures, so
`clipUndo.spec.ts` awaits a microtask between them as the app effectively does. (2) **A PASTE CAN ADD
A NODE THE CLIP NEVER CONTAINED**: pasting Earth under Mars promotes the comparable-mass pair and a
barycentre appears between them. That is the engine steering rather than stopping, and undo removes
it with the paste that caused it, because the pair was never in the authored state.
THE WAY IN (owner, 2026-09-03): a paste event ANYWHERE, and a screen with a text box. TWO ENTRY
POINTS, ONE INSERT - `applyHubClip` in `routes/+page.svelte` is the only place that puts a branch
into a campaign, so there is no second copy of that decision. The text box is not a nicety:
**Firefox will not hand a page the clipboard**, so a feature reachable only by Ctrl+V is one that
looks broken in a browser plenty of people use. The paste handler STAYS OUT OF THE WAY of ordinary
typing - an editable target is left entirely alone, and text that is not a clip is ignored in
silence rather than answered - and `hubClip.spec.ts` pins both at the source, because a unit test of
`looksLikeHubClip` passes with the editable guard deleted.
A REFUSED PASTE TOUCHES NOTHING: the system is deep-cloned, the insert runs on the clone, and the
campaign is only written when it succeeded.
R-16, THE CREDIT: **a breadcrumb is not a credit, and they are different objects.** `origin/hub` on
the pasted root says WHICH BODY came from where; a `ContentCredit` on the CAMPAIGN says WHOSE WORK
it is. Both are kept. The credit lives on the campaign and not the nodes because nodes get renamed,
re-homed and deleted, and a credit that dies with the body it arrived on is not a credit - `nodeIds`
is a convenience for saying which bodies it covers, never a key, so deleting all of them does not
retire it. Pastes from ONE source MERGE into one row with the ids accumulated (six systems from one
map owes one credit six bodies wide, not six identical rows), and a clip naming nobody and nothing
produces NO row at all rather than an empty one. `pastedAt` is ISO 8601 - a date a person reads in a
save they are hand-editing, not an instant anything computes with. A missing `creator` (a clip from
a hub older than 0.11.0) is STATED - "cartographer not recorded" - never papered over. It prints in
`ATTRIBUTIONS.md` under `## Content from other cartographers`, and that file is now written when
there are credits OR assets: the old "no assets, no file" rule would have swallowed the credit for a
campaign that pasted content but uploaded no art.
R-16 ADDENDUM (hub 0.12.0), AND IT CHANGED THE MERGE RULE. `source.url` is now a DEEP LINK to the
object (`.../s/<slug>#node=<id>`) and is stored WHOLE - the fragment is what opens the hub's page on
the right row. But two bodies from one map then arrive with DIFFERENT urls, so the merge compares
the url with its fragment dropped: **merge on the MAP, not the deep link**, or six pastes from one
map file as six near-identical rows, which is the thing the merge exists to prevent. **The LINEAGE
is part of a credit's identity too** (`chain`, deepest first, recorded exactly as received - not
shortened, reordered or de-duplicated, because it is somebody else's history): one object native to
a map and another that passed through two maps before it have different histories, and merging those
would claim a lineage for content that has none. It prints as one sentence - "from Alpha by alice,
via Beta by bob, via Gamma by carol" - with the map the credit names as the LAST hop, and a hop with
no cartographer is named without one rather than left out.
EVERY KIND, AND TWO ASYMMETRIES THAT ARE DECISIONS RATHER THAN OVERSIGHTS. A construct is a
`CelestialBody` with `kind: 'construct'` - ships, stations, rings, belts and the megastructures all
live there - and the insert is kind-agnostic, so all of them arrive with their own payload intact.
But (1) **G64's `reparentBody` takes `kind === 'body'` only**, so a CONSTRUCT root gets the plain
attach (parent set, `hostId`/`hostMu` restamped, elements kept) rather than the state-based
re-expression; and (2) **a pasted construct's autopilot is stood down and tagged**
(`origin/hub-route-stood-down`). A route is a plan made in another campaign and most of its stops
were never copied, so leaving it enabled sets the planner chasing ids that do not exist here. The
SHIP comes whole; the ROUTE is what did not survive, and it says so.
EVERY REFERENCE MOVES WITH THE IDS, not just `parentId` and `orbit.hostId`. An autopilot leg, an
avoid-list, a docking target and a flight log all hold node ids, so the clone is walked and any
string that IS one of this clip's ids is rewritten wherever it sits. A reference to something that
was NOT copied is left exactly as it was rather than guessed at.
NOT OBVIOUS: **the ordering guarantee is documented and deliberately not relied on.** The hub emits
depth-first, parents first; this reads that happily but builds the tree itself, so a producer bug
about ordering cannot silently mis-parent somebody's moons.
BLAST: the cycle check skipped the ROOT, and `a -> b -> a` with `a` named as the root walked one step
to the root and looked fine - the insert would have hung a node off itself. A root's parent is the
thing being pasted ONTO and is by definition outside the clip; the spec caught it, not the reasoning.

### DATA-R35 A SHARED MAP IS AN IMPORT THAT ARRIVED BY LINK - TWO LINKS, ONE DOOR, AND IT NEVER REPLACES A CAMPAIGN UNASKED
BUCKET: ARCHITECTURE (the funnel) - a URL a stranger can craft reaches straight into the one thing
this app stores, so the whole path is written as untrusted input with one deliberate question in the
middle of it.
WHERE: `hub/hubConfig.ts` (the ONE place a hub URL exists, the flags, and R-17's
`TRUSTED_OPEN_HOSTS` / `isTrustedOpenUrl`), `hub/hubClient.ts` (`isValidHubSlug`,
`parseHubReference`, `fetchHubMap`, `fetchHubMapFromUrl`, and the shared `fetchBundleBytes`),
`hub/hubSaves.ts` (the GM's preference), `hub/hubUpload.ts` (R-04, built and parked), and in
`routes/+page.svelte` `hubOpenRequest` / `runHubOpen` / `runHubOpenFromUrl` / `openHubBytes` /
`openHubMap` / `declineHubMap` / `openHubFromList`; R-20's list is `hub/hubMapList.ts` and
`components/HubMapPanel.svelte`. Gated by `hub/hubClient.spec.ts`, `hub/hubOpenUrl.spec.ts`,
`routes/hubOneDoor.spec.ts`, `hub/hubUpload.spec.ts`, `hub/hubMapList.spec.ts`,
`components/HubMapPanel.spec.ts` and the Explorers case in `routes/page.spec.ts`.
RULE ONE: **the slug is validated BEFORE a URL is built from it, never after.** Encoding is a second
line of defence, not the first: `../../admin`, `//evil.example.com/x` and `a/b` are refused before
`encodeURIComponent` is reached, and a refused slug never touches the network at all.
RULE ONE-B (R-17): **`?hub=` names a map, `?open=` names an ADDRESS, and that one difference is the
whole of the extra risk.** A slug is a name this app turns into a URL on the hub's own origin, so a
link could never choose the destination; `?open=<url>` hands the destination over, which is an
SSRF-shaped thing. **The allow-list is the entire defence and it is DATA** - `TRUSTED_OPEN_HOSTS` +
`TRUSTED_OPEN_HOST_SUFFIXES` in `hubConfig.ts`, beside every other hub address for the reason that
file already gives - and **the refusal happens BEFORE the fetch**, same ordering as the slug check
and for the same reason: an address you have already contacted has not been validated. `https:`
only, no userinfo (`https://explorers.starsystemx.com@evil.example/` reads as the hub and fetches
`evil.example`), the default port only, and exact hosts or a genuine subdomain of a suffix, so
`explorers.starsystemx.com.evil.example` and `notpages.dev` both lose. The gate pins the list's
CONTENTS literally, so widening what the app will fetch costs a test edit - deliberately. **The
widest entry is `*.pages.dev`**, which trusts every Cloudflare Pages site rather than the hub's;
it is there because the hub asked for it by name and it is the first thing to remove.
RULE ONE-B-CUTOVER (2026-09-06): **THE DNS MOVED, AND NOTHING BROKE BECAUSE THE LIST HAD BOTH NAMES
IN IT BEFORE IT HAPPENED.** `explorers.starsystemx.com` now serves the hub; the workers.dev name
still answers. The hub began publishing `explorers` download URLs and the engine accepted them with
NO release - verified by opening one on beta the same day - which is exactly what listing the future
name early bought. **What DID need a release is the other direction:** `HUB.origin` still addressed
the hub by the old name, so every link the app HANDED OUT (`hubMapUrl`, `browseUrl`,
`shareableAppLink`, the Browse control on the load doors) carried a hostname the hub had moved off.
Reachability and address are two different things and only the first was free.
**AND ONE TRAP THE MOVE EXPOSED:** `parseHubReference` compared a pasted URL's host against
`HUB.origin` ALONE, so the day the origin moved, a `.../s/<slug>` link on the old name - sitting in
people's chat logs, still working - would have quietly stopped being recognised. `isHubHost` is now
the ONE answer to "is this host the hub?", used by both the parser and `isTrustedOpenUrl`; widening
RECOGNITION is safe because the result is a slug and the fetch is still built on `HUB.origin`.
RULE ONE-C (R-17): **TWO WAYS TO GET BYTES, ONE FUNCTION THAT OPENS THEM.** `runHubOpen` (by code)
and `runHubOpenFromUrl` (by address) differ in exactly one step and share everything after it via
`openHubBytes`. A second fetch-and-open path would be a second set of answers to "may this replace
the campaign?", and the shape is gated in the SOURCE (`routes/hubOneDoor.spec.ts`) precisely because
the fault it guards against is a NEW path that passes every behavioural test the old one does.
RULE TWO: **the response is capped while it arrives.** `content-length` is a claim, so it is only an
early exit; the real cap is applied to the bytes as they stream, because `arrayBuffer()` has already
made the allocation by the time anything could measure it.
RULE THREE: **the bytes go through `classifySaveFile` and `openStarmapPayload` - the same door, the
same fix-up, the same `validateStarmap` an imported file gets.** There is no shortcut for hub
content, and this module never parses anything itself.
RULE FOUR, AND IT IS THE PRODUCT ONE: **opening a shared map REPLACES the campaign in this browser,
so with one open it ASKS.** "Open it as its own thing" is not available - storage holds exactly ONE
campaign (WS7's rule) - and pretending otherwise would lose somebody's campaign to a link they
clicked out of curiosity. With nothing to lose it opens straight away. Either way the replaced
campaign goes to `savePreUpgradeStarmap`, the SAME single-step-back the base-map upgrade uses,
because two mechanisms for "the campaign that was replaced" would be two answers to one question.
RULE FIVE (R-07, the cover): **`coverAssetId` is a POINTER at a graphic the campaign already
carries, never a new picture.** The graphics ride in the bundle as real files, carry
credit/licence/source and are listed in `ATTRIBUTIONS.md` - a separate cover image would duplicate
all four and hand the sharing gate a second thing to check. Choosing nothing REMOVES the key rather
than emptying it, because "absent, so guess" and "present but meaningless" are different statements
to a reader; deleting the picture clears the pointer, because a pointer to nothing is worse than no
pointer (a reader follows it, finds nothing, and has to guess anyway having been told not to); and a
built-in starter is refused, because those are app artwork on a static path that never enters the
archive. WHY A CHOSEN PICTURE RATHER THAN A RENDERED ONE (owner, 2026-09-01): the GM already has
shots they like, and the pieces to carry one all exist. Rendering a cover was considered and banked
- and `?hub=` has made it cheap if it is ever wanted, since a headless browser pointed at that URL
renders the real app with no new rendering code.
RULE FIVE-B (R-07, a captured view): **PROVENANCE BELONGS TO THE FILE, AND A SCREENSHOT IS A VIEW OF
THE FILE.** A picture captured from the campaign carries `capturedInApp` and does NOT count toward
`ATTRIBUTIONS.md`'s missing-provenance total. Owner's rule, 2026-09-01: *"a screenshot represents the
FILE and the FILE has the attributions - so anything that COULD be credited is, even if accidentally
caught in shot."* The bundle is the unit of distribution and `ATTRIBUTIONS.md` travels inside it, so
whatever art a shot happens to show is credited on the page beside it.
THIS STREAM FIRST GOT IT BACKWARDS, which is why it is written down. The worry was LAUNDERING - a
shot of a map using CC-BY art arriving cleaner than the art inside it. That does not hold, for the
reason above. **The real consequence runs the other way and would have bitten a GM:** the public
sharing gate is `missing.length === 0`, and a blank asset counts toward `missing`, so a creator who
captured a beauty shot of their OWN map would have been refused permission to publish it, blocked by
their own screenshot. The exemption is for an ABSENCE of provenance only: a capture that CLAIMS
CC-BY without naming an author is still called out, because a licence that states an obligation and
then fails it is wrong whoever made the picture.
RULE ONE-D ([[A95]], 2026-09-06): **THE SYSTEM VIEW HAS THE SAME SPLIT, one level down.**
`SystemView.openSystemBytes` classifies, offers and opens; `handleUploadJson` (a file) and
`openSystemFromHub` (a link) are two ways of getting bytes to it. And the ENTRY is one component:
`LoadSourceModal`, parameterised by `kind`, serves Load Starmap and Load System both, with
`FILE_ACCEPT` in its module context so a filter and the sentence describing it cannot drift apart.
**The paste field is NOT on the welcome screen** - owner, 2026-09-06, and the reasoning is worth
keeping: nobody arrives already holding a map code, they arrive by clicking a link, so a paste field
there answered a question nobody had. It lives behind the load doors, where somebody has already
decided they want to open something. Putting it back is pinned against in `loadSource.spec.ts`.
**A NAME AND A KIND ARE DIFFERENT THINGS** - passing the kind into `SisterFileModal`'s name slot
shipped the sentence "shared map is a saved campaign", so the offer takes both and falls back to the
campaign's own name when the caller has no filename.
RULE ONE-E (R-20 / [[G98]], Stream AA, 2026-09-11): **THE EXPLORERS LIST IS A THIRD WAY TO ASK FOR
A MAP, NOT A THIRD WAY TO GET ONE, AND THE LOAD SCREENS NOW DEPEND ON THE NETWORK.** Load Starmap and
New Starmap mount `HubMapPanel`, which fetches `GET /api/maps` on open. A click hands up the map's
`downloadUrl` and the route's `openHubFromList` gives it to `runHubOpenFromUrl` - so a listed map gets
the allow-list, the classify, the question and the one-step-back a `?open=` link gets, and the source
gate pins that `openHubFromList` fetches, classifies and opens NOTHING itself. Four things that are not
visible from the code: (1) **the list RESPONSE is untrusted input too** - every address in it goes
through `isTrustedOpenUrl` before it becomes a fetch, a link or an `<img>`; an entry whose download is
off the hub is DROPPED, and a cover off the hub is blanked, because that image is a request made on
the GM's behalf to a host nobody chose. The parser builds each summary from NAMED fields and never
spreads the object: the hub says its other columns "may change without a version bump". (2) **the
network half is SHARED, not copied** - `fetchHubBytes` returns a REASON (`unreachable`, `not-found`,
`status`, `too-large`, `empty`, `cut-short`) and each caller words it, because "that map no longer
exists" is wrong about a list, while the cap, timeout, `credentials: 'omit'` and redirect rule must
not differ. Extracted with the eight map messages compared old against new, identical. (3) **offline
is a SENTENCE, never an empty box** - loading, failed and empty are three states, and the stale-answer
guard (`latest`) stops a slow page for the previous order overwriting the current one. (4) **`src/setup.ts`
REJECTS every hub host in tests**, so any spec that renders a load screen without stubbing `fetch`
sees the offline line instead of reaching the live hub; a spec wanting a list stubs `fetch` itself.
**THE STARTER TAG'S TRAP, and it moved (hub 0.61.2, D-90, same day):** `tag=` used to match only
`auto_tags`, so a hand-added tag was invisible; it now matches `auto_tags` OR the cartographer's
`tags`. **But a tag outside lowercase letters, digits and hyphens is DROPPED, and a dropped tag is no
filter at all** - measured, `tag=Bad%20Tag` returned EVERY map. A misspelt `HUB.starterTag` would put
every shared map under "Starter maps" in silence, so its spelling and its shape are pinned absolutely
in `hubMapList.spec.ts`. The same reply added `creator` (only `name` is read - `url` is null until the
hub has profiles, and the row has no room for a second link) and the `needs-a-fix` pill in `auto_tags`
(D-88/D-89): such a map is SHOWN, last as the hub sorts it, with a line saying it may not open -
the hub's own rule is "last, not hidden", and the app repairs one of those faults on open ([[A107]]). WHAT STILL WORKS OFFLINE: the file picker, the paste field, and the bundled examples on
the New Starmap screen (Stream AA job 2 retires all but Local Neighbourhood, owner's decision).
RULE ONE-F (R-18, Stream AA job 3, 2026-09-11): **A SINGLE SYSTEM FROM THE HUB IS ADDED WHERE THE GM
CHOOSES - NEVER OPENED, NEVER REFUSED, NEVER PLACED UNASKED.** Two doors. (a) The generation wizard lists
`kind=system` maps (the same `HubMapPanel`) and places the picked one at the spot already clicked. (b) A
link (`?open=` or `?hub=`) whose bytes classify as a SYSTEM used to be refused in `openHubBytes`; it now
goes to `offerHubSystem`, which places NOTHING - it holds the classified save, shows a banner, and the
starmap's empty-space menu offers "Add <name> here" (`Starmap.svelte` `pendingSystemName`), because a
link carries no position and the owner's word was "you pick the spot". The source gate pins that the
offer never writes the store. **ONE ANSWER PER STEP, SHARED BY BOTH DOORS:** `io/systemFromSave.ts`
turns a classified save into a fixed-up system (a system, or a campaign's first) - classification stays
the caller's, so link bytes are classified once, in `openHubBytes`; `io/hubClip.ts creditDownloadedSystem`
gives it the paste path's two credits (the `origin/hub` tag on every top node, a campaign credit over every
node) through the paste path's own private helpers; `starmap/placeSystem.ts placeSystemOnMap` puts any
processed system on the map - unique id ([[A107]]), display-clock stamp, credits merged by
`addContentCredit` - and is called by `landSystem` (the wizard and the link) AND by
`pasteClipAsNewSystem`, which had claimed to use "the SAME door the generation wizard uses" while
building its own node. **WHERE THE CREDIT COMES FROM:** a saved system names nobody, so the wizard takes
title/creator/page from the list entry and the link asks `GET /api/maps/<slug>` for `title` and `by`
(`fetchHubMapCredit`; nulls on any failure - absent is said, never guessed). **THREE THINGS FOUND AND
NOT CHANGED, reported on [[G98]]:** a SINGLE-SYSTEM SAVE carries neither `rulePackOverrides` nor
`contentCredits` (both live on the campaign), so a system uploaded to the hub cannot bring its custom
liquids or its own lineage by any door - R-19's fault for system files; the Traveller add door
(`Starmap.svelte handleAddTravellerSystem`) still builds its own node, without a clock stamp and named
from its form, so folding it in would change what it does; and the wizard (and so both R-18 doors)
processes a placed system against `selectedRulepack`, not the campaign's effective pack that
`pasteClipAsNewSystem` uses.
RULE SIX: **`created_with` is a capability marker and NEVER a refusal.** An older build's map opens
exactly as it always did; `compareBuildVersions` exists only to decide whether there is anything
worth mentioning, and an unparseable stamp compares EQUAL so a garbled version produces silence
rather than a wrong claim.
WHY: hub R-05/R-06/R-07 ([[G57]]). The hub is a FUNNEL, not a destination - "it is one click to
download, we want peeps using SSE" - so a Discord link has to become a running campaign without a
download-then-import. The cautions are the hub's own: treat it as untrusted, and never auto-merge.
THREE THINGS THAT ARE NOT OBVIOUS:
 1. **A PATH ONLY NAMES A MAP WHEN IT IS THE HUB'S PATH.** `parseHubReference` accepts the app's own
    `?hub=` link from ANY host (the app runs on starsystemx.com, beta., pages.dev and localhost, and
    all of them name the same map) but reads a PATH only on the hub's own host. Taking the last
    segment of any URL turned `https://example.com/a/b/../c` into the map code `c` - not dangerous,
    since the request is still built on the hub's origin, but a confident wrong answer where "that
    is not a shared-map link" is the honest one. The spec caught it, not the reasoning.
 2. **TWO GATES ON PUBLISHING, ANSWERING DIFFERENT QUESTIONS.** `HUB.uploadEnabled` is "does this
    exist yet" (a build fact); `hubSavesEnabled` is "does this person want it" (a preference). The
    UI asks `hubSavesOffered()` and never either one alone. Neither gate touches OPENING: a `?hub=`
    link must work for anyone who is sent one, and a local preference about publishing has no
    business breaking somebody else's link.
 3. **THE ATTESTATION CANNOT BE STUBBED, EVEN TEMPORARILY.** Its entire purpose is that a person
    read those words and took responsibility, so approximate words plus `attest=on` would be worse
    than not shipping. That is why R-04 is built and PARKED rather than shipped with a placeholder.
    `publishBody` throws on anything other than an explicit `true`, and omits `publishGmTree`
    entirely unless explicitly chosen - absent means the PLAYER tree, and sending `off` is a
    different statement a hub could read as "present, therefore chosen".
BLAST: **THE FUNNEL IS BLOCKED ON THE HUB, AND IT IS MEASURED RATHER THAN GUESSED.** Against the live
deploy on 2026-09-01, `GET /api/download/<slug>` sends NO `Access-Control-Allow-Origin`, so the
browser refuses the fetch before the answer is read and no `?hub=` link can open anything yet. The
request is written up in `docs/dev/hub-pairing-and-upload-request.md`. A CORS refusal is
indistinguishable from being offline, which is why the failure message names the hub's own page as
the way through instead of attempting a diagnosis it cannot make.

### RENDER-S56 A PIXEL FLOOR MULTIPLIED IS NO LONGER A FLOOR, AND A DRAWN TAIL NEEDS NO EDGE
BUCKET: ARCHITECTURE + DOMAIN - a legibility clamp that is correct where it is applied and a lie
twenty-three times further out, and a shape whose far end is a fact about the renderer rather than
about the world. Both were found by LOOKING, after the unit tests were green.
WHERE: `components/SystemVisualizer.svelte`, the `showMagnetospheres` block; the shape is
`physics/magnetosphere.magnetopauseOutlineRadii` / `magnetopauseOutlineOriented`; pinned by
`physics/magnetosphereOverlay.spec.ts` (which reproduces the transform - [[E7]], a canvas cannot be
checked headlessly) and by `magnetosphere.spec.ts`.
RULE: a bubble is drawn in the body's DRAWN disc radii, so it inherits the size lie the disc already
carries instead of adding a second one - BUT the inflation is capped so the whole shape, tail
included, stays inside that body's HILL SPHERE, and never shrinks below true scale. And the open
magnetotail is drawn WITHOUT AN EDGE: constant width, paint faded to nothing along it. The
closed-field region, which really does end, eases to a blunt point instead.
WHY: `drawnDiscRadiusWorld` floors Earth's 0.17 px disc at 2 px, which is honest for a disc. The tail
is TWENTY STANDOFFS, so the same clamp arrives as a 470 px streak; at system zoom Jupiter's bubble
reached 1.5 AU sunward against a true 0.019 AU, and RENDER-S52's rule applies exactly - a shape drawn
around a body is read as SIZE, however it got there. The Hill sphere is the cap because it is already
on this map and already means "the space this body controls"; a bubble outside it is showing
something that cannot be. That it FITS is the check that it is the right cap rather than a chosen
number: Earth's twenty-standoff tail is 1.431e6 km and its Hill radius is 1.497e6 km.
WHY THE EDGE: owner, 2026-09-07, on the first cut - "is that hard edge away from the star real? I
thought it would tail off like a teardrop". It was not real. The Shue form diverges as the angle
approaches 180 degrees, so the drawn tail has to stop somewhere, and stopping it drew a wall that
said "the magnetosphere ends here" when the truth is "the drawing ends here". A fade says the second
thing. NEITHER SHAPE NARROWS ON THE DAYSIDE: a magnetosphere is blunt at the nose and widest behind
it, so a literal teardrop would put the fat end at the star.
BLAST: THE COST IS THAT IT IS A ZOOMED-IN OVERLAY, and that is the same property the Hill bubble has.
Earth's is legible from about a three-million-kilometre view and sub-pixel at system scale - because
at system scale it IS sub-pixel. Anything that makes it visible out there is a dial away from the
truth and belongs to the owner, not to a renderer.
AND IT HAPPENED A THIRD TIME, IN 3D, IN TWO DIFFERENT PLACES ([[G82]] job 4). A holo globe's scale is
`baseScale` x `screenK`, and those are NOT the same kind of number: `baseScale` is the readable-size
DECISION, which a bubble must ride so its ratio to its own planet stays true, while `screenK` is the
screen-space legibility FLOOR from RENDER-S41. Riding both froze the bubble at the zoom where the floor
took hold - the owner's words, "as I zoom out it gets so small then stops shrinking" - so `screenK` is
divided back out in `updateFieldAim` and only the readable size is inherited. The rule generalises: a
floor may be multiplied by 1, and by nothing else.
AND "INSIDE IT" IS ONE QUESTION PER SURFACE, NOT PER BODY. A magnetosphere is drawn as TWO nested
surfaces and their proportions differ wildly - Mercury's magnetopause is 1.48 radii at the nose and 29.6
down the tail - so a camera-to-NOSE distance says "outside" while the camera sits deep inside the tail
tube, and the far wall paints the whole screen. The test is the boundary's own equation evaluated at the
camera in that surface's local frame, per surface, one point each.
AND A 3D VIEW NEEDS ITS OWN SIZE MAP, WHICH IS THE SAME ANSWER THE GLOBES ALREADY GOT. A magnetotail is
twenty standoffs on the map and that convention is ruinous in a volume: Jupiter's drawn bubble was 838
radii long, so one of them engulfed the camera and eight of them washed the system out. The 3D draws
`readableStandoffRadii` - `1 + 0.8 ln(standoff)`, order intact, small bubbles near true - with a
two-standoff tail, exactly as it draws readable body SIZES rather than true ones (RENDER-S11). The
published number is untouched and the 2D map still draws it. THE GAIN WAS MEASURED: a holo frames a body
at about twenty of its radii, and at a gain of 1.4 Jupiter's bubble subtended 79 degrees from the camera.
AND AN OPEN TAIL IS A TUBE. A camera that has drifted past the far end of an open surface is "outside" by
any axial test while looking straight up the inside of it - measured at axial -1.33 against a tail ending
at -1.27, and the result is a full-screen wash. The 3D tapers its tail closed so the volume is well
defined; the 2D keeps its open one, because there is no inside to be on a plane. The closure is free to
look at: the colour has faded to black by then and black adds nothing under additive blending.
AND A TORUS RADIUS IS A CENTRELINE WHERE `beltPeakRadii` IS AN EDGE. Seating a symmetric tube ON that
radius instead of AROUND it buried half of every belt in the app inside its own planet - Jupiter's reached
0.48 R_J against a 1.05 R_J edge - and the depth test hid the evidence, so the belt merely looked like it
grew out of the globe. The centre goes one tube-radius out. Found by reading the numbers, not the picture.
BLAST: ONE SHAPE FUNCTION, AND THE GATE CALLS IT. The rotation and scaling live in the physics module
rather than in the component precisely so that the spec which reproduces the transform is checking
the real one. A gate carrying its own copy of the transform it checks is checking only itself.

### PHY-40 PARENT-BEFORE-CHILD DOES NOT ORDER SIBLINGS, AND A WIND SOURCE IS A SIBLING
BUCKET: ARCHITECTURE - an ordering rule that is written down, obeyed, and STILL not enough, because
the dependency it was written for runs up the tree and this one runs across it.
WHERE: `core/SystemProcessor.process` passes 2b and 2b2 (`processInterior`, `processMagnetosphere`);
`physics/magnetosphere.ts` (`windPressurePa`, `confiningPressurePaOf`, `standoffRadiiOf`,
`insideHostMagnetosphere`). Gate: `system/idempotence.test.ts`, and it is the ONLY thing that can see
this class of fault.
RULE: pass 2b commits every body's magnetic FIELD; pass 2b2 publishes the magnetosphere that field
cuts out of the wind. They cannot be one pass. A magnetopause is solved against the WIND, the wind is
summed over every LUMINOUS body in the system, and a luminous body's field is derived by 2b itself -
so a body processed before its system's brown dwarf read that dwarf's field as ABSENT on the first
run and as 0.42 G on the second. Within 2b the luminous bodies go FIRST for the same reason, which
makes the wind fully determined for everybody else; the luminous set cannot depend on the rest,
because nothing orbiting a star is inside a host's magnetosphere.
WHY: the standing rule says "when one quantity depends on another body, iterate PARENT BEFORE CHILD",
and that IS the rule that orders the induced-field question (a moon asks its host). It says nothing
about a body that depends on an ARBITRARY OTHER BODY, and a wind source is exactly that: not an
ancestor, not a descendant, just somewhere else in the system. Measured 2026-09-07 on
`Testion-System.json`: 165 fields moved between pass one and pass two, every pressure in the system,
and the four stars' inputs were IDENTICAL at the end of both passes - which is what made it look
impossible until the sub-pass split was tried. A final-state comparison cannot see this; only
re-processing can.
BLAST: A STAR HAS NO MAGNETOPAUSE, AND THAT IS LOAD-BEARING RATHER THAN A DETAIL. `standoffRadiiOf`
returns 0 for `roleHint === 'star'` because a star's boundary is its ASTROSPHERE, a different balance
against a different pressure - and that single line is what stops `insideHostMagnetosphere` recursing
up the parent chain into the wind that called it. A planet in the solar wind is not "inside the Sun's
magnetosphere"; it is in the wind. Remove that early return and the recursion has no base case.
BLAST: THE BOUNDARY IS SOLVED ON DEMAND, NOT READ BACK FROM A PUBLISHED BLOCK, and that is why the
dynamo pass may ask for it one whole sub-pass before any magnetosphere exists. `confiningPressurePaOf`
+ `magnetopauseStandoffRadii` are the ONE answer; `deriveMagnetosphere` publishes what they return
rather than computing its own, so the induced-field question and the drawn bubble can never disagree
about where a magnetopause is.
BLAST: NOTHING HERE MAY READ `beltInnerEdgeRadii` OFF A BODY. Radiation stamps that field in pass 2c,
one pass LATER, so the belt torus's geometry comes from `beltInnerEdgeRadii(body, pack)` and
`beltScaleLengthRadii(field, pack)` - the belt model's own pure functions - and never from the
stamped value. Same reason `totalIncidentFlux` and `surfaceRadiation` are forbidden here.

### PHY-41 PAST ABOUT 1.9 JUPITER MASSES DENSITY IS NOT EVIDENCE OF ROCK - MASS DECIDES, FOR INFERENCE ONLY
BUCKET: DOMAIN + ARCHITECTURE - domain: electron degeneracy holds a hydrogen body near one Jupiter
radius, so past a couple of Jupiter masses density climbs with mass and says nothing about
composition. Architecture: the rule governs INFERENCE and must never reach a model that rewrites
authored data.
WHERE: `physics/makeup.ts` (`isFluidByMass`, `nominalGasDensityGcc`, `FLUID_GIANT_MIN_ME` /
`FLUID_GIANT_MAX_GCC`, the inference branch of `makeupFractions`); `physics/bodyEdit.ts`
(`makeupForGeomDensity`, `denserThanFluid`, the `outOfBand` of `editDensityAnchored`);
`SystemProcessor` emits `structure/overdense`. Gate: `physics/massDecides.spec.ts`.
RULE: "massive and lighter than 2.5 g/cc" tells a giant from a solid world only below the mass at
which the engine's OWN giant relation reaches 2.5 g/cc (1.86 M_Jup, 591 M_Earth - derived from
`gasGiantRadiusRe`, not a constant). Above it a body with NO stored makeup is fluid whatever its
density, and a density-driven edit HOLDS the composition and moves the radius. An implausible
density is tagged and explained (`structure/overdense`), never clamped or corrected.
WHY: B18/B17. CoRoT-3b is a measured 26.4 g/cc at 22 M_Jup - denser than iron, and hydrogen.
`makeupFractions` inferred it as 100% metal and `makeupForGeomDensity` re-inferred rock or iron on
every density edit, so "lock the mass, raise the density" and a Space Engine import both turned
super-Jupiters and brown dwarfs into "very large rocky planets". The class label often stayed a
giant; the body had ground, geology and a habitability score.
BLAST: NEVER ROUTE `isFluidGiant` OR `reconcileGiantMakeup` THROUGH `isFluidByMass`. The reconcile
REWRITES `body.makeup` and that reaches the save; an authored heavy solid world is a GM's statement,
not an inconsistency (steer, never stop). Measured: the bundled Mesklin (61 Cygni, 5 M_Jup, 672
g/cc, 5% gas by hand) would have become a gas giant. The cost, accepted: a giant ALREADY flipped to
iron by the old fault stays iron until the GM recomposes it.
BLAST: THE RULE KEYS ON MASS AND NOT ON ROLE (DATA-R22), SO STARS MOVE TOO. 98 dense stars in the
two bundled starmaps (M dwarfs and remnants) now infer `gas 0.8` where they inferred rock or metal;
no class or tag moved, but anything that newly asks a star for its makeup gets a different answer
than it would have. `denserThanFluid` is scoped to this regime on purpose: below it an ice giant
sits on the edge of its own envelope (Neptune 1.638 against 1.637 g/cc) and the tag would be noise.
The editor's density box no longer stops at a flat 30 g/cc in this regime (it sat below a 20 M_Jup
dwarf's nominal 36): the ceiling is read off this same envelope - PHY-49.

### PHY-49 THE DENSITY CEILING IS ONE FUNCTION OF MASS, AND WITH THE RADIUS HELD IT MUST BE ASKED OF THE RADIUS
BUCKET: DOMAIN + ARCHITECTURE - domain: past the mass-decides line density climbs with mass, so
no single figure can be both generous to a rock and enough for a brown dwarf. Architecture: a
limit that exists twice (a clamp and a slider end) and a limit that depends on the thing the
control is changing.
WHERE: `physics/bodyEdit.ts` - `maxDensityGcc`, `densityCeiling`, `MAX_D`, `OVERDENSE_HEADROOM`;
the only readers are `editDensity`, `editDensityAnchored` and `BodyBasicsTab`'s `denSpan`. Gate:
`physics/densityCeiling.spec.ts` (pure and mounted).
RULE: the top of the density slider and the clamp on the number box are the SAME call
(`densityCeiling(state, lock)`); the component holds no figure of its own. Below `isFluidByMass`
the ceiling is `MAX_D` (30). Above it, `OVERDENSE_HEADROOM` (2) times the dense edge of the body's
own fluid envelope - the edge `denserThanFluid` and `structure/overdense` already use (PHY-41) -
and never less than 30: 30 to ~6 M_Jup, 54 at 10, 72 at 13, 116 at 20, 421 at 63. Mass only,
never makeup or role (DATA-R22). It is an EDITOR limit: nothing on load, import, generation or
the processor reads it, and the Overrides density pin has no ceiling.
WHY: users asked for room for brown dwarfs (a flat 80 for dwarfs, 30 for super-Jupiters); the
owner chose mass-aware. The flat 30 sat BELOW the nominal density of anything past ~17 M_Jup, so
the first touch of the control on an ordinary 20 M_Jup dwarf (nominal 36) could only make it LESS
dense than it started, and CoRoT-3b (26.4) was within 4 g/cc of the stop.
BLAST: THE HEADROOM IS NOT A NEW NUMBER. 30 is 2.1 times the dense edge of the densest solid the
composition model builds (pure iron: 13.2 g/cc from a few Earth masses up, 14.2 at its trim
edge - compression saturates, so no solid in this engine is denser). The fluid ceiling takes the
same factor over ITS densest edge. The spec pins both halves; change `compressionFactor` or
`GAS_TRIM_LO` and it says which half moved.
BLAST: WITH THE RADIUS LOCKED, DENSITY IS MASS (M = rho R^3). Reading the ceiling off the current
mass there makes it rise as the slider is dragged, the slider's own span is that ceiling, and a
log slider whose top moves under the pointer runs away: each input event re-ranges the track and
the same pointer position asks for more. So `densityCeiling(..., 'radius')` depends on the radius
ONLY: 30 if a 30 g/cc body of that radius still has a 30 ceiling, else the mass limit read as a
density. That two-valued answer is exact only because the ceiling climbs faster than the mass
(~M^1.12); the spec asserts the property itself, every density on the way up, not one figure.
BLAST: A CLAMPED VALUE THAT CHANGES NOTHING DOES NOT RE-RENDER. Type 500 into a box whose body is
already at its ceiling: state is unchanged, Svelte leaves the input alone, and the field reads 500
over a body of 72. `onDenNum` writes the real figure back by hand. Any other clamped number box
bound one-way with `value={...}` has the same fault waiting (mass and radius clamp at `MAX_M` /
`MAX_R`; not fixed here). A body already ABOVE the ceiling shows its true density with the slider
parked at the end, and is not written until the author moves the control.

### PHY-39 AN OCCLUDER CAN ONLY RE-RADIATE WHAT REACHED IT, AND ITS SKY SHARE IS NOT ITS BEARING SHARE
BUCKET: DOMAIN + ARCHITECTURE - domain: two conservation faults with one shape, both of which
publish energy from nowhere. Architecture: TWO COPIES OF ONE WALK, which is how they came to
disagree by 30% of a star while 85 tests stayed green.
WHERE: `physics/observedStar.ts` - `starObservation` (the ONE walk), `occluderEffect`,
`occluderSkyShare`; `observedStarTags` consumes the walk with `bandsAsCovered` rather than keeping
its own. Gate: `observedStar.spec.ts`, "nothing re-radiates light that never reached it" and "the
tag and the reading are ONE answer, not two".
RULE: walk the occluders OUTWARD and hand each one only the power that got past the ones inside it.
Two chains run down that walk and they answer different questions: the BEARING chain is what this
observer sees (a band the bearing misses blocks nothing), the BOLOMETRIC chain is what each occluder
intercepts over the whole sky (a band the bearing misses still intercepts, and still glows). A band
therefore contributes infrared to a viewer it does not dim, which is correct - waste heat goes
everywhere.
RULE: `fraction` IS THE BEARING ANSWER AND `occluderSkyShare` IS THE SKY ANSWER. A ringworld's
fraction is 1 (a covered observer sees nothing) and its sky share is sin(w), about half a per cent.
Read the sky share off the fraction and a ringworld claims to re-radiate its star's entire output.
WHY: G54, found in the browser on the owner's own arrangement - a 0.3 swarm at 1 AU inside a
complete shell at 4.9 AU read an INFRARED EXCESS OF 130% OF THE STAR'S OUTPUT, because both were
handed the star's full luminosity. The shell only ever receives the 0.7 the swarm let past.
BLAST: THE GATE THAT CATCHES THIS IS A LAW, NOT A FIGURE - total re-emission over any stack of any
depth cannot exceed the star - because it has to hold for arrangements nobody has thought of. A
pinned number for one arrangement would have passed the others.
BLAST: THE SECOND COPY IS THE REAL LESSON AND IT SURVIVED THE FIRST FIX. `observedStarTags` had its
own occluder loop; the conservation fix landed in `starObservation` alone, so the MAP said 100% and
the TAG beside it said 130% - one question, two answers, and every existing test green because each
compared a surface against a number rather than against the other surface. The gate now compares the
two SURFACES across six arrangements. When one function grows a second caller with a slightly
different question, give the caller a FLAG, never a copy.

### PHY-48 AN EDITOR SHOWS A PHASE AT ONE STATED EPOCH, OR IT IS SHOWING A DIFFERENT QUANTITY ON EVERY BODY
BUCKET: DOMAIN + ARCHITECTURE - domain: `M(t) = M0 + n*(t - t0)`, so a mean anomaly is a number AND
an instant, and a catalogue always states the instant. Architecture: a stored pair that is one fact
(PHY-33) must be shown as one fact - displaying half of it publishes a number whose meaning depends
on a field no surface shows.
WHERE: `components/BodyOrbitTab.svelte` (`shownMeanAnomalyDeg`, `applyMeanAnomaly`, `writeOrbit`);
`physics/orbits.setPhaseAtEpoch` (the write) and `rephasedM0` (the read); the epoch is
`system.epochT0`, labelled through `temporal/utre.formatInstantMs` (UI-C14). Gate:
`components/BodyOrbitTab.epoch.spec.ts`.
RULE: the Mean Anomaly box shows `rephasedM0(orbit, system.epochT0)` - the stored phase re-expressed
at the system's reference epoch - and typing in it writes `t0 = epochT0` and `M0_rad = typed`
together. NOTHING STORED IS MIGRATED: opening the tab writes nothing, and an edit of any OTHER
element leaves `t0` and `M0_rad` exactly as they were (`writeOrbit` no longer writes the phase at
all; it used to re-write `M0_rad` from the box on every keystroke of every field, which was harmless
only while the box held the raw stored value). With no system to name an epoch the box falls back
to the stored phase and its label drops "at epoch".
WHY: user report from the bug run: *"two objects with identical orbital elements placed at
different times end up in different places."* `t0` is the instant a body was created or placed
(`Date.now()` in the generators, the display clock in `SystemView`'s placement routes, 0 in three
importers) and nothing showed it, so the same six numbers typed into two bodies were two orbits.
Measured in the gate with the epoch handling switched off: twins on a 2.5 AU orbit, placed 311 and
2,045 days into a campaign and given identical elements, sat 3.14 AU apart.
BLAST: A NEW SEMI-MAJOR AXIS IS A NEW MEAN MOTION, so the same stored phase is a different mean
anomaly at the epoch. The box is RE-READ after every non-phase edit rather than left stale, which
means dragging the distance slider moves the Mean Anomaly box on a body whose `t0` is not the
epoch. That is the honest reading of "the phase is held where it was stored", and it stops the
moment the GM types a mean anomaly (the orbit is at the epoch from then on). THE ALTERNATIVE WAS
WEIGHED AND NOT TAKEN: re-stamping `t0 = epochT0` on EVERY element edit makes the six boxes
independent, but a world just placed at the display instant (`t0` = now) would then swing round its
orbit by `dn * (now - epoch)` while its distance slider is dragged - years of phase in a long
campaign - where today it holds still. That changes what dragging feels like; it is the owner's
call, recorded in the handover.
BLAST: A PAIR. `processBarycenters` copies `t0` and `M0_rad` from the member with the later
`lastEditedT0` onto both (PHY-33), and `writeOrbit` stamps `lastEditedT0`, so typing a mean anomaly
on one member puts BOTH at the epoch on the next pass - gated through `process()`. A PINNED
`n_rad_per_s` (a pair member's, an l1/l2 point's) is respected because the read is `rephasedM0`,
which asks `orbitMeanMotion`; never recompute `sqrt(mu/a^3)` in the tab. Between a keystroke and
the processor's next pass a pair member's pinned `n` is one edit stale, so the box can lag one
pass on a pair whose separation is being dragged.
BLAST: `on:input={updateOrbit}` HANDS THE HANDLER AN EVENT. An optional `phaseTyped = false`
argument on `updateOrbit` is switched ON by every input in the tab, silently - which is why the flag
lives on `writeOrbit(phaseTyped)` and `updateOrbit()` takes nothing.
BLAST: NOT REACHED. `ConstructGeneralTab` shows and writes a construct's `M0_rad` bare, against the
construct's own `t0` (three sites) - the same shape on ships, owned by another stream and DATA-R29.
The Retrograde orbit checkbox flips the sign of `n` without re-expressing the phase, so a body whose
`t0` is not "now" jumps when it is ticked; that predates this entry and was left alone. The
propagator answers in AU: a position gate written as "less than 1" is a one-AU tolerance and
passes with the fault fully present (it did, once, in this gate's first draft).

### PHY-42 THE POSITION WALK MUST TERMINATE ON ANY DATA
BUCKET: ARCHITECTURE - a recursive walk over AUTHORED references is bounded by the data, not by the
code, and this one is called on every frame by every view.
WHERE: `physics/worldPositions.ts` `walkPositions` - the `resolving` set in `resolve`, and the
`selfAnchored` test in the attachment pass. Gate: `worldPositions.docking.spec.ts`, "a ladder with
nothing to stand on is still somewhere". The sibling walk is `transit/physics.ts getGlobalState`.
RULE: the walk recurses along `parentId` and `attachedTo`. A node met again while it is still being
resolved answers the origin for that one link, and the walk carries on. A structure attached to
ITSELF (a ladder at its anchor, RENDER-S51) that gets no offset from `attachedOffsetAu` must NOT ask
for its structure's position - that is its own - and falls through to its own orbit instead.
WHY: a user report of 2026-09-26 (Discord triage B9, not a board id): a space elevator sent to L2
from the Orbit tab froze the system view, and then the site on re-entry. A co-orbital node is
re-homed onto its world's own host, so the ribbon hung from a star: no geostationary, no ladder,
`attachedOffsetAu` null, and the fallback `resolve(structure.id)` resolved the node being resolved -
`RangeError: Maximum call stack size exceeded` in the 2D, 3D and states walks, on every frame, and
again on load because the save carried the state. The same throw needs no L-point: edit a world's
rotation until its geostationary is only a fallback and an elevator already standing on it has no
ladder either.
BLAST: `getGlobalState` already carried the self guard (`if (structure !== c)`) and the walk did
not - one rule written twice, one copy missing half of it. It still has NO cycle guard: `attachedTo`
A -> B -> A recurses there (hand-edited data only; not fixed). `SystemView absolutePositionOf`
recurses on `parentId` unguarded too.
BLAST: `orbits.ts solvePerifocal` reads a non-numeric `M0_rad` or `t0` as zero for the same reason:
one NaN position is inherited by every child of the body.
BLAST: THE LOAD HEAL IS NARROW ON PURPOSE. `importFixup.fixUpImportedSystem` puts a SURFACE-ONLY
mega that carries a co-orbital marker back on the world it stood on (relevance, UI-B2: there is no
reading of "an elevator at L2" to keep). It touches no other node; the guard in the walk is what
makes every other bad reference harmless rather than repaired.

### RENDER-S47 A STAR DIMMED TO NOTHING IS AN ABSENCE ON THE MAP, AND READS AS THE WRONG OBJECT
BUCKET: IMPLEMENTATION - durable: a MARK is not a READING, and a derived quantity that reaches zero
needs a legibility floor at the drawing layer and nowhere else. The ring is this code's.
WHERE: `starmap/starGlyphLaw.ts` - `GLYPH_DIM_FLOOR`, `floorGlyphGain`, `occlusionRingArcs`,
`ringArcPath`, `OCCLUSION_RING`; applied in `starmap/systemStars.visualStarOf`; drawn by
`components/Starmap.svelte`, `starmap/Starmap2DView.svelte` and `starmap/starmapScene.ts`.
RULE: the floor is the MAP'S and never the physics'. `observedStarReading` still returns
transmission 0 and the `stellar/dimmed` tag still says 99 magnitudes; only the GLYPH is lifted, and
lifted as ONE factor over the whole gain so the hue cannot move - per channel would floor the blue
first and turn a reddened star grey at exactly the depths where the reddening matters most.
RULE: the ring's GAPS ARE THE LIGHT STILL GETTING OUT - a 30% swarm draws a ring 30% closed, a
complete shell draws a closed one, and the closed case is ONE arc rather than six meeting end to end
(touching arcs leave hairline seams at the moment the picture must say "sealed"). Its colour is a
fixed amber and NOT the star's, because it is the thing standing in front of the star and has to
stay visible on a star the same occlusion has dimmed to an ember.
WHY: owner, 2026-08-30, on putting a Dyson sphere around a star: *"it looks like a black hole! No
sign of the IR anomaly - suspected megastructure warning on starmap level."* Coverage 100% means
transmission 0 means #000000, which is honest photometry and, on a black map, an absence.
BLAST: THE TWO HALVES ARE COUPLED BY CONSTRUCTION, and the gate says so: anything dark enough to be
mistaken for a hole is far past the anomaly threshold, so it always carries a ring. Do not floor the
glyph without the ring or the map merely lies more quietly.
BLAST: one arc list, three surfaces - the two SVG maps share `ringArcPath` (the large-arc flag only
shows up past a half turn, which is exactly the heavily-occluded case) and the 3D map bakes the same
list into a canvas texture cached per 5% bucket. TAG-20 is the entry recording what a marker added
to one renderer and not the others costs.

### UI-C13 A HAND-OFF TO A NEW WINDOW HAS THREE WAYS TO FAIL AND ALL THREE WERE SILENT
BUCKET: ARCHITECTURE (product contract) - a user-triggered action that produces NOTHING VISIBLE is
indistinguishable from a crash, and the browser gives exactly one signal that nobody was reading.
WHERE: `reports/openReport.ts` (`openSystemReport` - the ONE stash-then-open, and the failure
sentences); its two callers `routes/+page.svelte` (`handleStarmapReport`) and
`components/SystemView.svelte` (`handleGenerateReport`). Gated by `reports/openReport.spec.ts`.
RULE: the module that opens an auxiliary window RETURNS what happened and the caller shows it.
`window.open` returning `null` is a BLOCKED POPUP and is the only notice the browser gives - it must
never be discarded. A precondition failure (no system open) must not be an early `return` either:
the starmap rail reaches the report with no system loaded as an ORDINARY path, not an edge case.
WHY: [[B113]](b), owner: *"The Reports appears to not work at all for me - the window no longer opens
with the paper report."* Measured on BOTH channels before anything was changed - prod v3.0.164 and
beta v3.0.258 behaved identically: with no system open `window.open` was never called at all (0
calls, no stash written); with a system open it was called once and returned `null`. Neither logged,
alerted, nor marked the UI. The three-way split matters because the two faults look the same from
the outside and have different fixes.
BLAST: THE REPORT DOCUMENT WAS NEVER AT FAULT and the measurement is what proved it. v3.0.205 (the
A80 unit sweep) was the leading suspect - the only commit to touch reports since prod - but /report
renders the complete paper report on beta with an empty console when reached directly. A render that
throws and a window that never opens are the same user report and opposite bugs; reproduce on the
REPORTING channel before believing a commit did it.
BLAST: the stash is `sessionStorage`, which a new tab inherits as a COPY at creation. It is written
BEFORE the open and is not a size risk - the largest system in the real-user corpus serialises to
60 KB against a ~5 MB quota - but a throw there is now caught rather than taking the open down with
it, because a quota failure would otherwise present as this same silence.

### UI-C14 A DATE ON ANY SURFACE IS THE CAMPAIGN'S DATE, AND ONE FUNCTION SAYS SO
BUCKET: ARCHITECTURE - a two-line idiom repeated at call sites is a rule nothing enforces, and the
surface that had not yet copied it invented Gregorian instead.
WHERE: `temporal/utre.ts` - `formatInstantMs` (unix ms -> the campaign calendar) and
`activeCalendarOf`. Readers: `reports/ReportDocument.svelte` (`epochLabel`),
`components/ShipLogPane.svelte` (`formatLogTime`), `routes/catalogue/+page.svelte`
(`followClockLabel`). Gated by `temporal/calendarFormat.spec.ts`.
RULE: nothing outside `utre.ts` writes `resolveCalendar(unixMsToMasterSeconds(ms), cal)` again, and
nothing renders a campaign instant through `new Date()`. `formatInstantMs` returns NULL rather than
a Gregorian guess when there is no calendar, so each surface keeps its own documented fallback (a
ship log wants ISO, a clock strip wants a sentence) while the calendar path itself cannot differ.
WHY: [[B113]](a), user: *"The Epoch in the 'Generate Reports' is not updating to the Epoch I have
set in the settings calendar."* `ReportDocument` rendered `new Date(system.epochT0).getFullYear()`
unconditionally. Measured live on beta: the clock strip read "00:00:00, Monday 1st January, 2323 AD"
while the report's Epoch cell read "2025" for the same campaign at the same instant.
BLAST: the report is a SEPARATE ROUTE fed by a one-shot sessionStorage payload, so it can only
render what the payload carries - the calendar had to be added to the stash (`temporal`) before the
formatter was reachable at all. Any future report field that shows a date needs nothing more, but a
NEW report-like route does: give it the payload, not a second resolver.
BLAST: the report's "DATE:" header line is deliberately left as a real-world ISO date. It is when
the paper was PRINTED, not an in-world instant, and putting it on the campaign calendar would claim
a fiction the field does not mean.

### DATA-R36 ONE ANCHOR SAYS WHICH REAL INSTANT A TICK IS, AND EVERY CALENDAR DERIVES FROM IT
BUCKET: ARCHITECTURE (scattered constants) + DOMAIN - a clock counting seconds since the big bang
is a number with no meaning until something states which of its ticks is a real date. That
statement is DATA, it exists once, and nothing may hold a private opinion of it.
WHERE: `static/temporal/calendars.json` - `temporal_anchor` (`master_t`, `utc`, `stake_utc`) and
each calendar's `epoch_utc`. Code: `temporal/utre.ts` - `anchorUnixEpochMasterSeconds`,
`calendarEpochOffset`, `setRuntimeTemporalAnchor`, `anchorMasterSeconds`, `unixMsToMasterSeconds`,
`masterSecondsToUnixMs`; `temporal/defaults.ts` - `applyTemporalRegistryConfig` (adopts the anchor
BEFORE the registry), `adoptShippedCalendarEpochs`, `defaultCampaignStartSeconds`. Gated by
`temporal/anchor.spec.ts` and `temporal/eclipseAnchor.spec.ts`.
RULE: a shipped calendar states its zero as `epoch_utc`, a real instant, and its `epoch_offset_t`
is DERIVED from the anchor on load - whatever is stored in that field is ignored. A calendar with
no `epoch_utc` (a GM's own, or an old save) keeps its stored offset untouched. `epoch_offset_t` is
therefore a CACHE for our calendars and DATA for theirs, and the discriminator is `epoch_utc`.
THE CACHE MUST BE KEPT IN SYNC, and this is not tidiness: the calendar editor's Epoch Offset field
binds straight to `epoch_offset_t`, so a stored value that disagrees with the derivation is shown
to a GM as a number that is both WRONG and INERT. That shipped in the first cut of G62 - the editor
displayed 435084559692049800, 297 years stale, while the engine used the derived value.
`anchor.spec.ts` now asserts stored == derived for every shipped calendar.
A GM WHO TYPES THEIR OWN ZERO OWNS IT: the editor sets `epoch_gm_authored` and drops `epoch_utc`,
and `adoptShippedCalendarEpochs` skips any calendar carrying that flag. Without it, adoption - which
exists to carry OUR correction into saves holding OUR calendar unmodified - would silently overwrite
a reckoning somebody chose, which is the steer-do-not-stop rule broken by a repair pass.
Move `temporal_anchor.master_t` and every shipped calendar moves with it, together, by the same
amount - that is the property the gate asserts and the reason the mechanism exists.
WHY: [[G62]], owner: *"The main clock is 'seconds from big bang' but we need a genuine stake in the
sand to the gregorian calendar... I put in a correction number to try and do this but I am not sure
it works entirely as planned."* It did not. MEASURED before anything was changed: four calendars
each carried an independent absolute offset, and three of the four disagreed with the code anchor
by three DIFFERENT amounts - Earth Gregorian zero at 297 BC (should be 1 AD), Mayan Haab at 3408 BC
(should be 3114 BC), Chinese Lunisolar at 2553 BC (should be 2697 BC); only the RATIO_LINEAR
Stardate was right. So the shipped app rendered a clock seeded at 1 January 2026 as "00:00:00,
Monday 1st January, 2323 AD", and that string was read off both prod and beta.
BLAST: THE DRIFT IS NOT `Y + D`. `resolveBucketDrain` computes `working = local - floor(local/Y)*D`,
so one displayed year consumes `Y*Y/(Y-D)` seconds of local time. The shipped `drift_per_year_t`
of 20925 therefore ran 13.1 s/yr SLOW, and the obvious-looking "correction" to 20952 (which assumes
365 d + D = a mean year) runs 13.9 s/yr FAST - two wrong answers either side, from one misreading.
The value that lands is 20938, at 0.089 s/yr. Anyone retuning this must invert the ACTUAL
expression, not the intuitive one.
BLAST: SUPERSEDED BY A92 - THIS CALENDAR NOW HAS A REAL LEAP DAY AND IS EXACT. It is recorded
rather than deleted because the shape of the error is the lesson. Until A92 wired them,
`leap_logic.threshold_t` and `apply_to` were declared in the data and read by nothing; the surplus
was smeared evenly instead of inserting 29 February, so the model was exact only at `stake_utc` and
wandered up to 11.6 h either side - the DATE stayed right and the CLOCK TIME did not. The residual
was never a mistuned rate: half a leap day is 12.0 h and the measured worst case was 11.63 h, which
is the same number. See A92 for the mechanism that replaced it and why a bucket cannot state the
Gregorian rule at all.
THE WOBBLE IS THE MISSING LEAP DAY, NOT A MISTUNED RATE, and the arithmetic says so: a constant
seconds-per-year correction is a straight line through a staircase that inserts a WHOLE DAY every
four years, so the best possible fit leaves a sawtooth of half a leap day - 12.0 h - and the
measured worst case across 1900-2100 is 11.63 h. No value of `drift_per_year_t` improves on that.
Anyone asked to make this calendar eclipse-accurate must add a real leap RULE (or navigate by
instant instead), not retune the rate.
BLAST: A SHIPPED CALENDAR'S EPOCH IS THE APP'S, NOT THE SAVE'S. Every real starmap carries a copy
of all four calendars, so without `adoptShippedCalendarEpochs` an existing campaign would render
297 years out for ever AND - its copy no longer matching shipped - B112's delta would write the
whole app library back into the file. Adoption is keyed on `id` and touches only the epoch fields
and `leap_logic`; the key, format and lookup tables stay the GM's. This is the cost DATA-R32
already states ("if a later version CHANGES one, campaigns follow the new definition"), paid on
purpose for the first time.
BLAST: ECLIPSE TIMINGS WERE THE ACCEPTANCE TEST AND ONLY HALF OF IT IS REACHABLE. The anchor half
is gated exactly. The other half is not the anchor's: Luna in the bundled Sol carries
`Omega_deg: 0` and `omega_deg: 0` - the node that sets where eclipse SEASONS fall is a placeholder
- and `eclipses.ts` holds elements FIXED by documented decision (PHY-6, `approximate: true` on
every prediction). Measured on this build: the first Earth eclipse after 2026-06-01 is 2028-09-22,
a 0.597 partial, 771.7 days from the real total of 2026-08-12. A correct anchor does not move that
by one second. Closing it needs real elements for Earth and Luna plus nodal precession - a physics
item, filed on the board, and `temporal/eclipseAnchor.spec.ts` records the gap with its numbers.
BLAST: THE RESOLVER IS TOTAL OVER WHAT THE EDITOR'S BOXES CAN HOLD (user report 2026-09-12, "custom
calendar completely bricks sse"). A unit length is whatever a GM typed - 1.62, 46043873.28, a blank -
and `BigInt(x)` THROWS on anything not whole; the resolver runs on every clock tick and the save
carries the calendar, so one fractional second was a throw per frame and per load.
`resolveBucketDrain` now works in TICKS (thousandths of a second, `ticks` / `signedTicks`): exact
for a fractional unit, and bit-for-bit the old answer for a whole-second calendar (360,000 instants
compared across the shipped calendars, no differences). `resolveCalendar` catches and answers with
the raw tick. Never write `BigInt(<authored number>)`; `wholeClockSeconds` is the safe form outside
the resolver (`SettingsModal applyBucketYearOverride` had the same throw). Gate:
`temporal/calendarSafety.spec.ts`.
BLAST: A NEGATIVE `drift_per_year_t` IS HONOURED - a year shorter than its whole days, one unit
taken OUT in the year the deficit reaches the threshold. It was silently ignored. And the first
guess at the year is the EXACT mean year as a fraction: a GM's new calendar has its zero at the big
bang, a year index near 1.4e10, where the old guess (Gregorian's 97/400 whatever the cycle said; a
truncated division for a bucket) could miss by hundreds of years - outside the eight-step search -
and print a garbage date.
CAVEAT (found 2026-11, NOT fixed): ADOPTION IS KEYED ON `id` AND THE EDITOR RE-STAMPS EVERY `id`.
`EditTemporalModal handleSave` writes `CAL_<slug of key>` onto all calendars, shipped ones included
(`EARTH_GREG` becomes `CAL_earth_gregorian`). After any Save there, `adoptShippedCalendarEpochs` no
longer recognises that campaign's built-ins, and nothing is `sameAsShipped`, so B112's delta writes
all four into the file. The re-stamp is also the only thing keeping a GM's edit to a built-in's
`leap_logic` alive - with the id intact, adoption resets it on the next load - so the two must be
changed together.
### RENDER-S48 A MODEL DRAWN IN ITS HOST'S CURRENCY MUST BE SCALED BY THE HOST'S LIVE RADIUS
BUCKET: ARCHITECTURE - a build-time snapshot of another object's drawn size is stale by the next
frame, and the units silently square if the caller also scales by length.
WHERE: `holo/scene.ts` - `attachMegaVolume` (tether built with `hostRadiusScene: 1`), the
`surface-stand` branch in `updateConstructs`; the precedent is `updateRings`
(`rv.pivot.scale.setScalar(parent.screenK)`) and the same pair in `updateLabels`.
RULE: geometry expressed in multiples of a HOST's radius is built in UNIT host-radius currency and
multiplied every frame by that host's live drawn radius - `radiusScene * (screenK ?? 1)`. Never
bake `bodyRadiusScene(host, ...)` at attach: the host's drawn size moves with the body-size dial,
with the zoom-dependent screen floor (`screenK`), and with whether the scene was built at system or
body level - all three change after the attach runs. Keep the unit span as its own field
(`megaUnitSpan`) and derive `shipLen` from it per frame, because framing and the pixel LOD read
scene units.
WHY: the space elevator's ribbon. Its `surface-stand` branch set `scale.setScalar(1)` and was then
overwritten by the trailing `setScalar(drawnLen)`, so the ribbon was scaled by its own length -
currency squared - and a 5.6-Earth-radii beanstalk drew as a tick a fraction of the globe. The
build-time host radius was wrong independently (hardcoded `systemLevel: true`, no `screenK`), which
is why the same instance drew different lengths on different rebuilds. THREE sightings before it
was named, and DEAD CODE hid it: the comment said the scale was 1 and the next statement disagreed.
BLAST: any new host-relative geometry (a phase-5c interior floor, a soletta aimed at a world). A
`setScalar` in a branch that a later unconditional `setScalar` overwrites is the shape to grep for.
CORRECTION (v3.0.291, see RENDER-S50): the live-radius multiply is right for the BASE and the WIDTH of a
host-relative structure and WRONG for its REACH. A length in multiples of the globe's radius follows
the globe's readable law - a readable Earth is drawn hundreds of times its true proportion - while
the Moon's orbit is spread by a different, gentler law, so an 8-radii ribbon reached past the Moon.
Reach belongs to the satellite law. `megaUnitSpan` is gone; the tether is unit parts laid out per
frame by `tetherLayout`.

### DATA-R37 A BUNDLED EPHEMERIS IS ELEMENTS *AND* A MEAN MOTION, AT A NAMED INSTANT
BUCKET: DOMAIN + ARCHITECTURE - domain: a real orbit's rate is set by the TOTAL mass, so `n` is not
derivable from the primary's `mu` alone. Architecture: four files ship the same Sol and nothing was
keeping them equal.
WHERE: `scripts/ephemeris/solElements.cjs` (the source tables) and `calibrateSol.cjs` (the writer);
the four bundled files it maintains - `static/example-starmaps/Local_Neighbourhood-Starmap.json`,
`Local_Neighbourhood_SciFi-Starmap.json`, `static/examples/Sol_2030-System.json`,
`Sol_Expanse-System.json`. Gated by `system/solCalibration.spec.ts`.
RULE: the bundled Sol is calibrated to ONE datum - the anchor's `stake_utc`, 2026-09-01T12:00:00Z -
and every calibrated body carries `t0` = that datum, real elements for it, AND an explicit
`n_rad_per_s`. Re-run the script rather than hand-editing a planet; it is idempotent and it writes
all four files, which is the only thing stopping them drifting apart.
WHY: [[G62]] part 2, owner: *"before there was no point in aligning the planets to reality as time
was arbitrary - not now."* Every planet shipped with `Omega_deg: 0` and `omega_deg: 0` - placeholders,
because until the anchor existed there was no instant for them to be right AT.
BLAST: THE MEAN MOTION WAS THE WHOLE FAULT ON LUNA, and it is invisible in the elements. The engine
derives `n = sqrt(mu/a^3)` from the PRIMARY's mu, which for the Earth-Moon pair ignores the Moon's
own 1/81 share: 27.45179 d against the real sidereal 27.32166, so 0.13 d of phase EVERY lunation and
3.1 days over two years. Correct elements with that `n` still put the eclipses in the wrong months -
the first predicted one moved only from 771 to 742 days out. Storing `n_rad_per_s` from the same
table as the elements fixed it (`orbitMeanMotion` respects it - PHY-33 - and `SystemProcessor`
prefers it for the displayed period, so motion and readout cannot disagree). ANY future bundled
ephemeris needs the same treatment; a satellite of a non-negligible secondary is the general case.
BLAST: WHAT THE CALIBRATION BUYS, MEASURED, so nobody oversells it. The Sun's longitude lands within
0.5 deg (dates and seasons are right). The Moon lands within about a DAY of phase, because Meeus's
MEAN elements omit the periodic terms - evection 1.27 deg, variation 0.66 deg - that a fixed-element
Kepler orbit cannot carry. At the real 2026-08-12 total eclipse the engine now puts the Moon 1.29 deg
from the Sun at 0.75 deg ecliptic latitude - a new moon near the node, which is the GEOMETRY of an
eclipse - where before it was 771 days from any alignment at all. That makes eclipse SEASONS right
and eclipse TIMINGS still approximate: totality needs about a tenth of a degree.
BLAST: LUNA'S NODE IS RIGHT ONLY AT THE DATUM. It regresses 19.3 deg/yr in reality and the engine
holds elements FIXED by documented decision (PHY-6), so the eclipse seasons stop moving. Expect the
calibration to hold for months either side of the datum and to decay over years. Closing that means
nodal precession in the propagator - a separate item, and one that touches every system.
BLAST: THE FILES HAVE DIFFERENT INDENTS - the starmaps are 1, the system files 2 - and
`JSON.stringify` at the wrong one reflows everything. Doing exactly that turned this ten-body change
into a 15,596-line diff on one map and 20,840 on another; the diff stat caught it and it was
reverted. `detectIndent` exists for that reason. DATA-R14 with a bigger blast radius.

### DATA-R38 A HIERARCHY INFERRED FROM STATE VECTORS IS NESTED HILL SPHERES CHOSEN BY SIZE, WITH PAIRS AS HOSTS
BUCKET: DOMAIN + ARCHITECTURE - domain: Hill spheres NEST, so a body's host is the SMALLEST sphere that
both contains and binds it, never the one it sits "deepest" in by ratio; a Hill radius is judged against
the mass its owner ACTUALLY orbits; and a pair is a host in its own right, because a circumbinary body is
unbound relative to either member alone. Architecture: pairs must exist WHILE lighter bodies are being
placed, not be discovered afterwards, and every orbit is derived ONCE, at the end, from world states.
WHERE: `import/ubox/hierarchy.ts` (`inferHierarchy`: placement, pairing, elements), `import/ubox/convert.ts`
(a pair becomes a `barycenter/auto` node, parents before members), gates `multiRoot.spec.ts` (every one
seen red against the v3.0.287 code) and `hierarchyPins.spec.ts` (every single-star fixture pinned
field-for-field). The SpaceEngine importer reads `ParentBody` from its file and has no inference at all.
RULE: (1) the host is the smallest Hill sphere that contains and binds the body; the root's is infinite,
so it is the fallback without a special case. (2) A Hill radius is `hillRadiusAU(a, e, m, hostMass)` with
the mass the owner orbits - a moon's against its planet, a pair member's against its partner on their
relative orbit (the formula overshoots for the heavier member, harmlessly: the smaller sphere still wins
near the lighter one). (3) A satellite at or above the promote ratio of its host (`pairThresholds`)
becomes half of a pair AT THE MOMENT IT IS PLACED - bodies are placed heaviest first, so every lighter
body sees the pair as a host - and the host's satellites outside the pair's separation move up to the
pair. (4) Pair members are emitted in the coupling pass's OWN convention: one relative orbit, both members
with its e, i, Omega, M0 and epoch, a split as a * m_other / M, the heavier member's omega opposed, one
mean motion - so `processBarycenters` finds every number settled and moves nothing.
WHY: [[B114]], measured on two users' files. The single-root code let a non-root STAR compete on a depth
SCORE (distance / Hill radius): 16 AU into Acher's 1,700 AU sphere scored 0.0097 against 0.09 for Bonae's
0.039 AU into Onae's 0.43 AU sphere, so the star took the moon - the root had been EXCLUDED from that
score for exactly this reason, which hid the fault until a second star existed. It judged every Hill
radius against the ROOT's mass: Uitaminus's sphere came out 1,181 km against the star where it is 120,000
km against Lajerra, so Aycrum at 29,920 km became a planet, and Plunxiapus at 66,050 km from Maei (a
moon, sphere 11,060 km instead of 337,000) was thrown to the star and DROPPED as unbound. And a
circumbinary planet 400 AU from a 40 AU pair was dropped too, until pairs became hosts during placement:
relative to either star alone it is hyperbolic.
BLAST: the emitted convention and the coupling pass's tie-break are ONE decision. `processBarycenters`
takes the HEAVIER member as its reference when neither has been edited and both carry a shape; change
that tie-break and every imported pair's members swap sides on the first process(). The
"process() finds nothing to change" gate in `multiRoot.spec.ts` is what catches it.
BLAST: the RECONCILER's promotion is still the M0-plus-pi convention (PHY-33's recorded seam), so a pair
the IMPORTER emits stays put through process() (gated to under 1 km on the reporter's file) while a pair
the reconciler forms later from a re-homed or edited body may step an eccentric member round its orbit.
RULE (5), [[B151]]: when a pair takes the place of a member of an enclosing pair, that enclosing pair's
mass and mass-weighted state are summed again from its members, up the chain - a pair node is a SNAPSHOT
taken when it formed, and nothing else refreshes it. A pair of pairs is named from its pairs, never ids.
TRAP, [[B151]]: Universe Sandbox shows and sets a BODY's orbit, never a barycentre's, so a user who puts
the heavier star of a pair on a circle has left the PAIR on whatever orbit that star's swing leaves it.
The file's state is the truth (it is what the program would simulate); the importer keeps it and names
the difference in the report (`shownOrbitMismatches`), and must not swap in the orbit the star showed.
BUT FIRST READ THE PULL SWITCH, [[B152]]: Universe Sandbox can switch off a body's gravity on others -
bit 0 of its `Flags` clear (370 against the usual 371). The B151 reporter's thin ellipse was THAT, not
the trap above: his companion pulled on nothing, so his star really ran on its circle. RULE (6): a body
with its pull off is massless to `inferHierarchy` (never a host, never paired, orbits on its host's mass
alone); `convert.ts` reads the bit only when some body in the file has it set. Proved by a four-body run
of his save that reproduced his own in-program readings with the pull off and matched none with it on.
The engine has no such switch, so on load the reconciler pairs the two anyway - and gives the PAIR the
star's orbit, which is what the user saw.
BLAST: `hierarchyPins.spec.ts` will go red on ANY placement change that moves a one-star file. Read the
diff before regenerating; the pin's header records the eleven Hystrine nodes that moved at v3.0.288 and
why each was the fix showing.

### DATA-R39 A RE-HOME IS AN IMPORT OF THE BODY'S OWN STATE, AT THE DISPLAY INSTANT, IN THE NEW PARENT'S FRAME
BUCKET: DOMAIN + ARCHITECTURE - domain: "orbit a different host without moving" is a state-vector problem -
position AND velocity at one instant become the elements about the new host, and that instant is the
epoch; when the state is unbound the only honest orbit is a circle at the current distance. Architecture:
one conversion (`elementsFromState`, the importer's own core), one state walk (`computeWorldStates3D`, the
position walk with velocity as a second operand), one host-list rule (`hostCandidates`, shared with the
construct picker).
WHERE: `system/reparent.ts` (`reparentBody`, `hostCandidates`, `roleHintUnderHost`),
`physics/worldPositions.computeWorldStates3D`, `import/ubox/kepler.elementsFromState`; the control is in
`BodyOrbitTab.svelte` behind its OWN "Re-home..." disclosure at the foot of the tab (the shared
Advanced disclosure went with A106 - UI-C22) and `BodySidePanel` hands it `nowMs`. Gate:
`system/reparent.spec.ts`, each case seen red with its half of the fix removed.
RULE: derive every element from the world state at `nowMs` and stamp `t0 = nowMs`. Never keep an old
mean anomaly on a new host - a circle is not an orbit without its phase (DATA-R29, B111): with the
elements kept, Luna handed to Jupiter landed 8,750,351 km from where it was. Derive IN THE FRAME THE WALK
READS the orbit in: a satellite's elements are quoted in its parent's equator, so undo that rotation
before converting - with the rotation dropped, a moon handed to Uranus was 3.68 BILLION km out. Use
mu = G * hostMass, the propagator's own, so the stored orbit reproduces the state exactly (velocity to a
part in a million in 'kepler' mode). Refuse only a cycle (a host beneath the body); everything else is
allowed and left to the stability tags.
WHY: [[G64]], the owner's ask, with the trap already paid for by B111.
BLAST: the 'circular' fallback preserves position and orbital plane, NOT speed - Luna handed to Jupiter
arrives at 30 km/s against a 0.6 km/s escape speed, so no ellipse exists and the circle is 279 years
round; it stays where it is while Earth leaves. The processor writes `hostMu` only on barycentres and
pair members, so a plain body's is the re-home's to set. A retrograde result follows the importer's
convention (i > 90 AND `isRetrogradeOrbit`) for consistency with imported bodies - and that convention is
itself a recorded seam ([[B115]]): the 3D propagator honours both signals, so such a body runs prograde
in the holo view.

### RENDER-S50 A STRUCTURE HUNG ON A PLANET IS PLACED BY THE SATELLITE LAW, NOT BY THE GLOBE
BUCKET: ARCHITECTURE - two scale laws coexist around a planet (the globe's readable radius and the
satellites' spread), and anything sized by the wrong one detaches from its neighbours.
WHERE: `rendering/scaleLaw.ts` `satelliteDrawDistance` + `moonSpread` (moved out of scene.ts, where
the formula lived twice); callers `holo/scene.ts` updatePositions (satellite branch),
`buildMoonOrbitRing`, `updateSurfaceConstructs` (the tether layout); `constructs/megaGeometry.ts`
`tetherLayout` / `tetherAltitudesKm` / `equatorialAnchor`; the 2D twin is
`SystemVisualizer.svelte` `drawTetherRadial`, through the same `scaleBoxCox` the moons use.
RULE: a moon, its orbit ring, a station, and any structure reaching a stated radius from its planet
(a beanstalk's geostationary dock, its counterweight) all ask ONE function for their drawn distance
from the planet's centre: `satelliteDrawDistance(offAu, kHelio, localScale, parentRadiusScene,
moonRadiusScene, compression)`. It is monotonic in `offAu` at every dial position, so geostationary
is always drawn inside the Moon's orbit, and a dock coincides with a station at the same radius by
construction. The BASE of a surface-stand structure is the host's DRAWN surface (`radiusScene x
screenK`); widths and knobs are host fractions FLOORED IN SCREEN PIXELS (`TETHER_MIN_WIDTH_PX`),
the same instrument as RENDER-S43; when the whole structure falls inside the floored globe it is
hidden and the glyph carries it. A tether's geometry is UNIT parts (a 1x1x1 box, a unit ball, a
unit rock) laid out every frame - nothing about its size is decided at build. A geostationary
tether's anchor is on the EQUATOR: the shape declares `anchorLatitudeDeg: 0` and the stand-up drops
the id-hashed landing site onto the host's LOCAL equator (`equatorialAnchor`; local +Y is the spin
axis because mesh.quaternion = tilt x spin). The 2D structure seam reads the record
(`render2d.structure`: 'orbit-line' / 'radial' / 'glyph') - the last family test is gone.
WHY: the owner's 2026-09-02 sightings after S48's fix: the ribbon, scaled by the globe's readable
radius, reached PAST the Moon at readable body sizes; at true size it vanished (1%% of a floored
globe is a fraction of a pixel); and the beanstalk circled the pole, because `surfacePointFromId`
draws latitude uniformly. The GM's 2D map never drew it at all: `render2d.structure` was 'glyph'.
BLAST: any host-relative structure (a phase-5c interior floor, an orbital ring around a world, a
soletta aimed at a world): its drawn radius is the satellite law's answer, never a multiple of the
globe. Grep for `radiusScene *` near a `parentId` to find the next violation. And the 2D map has
its OWN twin of the law (`scaleBoxCox` on distances AND radii); a structure drawn in 2D goes
through it or it will not meet the disc edge.

### RENDER-S51 AN ATTACHED CONSTRUCT IS PLACED BY THE PROPAGATOR, IN ITS STRUCTURE'S FRAME - NEVER BY A RENDERER
BUCKET: ARCHITECTURE - three views, one answer. A renderer that applies a spin of its own to a
docked thing draws it somewhere the other views do not.
WHERE: `constructs/docking.ts` (pure: `ladderPorts`, `anchorLocalDir`, `hostFrameDir`,
`attachedOffsetAu`, `nearestAttachment`, `dockSpeedMs`, `dockMatchSpeedMs`, `effectiveAttachment`);
`physics/worldPositions.ts` (the attachment pass in `walkPositions`, before the orbit; the `attach`
op on all three walks); `transit/scheduler.ts` (the sampler's Docked branch; the reconciler stamps
`attachedTo`); `TransitPlannerPanel.svelte` (dock levels as destinations, `arrivalDock`); the
record's `capabilities.docking` ('ladder' | 'anywhere' | 'point'); `holo/scene.ts`
`updateSurfaceConstructs` (the tether reads its ray from its PROPAGATED position and never locks).
RULE: a construct with `attachedTo` - or a ladder structure, which is attached to ITSELF at the
anchor - gets its world position from ONE function, `attachedOffsetAu`, added to its structure's
HOST position, in every walk (2D, 3D, states). It outranks `orbit` (the create path leaves a
placeholder orbit at the host's radius). The frame point is stored in the STRUCTURE's rotating
frame: a level radius on the anchor ray for a ladder (the anchor's longitude is authored
`surface_anchor` or the id hash the renderer always used; the shape's `anchorLatitudeDeg` forces the
equator), a bearing at the structure's epoch plus a latitude for a rim or shell, nothing for a hull.
The host's spin in the propagator MIRRORS the renderer's: -(t/P)*2pi about the scene pole IS a
prograde +(t/P)*2pi about physics +z, then the tilt turns the physics (x, z) pair - `hostFrameDir`,
pinned by the gate at a quarter turn and at a 90-degree tilt. A journey docks by flying to the
HOST at the level's radius (`parkingOrbitRadius_au`) and carrying `arrivalDock`; the sampler hands
the ship to the structure at arrival (ladder: the level; anywhere: the nearest point of the rim it
reached, held at the structure's epoch so it rides the rim), and the reconciler stamps
`attachedTo` + `placement: 'Docked: <structure> - <level>'` + `flight_state: 'Docked'`,
idempotently. CO-ROTATION IS NOT ORBIT: `dockMatchSpeedMs` is the gap between a circular orbit at
the docked radius and the structure's own speed there (~0 at GEO, ~7.4 km/s at the anchor, a
Niven rim over 1,000 km/s) - the planner STATES it and never refuses.
WHY: the owner's 2026-09-03 requirement (design 7c). The only attached placement before this was
the renderer's surface lock, which captured a bearing once in scene space and spun it itself - so
the GM's plan view and the holo could not agree on where an anchor was, and no ship could be told
to sit on the ribbon at all.
BLAST: any new "sits on / rides with" relationship (a ship on a ring floor, a habitat on a shell, a
tug clamped to an asteroid): declare `docking` on the record, express the point in the structure's
frame, and let `attachedOffsetAu` place it. A renderer that computes such a position itself is the
fault this entry names.
ADDENDUM (v3.0.324, the owner's first flight to a dock, 2026-09-06): the ship "did an orbital transfer,
was orbiting the wrong way, went the wrong direction and then magically snapped on to the
beanstalk". Two rules came out of it. (1) THE PARKING SENSE: `resolveDesiredArrivalRelative` took
the sense of the APPROACH; it now takes `progradeSense`, and the planner passes the host's spin
sign whenever the host carries a ladder structure ("ALWAYS orbit IN the direction of planet spin
IF there is a beanstalk") - a retrograde approach is turned prograde and the reversal is priced in
dv2. (2) THE HAND-OVER: a rim's nearest point IS where the ship arrived, a hull is a rendezvous
and the anchor is a landing - those dock at arrival; a ladder level ABOVE the surface parks at the
level's radius and docks when its prograde orbit CATCHES the ribbon's bearing (`tCatch =
gap / (n - omega)`), orbiting visibly until then. At or above geo the two co-move, so the hand-over
is at arrival - a PHASING GAP the app does not model yet (open on the board). (3) `getGlobalState`
is attachment-aware: a docked construct's state is host + `attachedOffsetAu`, velocity a CENTRAL
difference of the offset (a forward one leaves half omega^2 R dt pointing inward, 0.11 m/s at
geo) - the origin of a departure from a dock and the moving target of an arrival at one.
CORRECTION (v3.0.327): the owner's flight was an ORBIT CHANGE, and the wrong-way orbit he saw was not
the approach sense at all - it was TRANSIT-8, the far-side velocity sign in `buildOrbitChangePlan`,
which parked EVERY Hohmann retrograde. The approach-sense rule above still stands for the
interplanetary paths; the orbit-change path now conserves the sense and applies the same prograde
rule at a beanstalk host, with a reversal priced when the origin runs against the spin.
CORRECTION (PHY-42): "outranks `orbit`" holds only while the structure HAS an offset. A ladder with
no ports (a host with no real geostationary) falls through to its own orbit; it used to ask for its
own position and overflow the stack.

### DATA-R40 A FILE CONTRACT IS ONE MODULE, PINNED OVER EVERY TEMPLATE THE PACK SHIPS
WHERE: `src/lib/constructs/constructFile.ts` (`SITUATION_FIELDS`, `stripSituation`, `constructFileProblem`), bound by `src/lib/components/ConstructSidePanel.svelte`; pinned by `src/lib/constructs/constructFile.spec.ts`, which builds every starter-sf construct template the way `AddConstructModal` does, exports it, and asserts the importer accepts it back, and pins the panel to the module.
RULE: what Export writes and what Import accepts are two halves of one contract, and they live in one module with one test over real data. The halves were two literals inside the panel from 2025-11, and drifted on 2026-06-17 (v2.0.159-beta) when the templates dropped their class-path string: the importer went on demanding a `class` field that no template carries (0 of 59) and no editor sets, so from that day every construct a GM built, exported and re-imported was refused as "Invalid construct file" (B117), and nothing said so because no test held both halves. A refusal names the missing thing; an optional field is never grounds for one.

### DATA-R41 WHAT THIS BUILD SHIPS IS PUBLISHED, GENERATED AND PINNED - NEVER HAND-WRITTEN
BUCKET: ARCHITECTURE (file format) - the mirror of DATA-R32. That entry says a SAVE must not carry
what the app ships; this one says the app must therefore PUBLISH what it ships, or every reader is
left maintaining its own copy of a list that tracks this repo forever.
WHERE: `scripts/shipped-manifest/build-shipped-manifest.mjs` (the generator, `npm run manifest`),
`static/shipped-content.json` (the output, served at `/shipped-content.json`), pinned by
`scripts/shipped-manifest/shippedManifest.spec.mjs`. Same generate-and-pin shape as the starmap kit
(`build-starmaps.mjs` emitting `generated/bundledArchiveHosts.mjs`, pinned by `buildKit.spec.mjs`).
RULE: **a hand-written manifest is the consumer's hardcoded list moved one repository over.** It
drifts identically and it drifts more quietly, because nothing in this repo renders it and no GM
would ever notice. So every value is read from the thing that actually ships - the files under
`static/images/star_types` and `static/images/planet_types`, `static/models/nasa/manifest.json`,
the `temporal_registry` keys, the starter pack's `gasPhysics` and `fuel-definitions`,
`pristineTagCategories()` and `LIQUIDS` - and the pin regenerates in memory and deep-equals the
checked-in file. Add a star image and the suite goes red until it is rebuilt.
WHY IT EXISTS: hub R-13, [[G57]]. The hub told app-shipped content from GM-authored content by
hardcoding lists copied out of this repo, and the first such list "drifted within an hour of being
written" - the calendar baseline had one name where it needed four, and a facet lied on every map
until it was corrected. A standing promise to notice a change in another repository becomes a fetch.
THE TRAP, and it is the one that will actually bite: **`appVersion` IS STAMPED INTO THE FILE, so the
rebuild must follow the VERSION BUMP, not precede it.** Bump, `npm run manifest`, then build. The
pin says so in its own failure message, because an assertion that does not name its remedy gets
argued with rather than run.
TWO ROUTES TO ONE TRUTH, DELIBERATELY: two sources are TypeScript and a plain node script cannot
import `.ts`, so the CLI loads them through vite's `ssrLoadModule` while the spec imports the same
modules directly. Duplicating either value would be the exact fault the file exists to prevent; a
disagreement between the two loaders surfaces in the pin instead.
WHAT IS DELIBERATELY ABSENT: `planet_types/thumbs/` (derived by `thumbUrl()` at display time, never
stored on a node, so it cannot appear in a save the hub is reading) and `images/ui` + `images/logo`
(chrome, never on a body - listing them would invite a reader to treat chrome as content).
MEASURED, so the hub is not left guessing: production and beta both serve static JSON with
`Access-Control-Allow-Origin: *` (checked 2026-09-06 against `/temporal/calendars.json` on both), so
a browser on another origin can fetch this with no work on either side.
BLAST: adding a shipped registry means adding it to the GENERATOR, not to the JSON, and the spec's
absolute assertions (a literal calendar list, a literal model path, `bundleFormat` 1) are what stop
a builder that is wrong from deep-equalling itself into green.

### RENDER-S52 TRUE SCALE IS A VIEW, NOT A DIAL, AND THE SPAN MAP HAS NO SAY IN IT
BUCKET: ARCHITECTURE - one law owns readable size and a DIFFERENT view deliberately declines it.
The exception has to be written down, because the next reader's first instinct on seeing a renderer
that does not call `scaleLaw` is to "fix" it.
WHERE: `src/lib/comparison/layout.ts` (the pure laws), `src/lib/comparison/items.ts` (the true
radii), `src/lib/holo/comparisonScene.ts` (the scene); pinned by `comparison/layout.spec.ts`.
RULE: the size-comparison view draws every object at its TRUE size and binds NONE of the readable-
size law. A body's drawn diameter is `radiusKm * 2` and a star's is `starRadiusKmOf() * 2`; the
`bodySize` dial, `trueScaleFactor`, `rMax` and the screen-space pixel floors of RENDER-S11/S41/S43
are all absent by design. They exist to compress a range no screen can hold, and removing that
compression is the entire feature - a size comparison drawn through the span map is a comparison of
the span map.
TRUE RELATIVE SIZE IS A PER-FRAME PROPERTY, NOT A PER-STRIP ONE, AND THAT IS RENDER-S55. One
pixels-per-km for the WHOLE strip is what the first cut shipped and it does not work on a real set:
the owner reported it on 2026-09-06 as "stupid massive and hard to scroll past". The scale now
follows the scroll so that whatever is at the centre of the window draws at a fixed share of it.
Everything in a FRAME is still at true proportion to everything else in that frame - the honesty is
untouched - but the strip has no single scale and nothing may assume one.
THE ONE FLOOR IT KEEPS IS A MARKER, NOT A SIZE. Under `DOT_THRESHOLD_PX` an object draws as a DOT
in the DOM with its label and the words "below 1 px at this scale" - it is never enlarged, and its
true `diameterPx` is reported beside the dot's `spanPx` so the two can never be confused. That is
RENDER-S43's distinction (a floor is a screen-space legibility clamp UNDERNEATH the size decision)
applied to a view that has no size dial above it at all.
AND THE SCENE IS ORTHOGRAPHIC, MEASURED IN PIXELS. Perspective makes the nearer body larger, which
is exactly the lie the view exists to remove; and a frustum whose world unit IS a CSS pixel means
the overlay's labels, ruler ticks and hit areas sit over the globes by construction rather than
through a projection nobody can check. The strip's layout is computed by a pure function in pixels,
and the scene and the chrome both read it - recomputed whenever the scale moves, which is now every
frame you are scrolling (RENDER-S55).
AND THE STRIP COMES AWAY WITH THE TOOL THAT HOLDS IT ([[G75]]). The comparison's rail button is a
SUB-ROW inside Measure, so Measure going off has to take the view with it - otherwise the strip
stays up with its own button no longer on the rail. `closeMeasure` in `RailNav.svelte` is the one
place that knows this, and it is the right place BECAUSE the sub-button is rendered there: the same
rule kept in `SystemView` and `Starmap` would be one rule written twice.
AND A STEP OF THE ZOOM IS FLOWN AT A CONSTANT APPARENT SPEED ([[B136]]). The scale follows the focus
GEOMETRICALLY, so the screen distance between two neighbours multiplies by their diameter RATIO
across one step: Sol to Mercury is 285:1, and 93 px becomes 25,750 px. Blending their positions
linearly across that is not a monotone approach - measured, Mercury flew from a seventh of a screen
out to nearly four screens away before coming back, and the middle of the step was empty black.
`focusBlend` is the fix and it is the standard one: require `dx/dt * scale(t)` to be constant and the
path is `(r^t - 1) / (r - 1)`. It is time-symmetric (a drag has to retrace), it collapses to the
straight blend as `r` goes to 1 (so equal neighbours are untouched), and BOTH AXES take the same
weight or a moon slides across while it dives in.
`focusStepPx` IS THE APPARENT LENGTH OF THE STEP, not the separation at the moment you grabbed it -
the same fault wearing a different hat, since measuring the gap at one end prices the whole journey
there. The two ends agree to within the 3% the sub-pixel DOT FLOOR adds, which is a real effect and
not slop: seen from Sol, Mercury reserves the dot's 6 px instead of its own width.
AND A BARYCENTRE IS A DOOR, NOT A DESTINATION ([[B135]]). It has no body, so it is not on the strip -
but the bodies that orbit it name it as their parent, and THEIR `a_AU` is the little one they make
about each other. Pluto's is 0.000014, which sorted it between the Sun and Mercury. `barycentreHomes`
resolves the chain to the first real host and hands the member that host AND that host's orbit
together; taking one without the other puts a pair at the right distance under a parent that is not
on the strip.
AND NOTHING IS EVER PLACED AT ITS ABSOLUTE STRIP COORDINATE ([[B134]], the third trap and the worst).
A slot's `centrePx` is measured from the START of the strip and is UNBOUNDED: the strip is sorted by
size, so ONE enormous object puts everything behind it at a coordinate of its own diameter and
upwards. A GM with a 10,700 AU black hole on his starmap had every other star sitting at 10^7 and
beyond - measured live at 2.2e7 px, with the hole itself 22 million pixels wide.
A FLOAT32 VERTEX PIPELINE CARRIES ABOUT SEVEN SIGNIFICANT DIGITS, so at 10^7 it quantises in steps
that approach the size of the object being drawn: a 150 px star built there has its vertices snapped
to a grid coarser than the star, and draws as a faceted lump and then as a CUBOID, worse the further
along the strip it sits. That progression - round near the start, blocks at the far end - is the
signature, and it is what the two screenshots showed.
SO `slotOffset` (in `comparison/layout.ts`) IS THE ONLY WAY A POSITION IS PRODUCED, for the scene and
for the chrome alike: everything is relative to the scroll, and the frustum is a fixed window on the
origin rather than a pan. The CHROME always did this, which is why its labels were in exactly the
right places in those screenshots while the globes beside them were blocks - a very good clue that
was there to be read. Same law the holo has carried since the floating-origin work.
IT WAS REPORTED TWICE AND CALLED FIXED ONCE, WRONGLY: the first report was blamed on a stale build,
which was plausible (before the rolling zoom a sphere many screens wide really did show only a few
facets) and wrong. It was pinned when the owner deleted the black hole and the whole strip came
right. **A symptom that varies with position along a strip is a precision symptom until proved
otherwise.**
TWO OTHER TRAPS THAT COME WITH THAT ARRANGEMENT, both paid for on the first live run and each
invisible to every test in the suite. **The frustum carries the pan, so the camera must NOT also be aimed** - a
`lookAt` at the scrolled centre ROTATES an ortho camera and tilts the strip out of view ([[B123]]);
it sits at the origin looking down -Z and never turns. **And the canvas has exactly one owner of its
size** - the renderer, whose `setSize` multiplies by the device pixel ratio; a Svelte-bound
`width={vw}` overwrites that with the CSS count and the scene draws into a corner of its own buffer
([[B122]]), which is invisible at ratio 1 and obvious at 2. In BOTH faults the DOM overlay was
pixel-exact throughout, because it does its own arithmetic - so a broken canvas beside a correct
overlay reads as a DATA fault and sends you looking in the wrong module.
LABELS THIN THEMSELVES WHERE THEY WOULD COLLIDE, MEASURED (`CHROME.labelPaddingPx`). The far end of
a real system is dozens of moons inside a hundred pixels, and the layout's alternating sides run
out; a name you cannot read is worse than none, because it hides the one beside it too. The rule
reads the drawn WIDTH rather than a flat distance, because "Io" and "Kruger 60 B (DO Cephei)" want
very different room and a fixed gap either lets the long ones collide or throws away the short ones.
The SELECTED object always keeps its name, whatever the crowd - it is the one the reader asked about
- and every dropped object is still drawn, still tappable, and names itself as soon as you scroll to
it.
THE RULER'S ARCS ARE SOLID AND ITS NAMES SIT ON THE TOP EDGE. Both are the owner's, 2026-09-06, and
both have a reason under them. SOLID because a dash pattern costs the rasteriser per SEGMENT over
the whole path and these paths are circles whose radius is whatever the zoom makes it - the same
lesson RENDER-S31 already carries for the starmap's orbit lines ("dashed lines billions of km across
kill the renderer"). THE TOP EDGE because the bodies run along the CENTRELINE with their own names
directly under them, so a ruler label on the side of an arc lands on a world or on that world's
name; the top of a circle is empty by construction. `ARC_LABEL_ANGLES` walks outward from the top
and only reaches the sides for an arc whose top is off the window.
THE RULER IS CIRCLES, NOT A BAR (`referenceArcs`, drawn by `stripChrome`). Owner, 2026-09-06:
*"perhaps more as arcs to show size ... perhaps have the ruler centred rather than to one side - so
it aligns to the planet on screen."* A bar answers "how many pixels is an Earth" and leaves the
reader to carry that number across the screen and compare two lengths by eye; a circle of the
reference's TRUE diameter drawn concentric with whatever is in the middle makes "three Earths across"
a picture instead of a calculation. THE LADDER PICKS ITSELF: eight rungs from Ceres to Betelgeuse,
and a rung is drawn only where it is legible - bigger than `MIN_ARC_RADIUS_PX` and small enough that
its circle still crosses the window. On a strip of moons that selects Ceres, Luna and Mars; on a
strip of stars, Jupiter and the Sun; and no code knows which map it is on. Switched off by
`sizeCompareRuler` in the preset, because a GM putting a picture on a screen may want the worlds
without the marks.
A RING'S BRIGHTNESS IS ITS SURFACE DENSITY, AND ITS OPENNESS IS ITS HOST'S OBLIQUITY. Owner,
2026-09-06: *"most planets look as spectacular as saturn - and that aint right - and get inclination
right too."* Both were the same shape of fault - a real number used for every body alike.
 - `ringProminence(inner, outer, mass)` reads the ring node's own mass over its annulus. The bundled
   Sol spans four decades (Saturn 1.0e7 kg/m2, Neptune 2.9e4, Uranus 1.6e4, Jupiter 1.1e3), which is
   the difference between the finest sight in the sky and something no eye has seen. Read
   logarithmically and then squared, because a linear read zeroes everything but Saturn and an
   unsquared one still gives Uranus half a Saturn. **The RADII were right all along and that was the
   trap**: Jupiter's rings reach 3.23 planet radii against Saturn's 2.41, because Jupiter's include
   the gossamer ring - so at one brightness the faintest rings in the system read as the grandest.
   A ring with NO mass authored draws in FULL: a GM who drew a ring wants to see it.
 - `ringOpenness(axialTiltDeg)` is `sin(obliquity)`, under a stated CONVENTION: the strip views every
   body from its own orbital plane and presents each ring at its most open azimuth. Saturn 0.45,
   Neptune 0.47, Uranus 0.99 (a circle, on its side - the one thing everybody knows about Uranus),
   Jupiter 0.05. Every figure is checkable against a photograph, which one shared tilt was not. No
   obliquity authored falls back to the poster angle rather than to an invisible edge-on line.
ONLY THE RING AT THE FOCUS IS DRAWN AT FULL STRENGTH (`ringOpacityAt`). Owner, 2026-09-06: *"rings
on unselected planets need to disappear each side - fade in/out as it moves so only 1 ring is only
fully visible - 2 on a move - saves a lot of nasty alpha."* Three ringed worlds drawn at true extent
at once is a grey wash across the whole strip, and every one of them is transparent, which is
expensive as well as ugly. It is a legibility device and changes no measurement: a ring that is
drawn at all is drawn at its TRUE extent. A FADE rather than a cut, because a ring that vanished at
a boundary would pop on a view you scroll continuously.
AND A BLACK HOLE BENDS ITS NEIGHBOURS. The strip runs the same stylised lensing pass the holo and
the gallery use (`lensingShader.ts`), fed from the built holes each frame, and takes the cheap
`renderer.render` path on every frame with no hole on screen. Owner, 2026-09-06: *"be fun to see the
world next being bent in spacetime"*. It is not decoration on a measuring instrument: the one thing
a size comparison cannot otherwise say about a black hole is that it is not an object of that size
sitting there, and the bent world behind it says that in a way no label can.
WHAT IS NOT DRAWN, and it is a scope line rather than an omission: belts (their radius is an ORBIT,
so putting one beside a planet compares two different kinds of thing), constructs and megastructures
(a MODEL or a generated volume - RENDER-S9/RENDER-S44 - a different assembly from the globe, and one
nobody has extracted yet), and barycentres.
BLAST: anything that "unifies" this view onto the scale law breaks the feature outright. If the
readable law changes, this view does not move, and that is correct.

### RENDER-S53 ONE ASSEMBLY DRESSES A BODY, AND A REVIEW SURFACE THAT COPIES IT STOPS BEING ONE
BUCKET: ARCHITECTURE - the second copy of a look had already drifted, and the surface that drifted
was the one whose whole job is to show what the other one draws.
WHERE: `src/lib/holo/bodyLook.ts` (`buildBodyLook`, and `RenderStyle`, which lives here because the
assembly branches on it and `scene.ts` imports this module); called by `holo/scene.ts`, by
`holo/galleryScene.ts` and by `holo/comparisonScene.ts`; pinned by `holo/bodyLook.spec.ts`.
RULE: how a body LOOKS at a given radius is decided in one function, and a caller passes its
differences in as options (render style, unlit, atmospheres, aurora source, posture, textures). The
radius is the CALLER's and this function never questions it - RENDER-S52 is why. What stays with the
caller is what is genuinely not shared: the wireframe render family, the black-hole horizon and its
accretion ring node, a star's point light, orbit rings, labels, per-frame spin, and the lo-poly
LINES overlay (whose vertex-dot size is a binding of the scale law against the live dial, and
RENDER-S11 forbids restating that outside the law's bindings).
WHY: there were TWO assemblies over the same twelve `bodyFeatures` builders - the holo's, inside
`createHoloScene`, and the gallery's `buildBody` - and the gallery's file header claims "what you
see here is what the system view draws". It had already stopped being true: the gallery inlined a
corona at `R * (3.2 + activity * 3)` where `buildStarLook` (which the holo calls) uses
`radius * (5 + activity * 4)`, and ran a rival pulse beside `updateStarLook`. Nothing could see it,
because no test had ever built one node twice.
THE GATE IS A FEATURE INVENTORY, not a pixel comparison: `bodyLook.spec.ts` builds one node through
every caller's option set and compares the child type names and the material count. A caller that
grows a feature the others lack goes red. Seen red against five deliberate re-introductions of the
original drift.
A BLACK HOLE IS NOT A STAR, AND THE ROLE HINT SAYS IT IS. Every black hole in this app carries
`roleHint: 'star'`, so the assembly's star branch caught them and drew Sagittarius A* as a glowing
orange ball with a granulation texture - on the size comparison, for a day ([[B129]]). The horizon
is now the FIRST test in the assembly, and `buildHorizonLook` + `isBlackHoleNode` +
`isFeedingBlackHole` + `accretionDiscExtentKm` live in `bodyFeatures` beside the other shared
builders, because THREE surfaces draw a horizon and each had its own copy of the mesh.
THE LENS SHRINK IS THE TRAP IN THAT EXTRACTION. A lensed surface draws the horizon mesh at
`BH_LENS_SHRINK` (0.55) of its radius, because the pass magnifies whatever black it finds; a surface
with NO lensing pass that copied the number would state that a black hole is 45% smaller than it is.
So the factor is a named export with its reason attached and the builder never applies it itself -
the caller does. Same shape as A33/B27/B28: a quantity correct for its own purpose, published
against a neighbour measured differently.
WHAT STAYS WITH THE SCENE rather than joining the look: the gravitational-lensing PASS and the
temperature-graded accretion DISC NODE. Those are scene effects, not a body's appearance. The size
comparison draws its own disc as a flat ring from the SHARED extent (`accretionDiscExtentKm`), which
is the same expression the holo's graded disc is built from.
NOT UNIFIED, deliberately: `starmap/systemStars.ts` `blackHoleState` is a STRICTER predicate (exact
class matches) answering a different question - which glyph the starmap draws. The two have
disagreed since before this extraction and unifying them would change what appears on the map, so it
is a finding rather than a change.
BLAST: a fourth surface that needs a body's look calls this and adds an option; it does not inline a
fourth copy. Note `buildStellarFlares` reads as gallery-only in a grep and is NOT missing from the
holo - the holo reaches it through `buildStarLook`, one level down.
AND THE HILL-SPHERE HALF OF THAT WAS REVERTED THE NEXT DAY ([[B145]]): it passed a `margin` that
does not exist in `drawSystem`, so every frame of the whole 2D view threw and the build said nothing.
RENDER-S46 for the second time, and its own named detector - `svelte-check` on the touched file -
would have caught it in one line. RUN IT after any edit to a `.svelte` script block; a green
`npm run build` is not evidence there.
A SOURCE-READING GATE PROVES THE TEXT IS THERE, NOT THAT IT RUNS. `circleCull.spec` asserted the
wiring and passed while the code threw on every frame. Where a component cannot be rendered in a
test, that idiom is a check on WIRING only - pair it with `svelte-check`, which is the part that
looks at whether the wiring can execute.
A RING AND A DISC ARE NOT VISIBLE UNDER THE SAME CONDITIONS ([[G85]], `rendering/circleCull.ts`).
A bounding-box test is right for a FILL - a circle enclosing the viewport covers every pixel - and
wrong for a STROKE, because that circle's boundary is out past the corners where nothing can see it,
and at AU scale its circumference runs to millions of pixels to stroke and clip for nothing. Use
`discVisible` for a fill and `ringVisible` for an outline; anything drawing an astronomical circle
wants the second one. The zones had the first test and the Hill bubbles had neither.
LOW POWER DROPS A WASH AND KEEPS A LINE. A translucent band is the expensive half by fill rate and
the outline is the half that carries the answer, so a boundary overlay stays readable on a weak
machine with its shading gone. Do not gate the line as well.
THE HOLO DOES NOT DRAW A FRAME NOTHING COULD HAVE CHANGED ([[G84]]), and the danger is the whole
design: being wrong means a map that silently stopped updating. `rendering/renderIdle.ts` holds the
three principles - every doubt DRAWS (every clause of `shouldRender` says yes, none says no), a
once-a-second HEARTBEAT bounds any bookkeeping mistake to a stale second, and ANIMATION is not an
opinion (a pulsing corona changes every frame and cannot be skipped).
THE CONTROLLER'S PUBLIC SURFACE IS WRAPPED so every call marks the scene dirty. Do not replace that
with a list of the setters that matter: there are forty-odd, and the next person to add one has no
way of knowing the list exists. Camera motion rides OrbitControls' `change` event plus the three
motions the scene causes itself (turntable, focus ease, view inset). The clock is COMPARED, because
a host calls `setTime` every frame with the same number while paused - which is the case this
feature exists for.
THE TWO RENDERER LEVERS THAT COST FIDELITY LIVE IN `rendering/lowPowerRender.ts` ([[G83]]), because
three surfaces pull them and "how hard are we trying" must not be written down three times. PIXEL
RATIO is the biggest lever there is - a retina 2 is four times the fragments of 1 - and a
`setPixelRatio` without a `setSize` after it does NOTHING, since the drawing buffer keeps its old
dimensions. The FRAME CAP is the cheapest, and its one-tick slack is load-bearing: a naive 33 ms gate
passes one frame in every other on a 60 Hz panel and hits 30 fps by luck.
`dynamics` GATES THE BUILD, NOT THE ANIMATION, for lightning, magma and plumes: a frozen bolt leaves
a permanent strike painted on the cloud tops. Auroras keep their own switch - one control swallowing
another's job makes the second look broken.
A DISCRETE INPUT CHOOSES A TARGET; THE PICTURE TRAVELS TO IT ([[B141]]). Landing on whole objects
([[B139]]) and gliding are only in tension while the focus is ASSIGNED - separate `focusTarget` from
`focus` and both are free. `easeFocus` arrives EXACTLY, because `focusDiameterKm` is exact at the
stops and a focus stuck at 4.9997 breaks the promise quietly. The DRAG never eases: a finger is
already saying where the picture should be.
A POSTURE HAS TWO HALVES AND BOTH LIVE IN THE SAME FRAME ([[B140]]). A body's obliquity shows up
twice on the strip - as the globe's LEAN (`applyTilt`, a roll about the view axis) and as its ring's
FORESHORTENING (`ringTiltRad`) - and for one release only the second existed, so a ring ran level
across a leaning planet. A ring lies in its planet's equatorial plane, so `ringRollRad` returns the
same angle from the same field as the globe's roll; the mesh keeps the foreshortening and a PARENT
carries the lean, because both on one mesh makes the result depend on three.js's Euler order.
A SWITCH ABOUT THE MACHINE MAY REACH A PLAYER VIEW; A SWITCH ABOUT THE PICTURE MAY NOT ([[G80]]).
[[A10]]/[[A3]] record the fault of wiring a player view to a GM-local store, and the reason is
PRESENTATION INTENT: a GM's orbit-line strength is not a player's, two audiences with two answers.
`lowPower` carries no intent - it says this hardware is short of fill rate, which is true whoever is
looking at it - so it is per browser, applies to every view rendered on that device, and cannot
travel in a campaign file. Before adding a second store of this kind, ask which of the two it is.
IT COMPOSES WITH THE PRESET THROUGH `drawsHeavy`, AND OFF WINS. Neither switch may turn the other
back on; an ABSENT preset field reads as WANTED, or every campaign saved before the field existed
loses its clouds.
ON A MEASURING VIEW A DIRECTIONAL FEATURE IS FREE AND A SYMMETRIC ONE IS NOT ([[G79]]). That is the
rule behind turning the corona off and keeping the JETS: a bipolar beam, however long, says "this
thing is doing something" and nobody reads it as the star's width, while anything drawn as a sphere
around a sphere is read as SIZE. The shed shell is 11-16 radii of sphere - wider than the corona
this view already refuses - so it stays off by an explicit `starShedding: 0`.
`starDecorations` USED TO CONFLATE THREE UNLIKE THINGS - corona, flares, outflows - and that is why
the owner's jets could not be had without nine radii of halo. The halo and the flares answer to it
now; the outflows answer only to the star's tags.
DISCRETE INPUTS COUNT OBJECTS, CONTINUOUS ONES COUNT PIXELS ([[B139]]). The focus is an INDEX, so a
wheel notch and an arrow key are naturally worth one OBJECT; pricing them through the drag's pixel
rate made a notch worth 1.88 objects at Jupiter (measured) and a dozen among a giant's moons, which
is why the wheel flew over a moon family and a moon could only be reached by clicking it. `stepFocus`
also SNAPS - it starts from the whole object on the side you are leaving - so a move begun mid-slide
ends somewhere readable. The DRAG stays on `focusStepPx` because a finger follows the picture.
AND A STAR HAS NO `apparentColorHex`, WHICH IS CORRECT AND WAS A TRAP ([[B138]]). That field is
derived from makeup, atmosphere and temperature - a REFLECTED-light answer - so every planet has one
and a star has `null`. Read straight, the Sun reached `buildBodyLook` with no colour and fell to its
last-resort `#8a8f99`: a grey disc beside a correctly-coloured Jupiter, which reads as "dim" and is
really "wrong paint". A star's colour is its spectral class (`getClassColor` treats `roleHint:
'star'` as an override), which is why the STARMAP half of the same view was fine - it goes through
that law via `systemVisualStars`. `stripColorOf` is now the one answer for both builders: the
derived colour where there is one, the class swatch where there is not. Deliberately NOT
`getPlanetColor`, which would hand a PLANET its swatch whenever the orrery is out of true-colour
mode - the swatch is the fallback here and never the preference.
AND A PHOTOSPHERE IS NOT PAINTED FLAT AT ITS CHROMATICITY ([[G76]]). That was the rest of the same
problem and it took the owner's eye to see it: *"why do stars look so DULL on this?"* - Vega and
Sirius pastel lavender on the strip while the M dwarfs beside them looked vivid. A hot star's
chromaticity IS pale (`#cad8ff` for an A), so a big circle filled with it is paint; an M dwarf's
`#ffc46f` is saturated and survives. Chromaticity is the colour of the light and not its INTENSITY -
surface brightness goes as T^4, the middle of a real disc saturates to white, and the colour belongs
at the LIMB where the gas is cooler. `starCoreWhiteFor` + `uCore` in `applyLimbDarkening` do it, over
`mu^2` so the white keeps to the middle third.
IT READS THE TEMPERATURE WHERE THERE IS ONE AND THE COLOUR WHERE THERE IS NOT, and both halves are
load-bearing: the per-letter swatch is a LEGEND (a K1V is painted `#ffd2a1` when Toliman at 5,231 K
is nearly the Sun's colour), while the bundled Sol's star node carries NO temperature field at all.
Either source alone silently does nothing on half the data - which is worse than doing nothing
everywhere, because it looks fixed.
AND A STAR STILL HAS TO LOOK LIKE A LIGHT SOURCE. Turning the corona off leaves a photosphere that
reads as a painted disc, so `starRim` adds ONE additive billboard at `STAR_RIM_SCALE` (1.22) of the
radius - a fifth, against the corona's nine. The number is the whole point: the bloom sits ON the
limb rather than around the star, so nothing on a true-scale view claims to be bigger than its label
says. `STAR_RIM_OPACITY` is the other knob. Owner, 2026-09-06.
A LOOK OPTION CAN BE A CORRECTNESS DECISION, not a taste one, and `starDecorations` is the example:
the corona is `radius * (5 + activity * 4)` across, so on a TRUE-SCALE strip a star's halo reaches
five times its own width and reads as part of the object. The size-comparison view turns it off, and
that is not a style choice - a view whose whole claim is "this is how big these things really are"
cannot draw a glow that makes a star look nine times its diameter. Seen live before it was believed.

### RENDER-S55 THE SIZE COMPARISON'S SCALE FOLLOWS THE SCROLL, AND THE FOCUS IS THE ONLY STATE
BUCKET: ARCHITECTURE - a view whose zoom is derived rather than held, which is the opposite of every
other map in this app, and the reason a reader's first instinct ("just store the scale") is wrong.
WHERE: `src/lib/comparison/layout.ts` (`focusItems`, `focusIndexOf`, `clampFocus`,
`focusDiameterKm`, `scaleForFocus`, `focusCentrePx`, `focusStepPx`, `clampCentreShare`);
`components/SizeComparisonView.svelte` holds the two values everything else is derived from; pinned
by `comparison/layout.spec.ts` ("the scale follows what is in the middle", 9 gates, 9 mutations).
WHY IT EXISTS. One fixed pixels-per-km cannot serve a set spanning five orders of magnitude. Choose
a scale that shows Earth and the star is 26,232 px across - thirty-three screenfuls you drag past
with nothing on them; choose one that shows the star and every moon is under the pixel floor. The
owner reported exactly this on 2026-09-06, on the shipped view: *"they are stupid massive and hard
to scroll past ... as they move through the centre of the screen they are mid sized to the viewport
- as you scroll it zooms in and out to maintain that"*. Recorded as [[B127]].
THE LAW: whatever is at the CENTRE of the window draws at `centreShare` of the shorter side, and the
scale is whatever makes that true. Everything else in that frame draws at ONE scale with it, so a
frame is still an honest comparison; what changes as you travel is how much of the screen a
kilometre buys.
THE STATE IS TWO NUMBERS AND THE ORDER OF DERIVATION IS THE INVARIANT: `focus` (a FRACTIONAL INDEX
into the strip's own sequence) and `centreShare`. From those, in this order and no other: the
sequence -> the focused diameter -> the scale -> the laid-out strip -> the pixel scroll. Storing the
scale or the pixel scroll as well is what would let them disagree about what is in the middle, and
the disagreement is invisible until you scroll.
WHY AN INDEX AND NOT A PIXEL OFFSET. A pixel offset means nothing while the scale under it moves -
the same 4,000 px is half a star or four hundred moons. An index is stable across the zoom, so the
ends are exactly 0 and n-1, a drag is reversible, and every object costs about one screenful of drag
whatever its true size, which is the reported fault stated as a law.
THE OPENING VIEW RE-ARMS ON THE CAST, NEVER ON THE WINDOW. The arming signature is
`mapId | visibleCount | order` and must not carry the viewport: the focus is an INDEX and the scale
is derived from it, so both survive a resize by construction. Carrying `shorterSide` was a leftover
from when the opening view SET an absolute scale, and it meant every resize threw away where you
were - including on a CLICK, because selecting a body with a longer name reflows the header by a
pixel ([[B130]]).
FOUR THINGS THAT LOOK LIKE BUGS AND ARE THE LAW:
 - **The along scroll goes NEGATIVE at the start** and past `lengthPx - span` at the end, and must
   not be clamped. "The focused object is in the middle of the window" applies to the first and last
   objects as much as any other; clamping pins them to an edge and silently breaks the whole rule.
   `clampScroll` survives for the CROSS axis only.
 - **The focused size interpolates GEOMETRICALLY.** Size is a ratio quantity: halfway between Earth
   and Jupiter is 3.3 Earths, not 6. The arithmetic mean makes the zoom hold still while you cross
   the big object and then rush.
 - **The drag's exchange rate is taken ONCE per gesture** (`focusStepPx` at pointerdown). The rate
   itself changes as you travel - that IS the zoom - so re-reading it mid-drag means dragging back
   the same distance does not put you back where you started.
 - **A pinch holds the CENTRE, not the point between the fingers.** The centre is what the scale is
   derived from, so it is anchored by construction; anchoring anywhere else would have to move the
   focus, i.e. change what you are looking at because you zoomed. `scrollForZoom` was deleted rather
   than kept beside its replacement.
THE SEQUENCE IS THE STRIP ITSELF, MOONS INCLUDED, and the focus carries BOTH axes. A first cut
travelled the orbit layout by its COLUMNS only, so a moon could be clicked but never became the
subject; the owner corrected it the same day - *"Same for moons if you zoom down to them - their
frame of reference is themselves so you will see the vast size of your host"*. So `sortItems` is the
sequence for every order (`orbit` gives the tree's reading order, and `layoutOrbit` lays its slots
out in exactly that sequence), and `focusCrossPx` derives the cross scroll the way `focusCentrePx`
derives the along one. TWO CONSEQUENCES. The free cross-drag is GONE - two owners of where the
picture is disagree the moment either moves. And `focusStepPx` must measure BOTH axes: in the orbit
tree a planet and its first moon share a `centrePx` exactly, so an along-only rate is zero there and
the drag divides by nothing.
THE FRAMING IS THREE NUMBERS AND THE OWNER EXPECTS TO COME BACK TO THEM. `OPENING_SHARE` (0.22) is
the zoom; `GAP_FRACTION` (0.06) is how close two worlds sit; `RING_ROOM_FRACTION` (0) is how much
of its true reach a ring reserves as ROOM. The brief they serve
is his: *"the left/right planets of the current one must be seen in full - have them very close as
this is to let 4-6 bodies appear on screen at once (rings can overlap)"*. What the window fits is
roughly `windowAlong / (share x shorterSide x (1 + GAP_FRACTION))`. A ring is ALWAYS drawn at its
true extent whatever the room rule says - the knob moves spacing, never the drawing.
A CLICK IS NAVIGATION AND NOT A ZOOM, and there is exactly ONE share because of it. Owner,
2026-09-06: *"rather than be forced to scroll - or mousewheel this means clicking centres and
everything else around scales and packs accordingly"*. A click sets the FOCUS and nothing else; the
share applies to whatever is at the focus, so clicking a speck at the edge of the strip already
brings you all the way in to it, and clicking a neighbour re-frames without undoing a zoom the
reader set for themselves. The second share (`SELECTED_SHARE`, 0.5 then 0.28) is deleted.
BLAST: any code that reads a pixel position off this view has to say WHICH FRAME it means. A cached
layout, a stored scroll, a hit test computed against a stale scale: all of them are the same fault.

### RENDER-S54 EVERY PLAYER STAGE CARRIES THE FILTER AND THE OVERLAY, AND THERE ARE TWO WAYS TO DO IT
BUCKET: ARCHITECTURE - a player-facing view that ignores the preset's visual filter does not look
like a bug from the inside; it looks like a view. The tell is that its PREVIEW disagrees with it,
which is the one thing the preview exists to prevent.
WHERE: `routes/catalogue/+page.svelte` - one branch per stage, each of which runs the REAL filter
itself (the holo as a pass in its own scene; the document, the list and the size comparison through
the real chain). No stage wraps its content in `FilterFrame` any more - see WHAT STILL MOUNTS IT
below; `components/FilterFrame.svelte`
+ `player/cssFilterApprox.ts` (the approximation); `holo/filteredCanvas.ts` (the real chain over a
static canvas); mirrored in `PlayerPresetEditor.svelte`'s preview branches.
RULE, AND IT IS A DECISION ALREADY TAKEN RATHER THAN A CHOICE PER STAGE. Owner, 2026-07-18, in
`docs/dev/v2.2-player-view-visual-overhaul.md` section 7: *"a player 'info screen' ... is drawn ONE
way - canvas region -> shader - regardless of whether the underlying view is the 2D document, the 2D
orrery, or the 3D holo. Retire the DOM `.inspector` + `cssFilterApprox` chrome for player views; keep
DOM only where a preset is explicitly un-filtered."* So a player stage draws its CONTENT into a
rendered surface and takes the REAL shader. `createFilteredCanvas` is that chain over a static
canvas and hands back `warpPoint`; the holo runs the same chain as a pass inside its own scene and
composites its info card as a HUD quad so the card warps WITH the picture.
`FilterFrame` / `cssFilterApprox` IS THE INTERIM, NOT A TIER. It exists because DOM cannot go
through GLSL without a capture step, it is one source of truth rendered two ways rather than a rival
implementation ([[A39]]), and the surfaces still on it are tracked as unfinished, not as finished.
Reach for it only where a preset is explicitly un-filtered, or as a stop-gap you have written down.
WHAT STILL MOUNTS IT (3.1.1 - [[G78]]'s kill has NOT happened, and the frame is still shipped): the
preset's OVERLAY GRAPHIC at three catalogue mounts (the starmap size comparison, the system size
comparison, and the holo only until its overlay bitmap has loaded and the HUD quad takes over); the
`.inspector` block, which reads `cssFilterApprox` directly (`inspFx`) wherever the HUD card is not
drawing it; and the preset editor five times (the cover preview, the text-list preview, and the
overlay three times - once for every previewed stage, plus an extra copy inside each of the two
size-comparison previews, which therefore draw their overlay twice).
AND A FRAME AROUND A TRANSPARENT GRAPHIC IS NOT A FRAME AROUND A SURFACE. The frame's tint,
scanlines and vignette are WHOLE-FRAME sheets, and the tint is solid colour under
`mix-blend-mode: color`. `.overlay-wrap` has a z-index and is therefore its own stacking context:
over a mostly transparent image the blend has no backdrop, falls back to plain source-over, and
lays a film of phosphor across a stage the real shader has already filtered - reported twice as
"the phosphor colour overlays the whole screen". A mount around a graphic passes `graphic`: no
sheet is painted and the tint goes on the image's own pixels as a colour matrix
(`graphicTintMatrix`). Gate: `components/FilterFrame.spec.ts`, RED for any `FilterFrame` around a
`GraphicLayer` without it. The same gate pins that `GraphicLayer` is handed a PLACEMENT and never
the `{img, placement}` pair the canvas surfaces take: the starmap size comparison passed the pair,
found no asset, and never drew its overlay at all - only the wash. An overlay on a size comparison
is still DOM and does not warp with the picture; the finish is G78's own first step, the overlay
drawn into that view's chrome canvas.
WHY THE DECISION EXISTS, and it is not tidiness: DOM chrome is positioned in SCREEN space and does
not follow the warped, inset projection. Under a barrel-warped CRT preset the picture bends and the
DOM sitting over it does not, so labels drift off the things they name - which is the exact fault
that produced the decision (the info panel over the 3D holo, WS4, beta v2.1.147).
WHAT WENT WRONG HERE, twice, and the second is the worse one. The size comparison shipped as a
player view (v3.0.308) with NO filter and NO overlay at all - a GM choosing the CRT preset got no
CRT - while the editor's preview DID wrap it, so the preview described a view that did not exist.
That was fixed in v3.0.309 by reaching for `FilterFrame`, and THAT is the second mistake: it made a
new player stage out of DOM chrome under the CSS approximation, which is the thing the 2026-07-18
decision retires. Recorded as [[B126]]. The first cut of this entry wrote that choice down as a
legitimate tier, which would have taught the next reader the wrong rule.
**[[B126]] IS DONE (v3.0.322) AND THE SIZE COMPARISON IS NOW THE WORKED EXAMPLE of this rule rather
than the counter-example.** Its labels, dots, rings and ruler are drawn by `comparison/stripChrome.ts`
into a 2D canvas; `holo/comparisonScene.ts` composites that canvas as a screen-space quad in front of
the globes and runs the preset's real GLSL pass over the lot; picking goes through `warpPoint`.
`FilterFrame` is gone from both of its mounts. SEEN LIVE under the CRT preset: the labels take the
phosphor and the scanlines, and at full barrel warp they bend with the worlds they name.
WHAT FORCED IT, and it is worth knowing because it is the shape of argument that usually wins: not
tidiness, a FEATURE. The ruler became reference circles concentric with the subject, and a circle is
not something DOM can draw. A rule nobody could find time for became the cheapest way to build the
next thing asked for.
THE FOUR PLACES ARE NOW FIVE for a stage with chrome: the catalogue branch, the preview branch, the
overlay inside both, the `ViewModule` union - and the CHROME RENDERER, which must be one function for
both tiers. A second renderer to preserve a DOM-only interaction (the strip's unit-cycling was the
temptation) is two implementations of one set of labels.
THE SIZE COMPARISON IS A STAGE ON BOTH MAPS (v3.0.330). It was a `systemView` only, so the starmap
could show it to a GM and never to a player - the owner: *"we have not enabled that under starmap as
an option - we really should!"* The starmap mount takes its own preset fields
(`starmapSizeCompareOrder`, `starmapSizeCompareRuler`), because the two stages are chosen separately
and a GM may want the ruler on one and not the other; `orbit` is not offered there, since there is
no "what orbits what" between two different systems.
AND THE STARMAP MOUNT DISPATCHES NOTHING, which is [[B125]]'s lesson rather than an omission:
`handleSystemClick` ENTERS a system, so wiring the view's `select` outward would throw a player out
of the view they are reading the moment they touched anything. The view centres and rings the star
in place instead, exactly as the GM's own starmap strip does.
BLAST: adding a stage means touching FOUR places that must agree - the catalogue branch, the preview
branch, the overlay inside both, and the `ViewModule` union. And if the stage has chrome, that
chrome belongs in the rendered surface from the start: retrofitting it means moving every label into
a canvas, routing picking through `warpPoint`, and deciding what happens to any DOM-only interaction
the labels carried (the size comparison's unit-cycling is exactly that, and it is why [[B126]] needs
a decision rather than just a refactor).

### TRANSIT-8 A HOHMANN ARRIVES HALF AN ORBIT AWAY, AND THE ALONG-TRACK DIRECTION THERE IS -w
BUCKET: PHYSICS - a sign that only shows after the plan completes, as a ship going the wrong way.
WHERE: `transit/calculator.ts buildOrbitChangePlan` - `w` is the origin's along-track unit vector;
the end velocity, the burn-2 thrust direction and the `endState` of the coast and brake segments.
RULE: the transfer ends at position -u, where the tangent is -w. The end velocity that CONSERVES
the sense is `-w * vCirc2`; burn 2 for a raising transfer thrusts along -w. Writing `w` there
flips the angular momentum: a prograde parking orbit became retrograde after every orbit change,
whatever it left in. Gate: `orbitChangeSense.spec.ts` measures r x v at the plan's end against the
origin's sense (legacy keeps it; the prograde rule at a beanstalk host reverses it deliberately and
prices the reversal as vTransfer + vCirc, tagged 'REVERSED TO PROGRADE').
WHY: the owner's first flight to a space-elevator dock (2026-09-06, an orbit change LEO -> GEO):
"orbiting the wrong way... went the wrong direction and then magically snapped on to the
beanstalk". The first diagnosis blamed the approach sense (a real fault in the interplanetary
paths, also fixed); the spec written to pin the fix exposed this sign underneath it.
BLAST: anything that reads a completed orbit change's end state - the sampler's parking orbit
(sense from `u x w` of the arrival), the reconciler's circular elements, and now the dock catch,
which assumes a prograde park to compute when the ship meets the ribbon.

### RENDER-S60 A BODY'S SHAPE IS ONE SEEDED FIELD, AND THE CARD AND THE MESH BOTH SAMPLE IT
BUCKET: ARCHITECTURE - the same fault RENDER-S53 records one level up, caught before it happened
rather than after: two surfaces drawing one object from two descriptions of it.
WHERE: `src/lib/catalogue/smallBodyShape.ts` - `smallBodyShape` (the field), `smallBodyOutline` (the
2D slice) and `lobeCount` (the fact). Read by `PlanetDisc.svelte`, `CompositionCrossSection.svelte`,
`rendering/planetAppearance.ts`, `holo/bodyLook.ts` `displaceToShape`, and by
`core/SystemProcessor.ts` for the `lobes` FEATURE. Pinned by `catalogue/smallBodyShape.spec.ts`,
`components/bodySilhouette.spec.ts` and `holo/bodyLookShape.spec.ts`.
RULE: there is ONE radial field per body, `r(lon, colat)`, seeded from the body id and normalised so
1 is the body's volume-equivalent radius. The 2D silhouette is that field's EQUATORIAL SLICE and the
3D mesh is the same field over both angles. Neither surface may compute a shape of its own, and a
new surface samples the field rather than re-deriving it. Sampling DENSITY is each surface's own
choice (the outline takes 16 points for a plain rock and up to 96 for a lobed one; the mesh takes
whatever the sphere's segmentation gives it) - what must never differ is the field underneath.
WHY: the 2D potato existed from the composition redesign and 3D drew a plain `SphereGeometry` for
every body until [[G91]], so the same asteroid was a convincing rock on its card and a billiard ball
in the holo. Building the 3D lump separately would have replaced one mismatch with a subtler one -
two rocks that are both lumpy and plainly not the same rock - which is this codebase's most recurring
recorded fault. It also makes the contact binary ([[G90]]) one piece of work instead of two.
THREE THINGS THAT ARE NOT OBVIOUS AND EACH COST SOMETHING:
(1) THE EQUATORIAL ROW IS DRAWN FIRST OFF THE LCG, and that ordering is load-bearing. It is the same
sixteen draws in the same sequence the old one-dimensional function made, which is the only reason
every asteroid in every existing campaign kept its exact silhouette. `smallBodyShape.spec.ts` holds
the old expression verbatim and compares path strings CHARACTER FOR CHARACTER. Reorder the draws and
every rock in the product changes shape silently.
(2) THE GRID IS SAMPLED WITH SMOOTHSTEP, NOT LINEAR INTERPOLATION, and that is arithmetic rather than
taste. A longitude round-trips through pi, so a sample lands up to 2e-16 either side of its own grid
index; linear weights carry that straight into the answer, while smoothstep is flat to second order
at both ends so the epsilon underflows to exactly 0 or 1. That is what makes (1) bit-identical
instead of merely close.
(3) A POLE IS ONE RADIUS AND THE SEAM IS ONE MERIDIAN. Every vertex of a sphere's top row is the SAME
POINT and the two sides of the u seam are the same longitude, so the field must be single-valued at
both or the mesh tears open. The pole rows are therefore a single draw filled across, and the
longitude wraps.
LOBES ARE A UNION OF SPHERES ON A CHAIN, IN THE EQUATORIAL PLANE. A ring would leave a hole at the
centre of volume - the origin every radius is measured from - and a ray from inside that hole misses
every sphere. The equatorial plane is where the 2D card slices, so a GM sees the lobes rather than
one of them end-on. A CHAIN OF THREE HAS TWO RADIAL MAXIMA, NOT THREE: the middle lobe sits at the
centre of volume, so it reads as a thickened waist. That is geometry, not a fault, and the gate
measures elongation for n > 2 rather than a lobe count.
COST, MEASURED (`bodyLookShape.spec.ts` prints it): about +0.2 ms per small body at 32x24, against
~1.0 ms to build the body's look at all - roughly half sampling the field and half
`computeVertexNormals`. It is a BUILD cost and there is NO per-frame cost: same vertex count, same
draw call, static geometry. IT NEEDS NO EXTRA SEGMENTS EITHER - the sphere is 32 longitudes (16
lo-poly) against the field's own 16, so the mesh already samples at or above the field's resolution
and a finer sphere would only draw the same rock with more triangles. Nothing here is shed under Low
Power because Low Power buys fill rate ([[G80]]) and this costs none.
BLAST: a fourth surface that wants a body's outline or its solid samples this field. Changing the
draw ORDER, the grid dimensions or the interpolation reshapes every small body ever authored;
changing the LOBE parameters reshapes only bodies a GM has given a lobe count.

### RENDER-S57 A CONTEXT'S POWER FLAGS ARE FROZEN AT CREATION, SO ASKING IS A ONE-SHOT AND REFUSING IS FATAL
BUCKET: PLATFORM (the browser's WebGL context creation). The duplication half - one factory rather
than six sites - is ARCHITECTURE and carries forward; the flag semantics below are the browser's.
WHERE: `rendering/glRenderer.ts:createGlRenderer` - the only place in the app allowed to build a
renderer, pinned by `rendering/glRendererSites.spec.ts`.
RULE: `powerPreference` and `failIfMajorPerformanceCaveat` are arguments to
`canvas.getContext('webgl2', ...)` and are read ONCE, when the context is created. Neither can be
changed on a live context, and three.js gives no way to re-ask without throwing the renderer away.
Two consequences that are invisible in the code and shaped this whole design: (1) `powerPreference`
CANNOT follow the low-power switch - by the time a GM flicks it the chip is already chosen - which is
why low power buys its savings by doing less work (fewer fragments, fewer frames, fewer shells) and
never by asking for a worse GPU; (2) `failIfMajorPerformanceCaveat: true` may NOT be passed on a real
surface, because a refusal is how it reports and a refusal there takes the view down with it. It has
to be learned on a throwaway probe context and remembered.
WHY: C20 - the owner's tired browser locking up on Size Comparison and the holo. Six sites each wrote
their own `new THREE.WebGLRenderer` and not one passed `powerPreference`, so on every switchable-
graphics laptop the app took whatever chip the browser felt like giving it and never once asked for
the fast one. Six copies of one decision is this codebase's most recurring recorded fault, and these
had already drifted: the pixel-ratio cap was written six times in four orderings and only one of them
guarded `typeof window`, so the same question genuinely had two answers under SSR.

ADDENDUM, job 2 (the probe as built). TWO MORE RULES THE MEASUREMENT ITSELF COST:
(a) A FRESH CANVAS PER ATTEMPT. Once a canvas holds a context of a given type, every later
`getContext` for that type returns THAT context and SILENTLY IGNORES the attributes - so asking the
second question (without the caveat flag) on the first canvas is asking nothing at all, and would
report every machine as software-rendering. `glSoftwareProbe.ts:attempt` makes a new one each time.
(b) A REFUSAL IS TWO DIFFERENT FACTS. `failIfMajorPerformanceCaveat` returning null means either "it
would be software-rendered" or "there is no WebGL here", and those are different sentences to a GM
and different actions for us - low power helps the first and cannot touch the second. Ask again
without the flag to tell them apart.
(c) AND THE STORED SWITCH CHANGED MEANING. `sse-low-power` absent used to mean OFF; it now means
NOBODY HAS SAID, with `'0'` for an explicit no ([[G80]]'s reasoning was sound only while nothing but
a person could set the value). Anything that automatically proposes low power must go through
`proposeLowPower`, and precedence over a person's choice is settled in ONE expression
(`lowPowerStore.ts:effective`) - a second copy of that rule was written and proved DEAD by mutation
before it could drift.

ADDENDUM, jobs 3-5. THE CONTEXT IS A RESOURCE WITH AN OWNER, AND `dispose()` IS NOT GIVING IT BACK.
`renderer.dispose()` frees THREE's objects; the WebGL CONTEXT survives until collection.
`forceContextLoss()` is the hand-back and must come AFTER dispose - three cannot free GPU objects
through a context that no longer exists. Browsers cap live contexts (Chromium ~16) and silently kill
the OLDEST at the cap, which is why five surfaces with no `webglcontextlost` handler simply went
dead. Both now live in `createGlRenderer` / `releaseGlRenderer`; `glRendererSites.spec.ts` fails on a
bare `renderer.dispose()` as well as a bare constructor.
AND `preserveDrawingBuffer` IS PER USE, NOT PER MODULE. One module (`createHoloScene`) serves a small
body graphic that IS copied ([[A38]]) and a full-screen view that is not, so the expensive one paid
for a capture that never happened. Its default is TRUE, the opposite of the factory's, and that is
deliberate: both failure modes here are SILENT (a blank body graphic, a black transition snapshot),
so the default protects the working case and a saving must be claimed explicitly. Trace `drawImage`,
`toDataURL`, `createImageBitmap` and `getCanvas()` before passing false.
BLAST: adding a seventh 3D surface means calling the factory, not the constructor - the source pin
fails the suite otherwise. And BEWARE ASSERTING THE PIXEL RATIO UNDER VITEST: jsdom reports a
`devicePixelRatio` of 1, where low power and full power return the SAME number, so an assertion
written the obvious way passes with the lever removed - it was seen to do exactly that here before a
retina stub (`devicePixelRatio: 2`) was put in front of it. Any low-power-versus-normal claim needs a
panel that costs something before it can fail.

### RENDER-S58 "THIS PAGE ISN'T RESPONDING" IS A BLOCKED MAIN THREAD, NOT A SHORTAGE - AND BUILDING A BODY IS THE BURST
BUCKET: PLATFORM (the browser's own watchdog) for the symptom; IMPLEMENTATION for the burst.
WHERE: `holo/comparisonScene.ts:reconcile` (budgeted, with wireframe placeholders); the same shape
is UNFIXED in `holo/scene.ts:setSystem`.
RULE: the browser's unresponsive-page dialog means ONE JavaScript task ran for seconds without
yielding. It is not memory pressure and not a slow GPU - both of those make frames LATE, and a late
frame still yields between frames. So no request for memory or for a better GPU can fix it, and
neither can [[C20]]'s three. The cure is always the same: cap the work per pass and finish later.
Building a body is the burst here, because `buildBodyLook` generates 1024x512 textures ON THE CPU,
so N bodies arriving together is N lots of that between one frame and the next.
WHY: [[C21]] - four unresponsive-page dialogs opening the size comparison on one PC while a 40-star
starmap loaded instantly beside it. The starmap is fast because a star is a glyph sharing one glow
texture; the comparison builds textured globes. Diagnosing it as C20's memory fault would have
aimed a correct fix at the wrong target.
BLAST: two traps if you spread a build across frames. **STARVATION** - always do at least one item
per pass, or a machine slow enough to blow the budget on its first item never finishes one. And in
`scene.ts` specifically, **[[RENDER-S45]]**: `bodyById` is filled AFTER the node loop, so deferring
that loop makes its "everything answers undefined" window last many frames instead of one. That is
why the holo's equivalent pause is briefed rather than fixed by copying this.

### DATA-R46 AN OVERRIDE SECTION IS COMPARED BY ITS APPLIED RESULT, NEVER BY ITS DELTA
BUCKET: ARCHITECTURE (file format) - R-19, the rules a pasted body brings with it.
WHERE: `src/lib/io/clipRules.ts` (`SECTIONS`, `effectiveDefinitions`), used by the clip merge and by
`describeOverrides`; the shapes it encodes are what `effectiveRulePack` (`src/routes/+page.svelte`)
actually reads. Pinned by `src/lib/io/clipRules.spec.ts`.
RULE: **a delta is a set of edits AGAINST A BASE, so its meaning is not in the delta.** When a clip
asks "does this campaign already have this definition, and is it the same one?", the only sound
comparison is between the two APPLIED records - base plus delta on each side - and never between the
two deltas. Comparing deltas gets the load-bearing case exactly backwards: an incoming entry
`{ boilK: 400 }` for `water`, against a destination with no water override, is NOT an absent
definition to be added, it is a DIFFERENT water from the one that campaign already has, and adding it
would silently change a definition every body in the map reads. It is unsound in the other direction
too, because the two sides' deltas were made against two bases - two rule packs, or two app versions
- so equal deltas can mean different definitions and different deltas the same one.
TWO THINGS THAT ARE EASY TO GET WRONG HERE AND COST A MEASUREMENT EACH:
- **THREE SECTIONS ARE DELTA-CAPABLE, NOT TWO.** `liquids` joined `morphologies` and `pigments` at
  D25; its declared type said `LiquidDef[]` until R-19 and the reader was casting. Anything that
  enumerates "the delta sections" from the type alone is wrong.
- **AN APPLIED DELTA CARRIES THE WHOLE BASE.** `applyListDelta` returns every untouched pack record
  as well, so the applied list must be narrowed to the keys the override actually SPEAKS about
  (`entries` plus `order`) before it is called "what this clip brings" - otherwise a paste is
  reported as delivering every liquid in the game.
BLAST: the identical/different verdict, and therefore whether a paste silently discards, adds, or
renames a GM's definition. Get it wrong in the "different" direction and one quietly wrong planet
becomes a quietly wrong campaign.

### DATA-R47 AN EDITOR THAT STORES A DELTA MUST BE HANDED THE SHIPPED PACK, NEVER THE EFFECTIVE ONE
BUCKET: ARCHITECTURE - the companion to DATA-R46, and it has now cost three data-losing bugs (B147
twice, and the 3.1.1 "it only saves one custom gas").
WHERE: `src/routes/+page.svelte` where the pack editors are mounted - ALL FIVE on `selectedRulepack`
(Fuel & Drives, Sensors, Atmospheres, Liquids, Biospheres); `EditAtmospheresModal.svelte`
(`effectivePack`, a second READ-ONLY prop for its liquid dropdown, B132); the fold every editor's
save goes through is `rulepack/effectivePack.ts applyEditorOverrides`. Pinned by
`customDefinitionsSurviveEditors.spec.ts` (reads each mount out of the page's own markup and drives
it over several visits), `EditBiospheresModal.base.spec.ts` and the gate in
`customLiquidsForGases.spec.ts`.
RULE: **every editor that hands a section back is mounted on the SHIPPED pack.** Such an editor uses
its pack twice - as the base the stored override is laid OVER on the way in, and as the base the
edited list is diffed AGAINST on the way out - and both must be the pack WITHOUT this campaign's
overrides. Hand it the effective pack and base and edited list become one list: the diff finds
nothing, and the page's fold (a shallow, section-level replace) writes the section back without
whatever was already stored. **A control that needs the effective list takes it as a SEPARATE
read-only prop**, and nothing is ever diffed against that prop.
**CORRECTED 3.1.1 - THIS ENTRY WAS WRONG ABOUT ONE EDITOR, AND THAT EDITOR WAS THE BUG.** It listed the
atmospheres editor as one that "only populates controls" and so rightly took the effective pack
(B132's fix, v3.0.321). But "stores a delta" includes A KEYED RECORD OF WHAT DIFFERS: that editor
writes back only the gases that differ from its pack. On the effective pack a custom gas saved on the
last visit compared equal to "the default", was left out of the next save, and the section was
replaced without it - make a second custom gas and the first was gone, with every tweak to a shipped
gas. Two side effects of the same mistake: a saved custom gas or mix showed "revert" instead of
Delete, and had no Copy button, because it looked shipped.
AND ITS COMPANION RULE: an editor hands back `undefined` for a section with nothing custom left (the
fold removes the key). Leaving the key OUT means "keep what was stored", so deleting the last custom
gas, mix, fuel, engine or sensor never stuck. **`undefined` is safe ONLY on the shipped pack** - on the
effective pack an unchanged visit says "nothing custom" and wipes the section. The two travel together.
WHY: B147 (opening the biosphere editor and pressing Save wiped morphologies, pigments and
pigmentModel in silence), and the 3.1.1 report in three GMs' words - "when I create a new one, the
older one deletes itself".
BLAST: silent loss of every customisation in the affected section, on a gesture a GM has no reason to
think is destructive. The tell is a save handler that diffs against the same prop its loader applied
an override to. A NEW editor, or a new control inside one that wants the campaign's own list, must
not reach for the pack prop - add a read-only prop and a row to the spec.

### RENDER-S59 A CACHED CANVAS IS NOT A CACHED TEXTURE - THE UPLOAD IS THE BILL, AND IT IS PAID PER BUILD
BUCKET: PLATFORM (what a GPU upload costs, and what it costs when there is no GPU) plus
IMPLEMENTATION (who owns a shared texture).
WHERE: `holo/bodyLook.ts:sharedTexture` - the only place a body-surface canvas becomes a
`THREE.CanvasTexture`. Pinned by `rendering/sharedTextures.spec.ts`.
RULE: caching the PIXELS is only half of caching. `planetTexture` memoises the 1024x512 canvas, but
wrapping that canvas in a NEW `CanvasTexture` per build re-uploads it, and a per-object teardown
that calls `map.dispose()` throws the upload away again. A texture shared between objects must be
built ONCE, MARKED, and freed by nobody - and a teardown must therefore ask before disposing. The
corollary is the trap that bites the other way: a LABEL SPRITE owns its own canvas and MUST still
free it, so a blanket guard leaks. Guarded or declared, one or the other, at every disposal.
WHY: [[C21]]b. The size comparison builds a body when it enters the build window and destroys it
when it leaves, so SCROLLING alone re-uploaded every surface, forever - "everything is being
retextured on the fly. Rather than cached", which is how the owner described it before anyone had
found it. On a browser that has fallen back to software rendering ([[C20]]) an upload is not a
transfer to a card, it is the CPU converting and copying half a megapixel on the main thread, which
is why one body took ten to twenty seconds there and was instant elsewhere.
BLAST: **A BUDGET CANNOT FIX REPEATED WORK, and reaching for one first makes the fault look worse.**
Spreading a build across frames is right for work that must happen once; if the work is being
REDONE, spreading it only distributes the thrash - which is exactly what C21's budget did, and the
only reason it helped was that it made the repetition visible. Ask "how many times is this being
computed" BEFORE "how do I spread this out". Anything new that builds per-object visuals from a
shared cache inherits all of this.

### DATA-R48 A CLIP NEVER OVERWRITES A DEFINITION, AND A RENAME HAS TO REACH THE DEFINITIONS TOO
BUCKET: ARCHITECTURE (file format) - R-19 job 3, the merge.
WHERE: `src/lib/io/clipRules.ts` (`mergeClipOverrides`, `writeBack`, `SECTIONS[].namedBy/repoint`);
driven from `src/routes/+page.svelte` through the single `mergeClipRules` door. Pinned by
`clipRulesMerge.spec.ts` (against the HUB'S OWN seven fixtures) and `clipRulesPhase.spec.ts`.
RULE: three outcomes per definition - add / discard silently / **never overwrite**. The third is the
one that must not be got wrong: somebody else's "Liquid Unobtainium" is not this GM's, and replacing
theirs silently changes bodies they ALREADY HAD, which turns a quiet wrong answer on one pasted
planet into a quiet wrong answer across a whole campaign. A clash renames the INCOMING definition and
repoints the pasted nodes; the destination's own is never touched.
THREE THINGS THAT ARE NOT OBVIOUS AND EACH COST A GATE:
- **A RENAME MUST REACH THE INCOMING DEFINITIONS, NOT ONLY THE NODES.** An engine definition names its
  fuel by id. Rename a clashing fuel, repoint the ships, and the engine still points at the old name -
  an engine with no fuel. The hub's own clip 1 is exactly this shape (`q-drive` burns `dt-slush`).
- **A RENAME LOOKS FOR ITS OWN PREVIOUS RESULT BEFORE MINTING ANOTHER**, or pasting a conflicting clip
  twice gives "x (from Map) " and "x (from Map) 2". Reuse when the earlier rename is identical.
- **THE MERGE RUNS BEFORE `process()`, NEVER AFTER.** Every derived quantity reads the effective pack,
  so a body whose hydrosphere names a custom liquid must be processed against a pack that already
  knows it. Merging afterwards leaves the first pass wrong, and pass 1 is what a GM sees.
AND `applyStarmapOverrides` IS NOT THE DOOR: it is a shallow section-level spread, so an incoming
`liquids` would replace the GM's entire liquids override rather than joining it. The merge is per
DEFINITION and goes nowhere near it.
BLAST: silent corruption of a campaign's existing rules, which is the failure this whole requirement
exists to prevent.

### DATA-R49 THE SCALAR OVERRIDE SECTION CAN ONLY EVER BE DISCARDED OR DECLINED
BUCKET: ARCHITECTURE - a consequence of DATA-R48, written down so it is not read as an oversight.
WHERE: `src/lib/io/clipRules.ts`, the `scalars` arm of `mergeClipOverrides`; `pigmentModel()` in
`src/lib/physics/pigments.ts`.
RULE: `pigmentModel` is a bag of scalars and `pigmentModel(pack)` always answers with a COMPLETE
config (it falls back to the built-in one). So every field already has an effective value in the
destination and **no field is ever ABSENT** - it is identical, or it differs. A field that differs
cannot be renamed, because `captureWeight` IS the name, so under never-overwrite the only honest move
is to keep the GM's and SAY SO. The section therefore never travels; what it does is REPORT, which is
still the whole difference from the bug, because silence is what made R-19 invisible.
BLAST: none to data. It is a product decision - a paste cannot carry a pigment weighting - and the
owner can reverse it; if he does, the change is one arm of this function, not a new mechanism.

### DATA-R50 THE CLIP MERGE TAKES THE WHOLE OVERRIDE BAG - NARROWING IT IS THE ORIGINAL BUG WITH EXTRA STEPS
BUCKET: ARCHITECTURE (file format) - R-19 job 4, DECIDED NOT TO BUILD, 2026-09-08.
WHERE: `src/lib/io/clipRules.ts`. The machinery narrowing would use EXISTS (`SECTIONS[].namedBy`),
because the RENAME needs it anyway to repoint pasted nodes - so this is a decision, not a gap.
RULE: **a clip's rules are merged whole, not filtered to what the pasted nodes reference.** The hub
carries the lot deliberately and the owner allowed merging the lot as version one; this entry records
why it should stay that way rather than being "finished" later by someone reading the brief.
THE ARGUMENT, and the third point is the one that decided it:
- **THE COST OF MERGING THE LOT IS CLUTTER. THE COST OF NARROWING WRONG IS A SILENT WRONG ANSWER** -
  a definition the pasted body needed, dropped, with the paste reporting success. That is R-19's own
  bug, reintroduced by the code that closes it. The two failure modes are not comparable.
- **THREE SECTIONS CANNOT BE NARROWED AT ALL.** Nothing names a pigment: pigments are SCORED across
  the whole pack, so a pigment override reaches a pasted world through the SET. Same for
  `pigmentModel`, and for an atmosphere preset, which is a template a body was made from rather than
  a link it keeps. Narrowing by node reference would drop exactly the definitions that decide a
  pasted world's vegetation colour.
- **THE REFERENCE GRAPH HAS MORE EDGES THAN IT LOOKS.** A liquid is named in TWO independent node
  places - `hydrosphere.composition` AND `hydrosphere.layers[].liquid` (a subsurface ocean or cloud
  deck can name a liquid the surface never mentions) - and definitions name each other, an engine
  naming its fuel by id. The second liquid edge was missed on the first pass of the RENAME and only
  found by grepping every `liquidDef` caller. A narrowing pass gets no such second chance: a missed
  edge is silent by construction.
- **A RULES-ONLY CLIP HAS NO NODES**, so narrowing has to be skipped for it anyway.
BLAST: if narrowing is ever built, it must be additive-only over a measured reference map, and the
three set-scored sections must be exempt by name. Do not derive the reference list from the fields
that happen to appear in one fixture.

### DATA-R51 A COPIED DEFINITION CARRIES WHAT IT NAMES, AND THE MERGE REPOINTS EVERY REFERENCE A COPY CAN CARRY
BUCKET: ARCHITECTURE (file format) - G99, Stream AA job 4, 2026-09-11. The copy half of R-19.
WHERE: `src/lib/io/clipRules.ts` (`DEFINITION_REFERENCES`, `isShippedDefinition`, `rulesForDefinition`,
`repointDefinition`), `src/lib/io/hubClip.ts buildRulesClip`, `src/lib/components/CopyDefinitionButton.svelte`
in the five Settings editors (Liquids; Atmospheres: gases and mixes; Fuel & Drives: fuels and engines; Sensors;
Biospheres: morphologies and pigments). Gated by `io/definitionCopy.spec.ts` and `CopyDefinitionButton.spec.ts`.
RULE ONE: **"not a default one" is asked of the SHIPPED PACK by identity, never of the editor's form.**
`isShippedDefinition` is the section's own `fromPack(...).has(id)` - the lookup the paste uses. Several editors
decide default-ness with `JSON.stringify` against a record their own bindings have already filled in (a
`bind:value` select writes its first option into a field the pack never declared), so a form-based test would put
Copy on shipped fuels the moment the dialog rendered. A MODIFIED shipped definition gets no Copy either: every
campaign has one under that name, and a paste would only rename it.
RULE TWO: **a copy carries every custom definition the copied one names, transitively, and never a shipped one.**
`DEFINITION_REFERENCES` is ONE table with both halves: `names` (what the copy follows) and `repoint` (what the
merge moves when the named definition is renamed on a clash). Three references, each a field the engine reads by
name: an engine's `fuel_type_id`, a gas's `cloud.condensesTo`, a mix's composition keys. Before G99 the merge
repointed only the first, so a copied gas whose liquid clashed would have pasted pointing at the DESTINATION's
liquid in silence. A reference known to the copy and not to the merge travels whole and still pastes broken.
`repointDefinition` now receives the section of the definition it edits - the loop used to throw it away.
RULE THREE: **one envelope.** `buildRulesClip` is the hub's own: `nodes: []`, no `root`, definitions on
`rulePackOverrides`, through `readClipOverrides` so a copy cannot produce what a paste would drop; `putClip` puts it
in the one copy buffer and on the system clipboard. `source.title` is the campaign's name.
THREE THINGS FOUND ON THE WAY, TWO FIXED IN THE SAME PUSH: (a) **the app's own body Copy never carried the
campaign's custom rules.** `buildClip` accepted `rulePackOverrides` from v3.1.45 and the R-19 record said Copy
"now carries" them, but no call site passed them - Copy and Cut in the system view and Copy System on the starmap
do now, pinned in the source. (b) **the starmap greyed "Paste Rules (...) here"** because its menu asked
`systemNodesFromClip`, while `pasteClipAsNewSystem` behind it has merged a rules clip since R-19; enabled. (c) NOT
FIXED, reported on [[G99]]: a delta section records an explicit `order` whenever a key is added (by an editor or by
a paste), and `applyListDelta` walks that order only - so a definition added to the SHIPPED pack later would never
reach that campaign. Read in the code, not measured against a pack change.
WHY: owner, 2026-09-11 - "a quick easy way of getting new drive/atmo/liquid presets" - and "that extra copy option is
part of the new copy paste scope from explorers site".
BLAST: a NEW field by which one definition names another must be added to `DEFINITION_REFERENCES` (both halves) or
a copy of it pastes half-attached. A new override section with an identity needs a `<CopyDefinitionButton section>`
in its editor - the spec compares the editors' sections against `SECTIONS` absolutely.

### DATA-R52 A DOCUMENT THAT LEAVES A CAMPAIGN CARRIES THE CAMPAIGN'S RULES, AND ONE THAT ENTERS HANDS THEM TO THE CAMPAIGN
BUCKET: ARCHITECTURE (file format) - R-19 with a file where the clipboard was. Added 3.1.1.
WHERE: `src/lib/io/systemRules.ts` (`withCampaignRules`, `takeCarriedRules`, `takeRulesOffDocument`,
`landCarriedRules`). OUT: `SystemView.svelte handleSaveSystem` (GM branch), `ConstructSidePanel.svelte
handleExport`. IN: `SystemView.svelte openSystemBytes`, `io/systemFromSave.ts` (the wizard's file and
Explorers doors, the "Add System" link) into `+page.svelte landSystem`, and `ConstructSidePanel.svelte
handleImport`. Pinned by `io/customDefinitionsRoundTrip.spec.ts`, nine roads with TWO custom
definitions in every section, counted absolutely.
RULE: custom definitions live on the STARMAP (`rulePackOverrides`), never on a node, so anything saved
WITHOUT its campaign must take them along. **OUT:** a system file and a construct file carry the
campaign's `rulePackOverrides` WHOLE (DATA-R50) - the key and shape a campaign file and a clip already
use, through `readClipOverrides`, so a save cannot write what a load would drop. **IN:** the key comes
OFF the document (left on, a system inside a campaign would hold a second, stale copy), is merged per
DEFINITION by `mergeClipOverrides` - added, dropped when identical, renamed and the arriving nodes
repointed on a clash, never overwritten (DATA-R48) - BEFORE `process()`, and the result is SAID ALOUD
through `describeMerge`. **NEVER ON A PLAYER SAVE:** that file goes to players and the bag names every
drive and sensor in the campaign, hidden ships' included.
WHY: the 3.1.1 reports - "every single custom thing we created from engines to biospheres gets
deleted", and custom engines, atmospheres and liquids gone from a system file while "the planets'
atmospheres with custom molecules were unchanged". Save System wrote the nodes alone. So did a
construct Export (a drive shown by its id, "Unknown Fuel", no thrust), and the wizard took a CAMPAIGN
file's first system and left the rules at the top of that file behind. Nothing failed or warned.
BLAST: any NEW standalone file kind and any NEW door a system or construct enters by needs both
halves, or it is this bug again. The merge needs the SHIPPED pack (delta sections are written back
against it): `SystemView` and `ConstructSidePanel` take it as `shippedRulePack`, and the editor is
reached two ways (`ConstructDetailsPane`, `ShipPanel`) - an import where that prop is absent takes the
key off and merges nothing. A file from before 3.1.1 has no key and loads as it did; a 3.1.1 file
opened by an OLDER build leaves a harmless stray key on the system or construct. Whether a construct
file should carry only what the construct names is an OPEN OWNER DECISION - it carries the whole bag,
as a copied ship does, so importing a ship can add another campaign's gases and pigments.

### DATA-R53 A CAMPAIGN IS DERIVED AGAINST ITS OWN RULES FROM THE FIRST PASS
BUCKET: ARCHITECTURE - DATA-R48's third point ("the merge runs before `process()`, never after") at the
campaign's own door. Added 3.1.1.
WHERE: `src/lib/rulepack/effectivePack.ts campaignRulePack`; `src/routes/+page.svelte
recalcAllSystems` (a refresh from browser storage, a base-map upgrade or its undo, an example or
real-sky starmap) and `openStarmapPayload` (a campaign opened from a file or a link). Pinned by
`rulepack/campaignRulePack.spec.ts`, which reads out of the page which pack each load derives
against and derives the test world with that.
RULE: every campaign load strips each system's derived data and re-derives it, and that re-derive
uses the campaign's EFFECTIVE pack - shipped plus its own `rulePackOverrides` - not the shipped pack
alone. **IT FALLS BACK RATHER THAN FAILING:** overrides in a shape the merge cannot walk give the
shipped pack and a console warning, because a damaged file opened before this and must still open.
WHY: both loads derived against `selectedRulepack`, so a world breathing a custom gas over an ocean
of a custom liquid came back coloured, heated and tagged as though neither existed - 49 derived
fields different on the test world, among them `apparentColorHex`, the ocean and haze colours, the
greenhouse temperature and two vegetation layers. The definitions were never lost; the worlds did
not show them on the starmap, in All Bodies or to players until the GM opened that system, where
the system view derives against the effective pack and converges (0 differences, measured). "Liquid
colours do not save" was this.
BLAST: authored data is untouched - this changes only what is DERIVED on load. NOT YET COVERED, each
read in the code and not measured, and each heals when its system is opened: `attachStarmapUndo(() =>
selectedRulepack)` (a deleted system restored by undo), the generation wizard's first pass and
`placePendingHubSystem` when the file brings no rules of its own, and the real-sky import's
`completeImportedStars` / `fillOutAll`. The wizard is also MOUNTED on the shipped pack, so a custom
atmosphere mix's spawn weight does not apply to what it generates. Any new load path must ask
`campaignRulePack` before its first `process()`.
### DATA-R54 THE NEWEST STORED COPY IS NOT ALWAYS THE ONE IN INDEXEDDB
BUCKET: ARCHITECTURE (a fallback store written after a failure is newer than the primary by
construction) + PLATFORM (browser: an IndexedDB connection can die under a running page, typically
when a phone puts the browser in the background).
WHERE: `src/lib/starmapStorage.ts` (`FALLBACK_NEWER_KEY`, `loadSavedStarmap`,
`migrateLegacyStarmapToIndexedDb`, `saveStarmap`, `withFreshConnectionOnFailure`); the banner in
`routes/+page.svelte` (`noteSaveFailed`). Pinned by `lib/starmapStorage.spec.ts` and a case in
`routes/page.spec.ts`.
RULE: a copy written to the localStorage fallback is marked newest, read first, moved back into
IndexedDB when that takes writes again, and never deleted before then. A connection is never cached
past its death, nor is a failed open; each read and write retries once on a fresh one. `saveStarmap`
rejects when neither store took the campaign.
WHY: B-1. A dead connection stayed cached for the visit, so every save went to the fallback; at the
next start the migration saw "a copy already in IndexedDB", deleted the newer fallback as a
leftover, and the older copy loaded. The GM came back from a reload to the campaign as it stood when
writes began to fail, redid the work and lost it again. Reproduced on the old module against a
stand-in IndexedDB; that it is what the reporter hit is inferred from the symptom, not observed.
BLAST: any second store added later needs the same recency rule. A marker with no copy must not hide
the IndexedDB copy (`loadSavedStarmap` falls through). `saveStarmap` must keep rejecting on a total
failure: the route's "could not be saved" banner is its only reader. Two tabs still share one stored
campaign and the last writer wins; that is not addressed here.
### DATA-R55 A CATALOGUE MASS IS A VALUE OR A LIMIT, AND THE COLUMN DOES NOT SAY WHICH
BUCKET: DOMAIN - a published figure carries a kind (measured, minimum, upper limit, estimated) and
a catalogue may hold all of them in one column. Move verbatim; any importer reading the Exoplanet
Archive meets this.
WHERE: `import/realsky/planets.mjs` (`planetMassFromRow`, `estimateMassMe`, `planetDescription`),
`query.mjs` (`ARCHIVE_COLUMNS`), `convert.mjs` (`planetNodeFromRow`); gated by `massLimit.spec.ts`
on the QUERY as well as the transform (DATA-R44).
RULE: `pl_bmasse` is read only through `planetMassFromRow`, which reads `pl_bmasselim` beside it.
A flag of 1 is an UPPER LIMIT and is never used as the mass while anything better exists: with an
independently measured radius the mass is estimated from that radius by the inverse of
`estimateRadiusRe`, never above the limit; with no such radius the limit stays as the figure and
the description CALLS it a limit. Either way the row's `pl_dens` is ignored, because the archive
computed it FROM the limit.
WHY: a user's report, 2026-09-24 - "i dont think the mass for kepler 32f is right". Kepler-32 f is
0.82 Earth radii and its only published mass is an upper limit near 969 Earth masses (3.05
Jupiters). The query never asked for the flag, so "lighter than three Jupiters" imported as three
Jupiters in a body smaller than Venus, with a gas giant's makeup.
BLAST: THE COMMITTED CACHE AND THE BUNDLED SNAPSHOT PREDATE THE COLUMN, so their rows carry no flag
and read as values - a limit inside 41 ly stays a mass until `scripts/starmap-build/fetch-sources.mjs`
asks for the column and the kit is re-run. A flag of -1 is a LOWER limit and is left as it was (a
minimum mass already is one). `pl_bmassprov` = 'M-R relationship' is a THIRD kind - the archive's
own estimate from the radius - and is still printed as plain "Mass"; relabelling it changes a
shipped map (LHS 475 b). Past ~12 Earth radii the relation cannot be inverted and answers with the
mass at which its plateau begins. THE FIXTURE ROW IS SYNTHESISED from published figures; the live
composite row for Kepler-32 f has not been seen from a browser.
### DATA-R56 A HOST THAT CANNOT BE REACHED IS NOT A CATALOGUE THAT SAID NO
BUCKET: PLATFORM (a named external service and its mirror) - the hosts and their behaviour are a
snapshot of third parties and will go stale.
WHERE: `src/lib/import/realsky/query.mjs` (`TAP_MIRRORS`, `runTap`, `resetTapHostPreference`); pinned
by `query.spec.js` "runTap falls back to a mirror only when the host could not answer".
RULE: a service with mirrors moves to the next host ONLY when the current one could not answer - the
request never completed, it answered 5xx, or it answered 200 with a body that is not JSON. NEVER on a
4xx (the catalogue rejecting the query; a mirror says the same) and NEVER on an abort or timeout (the
caller's decision). The host that last answered is tried first for the rest of the page's life;
nothing is persisted, so a reload tries the primary again.
WHY: CDS Strasbourg went down after a security incident (from 18 Nov 2026) and every real-sky import
failed with ERR_NAME_NOT_RESOLVED, while SIMBAD's CfA mirror (`simbad.cfa.harvard.edu`) answered the
same query with the same Polaris row in ~0.5 s and allows a browser on starsystemx.com. v3.2.1.
BLAST: a mirror is only safe if it serves the SAME TAP PATH, the SAME JSON envelope and allows
CORS from the app's origin - measure all three from the live site before adding one. The map build
kit (`scripts/starmap-build/fetch-sources.mjs`) has its own hard-coded Strasbourg URLs and NO
fallback; it runs on the owner's machine, not in the app.

### DATA-R57 THE NASA ARCHIVE REFUSES A PARENTHESIS IN A WHERE CLAUSE - ITS CONE IS A BOX
BUCKET: PLATFORM (a third party's firewall) - measured, and will go stale if NASA changes the rule.
WHERE: `src/lib/import/realsky/query.mjs` (`skyBoxForCone`, `inSkyBox`, `regionWhere`'s `skyBox`
option, `archivePlanetsAdql`, `archiveCountAdql`); pinned by `query.spec.js` "the archive gets the
cone as a box it will accept".
RULE: nothing sent to the Exoplanet Archive may carry a parenthesis in its WHERE clause. The sky
cone goes as the RA/Dec box that encloses it, in comparisons, BETWEEN and NOT BETWEEN only (a range
across RA 0 is written as the RA it excludes, so no OR is needed). SIMBAD keeps the real
`CONTAINS(POINT, CIRCLE)` cone - its mirror and primary both accept it.
WHY: from 2026-11-26 at the latest, every off-Sol real-sky import got HTTP 403 from the archive in
under 0.2 s and fell back to the bundled snapshot ("Live archive unreachable"). Bisected through
the app's own proxy: CONTAINS/POINT/CIRCLE, DISTANCE(), and even `(ra - x) * (ra - x) < 36` are all
403 - a firewall, not ADQL (a genuine ADQL error is a 400 after about a second). A Sol-centred
import has no cone and was never affected, which is why it went unnoticed. It is the likeliest
cause of the Chalawan report (known planets missing; bug run, ideas B16). v3.2.2.
BLAST: the box over-fetches (the corners; a full RA ring when the cone reaches a pole), which is
safe only because convert.mjs makes the exact 3D cut (`inSphere`) on every archive row - keep it.
A parenthesis in the SELECT list (`count(distinct hostname)`) is accepted.

### PHY-43 A BODY'S AGE HAS ONE ANSWER, AND ITS "NOW" IS THE SYSTEM'S REFERENCE EPOCH, NEVER THE SCRUB
BUCKET: ARCHITECTURE + DOMAIN - architecture: one function answers "how old is this body" and
nothing else may read the stored field or the system's age in its place. Domain: an age is a
property with a history behind it, not an overruled derivation. Carries to V4 unchanged.
WHERE: `physics/bodyAge.ts` (`ageOf`, `setBodyAge`, `clearBodyAge`, `hasOwnAge`, `cosmicNowGyr`);
the field is `CelestialBody.formationTimeGyr` (`types.ts`). Design: `docs/dev/deep-time-design.md`.
Gate: `physics/bodyAge.spec.ts`.
RULE: a body's age is `ageOf(body, system)`. WHAT IS STORED IS A FORMATION TIME, in Gyr after the
big bang on the master clock's axis (G62), and it is OPTIONAL: ABSENT MEANS INHERIT, the body is as
old as its system, and NOTHING STAMPS THE SYSTEM'S AGE ONTO A BODY - not the processor, not a save,
not an importer. It is NOT in `body.overrides` and raises no anomaly. "Now" is
`cosmicNowGyr(system)`: the system's reference epoch `epochT0` (unix ms, written once at creation)
placed on the master clock by `temporal/utre.ts unixMsToMasterSeconds`. IT IS NEVER THE CAMPAIGN
CLOCK'S DISPLAY TIME: no code that reads `starmap.temporal`, `currentTime` or a scrub position may
feed an age.
WHY: [[G94]], the owner: "EVERY object should have an independent age anyway as V4 will track
formation times, captured bodies and rebuilding planets smashed in system" and, settling the trap,
"No clock is changed as you can slide the age of a body independently". Stamping on save is the
fault rule-pack deltas exist to avoid: a GM who later ages the system would find it reaches
nothing. Deriving against the scrub would make a brown dwarf cool while a GM drags the time bar.
BLAST: `ageOf` reads the runtime temporal anchor through `unixMsToMasterSeconds`. The shipped
anchor equals the built-in constant, so this is the same number in a test and in the app; a
campaign whose anchor is moved moves "now" for every body that has its own formation time, by the
same amount, and moves nothing for a body that inherits. A body pasted into another system keeps
its formation time and therefore its place in history - its AGE there is that system's "now" less
it, which differs only by the gap between the two reference epochs. `epochT0` of 0 (the Traveller
importer) reads as 1970 and is 56 years in 13.787 Gyr. The float round trip is not exact
(`now - (now - 9.2)` is 9.2 to about 1e-15): compare with a tolerance, display rounded.
BLAST: THE `age/` TAG FAMILY IS DERIVED FROM THIS AND FROM NOTHING ELSE (`physics/ageTags.ts`,
`ageBand`; emitted by pass 0d of `SystemProcessor.process`, which owns the namespace and clears it
first, TAG-6; gates `physics/ageTags.spec.ts` and the last block of `system/bodyAge.test.ts`).
ONLY A BODY WITH ITS OWN FORMATION TIME IS BANDED OR EVEN TOUCHED - an inheriting body formed with
its system, carries no tag, and has its tag array left exactly as it arrived, which is what keeps
old saves and the Sol baseline identical. ONE TAG, the most specific band, value = the body's age.
PRIMORDIAL IS ABSOLUTE AND IS ASKED FIRST (cosmic formation time below `primordialBeforeGyr`);
young, old and ancient are RELATIVE to the SYSTEM's formation - the system's, not the nearest
star's, so a moon of a captured brown dwarf is compared with the system like everything else. The
four numbers are PACK DATA (`deepTime` in the pack's `main.json`, read only through
`deepTimeConfig`, which defaults each field separately); they are first values awaiting the
owner's eye. `age/` and `origin/` never read each other. The namespace is `overridable: false`:
forcing the tag by hand would describe an age the body does not have, and the Age control is the
lever. A NEW ENGINE NAMESPACE IS DECLARED IN THREE PLACES and `age/` is in all three:
`tagDefaults.ENGINE_NAMESPACES` (provenance), `tagPresentation` (`NAMESPACE_META`, `NAMESPACE_DESC`
and the four `TAG_INFO` entries) and `importFixup.DERIVED_TAG_PREFIXES` - miss the last and the tag
is written into every save as a fossil beside the field it was derived from.
(This paragraph wants its own TAG- entry; no TAG id was reserved for the stream.)
BLAST: WHAT A SAVE CARRIES. `formationTimeGyr` is AUTHORED and is not in
`importFixup.DERIVED_FIELDS`; it must never be added there. The stellar pin's `temperature0K` and
`radiationOutput0` (OVR-9) are written by the processor and are DECLARED in `NOT_STRIPPED`: strip
them and a pin becomes irreversible across a save. `system/bodyAge.test.ts` ("a save keeps the ages
it was given...") gates all three through `stripSystemForExport` and `fixUpImportedSystem`.
### PHY-44 WHICH PHYSICS READS A BODY'S OWN AGE AND WHICH STILL READS THE SYSTEM'S - THE LIST IS THE RULE
BUCKET: ARCHITECTURE (ordering + single source) - the processor holds two ages on purpose, and a
consumer on the wrong one is invisible until a GM ages one body. First-order for V4's evolution
engine, where the system-wide list should shrink to nothing.
WHERE: `core/SystemProcessor.ts` - `this.ageOf(body)` (the body's own, PHY-43) and
`this.systemAgeGyr` (the system's). Gate: `system/bodyAge.test.ts`, one describe per consumer.
RULE: a consumer that answers a question ABOUT ONE BODY'S HISTORY asks `this.ageOf(body)`. Switched
so far, each with its own gate:
  - THE SUBSTELLAR COOLING TRACK (`applySubstellarSelfLuminosity`, and the substellar test in the
    star pre-pass) - a brown dwarf's temperature and luminosity. This is [[B150]]'s fix.
  - A GIANT'S INTERNAL HEAT (`estimateInternalHeatK` in `processEnvironment`) - the heat of its own
    formation, still being shed. The Temperature tab's live preview is handed the same figure
    (`BodySidePanel` passes `ageOf(body, system)`), so the tab and the card cannot disagree.
  - ATMOSPHERIC ESCAPE (`applyAtmosphericEscape`, opted-in bodies only) - eroded over the body's
    own age less `FORMATION_DELAY_GYR`. One expression for both cases, no branch on whether the
    body has its own age.
  - A STAR'S FLARE ACTIVITY (`flareActivity` in the star pre-pass) - the dynamo spins down on the
    star's own age. THIS IS THE ONLY STELLAR CONSUMER SWITCHED, and it is not `ageStar`.
STILL ON THE SYSTEM'S AGE, DELIBERATELY: tidal locking (`predictTidalLock`), the surface-age read
inside the thermal solve (`solveThermalState` / `surfaceAgeOnProbe`), the geology model
(`deriveGeoActivity`), the classifier's `age_Gyr` feature, the habitability bonus, and everything
outside the processor (zones, reasons to visit, generation, the map summary). The first four are
questions about one body and are the next candidates; they were not in the brief's list and each
is a physics change wanting its own gate.
A FUSING STAR'S TEMPERATURE, RADIUS AND LUMINOSITY DO NOT FOLLOW ANY AGE in the editor:
`physics/stellar-evolution.ts ageStar` runs at creation only ([[G97]]). Do not wire it to `ageOf`
without the owner's word on seed versus current state - on an imported star it double-ages.
`ageOf` IS AN INPUT: it is read from authored data and the system record, never from anything a
pass writes, so it may be asked anywhere in the pass and answers the same every time.
WHY: [[G94]]. There was exactly one age, `System.age_Gyr`, consumed at 21 sites, so the only lever
that moves a brown dwarf's temperature could not be reached for one dwarf without ageing every
world around it - and the Star tab offered a temperature box that the cooling track overwrote on
the next pass ([[B150]], three reporters).
BLAST: A MOON IS LIT BY ITS HOST'S OWN AGE: an aged brown dwarf's luminosity is what its moons
receive, so ageing the host cools the moons and that is correct. A BODY FILED EITHER WAY IS ONE
OBJECT (DATA-R22): the star-filed and planet-filed dwarf must give the same photosphere for the
same age, and the gate asserts it. `process()` works on the nodes it is handed, so a test that
compares "before" and "after" must read the before figures BEFORE the second run - the first cut
of this gate compared an object with itself and failed for that reason, not for the physics.
### UI-C20 THE AGE CONTROL IS ONE COMPONENT, ITS AXIS IS FORMATION TIME, AND ITS SENTENCE IS MEASURED
BUCKET: ARCHITECTURE (single source) + PLATFORM (the range-input trap again). The control is thin;
the three things that are easy to get wrong are below.
WHERE: `components/AgeControl.svelte`, mounted by `BodyTemperatureTab.svelte` (planet, moon) and by
`BodyStarTab.svelte` (a brown dwarf filed as a star); `physics/ageDrives.ts` (`ageDriven`,
`ageDrivesSentence`, `formatAgeGyr`). Gates: `components/AgeControl.spec.ts`, and the
"what the Age control says it drives is what moves" block of `system/bodyAge.test.ts`.
RULE: (1) THE SLIDER'S VALUE IS THE FORMATION TIME, NOT THE AGE - big bang at the left, the
system's reference date at the right, so LEFT IS OLDER; the number box beside it is the age. Its
maximum is `cosmicNowGyr(system)`, derived, never a typed 13.787. (2) THE RANGE IS BOUND ONE WAY
and the body is written only from a handler (UI-C19): mounting the control on a body with no age
of its own must leave `formationTimeGyr` ABSENT, and "Use the system's age" DELETES it rather than
writing the system's age. (3) THE LINE SAYING WHAT AGE DRIVES IS NOT A LIST OF BODY KINDS: each
clause asks the model it describes whether age changes its answer for this body, and the gate
gives every body in a test system two ages and requires the set of figures that MOVED to equal the
set the sentence CLAIMED. A body whose age drives nothing is told so.
WHY: [[G94]] job 3 and [[G96]]. The label is "Age" and never "time", which here means the campaign
date. It is not an override - no pin, no anomaly, no warning - because a body older than its
system is a history.
BLAST: SWITCHING ANOTHER CONSUMER TO `ageOf` (PHY-44's "still on the system's age" list) TURNS THE
MEASURED GATE RED until `ageDriven` learns the new clause - that is the gate working, and the fix
is a clause that asks the model, never a `roleHint` test. A star-filed brown dwarf's sentence
includes "how hard it flares" because `flareActivity` gives an L, T or Y class an age-dependent
figure; whether a brown dwarf should flare at all is a physics question the sentence only reports.
The slider is linear in cosmic time, so the youngest 100 Myr is under 1% of its travel: young ages
are typed, or reached through the temperature inversion on a brown dwarf. The composition floor,
the four coloured zones and the detent of deep-time-design.md section 4 are NOT built; the only
mark on the axis is the system's own formation.
BLAST: ON THE STAR TAB THE CONTROL STANDS IN PLACE OF THE EFFECTIVE TEMPERATURE BLOCK FOR A
SUBSTELLAR BODY ONLY (`tempIsCoolingTrack`, asked of the cooling model, never a mass literal). A
FUSING star keeps `#temp`; removing it there is [[G97]]'s half and `BodyStarTab.spec.ts` gates both
directions. A TEST TRAP PAID FOR HERE: two star tabs mounted in one jsdom document both carry
`#temp`, and a container-scoped `querySelector('#temp')` is answered from the DOCUMENT's first
match - so the second container reports "no temperature box" whatever it holds. `cleanup()` before
each mount, or the "control is gone" assertion passes with the control present.
### PHY-45 A BROWN DWARF'S TEMPERATURE IS ASKED FOR AS AN AGE: THE TRACK IS INVERTED, NEVER PINNED
BUCKET: ARCHITECTURE (single source) + DOMAIN - domain: a brown dwarf does not fuse, so its
temperature is a consequence of mass and age and has no independent existence to pin.
Architecture: an inverse lives beside the law it inverts and is gated by the round trip.
WHERE: `physics/substellar.ts` - `brownDwarfThermal` (the track) and `brownDwarfAgeForTeff` (the
same track rearranged), sharing `trackFor`, `TEFF_FLOOR_K`, `TEFF_CAP_K` and `MIN_TRACK_AGE_GYR`.
Caller: `components/AgeControl.svelte` ("Aim for a temperature"). Gates: `substellar.spec.ts`
(every answer run back through the track), `AgeControl.spec.ts`.
RULE: THERE IS NO TEMPERATURE OVERRIDE FOR A SUBSTELLAR BODY AND THERE MUST NOT BE ONE. A GM who
has a temperature in mind types it and is OFFERED the age that gives it; accepting sets the AGE
(PHY-43) and stores no temperature. The inverse returns the age the law implies even when that is
30 Gyr - IT DOES NOT KNOW HOW OLD THE UNIVERSE IS, and the caller compares with
`cosmicNowGyr(system)` and says so in words instead of offering it. Typing a temperature changes
nothing until the offer is accepted.
WHY: [[B150]] - a T dwarf whose typed 914 K and 988 K each returned to 1172.77 K, three reporters.
The first proposed fix was a `temperatureK` override; the owner withdrew it for [[G94]] ("give the
GM the cause, not the consequence"). MEASURED on the report's own dwarf (36.9 Jupiter masses): 988 K
is a 9.1 Gyr dwarf, and 914 K needs 15.3 Gyr - so one of the two figures he typed is not reachable
by ANY age at that mass, which is exactly what a pin would have hidden.
BLAST: THE TRACK IS FLAT AT BOTH ENDS (the 2800 K ceiling for a young heavy dwarf, the 250 K
floor), so the inverse is not unique there: at the ceiling it returns the OLDEST age that still
gives it, below the floor it reports the age the floor is reached. A planet-filed dwarf's box
reads in the campaign's PLANET temperature unit (Celsius by default), a star-filed one in kelvin:
the unit is presentation, the SI value handed to the inverse is the same (DATA-R22). The 1900-2100
K raise for a fusing star just above the limit (`STELLAR_FLOOR_K`) is untouched and is the one
place an authored stellar temperature is still overruled.
### OVR-9 A STAR'S TEMPERATURE PIN IS APPLIED TO THE STORED FIGURE, BY ONE FUNCTION, AND KEEPS WHAT IT DISPLACED
BUCKET: ARCHITECTURE (ordering + single source) - the one override whose quantity nothing derives,
so the F-OVR shape "feed the pin INTO the derivation" has no derivation to feed. Revisit when
[[G97]] gives a star a temperature that IS derived; until then this is the honest form.
WHERE: `physics/stellarTempPin.ts` (`applyEffectiveTempPin`, `effectiveTempPin`,
`hasPinnablePhotosphere`, `STELLAR_FLOOR_K`, `NON_THERMAL_STAR_CLASSES`); the roster record
`effectiveTempK` in `physics/overrides.ts` and the new optional `OverrideDef.offered`; the call at
the top of the stellar pass in `core/SystemProcessor.ts`; the pinned state of the Effective
Temperature block in `components/BodyStarTab.svelte`. Gate: `system/stellarTempPin.test.ts`.
RULE: `overrides.effectiveTempK` on a star with a photosphere nothing else derives means the star's
`temperatureK` IS that figure and its `radiationOutput` is Stefan-Boltzmann over the radius and it
(PHY-34, three significant figures, as the star editor rounds). `applyEffectiveTempPin` is the only
writer and is called from TWO places - the processor, first thing in the stellar pass, and the
roster record's `commit` - so the Overrides tab shows the effect before any recalculation and a
save that arrives with the key is honoured without the tab. THE FIGURE IT DISPLACED IS KEPT on the
body as `temperature0K` / `radiationOutput0` (the `atmosphere0` pattern) for exactly as long as the
pin exists; when the pin goes the same function restores both and deletes them. That is what makes
reset exact and re-processing a no-op.
WHO IS NOT OFFERED IT, via `OverrideDef.offered` (a finer test than `appliesTo`'s role): a BROWN
DWARF, asked of the cooling model - its handle is its age (PHY-45) and a pin there would rebuild
the control [[B150]] removed; and a BLACK HOLE, NEUTRON STAR or MAGNETAR, whose output is not a
surface. A pin key found on one of those (a hand-edited save) is IGNORED, not applied.
THE PIN OUTRANKS THE IGNITION FLOOR: the raise of a fusing star below `STELLAR_FLOOR_K` is skipped
while a pin is set; an unpinned star is raised exactly as before.
WHY: [[G96]], the owner: "direct temp control is now in overrides" and "the physics just uses the
actual values - even if they don't make a huge amount of sense". `surfaceTempK` could not carry it:
that is a planet's mean-surface pin, banded on equilibrium and fed through a thermal solve a star
does not have.
BLAST: THE STAR TAB STILL HAS ITS EFFECTIVE TEMPERATURE BLOCK ([[G97]] decides its removal), so
while a pin is set that block is DISABLED and says "pinned" - two controls writing one figure is
[[B150]] again. The class picker still draws a temperature for a newly chosen class; under a pin
the processor puts the pinned figure back and the DISPLACED figure stays the pre-pin one, so a
reset returns to the temperature from before the pin, not the new class's. The CLASS is not
re-derived from a pinned temperature. THE PLAUSIBLE BAND IS THE FUSING RANGE (`STELLAR_FLOOR_K` to
the star editor's own 50,000 K), not yet "the star's own mass-and-age track" as G96 specified:
that track needs the zero-age seed G97 is about. A white dwarf is given no band. FOUND ON THE WAY:
`formatOverrideValue` trimmed trailing zeros from ANY string, so the first record with
`decimals: 0` printed 500 K as "5 K" and 1900 K as "19 K"; it now trims only after a decimal point.
### UI-C21 THE SYSTEM'S AGE IS EDITED ON A STAR'S "SYSTEM INFO" TAB, AND AN EDIT MAKES IT CHOSEN
BUCKET: ARCHITECTURE (where a system-level property is edited) - there is no system panel; the
system's own properties ride a tab on its stars, and the edit reaches the processor by MUTATING the
store's system object and announcing a body update.
WHERE: `components/SystemInfoTab.svelte` (mounted by `BodySidePanel.svelte` for a star only);
`SystemView.svelte handleBodyUpdate` (re-processes `{ ...system }` on every body update, which is
how a changed `age_Gyr` is picked up). Gate: `components/SystemInfoTab.spec.ts`; the consequence is
gated in `system/bodyAge.test.ts` ("ageing the SYSTEM afterwards...").
RULE: `System.age_Gyr` is written here, by the generation wizard and by the import dialog, and
nowhere else. An edit here DELETES `ageEstimated` (the import dialog's rule: an age a GM chose is
not a guess) and leaves `ageBandGyr` alone - the band is what the star's own life makes likely,
shown under the control, and an age outside it is KEPT and said, never clamped. The slider is
log-scaled from 1 Myr to `cosmicNowGyr(system)` and bound ONE WAY (UI-C19).
WHY: [[B150]]'s workaround was "the lever that works is the SYSTEM'S AGE" - and an existing
system's age had no control at all, so the people it was said to could not act on it. [[G94]]
makes it the age of every body that has not been given its own; the tab counts the ones that have,
because those will not follow.
BLAST: THE TAB EXISTS ON STARS ONLY, so a system with no star (a rogue planet on its own) has no
way to reach this control; it would need the tab offered on the root body. CHANGING THE AGE DOES
NOT AGE THE STARS: `ageStar` runs at creation only ([[G97]]), and the tab says so in words. The
sentence listing what the age drives is PROSE, not measured (unlike the body Age control's,
UI-C20); it names the system-wide consumers of PHY-44 and must be kept true by hand when one moves.
The `system` prop here is the STORE'S OWN OBJECT (`BodyDetailsPane` is given `$systemStore`), which
is the only reason mutating it works; a caller that hands this tab a copy would see edits vanish.
### RENDER-S61 A STRUCTURE ROUND ITS HOST LIES IN ITS OWN ORBIT'S PLANE, AND lookAt CANNOT PUT IT THERE
BUCKET: ARCHITECTURE - one orbit, one plane: the node, its orbit line, its shadow, its docking
ports and the drawn structure must all be told the same tilt.
WHERE: `constructs/megaGeometry.ts` (`hostCentredAxisScene`, `hostCentredQuaternion` - pure,
THREE-free); `holo/scene.ts` `attachMegaVolume` (stamps `megaAxis` and the paused pose) and the
orientation line at the foot of `updateConstructs`; the control is `ConstructGeneralTab.svelte`
(inclination + ascending node), gated by `megaPlacement.megaOrbitPlaneAuthorable`. Gates:
`megaGeometry.spec.ts` ("oriented to its orbit normal"), `ConstructGeneralTab.spec.ts`.
RULE: a host-centred structure (record anchor 'host-centred') is built about its own +Y, and that
axis is the NORMAL OF ITS ORBIT, taken through the pipeline its orbit line is drawn with: the
elements' W vector (sin O sin i, -cos O sin i, cos i) -> `toParentEquator` with the caller's
`satelliteTiltRad(node, host)` -> the scene swap (x, z, y). The per-frame heading may only turn
it ABOUT that axis. The generic ship `lookAt` cannot do this: it keeps "up" on the scene's +Y, so
it can yaw a ring and never tilt it. For an uninclined ring the new pose equals what lookAt gave
(the gate pins the dot product at 1), so nothing flat moved.
WHY: a user asked for inclined megastructures and the bug run measured the two missing halves.
The propagator (`propagateState3D`), docking's `toPlane` and `starlightOcclusion` had honoured
inclination since they were written; every construct create path wrote `i_deg: 0` and no control
changed it, and the drawn ring would not have followed if one had. Both halves landed together
on purpose - a control whose shadow moved and whose ring did not would have been a third fault.
BLAST: (1) THE lookAt TARGET FOR A HOST-CENTRED STRUCTURE WAS NEVER ITS MOTION. `shipModel` sits
at the HOST, and lookAt was handed `node position + motion`, so its +Z has always pointed from
the host at the NODE (radial), not along the velocity. The new code keeps exactly that heading;
"fixing" it to the velocity would turn every part-built shell a quarter turn. (2) A torus round a
tilted world now lies in that world's EQUATOR at i 0 - the satellite frame, where its orbit line
always was. It used to draw in the scene's ground plane whatever the host's tilt, so on a tilted
host this is a visible correction, not a regression.
(3) The Orbit tab's star branch used to rebuild the orbit with i 0 / node 0 on every zone
re-pick; it now keeps the plane. (4) The 2D orrery draws every orbit untilted, megastructures
included - deliberate, and the control's own note says so. (5) A Lagrange-point structure has a
DERIVED orbit and is not offered the control; `megaOrbitPlaneAuthorable` is the one predicate.
### PHY-46 A MIRROR'S GAIN IS A SECOND, TYPED ARGUMENT - NEVER A LOOSER CLAMP, AND NEVER A STAR-WIDE FACT
BUCKET: ARCHITECTURE (the amplify convention) + DOMAIN (what a soletta's added share is).
WHERE: `physics/starlightOcclusion.ts` (`starlightBoost` - the ONE who-lights-whom site;
`deriveStarlightBoost`, `commitStarlightBoost`, `STARLIGHT_BOOST_TAG`); `physics/luminosity.ts`
`receivedLuminosityWatts(radius, temp, transmission, mirrorGain = 1)`; `physics/temperature.ts`
(both equilibrium functions ask once per body; `calculateSurfaceTemperature` stamps the field);
`core/SystemProcessor.ts` (one call, beside the dimming commit); the record is `soletta` in
`constructs/megaTypes.ts` (`flux.amplifies: 'target'`, `starAmplification`). Gates:
`starlightOcclusion.spec.ts` ("a soletta lights its world", absolute 266.86 K anchor, seen red
with the gain forced to 1), `exoticsParity.spec.ts`, `megaDerive.spec.ts`.
RULE: light that arrives is `intrinsic x transmission x gain`. Transmission stays clamped to
[0, 1] - a malformed shading factor can still only darken - and the gain is its own argument
that can only brighten (below 1, or not a number, reads as 1; no ceiling). The gain belongs to
ONE BODY: the world the mirror is stationed at, `coOrbital.hostId ?? parentId` (a mirror at L1 is
gravitationally the star's child and still lights the planet). It is derived fresh every ask
from authored data - megaType, the instance's knobs, where it is stationed, the target's radius
- and the added share is reflectivity x mirror area / (pi x target radius squared), a FRACTION
(no luminosity is computed in the registry, B110). Mirrors add; light and shadow multiply.
WHY: the header of `luminosity.ts` said "nothing between a star and a world manufactures light"
and clamped accordingly. True of every occluder and false of the first new catalogue member -
the design named this in August (nonstandard-objects §3). Widening the clamp would have let a
bad transmission amplify; a second argument keeps both guards.
BLAST: (1) THE ZONES DO NOT MOVE, DELIBERATELY. `zones.ts` describes the STAR's light; a lit world
outside the drawn habitable zone is warm and reads warm, and the physics page says so. Feeding
the gain into `occludedZoneDistance` would brighten the star for everyone. (2) The target's
MOONS are not lit, and `heliocentricEdgeElements`-style inheritance must not be added: a mirror
is aimed. (3) Every reflected photon is ASSUMED to land - which is why the record's
`allowedPlacements` stop at L1/L2. Offering L4/L5 without tracing the beam's spread would be the
A33 lie. (4) `radiation.ts` does not take the gain: a soletta reflects the star's light, and
whether it reflects its hard radiation is unmodelled, so the dose is left at the bare figure
rather than guessed up. AND `surfaceSpectrum.ts` (ground light, vegetation, pigments) is handed
the INTRINSIC luminosity by its caller - it sees neither this gain nor phase 4's shadow. That gap
predates the mirror (PHY-36 wired temperature and zones only) and is reported, not fixed here. (5) `commitStarlightBoost` returns early when there is no mirror and no
old tag, so a system without one never grows a `tags` array or the field - idempotence and the
Sol baseline depend on that. (6) The gain multiplies EVERY luminous source's light at the body,
a stated approximation that is right for a single star and a close binary.
### PHY-47 A FIGURE ABOUT THE STAR'S MOTION OR MASS IS PUBLISHED, NEVER PERFORMED - AND A HEMISPHERE MIRROR IS L/2c
BUCKET: ARCHITECTURE (what the stellar engines may and may not do) + DOMAIN (the thrust law).
WHERE: `constructs/megaTypes.ts` records `shkadov-thruster` and `caplan-thruster`; `MegaDerived`
`starThrustPhotonFrac`, `starThrustN`, `starMassLossKgPerS`; shown by
`constructs/megaPreview.ts megaSummaryLine` (the multiply into newtons is THERE, through the
one luminosity function). Gates: `megaDerive.spec.ts`, `megaPreview.spec.ts`, and the
"a figure about the STAR" row of `exoticsParity.spec.ts`.
RULE: a stellar engine's thrust and mass loss are numbers derive() publishes and a panel prints.
Nothing may integrate them: no node's orbit, position or `massKg` is ever written from them, and
no capability axis declares them, because an axis nothing consumes is a claim (DATA-R33). The
consumer is the event driver board row G41 describes - V4 design, not in this tree - and the
axis arrives with it. The Shkadov law is momentum conservation: all of L leaves through the
open sky, so the push is (L / 2c)(1 - cos psi) for a cap of half-angle psi; published as the
dimensionless (1 - cos psi) / 2 of L/c. The Caplan law is a rocket: jet mass flow x jet speed
(relativistic momentum), in newtons directly, and that flow is the star's mass loss.
WHY: the owner asked for both engines (2026-11) with the instruction to ship what can be shown
truthfully and not fake motion. A star crawling across the map on a clock that drives nothing
else would be the renderer inventing a fact - and would silently invalidate every orbit, zone
and transit computed about it.
BLAST: (1) THE COMMONLY QUOTED SHKADOV FIGURE FOR THE SUN, 1.28e18 N, IS L/c - it turns every
photon of half the output straight back. Integrating the cosine over a hemispherical cap gives
L/2c = 6.4e17 N, and the open-sky derivation agrees. Do not "correct" the engine to the larger
number. (2) Untilted, the cap stands over the pole of the system plane (the structure's axis
is its orbit normal, RENDER-S61) and shades nothing near that plane, so the record publishes
NO occlusion. A TILTED cap does shadow worlds for part of their orbit and that cone is not
traced: it is a third occlusion geometry beside 'isotropic' and 'band', with four consumers
(temperature, zones, observedStar, eclipses). (3) The Caplan record's collector swarm DOES
occlude (isotropic, its density knob) - that half is real physics on the existing chain.
(4) The mirror also returns light to the star and would raise its temperature; unmodelled.
### RENDER-S62 A PLACEMENT IS A STORED WORD WITH ONE SPELLING, AND THE BOUNDARIES HAVE SIX FIELDS - NO MORE
BUCKET: IMPLEMENTATION - a stored string compared in a dozen files, and a derived record read
for fields it never had.
WHERE: `constructs/placements.ts` (the words; `canonicalPlacement`, `hostOrbitBands`,
`orbitBandAtAltitude`, `hasRealGeostationary`); consumers `AddConstructModal.svelte`,
`ConstructGeneralTab.svelte`, `SystemView.svelte` (the drop-on-the-map path),
`construct-logic.ts` (the orbit string), `constructs/megaTypes.ts` + `megaPlacement.ts`,
`transit/scheduler.ts` (the arrival stamp). The producer of the boundaries is
`physics/orbits.ts calculateOrbitalBoundaries`. Gates: `placements.spec.ts` (including a source
scan for a second literal), `construct-logic.spec.ts`, the two DOM specs.
RULE: an orbit band's name is written in ONE file and imported everywhere else; a stored
placement is read through `canonicalPlacement` wherever it is compared or shown, and never
rewritten just by being looked at. `OrbitalBoundaries` is exactly `minLeoKm`,
`leoMoeBoundaryKm`, `meoHeoBoundaryKm`, `heoUpperBoundaryKm`, `geoStationaryKm`,
`isGeoFallback`. "Which band is this altitude in" has one answer (`orbitBandAtAltitude`) and it
never says Surface or Geostationary: those are stated by the GM, not inferred.
WHY: the create dialog and the mega registry wrote 'Mid Orbit'; the Orbit tab, the map-drop
path, the planner and every bundled map said 'Medium Orbit' - so a station made in the dialog
opened its Orbit tab on an EMPTY Zone select. Beside it, three files read `hasSurface`,
`surface`, `geosynchronousOrbit`, `lowOrbit`, `mediumOrbit` and `highOrbit` off the boundaries.
Nothing has ever produced any of the six, so: the Orbit tab's slider never had its Surface zone,
a dragged or dropped construct was never called geostationary, and `construct-logic` called
every construct with a generic placement "Far Orbit" on every real host.
BLAST: (1) A FIXTURE THAT INVENTS THE SHAPE KEEPS DEAD CODE GREEN. `construct-logic.spec.ts`
built its Earth with the six nonexistent fields, so the dead chain passed its own gate for
months (the PHY-34 lesson in another coat). The fixture is now pinned to the producer's keys.
(2) The dead geostationary branches each carried their own 1,000 km tolerance and their own
spelling ('Geosynchronous', 'Geosynchronous Orbit' - a word no Zone select offers). They were
removed, not revived: turning a radius into a band needs a tolerance somebody chooses. (3)
`physics/orbits.ts` still names its planner option 'Medium Orbit' as a literal - it cannot import
from `constructs/` without a cycle of intent, it is a label not a stored value, and the stored
stamp goes through `scheduler.ts`, which does import the word. (4) `placement === 'Surface'` is
still compared by name in about ten files (scene.ts, reports, derived specs, topology); that
word has one spelling and was left alone - it is the reason an in-atmosphere placement for an
aerostat is not a small job. (5) The Traveller importer writes `${type} Orbit` from its own
table; none of its words is the middle band.

### UI-C25 "OBSERVED FROM A DISTANCE ONLY" IS AN ALLOW-LISTED COPY OF THE BODY, NOT A LIST OF ROWS TO HIDE
BUCKET: ARCHITECTURE - durable: a veil that hides a derived fact must hide every FORM of it, and
the only way to be sure is to hand the surface a node that never had it.
WHERE: `catalogue/bodyDisclosure.ts` (`BodyDisclosure`, `bodyDisclosureFor`, `observedBody`,
`genericTypeLabel`, `graphicModeFor`); read by `catalogue/bodyFacts.ts`, `document/guideDocument.ts`,
`DocPanel`, `FilteredDocumentView` and `routes/catalogue/+page.svelte`. The preset field is
`PlayerPreset.bodyDisclosure` (optional, absent = `full`, NOT in `DEFAULT_PRESET`). Gate:
`catalogue/bodyDisclosure.spec.ts`.
RULE: every info surface takes a LEVEL (`full` | `observed`), never the preset's field, and
`bodyDisclosureFor(preset, body)` is the only reader of that field. At `observed` a natural body
that is not a star is replaced by `observedBody()`: a NEW object built from `OBSERVABLE_FIELDS`
(identity, orbit, period, rotation, tilt, mass, radius, the GM's description), plus hand-added tags
(`tagOrigin === 'manual'`, and the anonymous placeholder), plus `image` only when `image.custom`.
`bodyFacts` then STOPS after the bulk rows, so a row added below that line later is hidden without
anyone remembering to. Stars, constructs and barycentres pass through untouched.
WHY: the request was "hide atmosphere and air mix, keep orbit and rotation", and hiding those rows
alone leaks the same answer five more ways - the Type row ("Earth Analogue"), the heading's
subtitle, the derived tag pills, the class swatch (`getClassColor` is habitable BLUE and biosphere
GREEN, which is TAG-25's category-colour leak again), and the stock type picture, which is chosen
BY the class. A field the engine starts deriving next month would have been a sixth.
BLAST: (1) IT IS A PRESENTATION VEIL, NOT A SNAPSHOT STRIP. The preset is resolved in the player's
own window, so the full body still crosses the wire (the `liveReadings` trade-off, A29) and TAG-9
still has one redaction point. Do not describe it to a GM as secure against developer tools.
(2) THE ECLIPSE ROW NEEDS THE REAL SYSTEM: `nextEclipseCached` keys on the system OBJECT, so a
veiled system rebuilt per render would run the forward search on every tick. `discloseSystem` is
for id lookups (the photo loader) only. (3) ONE FACT IS READ BEFORE THE COPY IS MADE:
`orbit/spin-orbit-resonance` is a rotation fact stored as a derived tag, and without it Mercury
reads "tidally locked" beside a day length that contradicts it (B7). (4) THE PICTURE: the live
globe and the gallery disc draw from the body's own data, so a veiled body takes the plain disc
(`graphicModeFor`) - one function because the builder reserves the gap and two components fill it.
(5) NOT VEILED, knowingly: the 2D/3D maps and the document's chart still DRAW the world as it
looks (`apparentColorHex`, clouds, oceans), and map-highlight badges still badge whatever the GM
highlighted - the renderers read tags to draw, so they cannot be handed the copy. (6) V4's
per-body "scanned" state is one line in `bodyDisclosureFor` (a scanned body returns `full`); if it
ever moves into `computePlayerSnapshot` to take data off the wire, it should call this same
`observedBody`.

### UI-C26 THE REPORT CHART'S ROW IS ONE SNIPPET, AND A STACK ITEM CARRIES ITS OWN HEIGHT
BUCKET: IMPLEMENTATION - durable: when a stack can grow both ways from a line, position belongs
to the ITEM, and every height helper must ask the items rather than count them.
WHERE: `reports/ReportDocument.svelte` - the `chartRow` snippet, `getBodyStackItems` (`StackItem.dy`),
`getStackMarkerRadius`, `getOverviewMaxMoonDepth`, `getRowHeadroomExtra`, `getOverviewLineY` and the
`CHART` table of numbers. Gate and recordings: `reports/reportChart.spec.ts`, `reports/__chart__/`.
RULE: the row markup exists ONCE (it was three copies: main star, each further star, circumbinary
strip) and takes `baseY`, the clash list and a `nameLift` (the 2 units a further star's names have
always had). An item sits at `baseY + item.dy`: moons BELOW (positive), a planetary pair's second
member ABOVE (negative, by both radii plus `CHART.companionGap`), its moons below again after a
dashed divider. A row's extra room above its line is `getRowHeadroomExtra` - the tallest of
"rise + radius + name length" over every labelled item, less what the row always had - and it is
added at the row's TOP, so the line moves down and everything after it follows.
WHY: the owner asked for binaries above the line ("I save below for moons - above for binaries").
It was not a one-liner because position was `stackIdx * 14` in three places and every height helper
measured the stack as `items.length - 1`, i.e. assumed it only grows downward.
BLAST: (1) `getRowHeadroomExtra` IS ZERO FOR A ROW WHOSE NAMES FIT, and that is load-bearing: it is
why a chart with no pair and no long name is drawn exactly where it was (the `uggi` and
`trappist-1` recordings did not change by a character). Do not "tidy" the bases to one number -
76, 84 and 68 are what the three kinds of row have always had. (2) The same sum is what stopped
the printed report cutting names off at about eighteen characters; it estimates a name's climb at
3.4 units a character (8px, 0.6em, 45 degrees), which is generous for a proportional font. A
bigger chart font needs that number moved with it. (3) THE SNIPPET IS DECLARED OUTSIDE THE <svg>,
so its elements are SVG only because Svelte infers the namespace from the snippet's content. In
the HTML namespace an <ellipse> has the same tag and attributes and paints nothing - the spec
checks `namespaceURI`, and an element-list comparison alone would not notice. (4) The recordings
are `toMatchFileSnapshot` files: a deliberate change is re-recorded with `vitest -u` and then READ
in `git diff`, which is the review. (5) Not done: names still run off the RIGHT edge on the
outermost orbit (about 27 characters), and only planetary pairs are lifted - a star pair is the
circumbinary strip's own drawing.
