<script lang="ts">
  export let data;
  const { exampleSystems } = data;
  import { onMount, onDestroy, tick } from 'svelte';
  import { importOrReload } from '$lib/util/importOrReload';
  import { browser } from '$app/environment';
  import { pushState, replaceState } from '$app/navigation';
  import { page } from '$app/stores';
  import { get } from 'svelte/store';
  import type { RulePack, System, Starmap as StarmapType, StarSystemNode, Route, ContentCredit } from '$lib/types';
  import { fetchAndLoadRulePack } from '$lib/rulepack-loader';
  import { renameNode, computePlayerSnapshot } from '$lib/api';
  import ReportConfigModal from '$lib/components/ReportConfigModal.svelte';
  import { openSystemReport } from '$lib/reports/openReport';
  import { validateStarmap, generateId } from '$lib/utils';
  import { broadcastService } from '$lib/broadcast';
  import { mintBroadcastId } from '$lib/broadcastId';
  import { blockedJoinerAdvice, loadStoredIce, primeManagedIce } from '$lib/iceConfig';
  import { isAllowedEmbedOrigin } from '$lib/embedOrigins';
  import { computePlayerStarmapSnapshot } from '$lib/system/utils';
  import { starmapUiStore } from '$lib/starmapUiStore';
  import { toLegacyMapGridType } from '$lib/map/mapOverlay';
  import { runningPresetId, liveOverrides } from '$lib/player/liveOverrides';
  import { playerPresetList } from '$lib/player/presetStore';
  import type { AnnouncePayload } from '$lib/broadcast';
  import { tagCategories } from '$lib/tags/tagCategories';
  import { tagStyleSnapshot } from '$lib/tags/tagStyleSync';
  import PlayerViewModal from '$lib/components/PlayerViewModal.svelte';
  import InterstellarTransitModal from '$lib/components/InterstellarTransitModal.svelte';
  import { brandingStore } from '$lib/catalogue/branding';
  import { starmapStore } from '$lib/starmapStore';
  import { perfStage, perfEnabled } from '$lib/perfTrace';
  import { APP_VERSION } from '$lib/constants';
  import { memoryReading, formatMB, memoryLevel, MEMORY_WARN_FRAC, MEMORY_CRITICAL_FRAC, MEMORY_REARM_FRAC } from '$lib/memoryWatch';
  import { systemStore, viewportStore } from '$lib/stores';
  import { syncUnitPrefsFromStarmap, unitPrefs } from '$lib/unitPrefsStore';
  import { migrateUnitPrefs } from '$lib/units';
  import { attachStarmapUndo } from '$lib/undo/starmapUndo';
  import { setUndoPersist } from '$lib/undo/campaignHistory';
  import { hasSavedStarmap as hasPersistedStarmap, loadSavedStarmap, migrateLegacyStarmapToIndexedDb, saveStarmap,
           savePreUpgradeStarmap, loadPreUpgradeStarmap, clearPreUpgradeStarmap } from '$lib/starmapStorage';
  import { createPersistQueue } from '$lib/persistQueue';
  import { createLoadGuard } from '$lib/loadGuard';
  import { createViewRestore, declinedRestoreNotice } from '$lib/viewRestore';
  import { onBeforeReload } from '$lib/util/beforeReload';
  import NewStarmapModal from '$lib/components/NewStarmapModal.svelte';
  import SisterFileModal from '$lib/components/SisterFileModal.svelte';
  import SaveSystemModal from '$lib/components/SaveSystemModal.svelte';
  import RealSkyImportModal from '$lib/components/RealSkyImportModal.svelte';
  import { fillOutImported } from '$lib/import/realsky/fillout';
  import { completeImportedStars } from '$lib/import/realsky/stardefaults';
  import { PIXELS_PER_LY } from '$lib/import/realsky/constants.mjs';
  import GenerationWizard from '$lib/components/GenerationWizard.svelte';
  import Starmap from '$lib/components/Starmap.svelte';
  import SystemView from '$lib/components/SystemView.svelte';
  import BodyPicker from '$lib/components/BodyPicker.svelte';
  import TagFinder from '$lib/components/TagFinder.svelte';
  import RouteEditorModal from '$lib/components/RouteEditorModal.svelte';
  import SettingsModal from '$lib/components/SettingsModal.svelte';
  import MapBackgroundAlignBar from '$lib/components/MapBackgroundAlignBar.svelte';
  import TagCategoryEditor from '$lib/components/TagCategoryEditor.svelte';
  import { coiForStarmap, mergeStarmapCoIs, derivedStatusKey } from '$lib/constructs/coi';
  import LlmSettingsModal from '$lib/components/LlmSettingsModal.svelte';
  import EditFuelAndDrivesModal from '$lib/components/EditFuelAndDrivesModal.svelte';
  import AutopilotShipIcon from '$lib/components/AutopilotShipIcon.svelte';
  import EditAtmospheresModal from '$lib/components/EditAtmospheresModal.svelte';
  import EditLiquidsModal from '$lib/components/EditLiquidsModal.svelte';
  import EditBiospheresModal from '$lib/components/EditBiospheresModal.svelte';
  import { applyListDelta } from '$lib/rulepackDelta';
  import { buildEffectiveRulePack, applyEditorOverrides, campaignRulePack } from '$lib/rulepack/effectivePack';
  import { allLiquids } from '$lib/physics/liquids';
  import { allMorphologies } from '$lib/physics/vegetation';
  import { allPigments, pigmentModel } from '$lib/physics/pigments';
  import EditSensorsModal from '$lib/components/EditSensorsModal.svelte';
  import EditTemporalModal from '$lib/components/EditTemporalModal.svelte';
  import AboutModal from '$lib/components/AboutModal.svelte';
  import HelpMenuModal from '$lib/components/HelpMenuModal.svelte';
  import WelcomeModal from '$lib/components/WelcomeModal.svelte';
  import { createAnchoredTemporalState, ensureTemporalState, loadTemporalRegistryConfig, temporalForExport } from '$lib/temporal/defaults';
  import { parseClockSeconds, resolveCalendar, unixMsToMasterSeconds } from '$lib/temporal/utre';
  import { BIG_BANG_TO_UNIX_EPOCH_T } from '$lib/temporal/utre';
  import { buildFlightUpdate } from '$lib/constructs/flightState';
  import { getJourneyBounds } from '$lib/transit/scheduler';
  import { sanitizeStarmapForRuntime } from '$lib/starmapSanitizer';
  import { dedupeSystemIds } from '$lib/starmap/systemIds';
  import { placeSystemOnMap } from '$lib/starmap/placeSystem';
  import { systemProcessor } from '$lib/core/SystemProcessor';
  import { fixUpImportedSystem, stripStarmapForExport } from '$lib/system/importFixup';
  import { registriesForStarmap } from '$lib/io/saveRegistries';
  import { collectModelsForExport, importEmbeddedModels, bytesToBase64 } from '$lib/constructs/modelTransfer';
  import { packBundle, BUNDLE_EXT, plainSaveJson } from '$lib/io/bundle';
  import { classifySaveFile, type ClassifiedSaveFile } from '$lib/io/classify';
  import { systemFromSave } from '$lib/io/systemFromSave';
  import { landCarriedRules, type CarriedRules } from '$lib/io/systemRules';
  import { fetchHubMapCredit } from '$lib/hub/hubMapList';
  import { getModel as getStoredModel } from '$lib/constructs/modelStore';
  import { stampForSave, nextRevision, compareBuildVersions } from '$lib/map/provenance';
  import { fetchHubMap, fetchHubMapFromUrl, parseHubReference, hubMapUrl, type HubFetch } from '$lib/hub/hubClient';
  import LoadSourceModal, { FILE_ACCEPT } from '$lib/components/LoadSourceModal.svelte';
  import { looksLikeHubClip, insertClip, addContentCredit, systemNodesFromClip, isRulesOnlyClip, creditDownloadedSystem, type HubClip } from '$lib/io/hubClip';
  import { mergeClipOverrides, describeMerge } from '$lib/io/clipRules';
  import { detectedClip, noteClipText } from '$lib/io/clipDetect';
  import { guessSystemAge } from '$lib/physics/systemAge';
  import { endUndoAction } from '$lib/undo/systemUndo';
  import HubClipPasteModal from '$lib/components/HubClipPasteModal.svelte';
  import { HUB } from '$lib/hub/hubConfig';
  import { systemSeparation, zCounts } from '$lib/map/systemDistance';
  import { unitKind, campaignUnit, normaliseCampaignUnit, applyUnitChange, type UnitChangeMode } from '$lib/map/distanceUnits';
  import { rescaleMapBackgroundForRuler } from '$lib/map/mapBackground';
  import { perfCount } from '$lib/perfTrace';
  import { shouldOfferUpgrade, dismissUpgrade, recordUpgradeAnswer, type UpgradeOffer } from '$lib/map/upgradeOffer';
  import BaseMapUpgradeModal from '$lib/components/BaseMapUpgradeModal.svelte';
  import KeepACopyModal from '$lib/components/KeepACopyModal.svelte';
  import { shouldAskToKeepACopy, recordKeptCopy } from '$lib/map/keepACopy';
  import { annotateReasonsToVisit, packsForStarmap, mergeStarmapPacks, applyStarmapReasonsConfig, reasonsConfig, poiPacks, countStrandedRuleTags, removeStrandedRuleTags } from '$lib/physics/reasonsToVisit';
  import ShipPanel from '$lib/components/ShipPanel.svelte';
  import { constructDisplayPlacement, interstellarConstructIds, endJourneyAtSource } from '$lib/transit/interstellar';
  import { foreground } from '$lib/ui/foreground';

  let rulePacks: RulePack[] = [];
  let isLoading = true;
  let error: string | null = null;

  // Companion App broadcast lives here (root), not in SystemView, so the players' field guide works
  // whether the GM is on the starmap or inside a system. We own the session id; SystemView reuses it.
  // The id is the starmap's PERSISTENT `broadcastId` once a map is loaded (minted below, saved with
  // the map — docs/dev/vtt-integration-design.md 9.1/1A) so player links/QRs survive reloads and PC
  // moves; generateId() is only the pre-load fallback so the service is never idless.
  let broadcastSessionId = generateId();
  let showPlayerPresets = false;
  // Report on the STARMAP rail acts on the last-loaded system ($systemStore). The system view has its
  // own copy inside SystemView; this mirrors it so the rail entry works from the starmap too.
  let showReportConfigModal = false;
  function handleStarmapReport(event: CustomEvent<{ mode: 'GM' | 'Player'; theme: string; includeConstructs: boolean }>) {
    const sys = get(systemStore);
    showReportConfigModal = false;
    // B113(b): this used to be `if (!sys) return;` followed by a bare window.open, so a GM who had
    // not opened a system yet — or whose browser blocked the popup — got absolute silence. The rail
    // entry is reachable straight from the starmap, so the no-system case is the ORDINARY path here,
    // not an edge case.
    const result = openSystemReport({
      system: sys,
      options: event.detail,
      unitPrefs: get(unitPrefs),
      temporal: get(starmapStore)?.temporal ?? null
    });
    if (!result.ok) alert(result.message);
  }
  let showInterstellarModal = false;
  let interstellarShipId = '';

  let showNewStarmapModal = false;
  let showRealSkyImportModal = false;
  let showGenerationWizard = false;
  let pendingWizardPosition: { x: number; y: number; z?: number } | null = null;
  let currentSystemId: string | null = null;
  let previousSystemId: string | null = null;
  let selectedSystemForLink: string | null = null;

  let showRouteEditorModal = false;
  let routeToEdit: Route | null = null;
  let showSettingsModal = false;
  let showLlmSettingsModal = false;
  let showTagEditor = false;
  // Technology editors (rulepack overrides) + About — moved up here from Starmap so the
  // sectioned Settings modal can open them from either view.
  let showFuelModal = false;
  let showAtmosphereModal = false;
  let showLiquidsModal = false;
  let showBiospheresModal = false;
  let showSensorsModal = false;
  let showTemporalModal = false;
  let showAbout = false;
  let showHelpMenu = false;
  // First-run V2 welcome (shown once — returning V1 users need to know what changed).
  // Bumped with the welcome itself: anyone who dismissed the V2 one has this flag
  // already set, so a new welcome needs a new key or nobody ever sees it.
  const WELCOME_KEY = 'sse_welcome_v3_2_seen';
  let showWelcome = false;
  function dismissWelcome() {
    showWelcome = false;
    try { if (browser) localStorage.setItem(WELCOME_KEY, '1'); } catch { /* private mode */ }
  }
  // Sub-editors opened FROM Settings reopen it (at the section they came from) when closed,
  // so Back/close walks up the hierarchy instead of dumping the user back in the app.
  let settingsReturnSection: 'starmap' | 'time' | 'technology' | 'planets' | 'system' | null = null;
  function returnToSettings() {
    if (settingsReturnSection) showSettingsModal = true;
  }

  // G16 ALIGN MODE. Settings closes and hands the anchor here; every slider on the align strip writes
  // STRAIGHT TO THE CAMPAIGN so the picture moves under the GM's hand on the live map. That is the
  // whole point - placement is a visual judgement and a dialog covering the map cannot host it.
  //
  // The campaign is edited in place rather than through a draft, so the autosave and the player
  // broadcast both follow along; Cancel is served by the strip handing back the anchor it opened with.
  let aligningBackground = false;
  function startBackgroundAlign(mapBackground: import('$lib/types').MapBackground) {
    // The DRAFT from Settings is applied first: a GM who has just chosen an image and switched to
    // map-fixed must align that choice, not whatever was saved before it.
    starmapStore.update((s) => (s ? { ...s, mapBackground } : s));
    settingsReturnSection = 'starmap';
    aligningBackground = true;
  }
  function endBackgroundAlign() {
    aligningBackground = false;
    returnToSettings();
  }
  function applyStarmapOverrides(overrides: any) {
    // The fold itself lives in `$lib/rulepack/effectivePack` (`applyEditorOverrides`), moved there
    // unchanged so the gates that prove a second custom gas does not delete the first can drive the
    // SAME merge the page does rather than a copy of it.
    starmapStore.update((s) => (s ? { ...s, rulePackOverrides: applyEditorOverrides(s.rulePackOverrides, overrides) } : s));
  }

  // Begin an interstellar journey from the transit planner: stamp it with the current game clock so
  // the ship marker animates along the starmap as time plays/scrubs.
  function handleStartJourney(e: CustomEvent<any>) {
    const d = e.detail;
    starmapStore.update((s) => {
      if (!s) return s;
      const startTimeSec = s.temporal?.displayTimeSec ?? '0';
      const journey = {
        id: `journey-${generateId()}`,
        shipId: d.shipId,
        shipName: d.shipName,
        fromSystemId: d.fromSystemId,
        toSystemId: d.toSystemId,
        toBodyId: d.toBodyId ?? null,
        toBodyName: d.toBodyName,
        mode: d.mode,
        startTimeSec: String(startTimeSec),
        durationSec: d.observerSeconds,
        ...(d.cannotStop ? { cannotStop: true } : {}),
        ...(d.toX != null && d.toY != null ? { toX: d.toX, toY: d.toY, toLabel: d.toLabel } : {}),
        ...(d.fromX != null && d.fromY != null ? { fromX: d.fromX, fromY: d.fromY, fromLabel: d.fromLabel } : {}),
        ...(d.redirectDvMs ? { redirectDvMs: d.redirectDvMs } : {}),
      };
      // Realistic mode drains the propellant the trip burns from the ship's tanks (scaled across tanks so
      // the total drops by the used mass). Departing spends the fuel even if the journey is later cancelled.
      const drainKg = Number(d.fuelUsedKg) || 0;
      const fuelDefs = (effectiveRulePack || selectedRulepack)?.fuelDefinitions?.entries || [];
      const systems = (drainKg <= 0) ? s.systems : s.systems.map((sys) => {
        if (sys.id !== d.fromSystemId || !sys.system?.nodes) return sys;
        const nodes = sys.system.nodes.map((n: any) => {
          if (n.id !== d.shipId || !n.fuel_tanks?.length) return n;
          let total = 0;
          for (const t of n.fuel_tanks) { const fd = fuelDefs.find((f: any) => f.id === t.fuel_type_id); if (fd) total += (t.current_units ?? 0) * fd.density_kg_per_m3; }
          if (total <= 0) return n;
          const factor = Math.max(0, (total - drainKg) / total);
          return { ...n, fuel_tanks: n.fuel_tanks.map((t: any) => ({ ...t, current_units: (t.current_units ?? 0) * factor })) };
        });
        return { ...sys, system: { ...sys.system, nodes } };
      });
      // One live journey per ship — starting a new one replaces any prior flight for that ship.
      const others = (s.activeJourneys ?? []).filter((j) => j.shipId !== d.shipId);
      return { ...s, systems, activeJourneys: [...others, journey] };
    });
    showInterstellarModal = false;
  }

  // --- All-Bodies picker (cross-starmap directory): find any body/construct across every
  // system and jump straight to it. Lives in the rail (PC side panel) / + menu (mobile). ---
  let showAllBodies = false;
  let showTagFinder = false; // find bodies by tag across all systems
  let showAllShips = false; // constructs-only directory ("Ships")
  let showRoutes = false; // routes & journeys list (in-system underway/planned + interstellar)
  $: routesData = (() => {
    const map = $starmapStore;
    if (!map) return { interstellar: [] as any[], journeys: [] as any[], interstellarJourneys: [] as any[], stranded: [] as any[], autopilotShips: [] as any[] };
    const sysName = (id: string) => map.systems.find((s) => s.id === id)?.name ?? id;
    const interstellar = (map.routes ?? []).map((r) => ({
      id: r.id, source: sysName(r.sourceSystemId), target: sysName(r.targetSystemId), distance: r.distance, unit: r.unit, name: r.name
    }));
    // Live interstellar flights (ships in transit between systems) — stored on the starmap, not on a
    // construct, so they're gathered separately. Status/progress + timing come from the game clock.
    const nowSec = Number(map.temporal?.displayTimeSec ?? 0);
    const cal = map.temporal?.temporal_registry?.[map.temporal?.activeCalendarKey ?? ''];
    const fmtDate = (sec: number) => { try { return cal ? resolveCalendar(BigInt(Math.round(sec)), cal).formatted : ''; } catch { return ''; } };
    const dDays = (sec: number) => Math.round((sec - nowSec) / 86400);   // +ahead / −behind, in days
    const rel = (sec: number) => { const d = dDays(sec); return d === 0 ? 'today' : d > 0 ? `in ${d}d` : `${-d}d ago`; };
    // A "when" line for a journey given its start/end (game seconds) + status.
    const whenLine = (start: number, end: number, status: string, pct: number) =>
      status === 'scheduled' ? `Departs ${fmtDate(start)} · ${rel(start)}`
      : status === 'completed' ? `Arrived ${fmtDate(end)} · ${rel(end)}`
      : `${pct}% · departed ${rel(start)} · arrives ${fmtDate(end)} (${rel(end)})`;
    const interstellarJourneys = (map.activeJourneys ?? []).map((j: any) => {
      const start = Number(j.startTimeSec ?? 0);
      const end = start + Number(j.durationSec ?? 0);
      const status = nowSec < start ? 'scheduled' : (nowSec >= end ? 'completed' : 'active');
      const pct = end > start ? Math.max(0, Math.min(100, Math.round(((nowSec - start) / (end - start)) * 100))) : 0;
      return {
        id: j.id, shipName: j.shipName ?? 'Ship', from: sysName(j.fromSystemId), to: sysName(j.toSystemId),
        fromSystemId: j.fromSystemId, toSystemId: j.toSystemId, toBodyId: j.toBodyId ?? null, toBodyName: j.toBodyName, status, pct,
        when: whenLine(start, end, status, pct)
      };
    });
    // Manual/player journeys go in the main list; autopilot-flown ones are pulled out and grouped per-ship
    // under the "Under autopilot" heading (kept off the manual list, and collapsible since a route can be long).
    const journeys: any[] = [];
    const apJourneysByConstruct: Record<string, any[]> = {};
    for (const sys of map.systems) {
      const nodes = sys.system?.nodes ?? [];
      const nodeName = (id: string) => (nodes as any[]).find((n) => n.id === id)?.name ?? id;
      for (const n of nodes as any[]) {
        if (n.kind !== 'construct') continue;
        for (const j of (n.scheduled_journeys ?? [])) {
          if (j.status !== 'scheduled' && j.status !== 'active') continue;
          const plans = j.plans ?? [];
          if (!plans.length) continue;
          const bounds = getJourneyBounds(plans);   // unix-MS timestamps
          // In-system journeys are unix-ms; whenLine/nowSec work in MASTER (since-Big-Bang) seconds. Convert,
          // or the dates resolve ~13.8 billion years off (the Big-Bang offset). See docs/time-architecture.md.
          const startS = bounds ? Number(unixMsToMasterSeconds(bounds.startMs)) : nowSec;
          const endS = bounds ? Number(unixMsToMasterSeconds(bounds.endMs)) : nowSec;
          const row = {
            id: j.id, constructId: n.id, constructName: n.name, systemId: sys.id, systemName: sys.name,
            origin: nodeName(plans[0].originId), target: nodeName(plans[plans.length - 1].targetId),
            status: j.status, legs: plans.length,
            when: whenLine(startS, endS, j.status, endS > startS ? Math.max(0, Math.min(100, Math.round(((nowSec - startS) / (endS - startS)) * 100))) : 0)
          };
          if (j.autopilot) (apJourneysByConstruct[n.id] = apJourneysByConstruct[n.id] || []).push(row);
          else journeys.push(row);
        }
      }
    }
    // Stranded = cut loose, coasting (not under power, not orbiting). In-system: a construct carrying a
    // cancelled journey with a captured cancelState. Interstellar: anything in adriftConstructs. (Times kept
    // out of here deliberately until the clock/epoch audit — just who & where.)
    const stranded: any[] = [];
    for (const sys of map.systems) {
      for (const n of (sys.system?.nodes ?? []) as any[]) {
        if (n.kind !== 'construct') continue;
        const cancelled = (n.scheduled_journeys ?? []).filter((j: any) => j.status === 'cancelled' && j.cancelState);
        if (!cancelled.length) continue;
        const last = cancelled[cancelled.length - 1];
        // Only stranded if the drift hasn't been SUPERSEDED — i.e. no later (non-cancelled) journey has
        // started since the cancel. A rescued ship now on/finished a new journey isn't adrift any more.
        // (Mirrors the supersede fix in sampleJourneyKinematicsAtTime / isCoastingNow.)
        const cancelSec = last.cancelledAtSec ? Number(last.cancelledAtSec) : 0;
        const superseded = (n.scheduled_journeys ?? []).some((j: any) => {
          if (j.status === 'cancelled') return false;
          const b = getJourneyBounds(j.plans ?? []);
          if (!b) return false;
          const startSec = b.startMs / 1000;
          return startSec > cancelSec && nowSec >= startSec;
        });
        if (superseded) continue;
        const plans = last.plans ?? [];
        const wasBound = plans.length ? ((sys.system?.nodes ?? []) as any[]).find((x) => x.id === plans[plans.length - 1].targetId)?.name : null;
        stranded.push({ id: n.id, constructName: n.name, where: sys.name, systemId: sys.id, wasBound, interstellar: false });
      }
    }
    for (const a of (map.adriftConstructs ?? [])) {
      if (!a.construct?.id) continue;
      const j = (map.activeJourneys ?? []).find((x: any) => x.shipId === a.construct.id);
      stranded.push({ id: a.construct.id, constructName: a.construct.name ?? 'Ship', where: 'Interstellar space', wasBound: sysName(a.toSystemId ?? ''), interstellar: true, journeyId: j?.id ?? null });
    }
    // Under autopilot — constructs with an engaged plan. (Plan summary for now; live action + the "!" stuck
    // marker arrive with the planner. Capture-only.)
    const autopilotShips: any[] = [];
    const TRAVERSAL_LABEL: Record<string, string> = { 'in-order': 'all in order', 'best-order': 'all, best order', 'any': 'any as needed' };
    for (const sys of map.systems) {
      for (const n of (sys.system?.nodes ?? []) as any[]) {
        if (n.kind !== 'construct' || !n.autopilot?.enabled) continue;
        const ap = n.autopilot;
        const nodeName = (id: string) => ((sys.system?.nodes ?? []) as any[]).find((x) => x.id === id)?.name ?? 'somewhere';
        const resNames = (keys: string[] = []) => keys.map((k: string) => k === 'people/passengers' ? 'passengers' : k.split('/')[1]).join('/');
        const legText = (leg: any) => {
          if (!leg) return '';
          if (leg.action === 'mine') return `mine ${resNames(leg.resourceKeys) || 'resource'}`;
          if (leg.action === 'transport') return `transport ${resNames(leg.resourceKeys) || 'cargo'}${leg.placeId ? ` from ${nodeName(leg.placeId)}` : ''}`;
          if (leg.action === 'escort') return `escort ${leg.placeId ? nodeName(leg.placeId) : 'ship'}${leg.escortKm != null ? ` @ ${leg.escortKm}km` : ''}`;
          const fly = (leg.loiterDays ?? 0) === 0;
          if (leg.action === 'patrol') return `${fly ? 'flyby' : 'patrol'} ${leg.placeId ? nodeName(leg.placeId) : 'system'}`;
          return `${fly ? 'flyby' : 'explore'}${resNames(leg.resourceKeys) ? ' for ' + resNames(leg.resourceKeys) : ''}`;
        };
        const first = ap.legs?.[0];
        const tail = `${TRAVERSAL_LABEL[ap.traversal] ?? ap.traversal}${ap.repeat === false ? ' · once' : ''}`;
        const summary = first ? `${legText(first)}${ap.legs.length > 1 ? ` +${ap.legs.length - 1}` : ''} · ${tail}` : 'no stops set';
        // Attention marker. orange = needs GM setup (no stops). red = stuck: engaged with a route but the
        // planner produced no journeys (couldn't reach/fuel the first hop, or all journeys were aborted).
        const hasLiveJourneys = (n.scheduled_journeys || []).some((l: any) => l.status !== 'cancelled');
        const attention = !ap.legs?.length ? 'intervention' : !hasLiveJourneys ? 'stuck' : null;
        const attentionLabel = attention === 'stuck' ? 'Stuck — no journeys (could not reach/fuel the next stop)' : attention === 'intervention' ? 'Needs setup — no stops added' : '';
        autopilotShips.push({ id: n.id, constructName: n.name, where: sys.name, systemId: sys.id, summary, attention, attentionLabel, journeys: apJourneysByConstruct[n.id] ?? [] });
      }
    }
    // Attention-needing ships sort to the top — best way to scan the fleet at a glance.
    const ATTN_RANK: Record<string, number> = { stuck: 0, intervention: 1, done: 2 };
    autopilotShips.sort((a, b) => (ATTN_RANK[a.attention] ?? 3) - (ATTN_RANK[b.attention] ?? 3));
    // Worst current attention across the fleet → drives the rail Routes notification dot.
    const worstAttention = autopilotShips.find((s) => s.attention)?.attention ?? null;
    return { interstellar, journeys, interstellarJourneys, stranded, autopilotShips, worstAttention };
  })();
  $: allShips = allBodies.filter((n: any) => n.kind === 'construct');
  $: allBodies = (() => {
    const map = $starmapStore;
    if (!map) return [] as any[];
    const nowSec = Number(map.temporal?.displayTimeSec ?? 0);
    const interIds = interstellarConstructIds(map, nowSec);
    const out: any[] = [];
    for (const sys of map.systems) {
      const sysName = sys.name;
      for (const n of (sys.system?.nodes ?? [])) {
        if (n.kind !== 'body' && n.kind !== 'construct') continue;
        // An interstellar construct (in transit / stranded) has left its system — list it under
        // "Interstellar space", not its source system, so it isn't found where it no longer is.
        if (n.kind === 'construct' && interIds.has(n.id)) {
          const j = (map.activeJourneys ?? []).find((x) => x.shipId === n.id);
          out.push({ ...n, __systemId: `interstellar:${n.id}`, __systemName: 'Interstellar space', __interstellar: true, __journeyId: j?.id ?? null });
        } else {
          out.push({ ...n, __systemId: sys.id, __systemName: sysName });
        }
      }
    }
    // Constructs fully pulled out into interstellar space (no longer in any system's nodes).
    for (const a of (map.adriftConstructs ?? [])) {
      const c = a.construct;
      if (c && !out.some((x) => x.id === c.id)) {
        out.push({ ...c, __systemId: `interstellar:${c.id}`, __systemName: 'Interstellar space', __interstellar: true, __journeyId: null });
      }
    }
    return out;
  })();
  // Find-by-tag node + scope lists. Interstellar constructs (in transit OR stranded) belong to no system
  // map, so each becomes its own pseudo-"system" (id `interstellar:<id>`) grouped at the bottom of the
  // scope dropdown; "All systems" still includes them. Adrift ships (not in any system's nodes) are added.
  $: tagFinderNodes = (() => {
    const map = $starmapStore;
    if (!map) return [] as any[];
    const nowSec = Number(map.temporal?.displayTimeSec ?? 0);
    const interIds = interstellarConstructIds(map, nowSec);
    const out: any[] = [];
    for (const sys of map.systems) {
      for (const n of (sys.system?.nodes ?? [])) {
        if (n.kind !== 'body' && n.kind !== 'construct') continue;
        if (n.kind === 'construct' && interIds.has(n.id)) {
          // Mirror the internal interstellar state as a (non-persisted) derived Status tag so you can
          // find e.g. all adrift / in-transit ships by tag — the rescue search.
          const sk = derivedStatusKey(constructDisplayPlacement(map, n.id, nowSec).kind);
          const tags = sk ? [...(n.tags ?? []), { key: sk, coi: true, derived: true }] : (n.tags ?? []);
          out.push({ ...n, tags, __systemId: `interstellar:${n.id}`, __systemName: n.name, __interstellar: true });
        } else if (n.kind === 'construct') {
          // In-system construct mid an in-system transit (a scheduled journey straddling now) gets the
          // derived "In transit (in-system)" status, mirroring the interstellar mirror above.
          const midTransit = (n.scheduled_journeys ?? []).some((j: any) => {
            if (j.status !== 'active' && j.status !== 'scheduled') return false;
            const b = (j.plans?.length) ? getJourneyBounds(j.plans) : null;
            return b ? (b.startMs / 1000 <= nowSec && nowSec < b.endMs / 1000) : false;
          });
          const tags = midTransit ? [...(n.tags ?? []), { key: 'status/in-transit-system', coi: true, derived: true }] : (n.tags ?? []);
          out.push({ ...n, tags, __systemId: sys.id, __systemName: sys.name });
        } else {
          out.push({ ...n, __systemId: sys.id, __systemName: sys.name });
        }
      }
    }
    for (const a of (map.adriftConstructs ?? [])) {
      const c = a.construct; if (!c) continue;
      if (out.some((n) => n.id === c.id)) continue;   // already added via a journey above
      const sk = derivedStatusKey(constructDisplayPlacement(map, c.id, nowSec).kind);
      const tags = sk ? [...(c.tags ?? []), { key: sk, coi: true, derived: true }] : (c.tags ?? []);
      out.push({ ...c, tags, __systemId: `interstellar:${c.id}`, __systemName: c.name, __interstellar: true });
    }
    return out;
  })();
  $: tagFinderSystems = (() => {
    const real = ($starmapStore?.systems ?? []).map((s) => ({ id: s.id, name: s.name, interstellar: false }));
    const seen = new Set<string>(); const inter: { id: string; name: string; interstellar: boolean }[] = [];
    for (const n of tagFinderNodes) if (n.__interstellar && !seen.has(n.__systemId)) { seen.add(n.__systemId); inter.push({ id: n.__systemId, name: n.__systemName, interstellar: true }); }
    return [...real, ...inter];
  })();

  // Every distinct tag key across the starmap — fed to the PoI editor for its "has tag" conditions.
  $: allTagKeys = (() => {
    const s = new Set<string>();
    for (const n of allBodies) for (const t of (n.tags ?? [])) if (t?.key) s.add(t.key);
    return [...s];
  })();
  function allBodiesContext(n: any): string {
    if (n.__interstellar) return 'Interstellar space';
    const parent = allBodies.find((x) => x.id === (n.orbit?.hostId || n.parentId) && x.__systemId === n.__systemId);
    const where = parent ? `orbits ${parent.name}` : '';
    return [n.__systemName, where].filter(Boolean).join(' · ');
  }
  function enterSystemAndFocus(sysId: string, focusId: string | null) {
    const currentMap = get(starmapStore);
    const systemNode = currentMap?.systems.find((s) => s.id === sysId);
    if (!systemNode) return;
    viewportStore.set(systemNode.viewport ?? { pan: { x: 0, y: 0 }, zoom: 1 });
    systemStore.set(JSON.parse(JSON.stringify(systemNode.system)));
    pushState('', focusId ? { systemId: sysId, focusId } : { systemId: sysId });
  }
  function handleAllBodiesSelect(e: CustomEvent<string>) {
    const node = allBodies.find((n) => n.id === e.detail);
    showAllBodies = false;
    if (!node) return;
    // Interstellar construct → open its starmap ship panel (it has no system to enter).
    if (node.__interstellar) {
      if (node.__journeyId) { if (currentSystemId) exitToStarmap(); shipPanelJourneyId = node.__journeyId; }
      return;
    }
    enterSystemAndFocus(node.__systemId, node.id);
  }
  function handleTagFinderSelect(e: CustomEvent<{ systemId: string; id: string }>) {
    showTagFinder = false;
    // An interstellar construct has no system to enter — open its starmap-level ship panel instead.
    if (e.detail.systemId?.startsWith('interstellar:')) {
      const j = ($starmapStore?.activeJourneys ?? []).find((x) => x.shipId === e.detail.id);
      if (j) { if (currentSystemId) exitToStarmap(); shipPanelJourneyId = j.id; }
      return;
    }
    enterSystemAndFocus(e.detail.systemId, e.detail.id);
  }
  // Inter-system distance from the system the GM is currently in, in the map's unit — only meaningful
  // on a scaled map and when inside a system. Null otherwise (→ TagFinder sorts alphabetically).
  // --- Starmap-level ship panel (an in-flight / stranded / arrived construct, opened from its
  // starmap marker). Full construct editor + in-flight controls, all against the store. ---
  let shipPanelJourneyId: string | null = null;
  $: shipPanel = (() => {
    const map = $starmapStore;
    if (!shipPanelJourneyId || !map) return null;
    const j = (map.activeJourneys ?? []).find((x) => x.id === shipPanelJourneyId);
    if (!j) return null;
    const sysNode = map.systems.find((s) => s.id === j.fromSystemId);   // construct still lives here pre-reconcile
    const construct = sysNode?.system?.nodes.find((n) => n.id === j.shipId) as any;
    if (!construct || !sysNode?.system) return null;
    const host = (sysNode.system.nodes.find((n) => n.id === construct.parentId) as any) ?? null;
    const p = constructDisplayPlacement(map, j.shipId, Number(map.temporal?.displayTimeSec ?? 0));
    let status: 'before' | 'transit' | 'adrift' | 'arrived' = 'before';
    let frac = 0;
    if (p.kind === 'transit') { status = 'transit'; frac = p.frac; }
    else if (p.kind === 'adrift') status = 'adrift';
    else if (p.kind === 'system' && p.systemId === j.toSystemId) status = 'arrived';
    return { journey: j, construct, system: sysNode.system, host, status, frac, fromName: sysNode.name, toName: map.systems.find((s) => s.id === j.toSystemId)?.name ?? '' };
  })();
  function handleShipResolve(journeyId: string, outcome: 'return' | 'arrive' | 'strand', coast?: boolean) {
    const m = $starmapStore;
    if (!m) return;
    const nowSec = String(m.temporal?.displayTimeSec ?? '0');
    // Send-home / cancel actually REMOVES the journey (it's undone — the ship is back in its origin), not
    // just marks it. Any later journeys for the same vessel become invalid (the chain can't skip a leg),
    // so they're removed too — with a warning that lists them first.
    if (outcome === 'return') {
      const journey = (m.activeJourneys ?? []).find((j) => j.id === journeyId);
      if (!journey) return;
      const sName = (id?: string) => m.systems.find((s) => s.id === id)?.name ?? id ?? '?';
      const future = (m.activeJourneys ?? []).filter((j) => j.id !== journeyId && j.shipId === journey.shipId);
      if (future.length) {
        const list = future.map((f) => `• ${sName(f.fromSystemId)} → ${sName(f.toSystemId)}`).join('\n');
        if (!confirm(`Cancelling this journey will permanently remove ${future.length} onward journey(s) for ${journey.shipName} (the chain can't continue without this leg):\n\n${list}\n\nProceed?`)) return;
      }
      let next = endJourneyAtSource(m, journeyId);          // drops the journey, ship stays in its origin
      if (future.length) next = { ...next, activeJourneys: (next.activeJourneys ?? []).filter((j) => j.shipId !== journey.shipId) };
      starmapStore.set(next);
      shipPanelJourneyId = null;                             // journey's gone — close its panel
      return;
    }
    // arrive / strand stay reversible (resume / re-fly) — just record the outcome.
    starmapStore.update((mm) => mm ? { ...mm, activeJourneys: (mm.activeJourneys ?? []).map((j) => j.id === journeyId ? { ...j, outcome, endedAtSec: nowSec, ...(outcome === 'strand' ? { strandCoast: coast } : {}) } : j) } : mm);
  }
  function handleShipResume(journeyId: string) {
    starmapStore.update((m) => m ? { ...m, activeJourneys: (m.activeJourneys ?? []).map((j) => j.id === journeyId ? { ...j, outcome: undefined, endedAtSec: undefined } : j) } : m);
  }
  function handleShipConstructUpdate(updated: any) {
    starmapStore.update((m) => m ? { ...m, systems: m.systems.map((s) => s.system ? { ...s, system: { ...s.system, nodes: s.system.nodes.map((n) => n.id === updated.id ? updated : n) } } : s) } : m);
  }

  // Refuel a starmap ship (fill its tanks). The construct still lives in its origin-system node.
  function handleShipRefuel(constructId: string) {
    starmapStore.update((m) => m ? { ...m, systems: m.systems.map((s) => s.system ? { ...s, system: { ...s.system, nodes: s.system.nodes.map((n) => (n.id === constructId && Array.isArray((n as any).fuel_tanks)) ? { ...n, fuel_tanks: (n as any).fuel_tanks.map((t: any) => ({ ...t, current_units: t.capacity_units })) } : n) } } : s) } : m);
  }

  function tagFinderDistance(systemId: string): number | null {
    const map = $starmapStore;
    if (systemId?.startsWith('interstellar:')) return null;   // interstellar ships have no system distance
    if (!currentSystemId || !map || (map.mapMode ?? 'diagrammatic') !== 'scaled') return null;
    if (systemId === currentSystemId) return 0;
    return getSystemDistanceLy(map, currentSystemId, systemId);
  }

  let selectedRulepack: RulePack | undefined;
  let fileInput: HTMLInputElement;
  let starmapComponent: Starmap;
  let hasSavedStarmap = false;
  // G72: the one-version "keep a copy" notice before a rehosting - the law is lib/map/keepACopy.ts.
  $: keepACopyDue = !!$starmapStore && shouldAskToKeepACopy($starmapStore, APP_VERSION);
  // B131: ONE pending snapshot, cloned when the write happens - never a promise chain holding a clone per
  // store emission. A ship in transit emits once per frame; the chain held a full campaign per frame.
  const starmapPersist = createPersistQueue<StarmapType>((snapshot) => persistStarmap(snapshot), {
    onError: (e) => { console.error('Failed to persist starmap:', e); noteSaveFailed(); }
  });
  // B-1: A RELOAD THE APP PERFORMS ITSELF WAITS FOR THE AUTOSAVE - `$lib/util/beforeReload`. Without
  // this the deploy-skew recovery and the "new version" reload could leave with the last edit unwritten.
  if (browser) onDestroy(onBeforeReload(() => starmapPersist.flush()));

  // B-1: A SAVE THAT FAILED IS SAID OUT LOUD. `saveStarmap` rejects only when NEITHER store would take
  // the campaign, and that used to reach the console and nobody else - so a GM worked on for an
  // evening with nothing being kept, and found out at the next reload. One banner per run of
  // failures, not one per edit; it is withdrawn by the next save that lands, because by then the
  // campaign as it stands IS stored and the warning would no longer be true.
  let saveFailing = false;
  let saveProblem: string | null = null;
  function noteSaveFailed() {
    if (saveFailing) return;
    saveFailing = true;
    saveProblem = 'Your latest changes could not be saved in this browser, so a reload would lose them. ' +
      'Save your campaign to a file now (Save Starmap) — a file is safe whatever the browser does. ' +
      'This message goes away by itself if saving starts working again.';
  }

  $: currentSystemId = $page.state.systemId || null;

  // A59 — TELL PLAYERS WHICH LEVEL THE GM IS ON. `SYNC_FOCUS` carries a BODY id, so it could only
  // ever say "look at this thing inside a system"; leaving one set `systemStore` to null and
  // broadcast nothing at all, which left a following player stranded in whatever system the GM had
  // last opened. Driven off the SAME `currentSystemId` the app's own navigation runs on, so the
  // message cannot disagree with where the GM actually is.
  function gmLevelNow(): import('$lib/broadcast').GmLevel {
    const id = $page.state.systemId || null;
    return id ? { level: 'system', systemId: id } : { level: 'starmap' };
  }
  $: if (browser && $page.state) {
    broadcastService.sendIfChanged({ type: 'SYNC_GM_LEVEL', payload: gmLevelNow() });
  }

  // Robustly handle System -> Starmap transition (whether via Back button or UI)
  $: if (currentSystemId !== previousSystemId) {
      // console.log('System ID Change:', { from: previousSystemId, to: currentSystemId });
      if (previousSystemId && !currentSystemId) {
          // console.log('Exiting System View: Saving state and clearing store');
          // Exiting System View: Save state
          saveSystemState(previousSystemId);
          // Clear system store to free memory/reset views
          systemStore.set(null);
          // UI-L10: the GM left for the starmap, so a reload stays on the starmap.
          viewRestore.forget();
      }
      if (currentSystemId) noteSystemOpen(currentSystemId);
      previousSystemId = currentSystemId;
  }

  function saveSystemState(sysId: string) {
      const currentViewport = get(viewportStore);
      const currentSystem = get(systemStore);

      starmapStore.update(starmap => {
          if (starmap && currentSystem) {
              const systemNode = starmap.systems.find(s => s.id === sysId);
              if (systemNode) {
                  systemNode.viewport = currentViewport;
                  systemNode.system = currentSystem;
                  // The map label tracks the primary star's name only until the GM gives the system
                  // its own name (see isNameUserDefined) — then it's pinned.
                  if (!systemNode.isNameUserDefined) systemNode.name = currentSystem.name;
                  const fallbackSec = BigInt(Math.floor((currentSystem.epochT0 || Date.now()) / 1000));
                  const temporalDisplaySec = parseClockSeconds(starmap.temporal?.displayTimeSec, fallbackSec).toString();
                  systemNode.time = { ...(systemNode.time || {}), displayTimeSec: temporalDisplaySec };
              }
          }
          return starmap;
      });
  }

  function getSystemEpochSeconds(node: StarSystemNode): bigint {
    return BigInt(Math.floor((node.system?.epochT0 || Date.now()) / 1000));
  }

  function getEffectiveSystemDisplaySeconds(starmap: StarmapType, node: StarSystemNode): bigint {
    const normalized = ensureTemporalState(starmap);
    const temporal = normalized.temporal!;
    const masterSec = parseClockSeconds(temporal.masterTimeSec, getSystemEpochSeconds(node));
    const globalDisplaySec = parseClockSeconds(temporal.displayTimeSec, masterSec);
    return globalDisplaySec;
  }

  // R-19: THE MERGE ITSELF NOW LIVES IN `$lib/rulepack/effectivePack`, unchanged and pinned.
  // It moved because "does this campaign already have that definition?" cannot be answered without
  // it, and it was unreachable from anywhere but this component - so the next caller would have
  // written a second copy of it. See the note at the head of that module.
  $: effectiveRulePack = buildEffectiveRulePack(selectedRulepack, $starmapStore?.rulePackOverrides);

  onMount(async () => {
    // v3.1.21 - ask for the managed relay's credentials as early as this page
    // runs, so the answer is already here by the time anything dials. Nothing
    // else starts this request: the dialling path only ever waits for one that
    // is already in flight.
    void primeManagedIce();
    try {
      const starterRulepack = await fetchAndLoadRulePack('/rulepacks/starter-sf/main.json');
      rulePacks = [starterRulepack];
      selectedRulepack = starterRulepack;
      await loadTemporalRegistryConfig('/temporal/calendars.json');
    } catch (e: any) {
      error = e.message;
    } finally {
      isLoading = false;
    }

    // First-run V2 welcome — once per browser, independent of whether a starmap exists (V1 upgraders
    // have a saved map; new users don't). Shown over whatever loads underneath.
    try { if (browser && localStorage.getItem(WELCOME_KEY) !== '1') showWelcome = true; } catch { /* private mode */ }

    await migrateLegacyStarmapToIndexedDb();
    // The undo has to survive a reload — a GM who upgrades, closes the tab and thinks better of it tomorrow
    // still has the offer waiting in Settings.
    await refreshPreUpgradeSnapshot();
    hasSavedStarmap = await hasPersistedStarmap();
    let campaignLoadedOnStart = false;
    if (hasSavedStarmap) {
      // Safe-mode brake: if the guard stamp survived from last time, the previous load never
      // reached a painted frame — auto-loading again would just repeat the hang. Ask instead.
      const tripped = loadGuardTripped();
      if (tripped) {
        console.warn('[sse-load] previous load did not complete; last stage:', tripped);
        loadGuardPrompt = tripped;
      } else {
        await handleLoadStarmap();
        campaignLoadedOnStart = true;
      }
    } else if (!hubOpenRequest()) {
      // R-05/R-17: a `?hub=` or `?open=` link is a request to open THAT map. Putting the
      // new-campaign modal up in front of it would make the link's first act be a dialogue about
      // something else.
      showNewStarmapModal = true;
    }
    // UI-L10: back into the system the GM was in. Called on EVERY path, because the paths that
    // restore nothing must also forget what was remembered.
    restoreViewAfterStartup(campaignLoadedOnStart);
    // R-05/R-17 runs LAST, deliberately: it has to know whether there is already a campaign in
    // this browser before it can decide whether it is allowed to open anything.
    await maybeOpenHubMap();
  });

  // --- R-14: pasting a hub clip into this campaign -----------------------------------------------
  //
  // TWO WAYS IN, ONE INSERT. A paste event anywhere in the app, and a screen with a text box for
  // Firefox (which will not hand a page the clipboard) and for anyone who would rather point at
  // where it goes. Both end in `applyHubClip`, so there is one implementation of "put this branch
  // into that campaign" rather than one per entry point.
  let clipPasteText: string | null = null; // non-null = the screen is up, with this text in it
  // A clip the app already holds, handed straight to the screen instead of through the text box.
  let clipPasteClip: HubClip | null = null;
  // Which system the screen should paste into, when the starmap already decided that by being
  // right-clicked on a star. NULL with `clipPasteFromMap` set means the opposite: the starmap is
  // asking, so the screen must show its system chooser.
  let clipPasteSystemId: string | null = null;
  let clipPasteFromMap = false;
  // WHICH BODY THE GM WAS LOOKING AT, sent by the view that actually knows. `focusedBodyId` lives
  // in SystemView; naming it here compiled, shipped, and threw `focusedBodyId is not defined` the
  // moment the screen opened - see the engine map on why `npm run build` did not catch it.
  let clipPasteFocus: string | null = null;
  let clipNotice: string | null = null;

  /**
   * A paste anywhere. It stays out of the way of ordinary typing: a paste into a field is the
   * user filling that field in, not a request to import somebody's star system - so an editable
   * target is left entirely alone, and so is any text that is not a clip.
   */
  function onWindowPaste(e: ClipboardEvent) {
    if (!browser || clipPasteText !== null) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    let text = '';
    try { text = e.clipboardData?.getData('text') ?? ''; } catch { return; }
    if (!looksLikeHubClip(text)) return; // ordinary text: say nothing at all
    e.preventDefault();
    // THE CLIP IS NOW IN HAND, AND EVERYTHING THAT SHOWS WHAT IS IN HAND SHOULD SAY SO. This call
    // was missing entirely - `noteClipText` was exported and never used - so a branch the app had
    // just been HANDED did not reach the indicator or the right-click menus, and a GM who pressed
    // Ctrl+V and then closed the screen was back to the app claiming to hold nothing. It is the
    // one source of a clip that needs no clipboard permission at all, which makes it the one that
    // works in every browser.
    noteClipText(text);
    clipPasteFocus = null; // a paste from anywhere has no selection behind it
    clipPasteText = text;
  }

  /**
   * THE ONE INSERT. Puts the branch in, records the credit on the CAMPAIGN, and re-processes the
   * system it landed in - which is what settles host masses, promotes a pair where one is due, and
   * writes the stability tags that say whether the new home can hold what was just dropped in.
   */
  function applyHubClip(e: CustomEvent<{ clip: any; systemId: string; hostId: string }>) {
    pasteClipInto(e.detail);
  }

  /** One place to put the paste screen away, so no route into it can leave state behind it. */
  function closeClipPaste() {
    clipPasteText = null;
    clipPasteClip = null;
    clipPasteSystemId = null;
    clipPasteFromMap = false;
  }

  /**
   * RIGHT-CLICK A STAR ON THE STARMAP: paste into THAT system. The system is settled by the
   * gesture; the body inside it is not, so the screen opens with the system already chosen and asks
   * only the remaining question - which is the shape the owner picked for the starmap on 2026-09-03.
   */
  function pasteIntoSystemFromMap(systemId: string | null) {
    const d = $detectedClip;
    if (!d) return;
    clipPasteClip = d.clip;
    clipPasteSystemId = systemId;
    clipPasteFromMap = true;
    clipPasteFocus = null;
    clipPasteText = '';
  }

  /**
   * RIGHT-CLICK EMPTY SPACE ON THE STARMAP: the copied system becomes a system of its own, there.
   * Owner, 2026-09-06: *"We also need to be able to paste a star system into the starmap level in
   * the same way. eg - copy from source - paste in empty space on starmap"* - and it is the common
   * case, because *"people will generally only be copying systems from the explorers site"*.
   *
   * It lands through the SAME door the generation wizard uses (`placeGeneratedSystem`): a processed
   * system and a position, pushed onto the map. What the clip cannot carry - a seed, an epoch, an
   * age, the rule pack - belongs to the campaign receiving it and is supplied here, which is why
   * `systemNodesFromClip` returns nodes rather than pretending to know them.
   */
  function pasteClipAsNewSystem(at: { x: number; y: number; z?: number }) {
    const map = $starmapStore;
    const d = $detectedClip;
    if (!map || !d || !selectedRulepack) return;

    // R-19: rules and nothing else - there is no system in it to place, so it merges and reports.
    if (isRulesOnlyClip(d.clip)) { pasteRulesOnlyClip(d.clip); return; }

    const built = systemNodesFromClip(d.clip);
    if (!built.ok) { clipNotice = built.problem; return; }

    const id = generateId();
    // The star's own type decides the age, exactly as an import does - not a constant, and not the
    // age of whatever system the GM happened to be looking at. `starId` rather than `rootId`,
    // because a BINARY's root is a barycentre and a barycentre has no spectral type to date.
    const rootStar = built.nodes.find((n: any) => n.id === built.starId);
    const age = guessSystemAge(rootStar as any);
    const system: any = {
      id,
      name: uniqueSystemName(map, built.name),
      seed: id,
      epochT0: playerClockMs(),
      age_Gyr: age.ageGyr,
      ageEstimated: age.estimated,
      ageBandGyr: age.bandGyr,
      nodes: built.nodes,
      rulePackId: selectedRulepack.id,
      rulePackVersion: (selectedRulepack as any).version ?? '',
      tags: []
    };
    // R-19, and BEFORE `process`: the classifier and every derived quantity read the effective pack,
    // so a body whose hydrosphere names a custom liquid has to be processed against a pack that
    // already knows it. Merging afterwards would leave the first pass wrong.
    const rules = mergeClipRules(d.clip, map, built.nodes);
    const processed = systemProcessor.process(system, buildEffectiveRulePack(selectedRulepack, rules.overrides) ?? selectedRulepack);

    starmapStore.update((m) => {
      if (!m) return m;
      // R-16 again: the credit goes on the CAMPAIGN. A system pasted from somebody's map earns its
      // attribution exactly as a branch pasted into one does - this was the easiest place in the
      // whole feature for a credit to quietly evaporate. Placed by `placeSystemOnMap`, the one
      // function the wizard's door uses too (R-18).
      return placeSystemOnMap({ ...m, rulePackOverrides: rules.overrides }, processed, at, [built.credit, ...built.carried]).map;
    });

    const who = built.credit?.creator ? ` (credited to ${built.credit.creator})` : '';
    clipNotice = `Pasted ${built.count} object${built.count === 1 ? '' : 's'} as a new system, ${system.name}${who}.${rules.note ? ' ' + rules.note : ''}`;
    if (clipNoticeTimer) clearTimeout(clipNoticeTimer);
    clipNoticeTimer = setTimeout(() => (clipNotice = null), 9000);
  }

  /**
   * R-19: THE RULES A CLIP BRINGS, FOLDED INTO THIS CAMPAIGN - one door for all three paste paths.
   *
   * It returns the SENTENCE and mutates nothing but the pasted nodes, which are already private
   * copies by this point. The campaign write happens in the caller's own `starmapStore.update`, so a
   * paste is still one store transaction and a refusal still leaves the map exactly as it was.
   *
   * NOT through `applyStarmapOverrides`: that is a shallow section-level spread, and an incoming
   * `liquids` would replace the GM's entire liquids override rather than joining it. The merge is
   * per DEFINITION.
   */
  function mergeClipRules(clip: any, map: any, nodes: any[] | undefined): { overrides: any; note: string } {
    const merged = mergeClipOverrides(
      clip?.rulePackOverrides,
      map?.rulePackOverrides,
      selectedRulepack,
      { sourceLabel: clip?.source?.title, nodes }
    );
    return { overrides: merged.overrides, note: describeMerge(merged) };
  }

  /**
   * R-19: A CLIP THAT IS RULES AND NOTHING ELSE - what the hub's `/rules` library puts on the
   * clipboard. There is no body to place and no host to place it on, so it does not reach either of
   * the node paste paths; it merges into the campaign and reports.
   */
  function pasteRulesOnlyClip(clip: any): void {
    const map = $starmapStore;
    if (!map) return;
    const { overrides, note } = mergeClipRules(clip, map, undefined);
    starmapStore.update((m) => (m ? ({ ...m, rulePackOverrides: overrides }) : m));
    clipNotice = note || 'That clip carries rules this campaign already has — nothing to add.';
    closeClipPaste();
    if (clipNoticeTimer) clearTimeout(clipNoticeTimer);
    clipNoticeTimer = setTimeout(() => (clipNotice = null), 9000);
  }

  /** Two systems called "Sol" on one map is a map nobody can read. */
  function uniqueSystemName(map: any, wanted: string): string {
    const taken = new Set((map?.systems ?? []).map((s: any) => String(s.name ?? s.system?.name ?? '')));
    if (!taken.has(wanted)) return wanted;
    for (let n = 2; n < 500; n++) {
      const candidate = `${wanted} (${n})`;
      if (!taken.has(candidate)) return candidate;
    }
    return `${wanted} (${Date.now()})`;
  }

  /** The paste itself, reached from the screen AND from a right-click "Paste here". */
  function pasteClipInto({ clip, systemId, hostId }: { clip: any; systemId: string; hostId: string }) {
    const map = $starmapStore;
    if (!map) return;
    // R-19: rules go on the CAMPAIGN, not into a system - there is no object here to place.
    if (isRulesOnlyClip(clip)) { pasteRulesOnlyClip(clip); return; }
    const entry = map.systems.find((s: any) => (s.system?.id ?? s.id) === systemId);
    if (!entry?.system) { closeClipPaste(); return; }

    // A deep clone first: nothing is written into the live campaign until the insert has succeeded,
    // so a refusal leaves the map exactly as it was.
    const working = JSON.parse(JSON.stringify(entry.system));
    // The ids present BEFORE the insert, so the nodes that arrived can be named exactly. Matching on
    // the minted `hub-` prefix would also catch everything pasted in earlier sessions.
    const idsBefore = new Set(working.nodes.map((n: any) => n.id));
    const result = insertClip(working, clip, hostId, playerClockMs());
    if (!result.ok) {
      clipNotice = result.problem;
      closeClipPaste();
      return;
    }

    // R-19: the rules the pasted branch needs, folded in BEFORE the system is processed - the
    // classifier and every derived quantity read the effective pack, so merging afterwards would
    // process the branch against a pack that does not yet know its liquid. The nodes are the
    // freshly-inserted copies, so a rename repoints THOSE and never the clip or anything else.
    const insertedNodes = working.nodes.filter((n: any) => !idsBefore.has(n.id));
    const rules = mergeClipRules(clip, $starmapStore, insertedNodes);

    // Processed against the pack the campaign will HAVE once the clip's rules are in it.
    const processed = systemProcessor.process(working, buildEffectiveRulePack(selectedRulepack, rules.overrides) ?? selectedRulepack!);
    starmapStore.update((m) => {
      if (!m) return m;
      const systems = m.systems.map((s: any) =>
        (s.system?.id ?? s.id) === systemId ? { ...s, system: processed } : s
      );
      // R-16: the credit goes on the CAMPAIGN, not the node - nodes get renamed and deleted.
      // `carried` is an INTERNAL copy's baggage: a body pasted in from somebody's map keeps its
      // attribution when it is copied on, so the campaign's credits stay true to what is in it.
      let next: any = addContentCredit({ ...m, systems, rulePackOverrides: rules.overrides }, result.credit);
      for (const c of result.carried ?? []) next = addContentCredit(next, c);
      return next;
    });
    // The open system is the same object the campaign holds; keep the view in step with it.
    if ($systemStore && $systemStore.id === systemId) systemStore.set(processed);

    // UNDO: one step per paste. Every write above went through `systemStore.set`, which is what
    // `systemUndo` watches, so the branch is undoable for free - this only stops it being coalesced
    // with whatever was edited in the 250 ms before it.
    endUndoAction();

    const who = result.credit?.creator ? ` (credited to ${result.credit.creator})` : '';
    clipNotice = `Pasted ${result.count} object${result.count === 1 ? '' : 's'} into ${result.hostName}${who}.${rules.note ? ' ' + rules.note : ''}`;
    closeClipPaste();
    if (clipNoticeTimer) clearTimeout(clipNoticeTimer);
    clipNoticeTimer = setTimeout(() => (clipNotice = null), 9000);
  }
  let clipNoticeTimer: ReturnType<typeof setTimeout> | null = null;

  /** The display instant, so a pasted root is placed against the system as it stands right now. */
  function playerClockMs(): number {
    const t = ($systemStore as any)?.currentTimeMs ?? ($starmapStore as any)?.currentTimeMs;
    return typeof t === 'number' && Number.isFinite(t) ? t : 0;
  }

  // --- R-05 / R-17: open a shared map from the hub, in one click --------------------------------
  //
  // TWO LINKS, ONE DOOR. `?hub=<slug>` is the funnel a Discord link uses: a map's CODE, which this
  // app turns into an address on the hub's own origin. `?open=<url>` is R-17, the hub's "Open in
  // Star System Explorer" button beside a map's download: the ADDRESS, supplied whole.
  //
  // THEY DIFFER IN EXACTLY ONE STEP - how the bytes are obtained - so that is the only step that is
  // written twice. `runHubOpen` and `runHubOpenFromUrl` are two ways of getting bytes; both then
  // hand them to `openHubBytes`, which classifies, asks and opens. A second fetch-and-open path
  // would be a second set of answers to "may this replace the campaign?", and two doors into one
  // campaign store is the duplication this codebase keeps paying for.
  //
  // Two cautions govern everything below, and both come from the hub's own requirements.
  //
  // 1. THE MAP IS UNTRUSTED INPUT, and so is the link. A stranger can craft either parameter, so
  //    the bytes go through `classifySaveFile` and then `openStarmapPayload` - the same door, the
  //    same fix-up and the same `validateStarmap` an imported file gets. There is no shortcut for
  //    hub content. `?open=` has a second guard before that one, because it names the ADDRESS: the
  //    host must be on the allow-list in `hubConfig.ts` or nothing is fetched at all.
  //
  // 2. IT NEVER TOUCHES AN OPEN CAMPAIGN WITHOUT BEING TOLD TO. Browser storage holds exactly ONE
  //    campaign, so opening a shared map REPLACES what is in this browser - "open it as its own
  //    thing" is not a thing this app can currently do, and pretending otherwise would lose
  //    somebody's campaign to a link they clicked out of curiosity. So: with no campaign here it
  //    opens straight away, and with one it ASKS, says plainly what will happen, and keeps a copy
  //    of the replaced campaign under the same one-step-back mechanism the base-map upgrade uses.
  let hubOffer: { name: string; doc: any; models: Record<string, { b64: string; meta: Record<string, unknown> }> | null } | null = null;
  let hubBusy = false;
  let hubProblem: string | null = null;

  /** The two query parameters that ask this app to open somebody else's map. */
  type HubOpenParam = 'hub' | 'open';

  function hubParamFromUrl(name: HubOpenParam): string | null {
    if (!browser) return null;
    try { return new URLSearchParams(window.location.search).get(name); } catch { return null; }
  }
  const hubSlugFromUrl = () => hubParamFromUrl('hub');
  const hubUrlFromUrl = () => hubParamFromUrl('open');

  /**
   * Is this page load a request to open a shared map at all? `?hub=` is checked first because it
   * is the older link and a URL carrying both is not a thing the hub produces; if one ever appears,
   * the code wins, which is the narrower of the two.
   */
  function hubOpenRequest(): { param: HubOpenParam; value: string } | null {
    const slug = hubSlugFromUrl();
    if (slug) return { param: 'hub', value: slug };
    const url = hubUrlFromUrl();
    if (url) return { param: 'open', value: url };
    return null;
  }

  /**
   * WHICH PARAMETER STARTED THE OPEN IN FLIGHT, so the one taken off the address bar is the one
   * that put the offer up. Defaults to `hub` for the load-screen path, which has no parameter at
   * all and where deleting an absent one is a no-op.
   */
  let hubOpenParam: HubOpenParam = 'hub';

  /** Take the link's parameter off the address bar once acted on, so a refresh does not re-offer. */
  function clearHubParam(param: HubOpenParam = hubOpenParam) {
    if (!browser) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete(param);
      window.history.replaceState({}, '', url.pathname + (url.search || '') + url.hash);
    } catch { /* older engines: the offer simply reappears on a refresh, which is harmless */ }
  }

  /**
   * OPEN A MAP BY ITS CODE, from wherever the code came from - the `?hub=` link on startup, or the
   * field in the load screen for somebody already inside the app. One function, so a link pasted
   * into the app behaves identically to the same link clicked in a Discord.
   */
  // Where the GM was when they asked, so declining puts them back rather than somewhere else.
  //
  // FALSE FOR A PASTED CODE SINCE 2026-09-06, and the reason is the move: the paste field left the
  // welcome screen for `LoadSourceModal`, which is only reachable from the rail - and the rail is only
  // reachable with a campaign already open. So declining leaves the GM exactly where they were
  // standing. The no-campaign case is still covered, by `declineHubMap`'s own `!$starmapStore` test.
  // TRUE AGAIN FOR ONE CASE SINCE 2026-09-11 (R-20): a map picked from the Explorers list on the New
  // Starmap screen, which may be up over an open campaign (File > New Starmap) - `openHubFromList`
  // sets it, so a decline returns to that screen rather than dropping the GM behind it.
  let hubCameFromLoadScreen = false;
  async function openHubBySlug(slug: string) {
    hubCameFromLoadScreen = false;
    showLoadStarmapSource = false;
    showNewStarmapModal = false;
    await runHubOpen(slug);
  }

  /**
   * A MAP PICKED FROM THE EXPLORERS LIST (R-20 / G98) - in Load Starmap or on the New Starmap screen.
   * It arrives as the map's `downloadUrl`, so it is opened BY ADDRESS, through `runHubOpenFromUrl`:
   * the allow-list, the classification, the replace-or-keep question and the one-step-back are all
   * the ones a `?open=` link gets. There is deliberately no fetch here.
   *
   * Picked on the New Starmap screen, a decline or a failure puts the GM back on that screen rather
   * than on whatever was behind it; picked in Load Starmap, the campaign behind it is where they were.
   */
  async function openHubFromList(url: string) {
    hubCameFromLoadScreen = showNewStarmapModal;
    showLoadStarmapSource = false;
    showNewStarmapModal = false;
    await runHubOpenFromUrl(url);
  }

  async function maybeOpenHubMap() {
    const request = hubOpenRequest();
    if (!request) return;
    if (request.param === 'hub') await runHubOpen(request.value);
    else await runHubOpenFromUrl(request.value);
  }

  /** BY CODE. One of two ways to get the bytes; `openHubBytes` is what happens to them. */
  async function runHubOpen(slug: string) {
    hubOpenParam = 'hub';
    await openHubBytes(() => fetchHubMap(slug), slug);
  }

  /**
   * BY ADDRESS - R-17. The other way to get the bytes, and the only thing it adds is that the
   * address is refused unless `isTrustedOpenUrl` (inside `fetchHubMapFromUrl`) recognises the
   * host. It reaches `openHubBytes` exactly as the code path does, so a link and a code get the
   * same classification, the same question and the same one-step-back.
   */
  async function runHubOpenFromUrl(url: string) {
    hubOpenParam = 'open';
    await openHubBytes(() => fetchHubMapFromUrl(url), parseHubReference(url));
  }

  /**
   * THE ONE DOOR: classify, ask, open. Everything from here down is identical whether the map was
   * named by a code or by an address, which is the point of the split above. `slug` is the map's code
   * when it can be read off the link (null otherwise); only a single system needs it, to credit its
   * cartographer when it is placed.
   */
  async function openHubBytes(getBytes: () => Promise<HubFetch>, slug: string | null) {
    hubBusy = true;
    hubProblem = null;
    try {
      const result = await getBytes();
      if (!result.ok) { hubProblem = result.problem; return; }

      // The SAME door an imported file uses. A hub map that is not a save says so in the words the
      // importer already uses, rather than failing somewhere deeper with a message about fields.
      const classified = classifySaveFile(result.bytes);
      if (classified.kind === 'unknown') {
        hubProblem = classified.problem ?? 'That shared map is not a file this app can open.';
        return;
      }
      // R-18: A SINGLE SYSTEM IS ADDED, NOT OPENED. This used to refuse ("That link points at a single
      // system rather than a campaign"), which is why the hub hid its button on every system. The
      // owner, 2026-09-11: yes, a link may bring a system - "but you pick the spot", and the hub's
      // button reads "Add System to SSE". So it waits for the GM to choose where it goes.
      if (classified.kind === 'system') {
        offerHubSystem(classified, slug);
        return;
      }
      const name = String(classified.doc?.name ?? 'a shared map');
      // R-07: a map made by an older build is opened, never refused - the marker is a capability
      // note, not a verdict. Said quietly, and only when there is something to say.
      noteCreatedWith(classified.doc);

      if ($starmapStore || hasSavedStarmap) {
        hubOffer = { name, doc: classified.doc, models: classified.models ?? null };
      } else {
        await openHubMap({ name, doc: classified.doc, models: classified.models ?? null });
      }
    } catch (e) {
      hubProblem = `That shared map could not be opened: ${(e as Error)?.message ?? e}`;
    } finally {
      hubBusy = false;
    }
  }

  /** The GM said yes (or there was nothing to lose). Keep a way back, then open it. */
  async function openHubMap(offer: { name: string; doc: any; models: Record<string, { b64: string; meta: Record<string, unknown> }> | null }) {
    hubOffer = null;
    const replaced = $starmapStore ?? (await loadSavedStarmap());
    if (replaced) {
      // The same single-step undo the base-map upgrade keeps, for the same reason: browser storage
      // holds one campaign, and the next autosave overwrites it. One mechanism, not two.
      const stored = await savePreUpgradeStarmap(replaced);
      if (!stored) {
        alert(
          'The shared map is ready, but a copy of your current campaign could not be kept in this browser.\n\n' +
          'Save your campaign to a file first if you have not already — otherwise there will be no way back to it.'
        );
      }
    }
    try {
      if (await openStarmapPayload(offer.doc, offer.models)) {
        preUpgradeSnapshotName = replaced?.name ?? preUpgradeSnapshotName;
        hubCameFromLoadScreen = false;
        showNewStarmapModal = false;
        clearHubParam();
        remoteNotice = `Opened "${offer.name}" from the shared map library.` +
          (replaced ? ` Your previous campaign is one step back, in Settings.` : '');
        if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
        remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 10000);
      }
    } catch (e) {
      hubProblem = `That shared map loaded but could not be opened: ${(e as Error)?.message ?? e}`;
    }
  }

  // --- R-18: a single system from a link, placed where the GM chooses ------------------------------
  //
  // The owner, 2026-09-11: a link may bring a single system, "but you pick the spot" - and the hub's
  // button for one reads "Add System to SSE". A link carries no position, so the system WAITS: a
  // banner says what to do, and the starmap's empty-space menu offers "Add <name> here" beside "Add
  // System Here", which is the gesture that already chooses a spot. Nothing is placed, and nothing in
  // the campaign changes, until the GM does that. With no campaign open the New Starmap screen stays
  // up and the banner says to start or load one first.
  //
  // Placing it is the wizard's Explorers door exactly: `systemFromSave` for the bytes, the
  // cartographer's credit through `creditDownloadedSystem`, processed against the same pack the
  // wizard uses, and onto the map through `landSystem` -> `placeSystemOnMap`.
  let pendingHubSystem: { classified: ClassifiedSaveFile; name: string; slug: string | null } | null = null;

  function offerHubSystem(classified: ClassifiedSaveFile, slug: string | null) {
    pendingHubSystem = { classified, name: String(classified.doc?.name ?? 'The shared system'), slug };
    clearHubParam();
    if (!$starmapStore) showNewStarmapModal = true;
    else if (currentSystemId) exitToStarmap();
  }

  async function placePendingHubSystem(at: { x: number; y: number; z?: number }) {
    const pending = pendingHubSystem;
    if (!pending || !$starmapStore || !selectedRulepack) return;
    const got = await systemFromSave(pending.classified, selectedRulepack);
    if (!got.ok) { pendingHubSystem = null; hubProblem = got.problem; return; }
    // Who made it: the link named a download and nothing else, so the hub is asked. A failure there
    // credits the map's page and the system's own name, and names nobody rather than guessing.
    const meta = pending.slug ? await fetchHubMapCredit(pending.slug) : { title: null, creator: null };
    const credit = creditDownloadedSystem(got.system, {
      url: pending.slug ? hubMapUrl(pending.slug) : undefined,
      title: meta.title ?? pending.name,
      creator: meta.creator ?? undefined
    });
    const system = systemProcessor.process(got.system, selectedRulepack);
    pendingHubSystem = null;
    landSystem(system, at, credit, got.rules);
  }

  /** Acknowledge a failed hub open. Clears the param so a refresh is a fresh start, not a replay. */
  function dismissHubProblem() {
    hubProblem = null;
    clearHubParam();
    if (hubCameFromLoadScreen || (!$starmapStore && !hasSavedStarmap)) showNewStarmapModal = true;
    hubCameFromLoadScreen = false;
  }

  /** The GM said no. Nothing has been touched; leave them where they were. */
  function declineHubMap() {
    hubOffer = null;
    clearHubParam();
    if (hubCameFromLoadScreen || (!$starmapStore && !hasSavedStarmap)) showNewStarmapModal = true;
    hubCameFromLoadScreen = false;
  }

  // R-07 (3): `created_with` is a CAPABILITY MARKER and never a refusal. A map made by an older
  // build opens exactly as it always did; this only mentions it, once, and only when the build that
  // wrote it is actually older than this one.
  let createdWithNotice: string | null = null;
  function noteCreatedWith(doc: any) {
    const wrote = typeof doc?.appVersion === 'string' ? doc.appVersion : null;
    if (!wrote || wrote === APP_VERSION) return;
    if (compareBuildVersions(wrote, APP_VERSION) >= 0) return; // same or newer: nothing to say
    createdWithNotice = `This map was made with Star System Explorer ${wrote}. It opens normally — some things it did not have yet may simply be absent.`;
  }

  // --- WS8: offer to move a campaign onto the updated bundled base map ---
  // Checked once per campaign id, whichever way it arrived (browser storage on startup, a loaded file, the
  // example map), because a GM whose campaign only ever lived in IndexedDB never "loads a file" at all and
  // would otherwise never see the offer. Every decision to stay quiet lives in shouldOfferUpgrade().
  let baseMapOffer: UpgradeOffer | null = null;
  let checkedUpgradeFor: string | null = null;
  async function maybeOfferBaseMapUpgrade(map: StarmapType | null) {
    if (!browser || !map || checkedUpgradeFor === map.id) return;
    checkedUpgradeFor = map.id;
    try {
      const result = await shouldOfferUpgrade(map);
      if (result.offer) baseMapOffer = result;
      else console.info('[base map] no upgrade offered:', result.reason);
    } catch (e) {
      console.warn('[base map] upgrade check failed', e);
    }
  }
  $: maybeOfferBaseMapUpgrade($starmapStore);

  // B88: write the GM's answer ONTO the campaign so it rides saves, bundles and other devices - the
  // localStorage note alone left a user re-asked on every refresh. `checkedUpgradeFor` is left set, so
  // the reactive re-run above does not re-offer within this session either.
  function recordBaseMapAnswer(answer: 'later' | 'never') {
    starmapStore.update((map) => (map ? recordUpgradeAnswer(map, answer) : map));
  }

  // Accepting: the rebased campaign takes its systems from the bundled FILE, so they are authored inputs
  // that have not been through the physics engine yet — re-derive before it becomes current, exactly as
  // every other load path does.
  //
  // The snapshot is written BEFORE the store changes. Browser storage holds one campaign, so without this
  // the original would be overwritten by the next autosave, and the upgrade screen's promise that the GM
  // can go back to it would be false.
  async function acceptBaseMapUpgrade(next: StarmapType) {
    const original = $starmapStore;
    baseMapOffer = null;
    checkedUpgradeFor = next.id; // it is stamped to the current edition; do not re-offer
    if (original) {
      const stored = await savePreUpgradeStarmap(original);
      if (!stored) {
        alert(
          'The upgrade is ready, but a copy of your current campaign could not be kept in this browser.\n\n' +
          'Save your campaign to a file first if you have not already — otherwise there will be no way back to it.'
        );
      }
    }
    starmapStore.set(await recalcAllSystems(next));
    preUpgradeSnapshotName = original?.name ?? null;
  }

  // The undo, offered from Settings once a snapshot exists. Restoring is a decision, so the upgrade is not
  // offered again for that campaign afterwards — they have already seen it and said no.
  let preUpgradeSnapshotName: string | null = null;
  async function refreshPreUpgradeSnapshot() {
    if (!browser) return;
    preUpgradeSnapshotName = (await loadPreUpgradeStarmap())?.name ?? null;
  }
  async function restorePreUpgradeStarmap() {
    const snap = await loadPreUpgradeStarmap();
    if (!snap) { preUpgradeSnapshotName = null; return; }
    dismissUpgrade(snap.id);
    checkedUpgradeFor = snap.id;
    starmapStore.set(await recalcAllSystems(snap));
    await clearPreUpgradeStarmap();
    preUpgradeSnapshotName = null;
    showSettingsModal = false;
  }

  // --- Companion App broadcast (whole redacted starmap) ---
  // The player snapshot carries the GM's LIVE snap-grid (type + cell size) so the player-view starmap
  // draws the identical grid — the grid shape is UI state, not saved on the map, so it's injected here.
  function starmapSnapshotForPlayers(map: import('$lib/types').Starmap) {
    const ui = get(starmapUiStore);
    const type = toLegacyMapGridType(ui.travellerMode ? 'traveller-hex' : ui.gridType);
    const snap: any = { ...computePlayerStarmapSnapshot(map), mapGrid: { type, size: 50 } };
    // P3 — THE CLOCK DOES NOT RIDE THE CAMPAIGN. It travels as SYNC_TIME, which is a few dozen bytes,
    // and a player evaluates its own clock against the published burns. Carrying it here made the
    // heaviest message in the app change on every tick for no reader: `sendIfChanged` already ignored
    // the two clock FIELDS when fingerprinting (VOLATILE_KEYS), but they were still serialised into
    // every payload, and the per-system `time` block was a second copy the gate never knew about.
    delete snap.temporal;
    if (Array.isArray(snap.systems)) for (const s of snap.systems) delete s.time;
    return snap;
  }
  // VTT integration discovery payload: what a host app (Mappadux StarMap, a Foundry/Owlbear shim)
  // needs to FIND, LABEL and CONNECT to this campaign. Identity + Player View names only.
  function announceNow(): AnnouncePayload | null {
    const map = get(starmapStore);
    if (!map?.broadcastId) return null;
    return {
      sessionId: map.broadcastId,
      starmapId: map.id,
      starmapName: map.name,
      presets: get(playerPresetList).map((p) => ({ id: p.id, name: p.name })),
      appVersion: APP_VERSION,
    };
  }
  // VTT OPENER HANDSHAKE. A host app on ANOTHER SITE (Mappadux, and later a Foundry/Owlbear shim)
  // cannot discover this session through the same-machine channel: Chrome partitions
  // BroadcastChannel inside a third-party iframe, so the /bridge frame it embeds cannot hear this
  // tab (docs/dev/vtt-integration-notes.md section 2). Until now the only way in was the GM pasting
  // a player link. But when the HOST OPENED this tab, `window.opener` is a channel partitioning does
  // not touch — so post the same ANNOUNCE straight back to it and the pairing needs no paste.
  //
  // Narrow by construction: only ever to an ALLOWLISTED origin (the same list /bridge uses), only
  // the discovery metadata (`AnnouncePayload`) that a sid-holder could read anyway, and nothing is
  // ever ACCEPTED from the opener except a hello asking for that same announce.
  let openerWin: Window | null = null;
  let openerOrigin: string | null = null;
  function initOpenerHandshake() {
    if (!browser || !window.opener || window.opener === window) return;
    openerWin = window.opener;
    // The referrer of a window.open() is the opener's page; cross-origin it is just the origin,
    // which is all we need. Absent (a strict referrer policy) we still answer an explicit hello.
    try {
      const ref = document.referrer ? new URL(document.referrer).origin : null;
      if (ref && ref !== window.location.origin && isAllowedEmbedOrigin(ref)) openerOrigin = ref;
    } catch { /* unparseable referrer: wait for the hello instead */ }
    window.addEventListener('message', onOpenerMessage);
    announceToOpener();
  }
  function onOpenerMessage(e: MessageEvent) {
    if (!openerWin || e.source !== openerWin) return;
    if (e.origin === window.location.origin || !isAllowedEmbedOrigin(e.origin)) return;
    const d = e.data;
    if (!d || d.ns !== 'sse2-bridge' || d.v !== 1 || d.cmd !== 'hello') return;
    openerOrigin = e.origin; // learned without a referrer
    announceToOpener();
  }
  function announceToOpener() {
    if (!openerWin || !openerOrigin) return;
    const a = announceNow();
    if (!a) return; // no map loaded yet — the reactive below re-posts when one is
    try {
      openerWin.postMessage({ ns: 'sse2-bridge', v: 1, event: 'announce', payload: a }, openerOrigin);
    } catch { /* opener closed */ }
  }

  let remoteNotice: string | null = null;
  let remoteNoticeTimer: ReturnType<typeof setTimeout> | null = null;
  // One notice per joiner, not one per retry: a blocked player's client redials.
  const blockedJoiners = new Set<string>();
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  onDestroy(() => {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
    if (browser) window.removeEventListener('message', onOpenerMessage);
  });
  // Proactive re-announce on identity/preset-list change, so an open bridge hears a rename, a
  // different map loading, or a new Player View without polling. Fingerprint-gated like the rest.
  $: if (browser && $starmapStore?.broadcastId && $playerPresetList) {
    const a = announceNow();
    if (a) broadcastService.sendIfChanged({ type: 'ANNOUNCE', payload: a });
    announceToOpener(); // a host that opened this tab hears the map load, not just the first paint
  }
  // Mint the persistent broadcast id on first load of any map that lacks one; the autosave
  // reactive persists it with the map. Minted ONCE — never re-derived on rename (that would
  // break every stored player link); regeneration is the owner's deliberate action only.
  $: if (browser && $starmapStore && !$starmapStore.broadcastId) {
    starmapStore.update((m) => (m && !m.broadcastId ? { ...m, broadcastId: mintBroadcastId(m.name) } : m));
  }
  // Adopt the map's id (and re-register the sender, re-hosting any live PeerJS registration)
  // whenever it changes: map load, or an owner-triggered regenerate.
  $: if (browser && $starmapStore?.broadcastId && $starmapStore.broadcastId !== broadcastSessionId) {
    broadcastSessionId = $starmapStore.broadcastId;
    broadcastService.initSender(broadcastSessionId);
    // Host on the broker as soon as the map has its persistent id. A stable, saved sid is only
    // worth anything if it can be DIALLED — and a cross-site host app (Mappadux on another domain)
    // can no longer reach this tab over the same-machine channel (Chrome partitions BroadcastChannel
    // in third-party iframes), so PeerJS is its only route to discover us. Cheap (one broker
    // registration, no data until someone connects); the id-collision prompt covers a stale tab.
    // A57: NOT from a dev/localhost origin — every worker's preview with a bundled map open would
    // otherwise register the same persistent id on the PUBLIC broker and beta would find it taken.
    // Explicit enable (Player Views launcher / REQUEST_REMOTE) still works there, so cross-site
    // testing from a dev tab is unaffected.
    if (!isDevOrigin()) broadcastService.enableRemote();
  }
  function isDevOrigin(): boolean {
    if (!browser) return false;
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.local');
  }
  // The crash-save watcher below is BETA-ONLY (owner, 2026-08-28): a red-zone excursion is likely a
  // memory bug, so the state that produced it is evidence — but an unasked-for download on PROD
  // would read as the app misbehaving. Dev origins are included so the path can be exercised at all.
  function isBetaOrigin(): boolean {
    if (!browser) return false;
    return window.location.hostname.startsWith('beta.') || isDevOrigin();
  }
  onMount(() => {
    if (!browser) return;
    // G28: the CAMPAIGN's undo history. Attached here rather than in `Starmap.svelte` so that
    // entering a system and coming back does not throw away what the GM did to the map.
    // G28 persistence: the undo history rides the campaign object into IndexedDB, so the recorders
    // need the app's ONE autosave. They attach it in place and call this; they never set the store,
    // because every starmap emission recomputes the redacted player snapshot.
    setUndoPersist(() => { const m = get(starmapStore); if (m) enqueueStarmapPersist(m); });
    onDestroy(() => setUndoPersist(null));
    const detachMapUndo = attachStarmapUndo(() => selectedRulepack ?? null);
    onDestroy(detachMapUndo);
    broadcastService.initSender(broadcastSessionId);
    // Hosting collided with a LIVE session on the same id (stale tab on another PC, or a copied
    // starmap file). Never silently regenerate — the owner chooses (vtt-integration-design 9.1/1A).
    broadcastService.onHostIdUnavailable = () => {
      const regen = window.confirm(
        "Another session is already hosting this starmap's broadcast id (an old tab on another PC, or a copied starmap file).\n\n" +
        'OK — mint a NEW session id for this starmap. Existing player links and QR codes stop working.\n' +
        'Cancel — keep the current id: close the other session, then enable remote sharing again.'
      );
      if (regen) {
        starmapStore.update((m) => (m ? { ...m, broadcastId: mintBroadcastId(m.name) } : m));
        // A57: OK used to look like a no-op — the new id hosted silently. Say what happened.
        remoteNotice = 'New session id minted — existing player links and QR codes have stopped working. Share the new link from Player Views.';
        if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
        remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 8000);
      }
    };
    // A player reached the broker and then their network refused to carry the
    // connection. THEY cannot fix it — the relay travels in the link they opened — so
    // the one person who can act has to be told, and told which of the two fixes
    // applies. This notice does NOT time out: it is the answer to "I can't get in",
    // and it should still be on screen when the GM comes looking for it.
    broadcastService.onPeerBlocked = (peerId) => {
      if (blockedJoiners.has(peerId)) return;
      blockedJoiners.add(peerId);
      const advice = blockedJoinerAdvice((loadStoredIce() ?? []).length > 0);
      remoteNotice = advice === 'add-relay'
        ? 'A player could not connect — their network would not carry it. Add a relay under Settings > Remote players, then re-share the link or QR from Player Views.'
        : 'A player could not connect — you have a relay set up, so their link probably pre-dates it. Re-share the link or QR from Player Views.';
      if (remoteNoticeTimer) { clearTimeout(remoteNoticeTimer); remoteNoticeTimer = null; }
    };
    broadcastService.onRequestStarmap = (requestingId) => {
      if (requestingId && requestingId !== broadcastSessionId) return;
      const map = get(starmapStore);
      if (map) {
        // A63: ANNOUNCE FIRST, then send. The DataChannel is ordered, so a one-line message queued
        // ahead of a multi-megabyte one always lands first — which is the whole trick, and why this
        // needs no acknowledgement or handshake. The player gets something to look at while the
        // payload crosses and then parses; it is not progress, because the parse blocks the main
        // thread in one go and nothing can animate through that (real progress is V3.1's chunking).
        //
        // The count comes from the SNAPSHOT, not from the campaign: redaction can drop systems, and
        // promising more than is on the way would be a worse lie than saying nothing.
        const snapshot = starmapSnapshotForPlayers(map);
        broadcastService.sendMessage({
          type: 'SYNC_INCOMING',
          payload: {
            what: 'starmap',
            systems: snapshot.systems?.length ?? 0,
            // Absent for the first joiner — nothing has been sent yet to measure. Deliberately not
            // measured fresh: that would cost a stringify of the very payload whose stringify cost
            // is the thing being apologised for.
            approxBytes: broadcastService.approxBytesOf('SYNC_STARMAP')
          }
        });
        // Q2 (owner, 2026-08-27): the flight message goes AHEAD of the campaign. The DataChannel is
        // ordered, so a few hundred bytes queued first always land first, and the joiner has every
        // ship's course before the document those ships live in arrives. A joiner is then not a
        // special case - it is the ordinary case with no history, and the route's own window means
        // no catch-up protocol is needed.
        broadcastService.sendMessage({ type: 'SYNC_FLIGHT', payload: buildFlightUpdate(map, Number(parseClockSeconds(map.temporal?.displayTimeSec, 0n) - BIG_BANG_TO_UNIX_EPOCH_T) * 1000) });
        broadcastService.sendMessage({ type: 'SYNC_STARMAP', payload: snapshot });
      }
      broadcastService.sendMessage({ type: 'SYNC_BRANDING', payload: get(brandingStore) });
      // A player joining (or reloading) AFTER the GM set the live overrides never used to hear about
      // them — Follow GM et al. only rode the modal's own broadcasts, so late windows silently ignored
      // the GM. Re-state the running view + overrides on every join. (Never send null here: a player
      // opened directly by URL is valid without the GM "running" a view — null means hold screen.)
      broadcastService.sendMessage({ type: 'SYNC_TAGSTYLES', payload: tagStyleSnapshot(get(tagCategories)) });
      const pid = get(runningPresetId);
      if (pid) broadcastService.sendMessage({ type: 'SYNC_PRESET', payload: { presetId: pid, overrides: get(liveOverrides) } });
      // A59: and WHERE the GM is. A window that joins while the GM is on the map must not be left at
      // whatever level it happened to open on, exactly as the overrides above must be re-stated.
      broadcastService.sendMessage({ type: 'SYNC_GM_LEVEL', payload: gmLevelNow() });
    };
    initOpenerHandshake();
    // VTT integration (design 9.1/1B): discovery + remote-request answers. ANNOUNCE is identity
    // metadata only — never campaign content — so it is safe to answer any same-machine prober.
    broadcastService.onRequestHello = () => {
      const a = announceNow();
      if (a) broadcastService.sendMessage({ type: 'ANNOUNCE', payload: a });
    };
    broadcastService.onRequestRemote = () => {
      broadcastService.enableRemote(true); // explicit: lifts an A57 collision block
      // Never host on the public broker silently: a small transient notice on the GM screen.
      remoteNotice = `Remote sharing enabled for "${get(starmapStore)?.name ?? 'this starmap'}" — players can now connect from other devices.`;
      if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
      remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 6000);
    };
    // Liveness (design 9.1/1D): a tiny wall-clock frame every 5 s. Receivers flip to OFFLINE when it
    // stops and remote guests re-dial — replaces a LIVE flag that used to latch true forever.
    heartbeatTimer = setInterval(() => broadcastService.sendMessage({ type: 'SYNC_HEARTBEAT', payload: Date.now() }), 5000);
    // G3: answer a player's model-by-hash request from the local store, once - the binary never
    // rides the snapshot (it would multiply every sendIfChanged resend). Chunked automatically.
    broadcastService.onRequestModel = async (_requestingId, hash) => {
      try {
        const stored = await getStoredModel(hash);
        if (!stored) return; // honestly absent: the player keeps its glyph fallback
        const { hash: _h, ...meta } = stored.meta;
        broadcastService.sendMessage({ type: 'SYNC_MODEL', payload: { hash, b64: bytesToBase64(stored.bytes), meta } });
      } catch { /* a failed read must not break the join burst */ }
    };
  });
  // Re-broadcast the redacted starmap whenever it (or the GM's grid choice) changes, so guides stay
  // live. starmapStore ticks with every systemStore emission (several per second while idle) and the
  // snapshot runs to hundreds of KB, so this goes through the fingerprint gate — only real changes leave.
  //
  // P3 — AND THE GATE IS NOT ENOUGH, BECAUSE THE COST IS PAID BEFORE IT.
  //
  // `sendIfChanged` can only decline to SEND; by the time it is called the snapshot has already been
  // built, and building one is a deep clone plus a redaction pass plus a stringify over the whole
  // campaign. `systemStore.subscribe` below writes the live system back into its starmap node on every
  // emission, so while a clock is playing this reactive block ran several times a second and paid that
  // cost every time — the owner measured 33 s of stringify, 989 MB sent across 517 sends, and a 3.8 GB
  // heap before the tab died.
  //
  // While playback is RUNNING the campaign does not need re-sending at all: a player's view advances on
  // its OWN clock (SYNC_TIME plus the published drive burns), which is why the map looks alive between
  // snapshots in the first place. So the rebuild is skipped while playing, with a slow heartbeat so a
  // GM who edits something mid-playback still reaches players within a few seconds. Pausing, stopping
  // or leaving a system all clear the flag and the next change goes out immediately.
  let lastPlayingBroadcastMs = 0;
  const PLAYING_BROADCAST_MIN_MS = 5000;
  $: if (browser && $starmapStore && $starmapUiStore) {
    const playing = !!$starmapStore.temporal?.playbackRunning;
    const nowMs = Date.now();
    if (!playing || nowMs - lastPlayingBroadcastMs >= PLAYING_BROADCAST_MIN_MS) {
      if (playing) lastPlayingBroadcastMs = nowMs;
      broadcastService.sendIfChanged({ type: 'SYNC_STARMAP', payload: starmapSnapshotForPlayers($starmapStore) });
    } else {
      perfCount('bc.SYNC_STARMAP.skippedWhilePlaying');
    }
  }

  // G51 - THE SHIP MESSAGE. Everything a player needs to place and light every ship in the campaign,
  // and nothing it could work out for itself.
  //
  // IT IS NOT THROTTLED AND DOES NOT NEED TO BE. Building it is a walk over the constructs (a few
  // dozen at most) rather than a deep clone of the campaign, and `sendIfChanged` drops it whole while
  // nothing changes - which, once the per-tick vector stops riding it, is the entire duration of a
  // ship flying a committed plan. What actually leaves the machine is a commit, a replan, an abort, a
  // strand, a park, and a drifting ship's re-stamp. That is the owner's principle in one line: send
  // what changes, and let the receiver simulate the rest from a timestamp.
  //
  // NOTE IT IS OUTSIDE THE `skippedWhilePlaying` GUARD ABOVE, deliberately. That guard exists because
  // rebuilding the CAMPAIGN snapshot is expensive; this one is cheap, and suppressing it while
  // playing is exactly when a replan or an abort most needs to reach the table.
  $: if (browser && $starmapStore) {
    const displaySec = parseClockSeconds($starmapStore.temporal?.displayTimeSec, 0n);
    const displayMs = Number(displaySec - BIG_BANG_TO_UNIX_EPOCH_T) * 1000;
    broadcastService.sendIfChanged({ type: 'SYNC_FLIGHT', payload: buildFlightUpdate($starmapStore, displayMs) });
  }
  // Push branding (company name + logo) to player views whenever the GM edits it.
  $: if (browser && $brandingStore) {
    broadcastService.sendIfChanged({ type: 'SYNC_BRANDING', payload: $brandingStore });
  }
  // THE TAG VOCABULARY, so a marker on a player's DEVICE is the colour the GM sees.
  // `tagCategories` is a localStorage store, so a second window on this machine shares it and a
  // player's phone does not — which is why every custom colour looked right in testing and arrived
  // as a default in play. Only the presentation subset crosses (see TagStyleSnapshot).
  $: if (browser && $tagCategories) {
    broadcastService.sendIfChanged({ type: 'SYNC_TAGSTYLES', payload: tagStyleSnapshot($tagCategories) });
  }
  // THE LIVE HIGHLIGHT SELECTION. It used to be broadcast ONLY by the Player Views modal's own
  // controls, and the place a GM actually picks highlights is Find by tag — which writes the store
  // and says nothing. The GM's map updated instantly (it reads the store) and the players' did not
  // change until the window was reopened and re-requested it. Broadcasting from HERE rather than from
  // each call site is the point: the next surface that touches `liveOverrides` inherits it instead of
  // reintroducing the same gap.
  // Guarded on a running view for the same reason the join handler is: a null SYNC_PRESET means "hold
  // screen", so a GM who has not opened a view must not accidentally push one.
  $: if (browser && $liveOverrides && $runningPresetId) {
    broadcastService.sendIfChanged({ type: 'SYNC_PRESET', payload: { presetId: $runningPresetId, overrides: $liveOverrides } });
  }

  // G34: the per-quantity × body-type unit prefs ride the starmap (reference-guarded inside —
  // the starmap store fires far more often than a pref changes). The old map-wide unit stores
  // retired with the Settings selector (phase 5).
  $: syncUnitPrefsFromStarmap($starmapStore);

  // Subscribe to systemStore and update starmapStore
  systemStore.subscribe(system => {
    if (system) { // No need to check currentSystemId, the system knows its own ID
      starmapStore.update(starmap => {
        if (starmap) {
          // Robustly find the node: check both node.id (if matched system.id previously) and node.system.id
          const systemNode = starmap.systems.find(s => s.id === system.id || s.system.id === system.id);
          if (systemNode) {
            systemNode.system = system;
            if (!systemNode.isNameUserDefined) systemNode.name = system.name;
          }
        }
        return starmap;
      });
    }
  });

  // Auto-save the starmap to browser storage whenever it changes
  $: if (browser && $starmapStore) {
    enqueueStarmapPersist($starmapStore);
  }

  $: if ($starmapStore) {
    const normalized = withStarmapDefaults($starmapStore);
    if (normalized !== $starmapStore) {
      starmapStore.set(normalized);
    }
  }

  function roundDistance(value: number): number {
    return Math.round(value * 100) / 100;
  }

  function withStarmapDefaults(starmap: StarmapType): StarmapType {
    let changed = false;
    const sanitized = sanitizeStarmapForRuntime(starmap);
    if (sanitized !== starmap) changed = true;

    const mapMode = sanitized.mapMode ?? 'diagrammatic';
    if (!sanitized.mapMode) changed = true;
    const invertDisplay = sanitized.invertDisplay ?? false;
    if (sanitized.invertDisplay === undefined) changed = true;

    // A43: `distanceUnit` and `scale.unit` are two fields holding one concept and a save can carry them
    // DISAGREEING — which is why three call sites had each written out their own precedence. Fold them
    // here, on the way in, so nothing downstream has to. It copies a label; it never touches geometry.
    const unifiedUnit = campaignUnit(sanitized);
    if (sanitized.distanceUnit !== unifiedUnit || (sanitized.scale && sanitized.scale.unit !== unifiedUnit)) changed = true;

    const defaultUnit = unifiedUnit;
    const currentScale = sanitized.scale;
    const scale = currentScale && currentScale.pixelsPerUnit > 0
      ? { ...currentScale, unit: defaultUnit }
      : { unit: defaultUnit, pixelsPerUnit: 25, showScaleBar: true };
    if (!currentScale || !currentScale.unit || !(currentScale.pixelsPerUnit > 0) || currentScale.showScaleBar === undefined) {
      changed = true;
    }

    const temporalNormalized = ensureTemporalState(sanitized);
    if (temporalNormalized !== sanitized) changed = true;

    // G34: migrate the two legacy map-wide unit fields into per-quantity × body-type prefs, once —
    // presence of `unitPrefs` (even empty) means migrated. The legacy fields stay until the
    // Settings selector retires (G34 phase 5).
    const unitPrefs = sanitized.unitPrefs ?? migrateUnitPrefs(sanitized);
    if (!sanitized.unitPrefs) changed = true;

    // G35: DROP `generationEngine`. A map saved by an older build carries 'evolutionary', and the
    // engine it named is gone — it lives at https://system-lab.starsystemx.com/ now — so the key is
    // a pointer to nothing. Marking `changed` matters: without it a map that needed no other
    // normalisation took the early return below and kept the dead key forever.
    const hadGenerationEngine = (sanitized as Record<string, unknown>).generationEngine !== undefined;
    if (hadGenerationEngine) changed = true;

    if (!changed) return sanitized;
    const { generationEngine: _droppedEngine, ...rest } = temporalNormalized as Record<string, unknown>;
    return { ...rest, mapMode, invertDisplay, scale, distanceUnit: unifiedUnit, unitPrefs } as StarmapType;
  }

  // WS7: this MUST go through lib/map/systemDistance.ts like every other distance. It used to measure
  // dx/dy only, so a route between two systems at different depths reported its planar shadow — a system
  // labelled "3.8 ly below the plane" could sit on a 2.1 ly route, which is geometrically impossible.
  // The shared module is the single place that decides whether depth counts.
  function getSystemDistanceLy(starmap: StarmapType, sourceSystemId: string, targetSystemId: string): number {
    const source = starmap.systems.find((s) => s.id === sourceSystemId);
    const target = starmap.systems.find((s) => s.id === targetSystemId);
    if (!source || !target) return 0;
    return roundDistance(
      systemSeparation(source.position, target.position, starmap.scale?.pixelsPerUnit ?? 25, !zCounts(starmap))
    );
  }

  function rebuildRouteDistancesFromGeometry(starmap: StarmapType): StarmapType {
    return {
      ...starmap,
      routes: starmap.routes.map((route) => ({
        ...route,
        distance: getSystemDistanceLy(starmap, route.sourceSystemId, route.targetSystemId),
        unit: starmap.distanceUnit
      }))
    };
  }

  // G89: THE BROWSER'S OWN COPY GETS THE SAME TREATMENT AS THE FILE. B112 made an exported save carry
  // only the calendars the GM added or altered, but it did that inside `stripStarmapForExport`, and
  // THE AUTOSAVE DOES NOT COME THROUGH THAT FUNCTION - it persists the live campaign as it stands, so
  // every browser copy still carried all four shipped calendars as though the GM had written them.
  //
  // Owner, 2026-09-08: "the default pack is what everyone gets... but if the user defines or tweaks
  // the existing calendar settings it is saved in their file and reused on load." That is the same
  // rule D25 applies to gases and engines, and the clock is the third instance of it.
  //
  // ONLY the temporal registry is pruned here, NOT the derived physics `stripStarmapForExport` also
  // removes: this copy is the live campaign being restored, not a document being handed to somebody.
  // Safe because `ensureTemporalState` merges the shipped set back on load, and `onMount` loads the
  // calendar library BEFORE it restores a campaign - so the defaults are always there to merge.
  function enqueueStarmapPersist(starmap: StarmapType) {
    const temporal = temporalForExport(starmap.temporal);
    starmapPersist.enqueue(temporal === starmap.temporal ? starmap : { ...starmap, temporal });
  }

  async function persistStarmap(starmap: StarmapType) {
    if (unloadedCampaignAtRisk) {
      unloadedCampaignAtRisk = false;
      await keepUnloadedCampaign(starmap);
    }
    await saveStarmap(starmap);
    hasSavedStarmap = true;
    if (saveFailing) { saveFailing = false; saveProblem = null; }
  }

  function handleCreateStarmap(event: CustomEvent<{ name: string; rulepack: RulePack; distanceUnit: string; unitIsPrefix: boolean; mapMode: 'diagrammatic' | 'scaled' }>) {
    const { name, rulepack, distanceUnit, unitIsPrefix, mapMode } = event.detail;
    selectedRulepack = rulepack;

    // B4: "START EMPTY" STARTS EMPTY. This used to generate one random system at the centre of
    // every new map - a leftover from before the map had a wizard of its own - which is not what
    // the button ("Create Vast Nothingness") says, and which a GM then had to find out how to
    // delete before they could begin. The first system is now placed by the GM, through the same
    // "Add System Here" every later one uses; `emptyMapHint` below says how while the map is bare.
    const newStarmap: StarmapType = {
      id: `starmap-${Date.now()}`,
      name,
      distanceUnit,
      unitIsPrefix,
      mapMode,
      invertDisplay: false,
      scale: {
        unit: distanceUnit || 'LY',
        pixelsPerUnit: 25,
        showScaleBar: true
      },
      systems: [],
      routes: [],
      temporal: createAnchoredTemporalState()
    };
    starmapStore.set(newStarmap);
    showNewStarmapModal = false;
  }

  // B4: a bare map says how to put the first system on it, because the only way to add one is a
  // menu that is invisible until asked for. Shown whenever the open map has no systems - a new one,
  // or one whose last system was just deleted - and dismissible, coming back only if the map empties
  // again.
  let emptyMapHintDismissed = false;
  $: mapIsEmpty = !!$starmapStore && ($starmapStore.systems?.length ?? 0) === 0;
  $: if (!mapIsEmpty) emptyMapHintDismissed = false;
  $: emptyMapHint = mapIsEmpty && !emptyMapHintDismissed && !currentSystemId && !showNewStarmapModal
    && !showGenerationWizard && !pendingHubSystem && !showWelcome;

  function handleSystemClick(event: CustomEvent<string>) {
    enterSystem(event.detail);
  }

  // `navigate` is `pushState` for the GM's own click and `replaceState` for the start-up restore,
  // which re-enters the history entry the reload left it on rather than stacking a second one.
  function enterSystem(sysId: string, navigate: typeof pushState = pushState): boolean {
    const currentMap = get(starmapStore);
    const systemNode = currentMap?.systems.find(s => s.id === sysId);
    if (systemNode) {
      if (currentMap) {
        const effectiveDisplaySec = getEffectiveSystemDisplaySeconds(currentMap, systemNode).toString();
        starmapStore.update((starmap) => {
          if (!starmap) return starmap;
          const normalized = ensureTemporalState(starmap);
          const updatedSystems = normalized.systems.map((s) => (
            s.id === sysId
              ? { ...s, time: { ...(s.time || {}), displayTimeSec: effectiveDisplaySec } }
              : s
          ));
          return {
            ...normalized,
            systems: updatedSystems,
            temporal: {
              ...normalized.temporal!,
              displayTimeSec: effectiveDisplaySec
            }
          };
        });
      }

      const refreshedNode = get(starmapStore)?.systems.find(s => s.id === sysId) || systemNode;
      if (refreshedNode.viewport) {
        viewportStore.set(refreshedNode.viewport);
      } else {
        viewportStore.set({ pan: { x: 0, y: 0 }, zoom: 1 });
      }
      systemStore.set(JSON.parse(JSON.stringify(refreshedNode.system)));
      // Push state to enter the system
      navigate('', { systemId: sysId });
      return true;
    }
    return false;
  }

  // --- UI-L10: after a reload, back into the system the GM was in ---------------------------------
  //
  // THE LAW IS IN `$lib/viewRestore` - what is remembered, why it is this TAB's and not the
  // device's, and the one-shot rule that stops a system which kills the tab from being re-opened
  // on every start. Read the head of that module before changing when anything here is called.
  let systemViewComponent: SystemView | null = null;
  const viewRestore = createViewRestore({
    // Reached through functions, never held, for the reason the load guard gives below.
    storage: browser
      ? {
          getItem: (key) => sessionStorage.getItem(key),
          setItem: (key, value) => sessionStorage.setItem(key, value),
          removeItem: (key) => sessionStorage.removeItem(key)
        }
      : null,
    win: browser ? window : null,
    doc: browser ? document : null,
    // A system view that threw while mounting was never bound, so it never counts as open.
    ready: () => !!systemViewComponent && !!currentSystemId
  });
  onDestroy(() => viewRestore.destroy());

  // Every way into a system ends in `$page.state.systemId`, so this is called from the one
  // reactive block that watches it rather than from each of them.
  function noteSystemOpen(id: string) {
    const map = get(starmapStore);
    // The state can carry the map node's id or the system's own (SystemView's focus changes write
    // the latter); they are one system, and it is remembered by its node.
    const node = map?.systems.find((s) => s.id === id || s.system?.id === id);
    if (map && node) viewRestore.entered(map.id, node.id);
    else viewRestore.forget(); // state naming a system this campaign does not have
  }

  function restoreViewAfterStartup(campaignLoaded: boolean) {
    // Already in a system (a remount with the campaign still in memory, and a quick click): what
    // is remembered is THIS visit's, written by `noteSystemOpen`, and start-up has no say.
    if (currentSystemId) return;
    // Nothing is restored behind the safe-mode screen or a stopped load, nor when the page was
    // opened by a link that brings a shared map or a system of its own.
    const blocked = !campaignLoaded || loadGuardPrompt !== null || diagnosticOffer !== null || !!hubOpenRequest();
    const view = viewRestore.startup(blocked ? null : get(starmapStore), blocked);
    if (view.kind === 'declined') {
      remoteNotice = declinedRestoreNotice(view.name);
      if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
      remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 12000);
      return;
    }
    if (view.kind !== 'restore') return;
    // The load guard is still armed (its clears are a painted frame and a timer, both ahead of
    // us), so name this stage: if the open hangs, the safe-mode screen says where (UI-L1).
    const name = get(starmapStore)?.systems.find((s) => s.id === view.systemId)?.name || 'the last system';
    loadGuardStage(`re-opening ${name}`);
    perfStage('view.restore');
    let opened = false;
    try { opened = enterSystem(view.systemId, replaceState); }
    catch (e) { console.warn('[sse-load] could not re-open the last system:', e); }
    if (!opened) viewRestore.forget();
  }

  function handleSystemZoom(event: CustomEvent<string>) {
    const sysId = event.detail;
    const systemNode = get(starmapStore)?.systems.find(s => s.id === sysId);
    if (systemNode) {
      systemStore.set(JSON.parse(JSON.stringify(systemNode.system)));
    }
  }

        // Direct, unconditional exit straight to the starmap — clears the focused system and
        // replaces the (possibly multi-level focus) history entry so we land on the map, not
        // somewhere up the focus hierarchy or back at the initial page load.
        function exitToStarmap() {
            currentSystemId = null;
            systemStore.set(null);
            replaceState('', {});
        }

        function handleBackToStarmap(event: CustomEvent<{ force?: boolean }> | undefined) {
          // Forced exit (e.g. SystemView intercepting a Back button, or the persistent rail's
          // "← Starmap") goes straight to the map. A plain back walks the history stack so the
          // in-system "Zoom Out" hierarchy nav still works.
          const force = event?.detail?.force;
          if (force) {
              exitToStarmap();
          } else {
              history.back();
          }
        }
  // On load we re-run the FULL physics + tagging pipeline over every system, so a stored starmap
  // picks up the current model (new tags, sharpened PoI, ring/* derivation, …) rather than whatever
  // was baked in when it was last saved. A progress overlay (one tick per system) keeps it honest.
  //
  // --- Load guard (perf comb, 2026-08) -----------------------------------------------------------
  // A saved map that hangs the load must never brick the app: the map auto-loads on startup, so a
  // deterministic hang repeats on every visit and the user's only way out used to be wiping browser
  // data — losing the map (it happened; a low-end phone, two systems 85 kly apart, frozen at 100%).
  // The guard is a localStorage stage stamp: armed before the auto-load, advanced through the
  // stages, cleared only after the first starmap frame PAINTS. If it is still set on the next
  // startup, the previous load never finished — so we do not auto-load, and instead offer: try
  // again, start without the map (data untouched), or download the stored map as a file.
  // The stamp doubles as the diagnosis: it names the last stage that started.
  //
  // B2: THE STAMP ITSELF LIVES IN `$lib/loadGuard`, with the one rule that stopped it misfiring - a
  // page that goes away or goes into the background mid-load is not a load that hung. Read the head
  // of that module before changing when the stamp is written or removed.
  const loadGuard = createLoadGuard({
    // Reached through functions, never held: merely touching `localStorage` can throw in a locked-down
    // browser, and the guard catches whatever its storage throws.
    storage: browser
      ? {
          getItem: (key) => localStorage.getItem(key),
          setItem: (key, value) => localStorage.setItem(key, value),
          removeItem: (key) => localStorage.removeItem(key)
        }
      : null,
    win: browser ? window : null,
    doc: browser ? document : null
  });
  onDestroy(() => loadGuard.destroy());
  let loadGuardPrompt: string | null = null; // non-null = show the safe-mode screen (value = stalled stage)
  function loadGuardArm(stage: string) { loadGuard.arm(stage); }
  function loadGuardStage(stage: string) { loadGuard.stage(stage); }
  function loadGuardClear() { loadGuard.clear(); }
  function loadGuardTripped(): string | null { return loadGuard.tripped(); }
  // Emergency export: the stored map straight to a .json file WITHOUT rendering anything — the
  // escape hatch for a map that cannot load. Plain JSON on purpose: it is what the ordinary .json
  // load path reads back, and this path must not depend on any machinery that might be the hang.
  async function downloadStoredStarmap() {
    const saved = await loadSavedStarmap();
    if (!saved) { alert('No starmap found in browser storage.'); return; }
    // R-01: this writes a REAL save document (it is what the ordinary .json load path reads back),
    // so it carries the format stamp like any other. stampBundleFormat is an object spread - no
    // machinery, nothing that could be the hang this path exists to escape.
    const blob = new Blob([plainSaveJson(saved)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(saved.name || 'starmap').replace(/[^\w\- ]+/g, '').trim() || 'starmap'}-recovered.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // B-1: "START WITHOUT LOADING IT" MUST NOT BE THE STEP THAT DESTROYS THE CAMPAIGN. The screen says
  // the starmap is still saved and nothing has been lost, which is true - until the GM starts a new
  // map from here, and the first autosave of that overwrites the only stored copy with no question
  // asked (the New Starmap confirm looks at the campaign that is OPEN, and none is). So this only
  // raises a flag, and `persistStarmap` - the one place every way of starting a map ends up - copies
  // the stored campaign to the one-step-back slot before it writes over it. That is the same single
  // undo an upgrade or a map opened from Explorers keeps, and Settings offers the way back.
  let unloadedCampaignAtRisk = false;
  function startWithoutLoading() {
    loadGuardPrompt = null;
    loadGuardClear();
    unloadedCampaignAtRisk = true;
    showNewStarmapModal = true;
  }
  // Storage to storage: nothing rendered and nothing processed, for the reason `downloadStoredStarmap`
  // gives (engine map UI-L4) - the campaign being kept may be the one that would not load.
  async function keepUnloadedCampaign(aboutToWrite: StarmapType) {
    try {
      const stored = await loadSavedStarmap();
      // The same campaign coming back in (its own recovered file, say) replaces nothing.
      if (!stored || stored.id === aboutToWrite.id) return;
      if (await savePreUpgradeStarmap(stored)) {
        preUpgradeSnapshotName = stored.name ?? 'your previous campaign';
        remoteNotice = `"${preUpgradeSnapshotName}" was not loaded and has been kept — it is one step back, in Settings.`;
        if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
        remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 12000);
      }
    } catch (e) {
      console.warn('[sse-load] could not keep a copy of the campaign that was not loaded', e);
    }
  }

  let physicsProgress: { done: number; total: number; joke: string; current: string } | null = null;
  let recalcCancelRequested = false;
  let loadProcessed: string[] = [];   // systems fully re-derived this load, in order

  // --- Diagnostic bundle -------------------------------------------------------------------------
  // A load hang is the one fault a user cannot usefully report: the app is frozen, a phone has no
  // console, and the visible evidence is a stopped progress bar (which may read 100% — UI-L1). So
  // whenever a load is stopped or refuses to finish, offer to package the evidence: the map itself,
  // how far loading got, the device's memory, and the perf counters. It downloads to their machine;
  // nothing is uploaded, and they choose whether to send it.
  let diagnosticOffer: { reason: string; stalledOn: string | null; starmap: unknown | null; detail: string } | null = null;
  let diagnosticBuilding = false;
  let diagnosticDone = false;
  // On-demand from Settings → System: the same pack, built while the app is WORKING. This is the
  // one a bug report should carry — it says what was on screen, what the device is, what memory and
  // storage look like, and every counter collected so far, with the map that reproduces it.
  async function buildDiagnosticsOnDemand() {
    let storage: { usageBytes: number; quotaBytes: number } | null = null;
    try {
      const { storageReport } = await importOrReload(() => import('$lib/storagePersistence'));
      const r = await storageReport();
      storage = { usageBytes: r.usageBytes, quotaBytes: r.quotaBytes };
    } catch { /* storage API unavailable; the rest of the report is still worth having */ }
    await downloadDiagnosticBundle({
      reason: 'requested by the user from Settings',
      stalledOn: null,
      starmap: $starmapStore ?? null,
      runtime: {
        openSystem: ($systemStore as any)?.name ?? null,
        view: $systemStore ? 'system view' : 'starmap',
        storage,
        perfTracingOn: perfEnabled()
      }
    });
  }

  // `src.starmap` is always the LIVE map (the store, or the one the recalc was mutating). The STORED
  // copy is re-read here, so the two are never confused at a call site — see engine map UI-L6.
  async function downloadDiagnosticBundle(ctx?: { reason: string; stalledOn: string | null; starmap: unknown | null; runtime?: any }) {
    const src = ctx ?? diagnosticOffer;
    if (!src) return;
    diagnosticBuilding = true;
    try {
      const { buildDiagnosticBundle } = await importOrReload(() => import('$lib/io/diagnosticBundle'));
      // ALWAYS PREFER A FRESH READ FROM STORAGE, and this is not a detail: `recalcAllSystems`
      // rewrites `node.system` IN PLACE as it goes, so the in-memory map at the moment of a stop is
      // half re-derived — a mixture that never existed on disk and that nobody can load to reproduce
      // anything. The stored copy is the exact INPUT that failed, so it can be test-loaded elsewhere,
      // which is what separates "this map's data breaks the loader" from "this device is too slow".
      // The in-memory map is only a fallback for when storage itself cannot be read — a report with
      // an imperfect map still beats no report.
      let map: unknown | null = null;
      try { map = await loadSavedStarmap(); } catch { map = null; }
      let mapSource: 'stored' | 'in-memory' | 'none' = map ? 'stored' : 'none';
      // BOTH COPIES SHIP WHEN THEY DIFFER, and for a mid-load failure they always do: the stored one
      // is the input to test-load, the in-memory one shows how far the engine got and what it had
      // produced when it stopped. Together they say whether the data or the device is at fault.
      const live = src.starmap ?? null;
      if (!map && live) { map = live; mapSource = 'in-memory'; }
      const perf = (window as any).__ssePerf ?? {};
      const { bytes, filename } = buildDiagnosticBundle({
        reason: src.reason,
        starmap: map ?? null,
        liveStarmap: live,
        stages: perf.loadStages ?? [],
        counters: perf.counters ?? {},
        processed: loadProcessed,
        stalledOn: src.stalledOn,
        guardStage: loadGuardTripped(),
        runtime: src.runtime ?? null,
        mapSource
      }, APP_VERSION);
      const blob = new Blob([bytes], { type: 'application/zip' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
      diagnosticDone = true;
    } catch (e) {
      console.warn('[sse-load] diagnostic bundle failed', e);
      alert('Sorry — the diagnostic file could not be built. Saving your campaign to a file from the File menu still works.');
    } finally {
      diagnosticBuilding = false;
    }
  }

  // --- Memory warning (perf comb, 2026-08) -------------------------------------------------------
  // The app has genuinely hit out-of-memory in a live session, and a tab dies without a word when it
  // does. Warn ONCE at 80% of the browser's allocation limit and once more at 90%; re-arm only after
  // usage falls back below 65%, so a session hovering at the line is not nagged every poll. The
  // gauge itself (with the limit) lives in Settings → System → Memory.
  let memWarnLevel: 0 | 1 | 2 = 0;   // highest warning already shown this excursion
  let memBanner: { critical: boolean; text: string } | null = null;
  // ONE crash file per red excursion (owner, 2026-08-28): entering the red band on beta writes the
  // campaign to disk automatically, because live sessions have died at ~3.5 GB and the autosave
  // queue may never flush once the tab is dying. Re-arms with the same ladder as the warnings, so
  // a session hovering at the line gets one file, not one per poll.
  let crashSavedThisExcursion = false;
  $: {
    const m = $memoryReading;
    if (m.supported) {
      if (memoryLevel(m) === 'red' && !crashSavedThisExcursion && isBetaOrigin()) {
        crashSavedThisExcursion = true;
        writeCrashSave(m.usedMB);
      }
      if (m.frac < MEMORY_REARM_FRAC) {
        memWarnLevel = 0;
        crashSavedThisExcursion = false;
      } else if (m.frac >= MEMORY_CRITICAL_FRAC && memWarnLevel < 2) {
        memWarnLevel = 2;
        memBanner = { critical: true, text: `Memory is nearly exhausted — using ${formatMB(m.usedMB)} of the ${formatMB(m.limitMB)} this browser allows (${Math.round(m.frac * 100)}%). Save your campaign to a file NOW; the tab may be closed by the browser without warning. Reloading the tab after saving frees the memory.` };
      } else if (m.frac >= MEMORY_WARN_FRAC && memWarnLevel < 1) {
        memWarnLevel = 1;
        memBanner = { critical: false, text: `Memory is running low — using ${formatMB(m.usedMB)} of the ${formatMB(m.limitMB)} this browser allows (${Math.round(m.frac * 100)}%). A good moment to save your campaign to a file.` };
      }
    }
  }
  const PHYSICS_JOKES = [
    'Re-lighting the stars…', 'Nudging electrons back into orbit…', 'Asking the gas giants to hold still…',
    'Negotiating with the second law of thermodynamics…', 'Convincing the moons to stay tidally locked…',
    'Balancing the barycentres…', 'Letting the comets finish their laps…', 'Warming up the habitable zones…',
    'Counting the rings (twice)…', 'Apologising to Pluto…', 'Checking nobody fell into a black hole…',
    'Carrying the one — it is a big one…', 'Spinning up the dynamos…', 'Measuring twice, cutting the snow line once…',
    // v2.1.3
    'Teaching the binaries to share a centre…', 'Filing the asteroids under "lumpy"…',
    'Asking the tidally locked moons to face the front…', 'Dusting the accretion discs…',
    'Reticulating the snow lines…', 'Checking the auroras are the right colour…',
    'Sorting the ices by how well they stay put…', 'Weighing the worlds against their own composition…',
    'Waiting for the cryovolcanoes to stop showing off…', 'Politely ignoring the second sun…',
    // v2.1.4
    'Condensing the clouds at the correct altitude…', 'Asking Saturn where it keeps its methane…',
    'Waiting for the rain to reach the ground (it will not)…', 'Stacking the cloud decks in order…',
    'Letting the ammonia settle before the hydrosulphide…', 'Charging up the lightning…',
    'Rusting the iron on all the red planets…', 'Tilting the stars very slightly…',
    'Counting the sunspots, losing count, starting again…', 'Reading the sky as far up as it goes…'
  ];
  async function recalcAllSystems(starmap: StarmapType): Promise<StarmapType> {
    const systems = starmap.systems ?? [];
    if (!selectedRulepack || systems.length === 0) return starmap;
    recalcCancelRequested = false;
    // 3.1.1: against THIS CAMPAIGN'S rules, not the shipped pack alone - or every world using a custom
    // gas or liquid is derived as though it did not exist until its system is opened. See the helper.
    const pack = campaignRulePack(selectedRulepack, starmap);
    const nameOf = (i: number) => systems[i]?.name || `system ${i + 1}`;
    physicsProgress = { done: 0, total: systems.length, joke: PHYSICS_JOKES[0], current: nameOf(0) };
    perfStage('physics.start');
    // Let the overlay PAINT (with the first system's name on it) before any synchronous physics
    // runs: tick() flushes the DOM but does not paint, and a hang inside process() would otherwise
    // freeze a blank card with no name to report. One frame's delay buys the diagnosis.
    await new Promise((r) => setTimeout(r, 30));
    let stoppedBefore: string | null = null;
    let stoppedIndex = 0;
    loadProcessed = [];
    for (let i = 0; i < systems.length; i++) {
      const node = systems[i];
      // The Stop button can only be HEARD between systems (one system's process() is synchronous);
      // while a system blocks, the overlay shows its name — that screenshot is the diagnosis.
      if (recalcCancelRequested) { stoppedBefore = nameOf(i); stoppedIndex = i; break; }
      loadGuardStage(`physics: ${nameOf(i)}`);
      try {
        if (node?.system?.nodes) {
          // STRIP baked-in derived data first (same as file import), THEN re-derive. Without the strip
          // a stored body keeps its old class/tags — the processor's guard won't re-classify a body that
          // already has a (stale) non-empty class — so an engine fix (e.g. the moon-eyeball correction)
          // would never show on a refresh of an existing map. Authored inputs + GM-pinned types survive.
          node.system = systemProcessor.process(fixUpImportedSystem(node.system, pack), pack);
        }
      } catch (e) { console.warn('Recalc failed for system', node?.name, e); }
      loadProcessed.push(nameOf(i));
      perfStage(`physics:${nameOf(i)}`); // sinceLastMs ≈ this system's processing cost
      physicsProgress = {
        done: i + 1, total: systems.length,
        joke: i % 3 === 2 ? PHYSICS_JOKES[(i + 1) % PHYSICS_JOKES.length] : physicsProgress.joke,
        current: i + 1 < systems.length ? nameOf(i + 1) : nameOf(i)
      };
      // Yield so the bar repaints + the run reads as real — but only while VISIBLE. A hidden tab
      // throttles timers to 1s, so this yield turned a background-tab load into ~1s PER SYSTEM
      // (measured: 46ms/system foreground, 1000ms hidden) — which itself reads as a hang. Hidden,
      // nothing paints and nobody clicks Stop, so there is nothing to yield for.
      if (typeof document === 'undefined' || !document.hidden) {
        await new Promise((r) => setTimeout(r, 30));
      }
    }
    perfStage('physics.done');
    physicsProgress = null;
    if (stoppedBefore) {
      const kept = stoppedIndex;
      console.warn('[sse-load] recalc stopped by user:', kept, 'of', systems.length, 're-derived; next was', stoppedBefore);
      // Offer the diagnostic bundle rather than an alert that only the user can read: a load hang
      // is the one fault a user cannot usefully report (frozen app, no console on a phone), so the
      // moment they stop one is the moment to capture the evidence.
      diagnosticOffer = {
        reason: 'the user stopped the load',
        stalledOn: stoppedBefore,
        starmap,
        detail: `${kept} of ${systems.length} systems were refreshed with the current engine before you stopped. ` +
          `The rest keep the physics they were saved with — they still work, they just will not show the latest engine changes until a full load finishes. ` +
          `It was about to start "${stoppedBefore}".`
      };
    }
    return starmap;
  }

  async function handleLoadStarmap() {
    loadGuardArm('reading browser storage');
    perfStage('load.storageRead.start');
    const savedStarmap = await loadSavedStarmap();
    perfStage('load.storageRead.done');
    if (savedStarmap) {
      starmapStore.set(await recalcAllSystems(savedStarmap));
      // The first render is a known hang stage (it, not the physics, was where the reported phone
      // lockup sat — the bar read 2/2, 100%). Two independent clears, whichever fires first:
      // a PAINTED frame (double-rAF fires after the browser presents one), or 15s of a LIVE main
      // thread. The timer matters: a hidden or non-compositing tab paints no frames at all, so a
      // load that completed in a background tab would otherwise trip the guard falsely on the next
      // visit (found live). A timer can only fire if JS is actually running — a genuinely hung
      // render blocks BOTH paths, which is exactly the case the guard exists for.
      loadGuardStage('first starmap render');
      await tick();
      let guardCleared = false;
      const clearOnce = (how: string) => () => {
        if (guardCleared) return;
        guardCleared = true;
        perfStage(`load.complete(${how})`);
        loadGuardClear();
      };
      requestAnimationFrame(() => requestAnimationFrame(clearOnce('painted')));
      setTimeout(clearOnce('alive'), 15000);
    } else {
      loadGuardClear();
      alert('No starmap found in browser storage.');
    }
  }

  // The starter map to load is named by the modal (from the shipped manifest), so bundling another one is
  // a data change. Falls back to the original file for any caller that does not name one.
  // Real-sky import: the modal hands over converted systems (plus the honesty
  // report it already showed); this assembles them into a starmap, optionally
  // fills out each system with generated worlds around the confirmed anchors
  // (deterministic per star, tagged origin/generated), and runs the same
  // physics recalc every loaded map gets.
  async function handleRealSkyImport(event: CustomEvent<any>) {
    const { systems, name, description } = event.detail;
    if (!selectedRulepack && rulePacks.length) selectedRulepack = rulePacks[0];
    if (!selectedRulepack) return;
    // The catalogues carry no stellar magnetic field or spin tilt; complete
    // them from the rule pack's bands, deterministically per star, exactly as
    // the generator does for its own stars.
    completeImportedStars(systems, selectedRulepack);
    // The dials the GM set in the dialogue go with it - one call shared with the append door.
    fillOutImported(event.detail, systems, selectedRulepack);
    const newStarmap: StarmapType = {
      id: `starmap-realsky-${Date.now()}`,
      name,
      description,
      distanceUnit: 'ly',
      unitIsPrefix: false,
      mapMode: 'scaled',
      invertDisplay: false,
      scale: { unit: 'ly', pixelsPerUnit: PIXELS_PER_LY, showScaleBar: true },
      systems,
      routes: [],
      temporal: createAnchoredTemporalState()
    };
    showRealSkyImportModal = false;
    showNewStarmapModal = false;
    starmapStore.set(await recalcAllSystems(newStarmap));
  }

  async function handleLoadExampleStarmap(event?: CustomEvent<string>) {
      const file = event?.detail || 'Local_Neighbourhood-Starmap.json';
      try {
          const response = await fetch('/example-starmaps/' + file);
          if (!response.ok) throw new Error('Failed to load example starmap.');
          const data = await response.json();
          starmapStore.set(await recalcAllSystems(data));
          showNewStarmapModal = false;
      } catch (e) {
          alert('Error loading example starmap: ' + (e as Error).message);
      }
  }

  // "Add System" now opens the generation wizard (examples / presets / HR + age + knobs) instead of
  // dropping a fully-random system. The clicked position is remembered for placement.
  // WS7b: `z` is optional and only present when the system was placed with the relative-placement dialogue.
  // It has to be carried through to the wizard, or a system placed above the plane would land back on it.
  function handleAddSystemAt(event: CustomEvent<{ x: number; y: number; z?: number }>) {
    if (!$starmapStore || !selectedRulepack) return;
    const { x, y, z } = event.detail;
    pendingWizardPosition = z ? { x, y, z } : { x, y };
    showGenerationWizard = true;
  }

  // The wizard produced a fully-processed system — drop it at the remembered position.
  // A107: the bundled examples carry STABLE ids (both Sols are `solar-system`), so the same example
  // placed twice, or two variants of it, must not share one - `placeSystemOnMap` takes the first free
  // spelling at the door. R-18 (Stream AA job 3): a system picked from the wizard's Explorers list
  // arrives with a `credit` naming its cartographer, and it lands on the campaign exactly as a pasted
  // system's does, through the same function.
  function placeGeneratedSystem(event: CustomEvent<{ system: System; credit?: ContentCredit; rules?: CarriedRules }>) {
    showGenerationWizard = false;
    const pos = pendingWizardPosition; pendingWizardPosition = null;
    if (!$starmapStore || !pos) return;
    landSystem(event.detail.system, pos, event.detail.credit, event.detail.rules);
  }

  /**
   * A PROCESSED SYSTEM ONTO THE MAP, and when it came from Explorers, a sentence saying whose it is.
   * The wizard's door and the "Add System to SSE" link's placement both end here (R-18).
   */
  function landSystem(system: System, pos: { x: number; y: number; z?: number }, credit?: ContentCredit, rules?: CarriedRules) {
    // 3.1.1: A SAVED SYSTEM BRINGS THE RULES ITS CAMPAIGN MADE (`io/systemRules.ts`). They are folded
    // into THIS campaign per definition - added, discarded when identical, renamed when this campaign
    // already uses the name differently, never overwritten - and the system is then re-derived against
    // the pack that knows them, by the same strip-then-process every reload uses (a processed body
    // keeps its class, so processing again without the strip would keep the first pass's answer).
    const map = $starmapStore;
    const landed = map && rules && selectedRulepack
      ? landCarriedRules(rules, map.rulePackOverrides, selectedRulepack, system.nodes)
      : null;
    const placed = landed ? systemProcessor.process(fixUpImportedSystem(system, landed.pack), landed.pack) : system;
    const rulesNote = landed?.note ?? '';
    starmapStore.update((m) => (m
      ? placeSystemOnMap(landed ? { ...m, rulePackOverrides: landed.overrides } : m, placed, pos, [credit]).map
      : m));
    if (credit || rulesNote) {
      const who = credit?.creator ? ` (credited to ${credit.creator})` : '';
      const arrived = credit ? `Added ${system.name} from Explorers${who}.` : `Placed ${system.name}.`;
      clipNotice = `${arrived}${rulesNote ? ' ' + rulesNote : ''}`;
      if (clipNoticeTimer) clearTimeout(clipNoticeTimer);
      clipNoticeTimer = setTimeout(() => (clipNotice = null), 9000);
    }
  }



  function handleSelectSystemForLink(event: CustomEvent<string>) {
    const systemId = event.detail;
    if (!selectedSystemForLink) {
      selectedSystemForLink = systemId;
    } else if (selectedSystemForLink !== systemId) {
      // Create a link between selectedSystemForLink and systemId
      if (!$starmapStore) return;

      const newRoute: Route = {
        id: `route-${Date.now()}`,
        sourceSystemId: selectedSystemForLink,
        targetSystemId: systemId,
        distance: ($starmapStore.mapMode ?? 'diagrammatic') === 'scaled'
          ? getSystemDistanceLy($starmapStore, selectedSystemForLink, systemId)
          : roundDistance(Math.floor(Math.random() * 10) + 1),
        unit: $starmapStore.distanceUnit,
        lineStyle: 'solid',
      };

      starmapStore.update(starmap => {
        if (starmap) {
          starmap.routes = [...starmap.routes, newRoute];
        }
        return starmap;
      });

      selectedSystemForLink = null;
    } else {
      // Clicking the same system again deselects it
      selectedSystemForLink = null;
    }
  }

  function handleEditRoute(event: CustomEvent<Route>) {
    routeToEdit = event.detail;
    showRouteEditorModal = true;
  }

  function handleSaveRoute(event: CustomEvent<Route>) {
    const updatedRoute = { ...event.detail, distance: roundDistance(Number(event.detail.distance || 0)) };
    starmapStore.update(starmap => {
      if (starmap) {
        const index = starmap.routes.findIndex(r => r.id === updatedRoute.id);
        if (index !== -1) {
          starmap.routes[index] = updatedRoute;
        }
      }
      return starmap;
    });
    routeToEdit = null;
    showRouteEditorModal = false;
  }

  function handleRescaleRoute(event: CustomEvent<{ route: Route; distance: number }>) {
    const { route, distance } = event.detail;
    const targetDistance = roundDistance(Number(distance || 0));
    if (targetDistance <= 0) return;

    starmapStore.update((starmap) => {
      if (!starmap) return starmap;
      const source = starmap.systems.find((s) => s.id === route.sourceSystemId);
      const target = starmap.systems.find((s) => s.id === route.targetSystemId);
      if (!source || !target) return starmap;

      const dx = target.position.x - source.position.x;
      const dy = target.position.y - source.position.y;
      const pixelDistance = Math.sqrt(dx * dx + dy * dy);
      if (pixelDistance <= 0) return starmap;

      const pixelsPerUnit = pixelDistance / targetDistance;
      const updated = {
        ...starmap,
        mapMode: 'scaled' as const,
        scale: {
          unit: starmap.distanceUnit || 'LY',
          pixelsPerUnit,
          showScaleBar: starmap.scale?.showScaleBar ?? true
        }
      };
      return rebuildRouteDistancesFromGeometry(updated);
    });

    routeToEdit = null;
    showRouteEditorModal = false;
  }

  function handleDeleteRoute(event: CustomEvent<string>) {
    const routeIdToDelete = event.detail;
    starmapStore.update(starmap => {
      if (starmap) {
        starmap.routes = starmap.routes.filter(r => r.id !== routeIdToDelete);
      }
      return starmap;
    });
    routeToEdit = null;
    showRouteEditorModal = false;
  }

  // Rename a system's MAP NODE (its display name on the starmap), independent of the central star.
  function handleRenameSystem(event: CustomEvent<{ systemId: string; name: string }>) {
    const { systemId, name } = event.detail;
    starmapStore.update(starmap => {
      if (starmap) {
        const node = starmap.systems.find(s => s.id === systemId || s.system?.id === systemId);
        if (node) { node.name = name; node.isNameUserDefined = true; }
      }
      return starmap;
    });
  }

  function handleDeleteSystem(event: CustomEvent<string>) {
    const target = event.detail;
    // Deleting a system is destructive and irreversible — everything in it (bodies, constructs,
    // routes, notes) is lost. Confirm first, naming the system so the GM knows exactly what goes.
    const existing = get(starmapStore);
    const targetNode = existing?.systems.find(s => s.id === target || s.system?.id === target);
    const label = targetNode?.name || 'this system';
    if (!confirm(`Delete "${label}"?\n\nThe entire system — every body, construct, route and note — will be permanently removed. This cannot be undone.\n\nDownload the starmap first if you want to keep a copy.`)) return;
    starmapStore.update(starmap => {
      if (starmap) {
        // Systems are keyed on the wrapper NODE id, but a delete can arrive with either that node id
        // (starmap right-click) or the inner system.id (deleting the primary star from inside the
        // system) — and for imported/legacy systems those two differ, so a straight s.id match misses.
        // Resolve to the node id first (same dual-id lookup used when saving a system back).
        const node = starmap.systems.find(s => s.id === target || s.system?.id === target);
        const nodeId = node?.id ?? target;
        starmap.systems = starmap.systems.filter(s => s.id !== nodeId);
        starmap.routes = starmap.routes.filter(r => r.sourceSystemId !== nodeId && r.targetSystemId !== nodeId);
      }
      return starmap;
    });
    selectedSystemForLink = null; // Deselect after deletion
    // If the deleted system was being viewed, go back to starmap - the way every other exit does.
    // Setting `currentSystemId` alone left the id in `$page.state`, to come back at the store's next
    // emission and (UI-L10) to be written down as the system to re-open.
    if ($page.state.systemId) exitToStarmap();
    else { currentSystemId = null; systemStore.set(null); }
  }

  function handleRenameNode(event: CustomEvent<{nodeId: string, newName: string}>) {
    if (!$systemStore) return;
    const { nodeId, newName } = event.detail;
    systemStore.set(renameNode($systemStore, nodeId, newName));
  }

  function handleClearStarmap() {
    if (confirm('Clear the current starmap and start a new one?\n\nDownload it first if you want to keep a copy.')) {
      starmapStore.set(null);
      showNewStarmapModal = true;
    }
  }

  // File > New Starmap. Guard the destructive replace: only confirm when there's actually a
  // populated starmap to lose (first run / empty map opens straight to the modal).
  function handleRequestNewStarmap() {
    const current = get(starmapStore);
    const hasContent = !!current && Array.isArray(current.systems) && current.systems.length > 0;
    if (hasContent && !confirm('Start a new starmap?\n\nThis clears the current one. Download it first if you want to keep a copy.')) return;
    showNewStarmapModal = true;
  }

  // Re-run the PoI "reasons to visit" tagger across every system after the pack editor closes, so
  // rule/category/pack edits take effect immediately rather than waiting for the next body edit.
  function reprocessAllReasons() {
    starmapStore.update((map) => {
      if (!map) return map;
      for (const node of map.systems) if (node?.system) annotateReasonsToVisit(node.system);
      return { ...map };
    });
    const open = get(systemStore);
    if (open) { annotateReasonsToVisit(open); systemStore.set({ ...open }); }
  }

  // TAGS LEFT BEHIND BY A VANISHED RULE - counted only while the category editor is open, which is
  // where a GM deletes or renames the category that strands them. The rules pass never clears these
  // by itself (it cannot tell a deleted category from one belonging to whoever made the map), so
  // the removal is the GM's explicit act, here.
  $: strandedRuleTagCount = showTagEditor
    ? countStrandedRuleTags([...($starmapStore?.systems ?? []).map((n) => n?.system), $systemStore], $poiPacks)
    : { tags: 0, bodies: 0 };
  function cleanStrandedRuleTags() {
    const n = strandedRuleTagCount;
    if (!n.tags) return;
    if (!confirm(`Remove ${n.tags} tag${n.tags === 1 ? '' : 's'} from ${n.bodies} ${n.bodies === 1 ? 'body' : 'bodies'}?\n\nOnly tags seeded by rules that are no longer here are removed. Tags you added by hand, physics tags and tags from your current rules are not touched.`)) return;
    starmapStore.update((map) => {
      if (!map) return map;
      for (const node of map.systems) if (node?.system) removeStrandedRuleTags(node.system);
      return { ...map };
    });
    const open = get(systemStore);
    if (open) { removeStrandedRuleTags(open); systemStore.set({ ...open }); }
  }

  // G42 phase 3: the rail's Save Starmap now goes through the save screen, which states in plain
  // words that this file is the WHOLE campaign - the counterpart to the system save saying it is
  // not. The BASE-MAP BACKUP path deliberately keeps calling handleDownloadStarmap directly: it is
  // already inside a modal that marks "Saved ✓" the moment it fires, and stacking a second modal
  // on it would break that flow.
  let showStarmapSaveModal = false;

  // R-12: THE MOMENT A GM WRITES A FILE, the campaign's revision advances - and it advances on the
  // LIVE campaign, not on the way out, so the file and the autosave can never disagree about which
  // revision this is. Exporting a bumped copy while the store kept the old number would write the
  // same revision twice and quietly undo the whole point.
  //
  // WHO DOES NOT CALL THIS, and both are deliberate: `downloadStoredStarmap` (the safe-mode escape
  // hatch) writes out the STORED campaign unchanged - it is a dump of existing work, not new work,
  // and claiming a newer revision for it would be a lie. And a single-system save has no revision
  // at all: a system is a slice of a campaign rather than a separately versioned document, and
  // there is nowhere for its own counter to live that survives a reload.
  function advanceRevision(map: StarmapType): StarmapType {
    return { ...map, revision: nextRevision(map) };
  }

  // The red-zone crash file. DELIBERATELY LEANER THAN A NORMAL SAVE: no model binaries and no zip.
  // handleDownloadStarmap base64-embeds every model, and at 3 GB of heap that allocation could
  // itself be the push over the cliff — a crash save must never cause the crash it is recording.
  // Models are content-addressed and reloadable; the campaign STATE is what dies with the tab.
  // The IDB autosave is enqueued first because it is cheapest and survives tab death on its own.
  function writeCrashSave(usedMB: number) {
    const map = $starmapStore;
    if (!map) return;
    try {
      // The bump is persisted straight to storage rather than through the store: setting
      // `starmapStore` here would fire the write-back and broadcast rebuild that P3 exists to
      // avoid, and a crash save must never cause the crash it is recording.
      const advanced = advanceRevision(map);
      enqueueStarmapPersist(advanced);
      const lean = stripStarmapForExport(advanced, selectedRulepack ?? undefined);
      // R-01: a crash file is ALWAYS plain JSON (no zip, by design above), so it is the one save
      // that could never pick up the stamp from the bundle path. It gets it here like any other.
      const exportObj = stampForSave({ ...lean, ...registriesForStarmap() }, { exportMode: 'gm' });
      // R-01: a crash file is ALWAYS plain JSON (no zip, by design above), so it is the one save
      // that could never pick up the stamp from the bundle path. Unindented: see plainSaveJson.
      const blob = new Blob([plainSaveJson(exportObj, { pretty: false })], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(map.name || 'starmap').replace(/\s/g, '_')}-CRASH-${(usedMB / 1024).toFixed(1)}GB.json`;
      a.click();
      URL.revokeObjectURL(url);
      remoteNotice = `Memory is in the red zone — a crash-recovery save of the campaign has been downloaded.`;
      if (remoteNoticeTimer) clearTimeout(remoteNoticeTimer);
      remoteNoticeTimer = setTimeout(() => (remoteNotice = null), 8000);
    } catch (e) {
      console.warn('[memory] crash save failed', e);
    }
  }

  async function handleDownloadStarmap() {
    if (!$starmapStore) return;

    // R-12: advance the revision on the live campaign FIRST. The reactive autosave above persists
    // it, so a reload continues from the number the file just claimed.
    const advanced = advanceRevision($starmapStore);
    starmapStore.set(advanced);
    // Strip derived physics from a CLONE before writing — the load path re-derives everything, so the
    // file needs only authored inputs. Keeps saved files small and free of stale baked-in data.
    const lean = stripStarmapForExport(advanced, selectedRulepack ?? undefined);
    // G3: embed construct model binaries (base64 by hash) so the file is self-contained — a
    // ModelRef without its binary would land on another machine as the icon-glyph fallback.
    const models = await collectModelsForExport(lean).catch(() => undefined);
    // Embed the user's PoI packs + reasons config so they travel inside the .json starmap file.
    // M1: stamp the build that wrote the file. See lib/map/provenance.ts for why explicit saves only.
    // R-10: the campaign save has only ever written the full GM file - there is no Player radio on
    // this modal - so the label says so rather than leaning on the default.
    const exportObj = stampForSave({ ...lean, ...registriesForStarmap(), ...(models ? { models } : {}) }, { exportMode: 'gm' });
    // A campaign carrying assets saves as a BUNDLE: a zip holding a small, readable starmap.json
    // beside the models and pictures as real files. One with no assets stays a plain .json, which
    // is the file GMs hand-edit and diff. Both load; the loader sniffs, it does not trust names.
    const base = `${$starmapStore.name.replace(/\s/g, '_') || 'starmap'}-Starmap`;
    const bundle = await packBundle('starmap', exportObj, { models });
    // R-01: the plain-JSON branch stamps through the SAME function the zip path uses. An asset-free
    // campaign is not a lesser save, and it is exactly what a JSON-only consumer would be reading.
    const blob = bundle
      ? new Blob([bundle], { type: 'application/zip' })
      : new Blob([plainSaveJson(exportObj)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = base + (bundle ? BUNDLE_EXT : '.json');
    a.click();
    URL.revokeObjectURL(url);
  }

  /** The welcome screen's plain file route. It stays a file picker: the owner took the sharing
   *  route OFF that screen, so putting it back behind this button would undo the change. */
  function handleUploadStarmap() {
    fileInput.click();
  }

  // WHERE FROM? - the rail's Load Starmap, 2026-09-06. Browse the library, pick a file, or paste a
  // link somebody sent. Three ways in, asked at the moment a GM has decided they want to open
  // something, rather than on the first screen they ever see.
  let showLoadStarmapSource = false;

  // G42: a system save dropped on Load Starmap - the sister-file modal names it and guides.
  let sisterSystemFileName: string | null = null;

  // G42: the ONE pipeline that turns a classified campaign document into the open campaign. Both
  // doors call it - Load Starmap directly, and the system view's sister-file offer (a starmap
  // dropped on Load System). Returns true only when the campaign actually loaded; validation
  // failures speak for themselves here and leave the current campaign untouched.
  async function openStarmapPayload(data: any, bundledModels: Record<string, { b64: string; meta: Record<string, unknown> }> | null): Promise<boolean> {
    // Bring in any PoI packs / reasons config the starmap carries, BEFORE re-deriving systems,
    // so the embedded rules drive the re-tag below. These live app-wide once merged.
    mergeStarmapPacks(data.poiPacks);
    applyStarmapReasonsConfig(data.reasonsConfig);
    mergeStarmapCoIs(data.coiCategories);
    // G3: put embedded model binaries into the local hash store (each verified against its own
    // hash) so every ModelRef in the file has its model the moment the map opens.
    await importEmbeddedModels(bundledModels ?? data.models).catch(() => 0);

    const sanitized = sanitizeStarmapForRuntime(data as StarmapType);
    delete (sanitized as any).poiPacks;
    delete (sanitized as any).reasonsConfig;
    delete (sanitized as any).coiCategories;
    delete (sanitized as any).models;

    // One-way import fix-up: strip baked-in derived data / legacy tags from every embedded
    // system so the new engine re-derives cleanly (v1 starmaps otherwise carry stale physics).
    if (selectedRulepack && Array.isArray(sanitized.systems)) {
      // 3.1.1: against the rules THIS FILE carries, not the shipped pack alone (`campaignRulePack`).
      const pack = campaignRulePack(selectedRulepack, sanitized);
      for (const node of sanitized.systems) {
        if (node?.system?.nodes) {
          try { node.system = systemProcessor.process(fixUpImportedSystem(node.system, pack), pack); }
          catch (e) { console.warn('Fix-up failed for system', node.name, e); }
        }
      }
    }

    // A107: two systems sharing an id (the two bundled Sols, placed by the wizard with their stable id
    // verbatim) used to fail the validation below and lose the GM the WHOLE campaign. Repair it here
    // instead - the second keeps its bodies and gains a suffix - and say so; the next save writes it.
    if (Array.isArray(sanitized.systems)) {
      const fixed = dedupeSystemIds(sanitized.systems);
      if (fixed.renamed.length) {
        sanitized.systems = fixed.systems;
        clipNotice = fixed.renamed.map((r) => `Two systems shared the id "${r.from}" - ${r.name} is now "${r.to}".`).join(' ') + ' Both are kept; save to make it permanent.';
        if (clipNoticeTimer) clearTimeout(clipNoticeTimer);
        clipNoticeTimer = setTimeout(() => (clipNotice = null), 15000);
      }
    }

    const errors = validateStarmap(sanitized);
    if (errors.length > 0) {
        alert('Starmap Validation Failed:\n\n' + errors.slice(0, 10).join('\n') + (errors.length > 10 ? `\n...and ${errors.length - 10} more errors.` : ''));
        console.error('Validation Errors:', errors);
        return false;
    }

    starmapStore.set(sanitized);
    showNewStarmapModal = false;
    return true;
  }

  // G42 phase 2: the system view classified a dropped file as a whole campaign and the GM took
  // the offer. Same pipeline as Load Starmap, then land on the new campaign's map - staying
  // inside a system view that the new campaign does not contain would be a lie.
  async function handleOpenStarmapFromSystemView(event: CustomEvent<{ doc: any; models: Record<string, { b64: string; meta: Record<string, unknown> }> | null }>) {
    try {
      if (await openStarmapPayload(event.detail.doc, event.detail.models)) exitToStarmap();
    } catch (e) {
      alert(`The file loaded but could not be opened: ${(e as Error)?.message ?? e}`);
      console.error(e);
    }
  }

  function handleFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        // G42: classify FIRST — bundle kind from the zip, JSON kind from shape (classify.ts) — so a
        // file dropped on the wrong loader is named as its sister type in plain words instead of
        // dying in validateStarmap with "Missing..." lines. Classification decides which validator
        // speaks; a real starmap still goes through the full validateStarmap below, unchanged.
        const raw = new Uint8Array(reader.result as ArrayBuffer);
        const classified = classifySaveFile(raw);
        if (classified.kind === 'system') {
          sisterSystemFileName = file.name;
          return;
        }
        if (classified.kind === 'unknown') {
          alert('This file is not a Star System Explorer save.\n\n' + (classified.problem ?? ''));
          return;
        }
        await openStarmapPayload(classified.doc, classified.models ?? null);
      } catch (e) {
        // Say what actually failed - this catch wraps the whole open pipeline, and for two weeks
        // it blamed the file for a reader bug of ours. (Unreadable files never reach here now:
        // classifySaveFile answers 'unknown' for them and the guard above already spoke.)
        alert(`The file loaded but could not be opened: ${(e as Error)?.message ?? e}`);
        console.error(e);
      }
    };

    // BYTES, not text: the onload above sniffs a zip magic number and feeds a Uint8Array. This
    // line still said readAsText after the bundle rework (e39f468e), and new Uint8Array(<string>)
    // coerces to an EMPTY array - so every file, JSON or bundle, failed as 'Error parsing JSON'.
    reader.readAsArrayBuffer(file);
    // Clear the picker so cancelling a sister-file modal and choosing the SAME file again re-fires.
    input.value = '';
  }


  function handleSaveSettings(event: CustomEvent<{ starmap: Partial<StarmapType>; unitMode?: UnitChangeMode }>) {
    const { starmap: starmapSettings, unitMode } = event.detail;
    starmapStore.update(starmap => {
      if (starmap) {
        const merged = { ...starmap, ...starmapSettings };
        // A43. Changing the unit is a change of RULER, not of layout — positions stay in map units and a
        // distance is `mapUnits / pixelsPerUnit`, so both outcomes are reachable without rewriting a single
        // coordinate (the z/depth annotation included). WHICH outcome is the GM's call, asked at the moment
        // of change and carried here as `unitMode`; this code must not decide.
        //   convert — rescale the ruler: the map is right, express it the other way.
        //   relabel — leave the ruler: the numbers were right and the unit was wrong.
        // Until A43 this ALWAYS converted, which is precisely how a map mis-stamped as parsecs turned
        // Alpha Centauri's 4.37 into 14.33. Default stays 'convert' for any caller that does not ask.
        if (merged.scale && unitKind(campaignUnit(starmap)) && unitKind(merged.scale.unit)) {
          const rulerBefore = starmap.scale?.pixelsPerUnit ?? merged.scale.pixelsPerUnit;
          merged.scale = applyUnitChange(
            { ...merged.scale, unit: campaignUnit(starmap), pixelsPerUnit: rulerBefore },
            merged.scale.unit,
            unitMode ?? 'convert'
          );
          // G16: the map background's anchor is stored in UNITS, so it is one of the readings a
          // convert relabels. Nothing on the map moved, so the picture must not move either.
          merged.mapBackground = rescaleMapBackgroundForRuler(merged.mapBackground, rulerBefore, merged.scale.pixelsPerUnit);
        }
        // The two unit fields must never leave this function disagreeing (A43's second fault).
        Object.assign(merged, normaliseCampaignUnit(merged));
        if ((merged.mapMode ?? 'diagrammatic') === 'scaled') {
          return rebuildRouteDistancesFromGeometry(withStarmapDefaults(merged));
        }
        return withStarmapDefaults(merged);
      }
      return starmap;
    });
    showSettingsModal = false;
    reprocessAllReasons();   // apply any PoI category toggle changes across the map
  }

  function handleSaveLlmSettings() {
    showLlmSettingsModal = false;
  }


</script>

<svelte:head>
  <title>Star System Explorer</title>
</svelte:head>

<svelte:window on:paste={onWindowPaste} />

<main>


  <input type="file" bind:this={fileInput} on:change={handleFileSelected} style="display: none;" accept={FILE_ACCEPT.campaign} />

  <!-- B4: first in the list on purpose - every banner sits in the same place, and a real notice
       must cover this standing hint rather than the other way round. -->
  {#if emptyMapHint}
    <div class="mem-banner" role="status">
      <span>This map is empty. Right-click (or press and hold) anywhere on it and choose "Add System Here" to place your first star system.</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (emptyMapHintDismissed = true)}>×</button>
    </div>
  {/if}
  {#if remoteNotice}
    <div class="mem-banner" role="status">
      <span>{remoteNotice}</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (remoteNotice = null)}>×</button>
    </div>
  {/if}
  {#if clipNotice}
    <div class="mem-banner" role="status">
      <span>{clipNotice}</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (clipNotice = null)}>×</button>
    </div>
  {/if}
  <!-- R-18: a system from an "Add System to SSE" link, waiting for the GM to choose its spot. It
       stays until placed or cancelled, because the instruction is the only way to find the menu item. -->
  {#if pendingHubSystem}
    <div class="mem-banner" role="status">
      <span>
        {pendingHubSystem.name} from Explorers is ready to add.
        {#if $starmapStore && !showNewStarmapModal}Right-click (or press and hold) an empty spot on your map and choose "Add {pendingHubSystem.name} here".{:else}Start or load a campaign first, then right-click where it should go.{/if}
      </span>
      <button type="button" class="mem-banner-close" aria-label="Cancel adding it" title="Cancel adding it" on:click={() => (pendingHubSystem = null)}>×</button>
    </div>
  {/if}
  {#if createdWithNotice}
    <div class="mem-banner" role="status">
      <span>{createdWithNotice}</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (createdWithNotice = null)}>×</button>
    </div>
  {/if}
  {#if saveProblem}
    <div class="mem-banner critical" role="alert">
      <span>{saveProblem}</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (saveProblem = null)}>×</button>
    </div>
  {/if}
  {#if memBanner}
    <div class="mem-banner" class:critical={memBanner.critical} role="alert">
      <span>{memBanner.text}</span>
      <button type="button" class="mem-banner-close" aria-label="Dismiss" on:click={() => (memBanner = null)}>×</button>
    </div>
  {/if}

  {#if physicsProgress}
    <div class="physics-overlay" role="status" aria-live="polite">
      <div class="physics-card">
        <h2>Running the physics…</h2>
        <div class="physics-bar"><div class="physics-fill" style="width:{Math.round((physicsProgress.done / physicsProgress.total) * 100)}%"></div></div>
        <div class="physics-meta">
          <span>{physicsProgress.done} / {physicsProgress.total} systems</span>
          <span>{Math.round((physicsProgress.done / physicsProgress.total) * 100)}%</span>
        </div>
        <p class="physics-current">{physicsProgress.current}</p>
        <p class="physics-joke">{recalcCancelRequested ? 'Stopping after this system…' : physicsProgress.joke}</p>
        <button class="physics-stop" type="button" disabled={recalcCancelRequested} on:click={() => (recalcCancelRequested = true)}>Stop load</button>
      </div>
    </div>
  {/if}

  {#if diagnosticOffer}
    <div class="physics-overlay" role="alertdialog" aria-modal="true" aria-label="Load stopped">
      <div class="physics-card">
        <h2>Load stopped</h2>
        <p class="physics-guard-detail">{diagnosticOffer.detail}</p>
        <p class="physics-guard-detail">
          You can save a diagnostic file that shows where loading got to, what your device had to work
          with, and includes a copy of the map itself. It saves to this device — nothing is sent anywhere,
          and you choose whether to share it.
        </p>
        <div class="physics-guard-actions">
          <button type="button" class="physics-guard-btn primary" disabled={diagnosticBuilding} on:click={downloadDiagnosticBundle}>
            {diagnosticBuilding ? 'Building the file…' : (diagnosticDone ? 'Save it again' : 'Save a diagnostic file (.zip)')}
          </button>
          <button type="button" class="physics-guard-btn" on:click={() => { diagnosticOffer = null; diagnosticDone = false; }}>
            {diagnosticDone ? 'Done — carry on' : 'No thanks, carry on'}
          </button>
        </div>
        {#if diagnosticDone}
          <p class="physics-joke">Saved. <a href="https://github.com/FrunkQ/star-system-generator/issues/new/choose" target="_blank" rel="noopener noreferrer">Report the problem</a> with a note about what you were doing; reports are public, so attach the file only if you are happy to share the campaign — the
            file also works as a backup of your campaign, so keep a copy.</p>
        {:else}
          <p class="physics-joke">It contains your campaign, including GM notes. The file explains what is inside it.</p>
        {/if}
      </div>
    </div>
  {/if}

  {#if loadGuardPrompt}
    <div class="physics-overlay" role="alertdialog" aria-modal="true" aria-label="The last load did not finish">
      <div class="physics-card">
        <h2>The last load didn't finish</h2>
        <p class="physics-guard-detail">
          Loading stopped at: <strong>{loadGuardPrompt}</strong>.
          Your starmap is still saved in this browser — nothing has been lost.
        </p>
        <div class="physics-guard-actions">
          <button type="button" class="physics-guard-btn primary" on:click={async () => { loadGuardPrompt = null; await handleLoadStarmap(); }}>Try loading again</button>
          <button type="button" class="physics-guard-btn" on:click={startWithoutLoading}>Start without loading it</button>
          <button type="button" class="physics-guard-btn" on:click={downloadStoredStarmap}>Download a copy (.json)</button>
          <button type="button" class="physics-guard-btn" disabled={diagnosticBuilding} on:click={() => downloadDiagnosticBundle({
            reason: `the previous load never finished (safe mode; stopped at "${loadGuardPrompt}")`,
            stalledOn: null,
            starmap: null
          })}>{diagnosticBuilding ? 'Building the file…' : 'Save a diagnostic file (.zip)'}</button>
        </div>
        <p class="physics-joke">If it keeps stopping at the same place, send the diagnostic file to FrunkQ on the Discord.</p>
      </div>
    </div>
  {/if}

  <!-- R-05: a shared map arrived by link. Fetching, refusing, and the one question worth asking. -->
  {#if hubBusy}
    <div class="physics-overlay" role="status" aria-label="Fetching a shared map">
      <div class="physics-card">
        <h2>Fetching a shared map…</h2>
        <p class="physics-guard-detail">Getting it from the map library. Nothing in this browser has changed.</p>
      </div>
    </div>
  {/if}

  {#if hubProblem}
    <div class="physics-overlay" role="alertdialog" aria-modal="true" aria-label="That shared map could not be opened">
      <div class="physics-card">
        <h2>That shared map could not be opened</h2>
        <p class="physics-guard-detail">{hubProblem}</p>
        <p class="physics-guard-detail">Your own campaign has not been touched.</p>
        <div class="physics-guard-actions">
          <button type="button" class="physics-guard-btn primary" on:click={dismissHubProblem}>Carry on</button>
          <a class="physics-guard-btn" href={HUB.browseUrl} target="_blank" rel="noopener noreferrer">Open the map library</a>
        </div>
      </div>
    </div>
  {/if}

  <!-- WHERE FROM? The rail's Load Starmap. At the root because both rails raise it and the file
       input it drives lives here. -->
  {#if showLoadStarmapSource}
    <LoadSourceModal
      kind="campaign"
      on:file={() => { showLoadStarmapSource = false; handleUploadStarmap(); }}
      on:openHub={(e) => openHubBySlug(e.detail)}
      on:openFromExplorers={(e) => openHubFromList(e.detail)}
      on:close={() => (showLoadStarmapSource = false)} />
  {/if}

  <!-- R-14: the paste screen. Mounted here, at the root, because this is where the campaign, the
       open system and the rule pack all are - so there is ONE place that inserts a clip. -->
  {#if clipPasteText !== null && $starmapStore}
    <HubClipPasteModal
      initialText={clipPasteText}
      initialClip={clipPasteClip}
      starmap={$starmapStore}
      openSystemId={clipPasteFromMap ? clipPasteSystemId : (currentSystemId ?? null)}
      focusedBodyId={clipPasteFocus}
      on:paste={applyHubClip}
      on:close={closeClipPaste} />
  {/if}

  {#if hubOffer}
    <div class="physics-overlay" role="alertdialog" aria-modal="true" aria-label="Open a shared map">
      <div class="physics-card">
        <h2>Open "{hubOffer.name}"?</h2>
        <p class="physics-guard-detail">
          Somebody shared this campaign with you. <strong>This browser holds one campaign at a time</strong>,
          so opening it replaces the one you have open now.
        </p>
        <p class="physics-guard-detail">
          A copy of your current campaign is kept as a single step back, in Settings — but the only real
          backup is a file, so save yours first if you are not sure.
        </p>
        <div class="physics-guard-actions">
          <button type="button" class="physics-guard-btn" on:click={handleDownloadStarmap}>Save my campaign first</button>
          <button type="button" class="physics-guard-btn primary" on:click={() => hubOffer && openHubMap(hubOffer)}>Open the shared map</button>
          <button type="button" class="physics-guard-btn" on:click={declineHubMap}>Keep what I have</button>
        </div>
      </div>
    </div>
  {/if}

  {#if isLoading}
    <p>Loading rule pack...</p>
  {:else if error}
    <p style="color: red;">Error: {error}</p>
  {:else if showNewStarmapModal}
    <NewStarmapModal 
        rulepacks={rulePacks} 
        {hasSavedStarmap} 
        on:create={handleCreateStarmap} 
        on:load={handleLoadStarmap} 
        on:upload={handleUploadStarmap} 
        on:loadExampleStarmap={handleLoadExampleStarmap}
        on:openFromExplorers={(e) => openHubFromList(e.detail)}
        on:realSkyImport={() => (showRealSkyImportModal = true)}
    />
    {#if showRealSkyImportModal}
      <RealSkyImportModal rulePack={effectiveRulePack} on:import={handleRealSkyImport} on:close={() => (showRealSkyImportModal = false)} />
    {/if}
  {:else if $starmapStore && currentSystemId}
    <!-- SystemView owns its own AppShell (rail/strip/canvas/bar/detail/fab); forward app nav. -->
    {#if $systemStore && effectiveRulePack}
      <SystemView
        bind:this={systemViewComponent}
        on:pasteClip={(e) => pasteClipInto(e.detail)}
        system={$systemStore} rulePack={effectiveRulePack} shippedRulePack={selectedRulepack} {exampleSystems}
        on:notice={(e) => { clipNotice = e.detail; if (clipNoticeTimer) clearTimeout(clipNoticeTimer); clipNoticeTimer = setTimeout(() => (clipNotice = null), 9000); }}
        {broadcastSessionId}
        routesAttention={routesData.worstAttention}
        on:new={handleRequestNewStarmap}
        on:open={() => (showLoadStarmapSource = true)}
        on:save={() => (showStarmapSaveModal = true)}
        on:settings={() => { settingsReturnSection = null; showSettingsModal = true; }}
        on:llmsettings={() => { settingsReturnSection = null; showLlmSettingsModal = true; }}
        on:allbodies={() => showAllBodies = true}
        on:findtag={() => showTagFinder = true}
        on:allships={() => showAllShips = true}
        on:routes={() => showRoutes = true}
        on:about={() => showAbout = true}
        on:whatsnew={() => (showWelcome = true)}
        on:help={() => showHelpMenu = true}
        on:playerviews={() => showPlayerPresets = true}
        on:interstellar={(e) => { interstellarShipId = e.detail?.shipId || ''; showInterstellarModal = true; }}
        on:back={handleBackToStarmap}
        on:deletesystem={handleDeleteSystem}
        on:renameNode={handleRenameNode}
        on:openstarmap={handleOpenStarmapFromSystemView}
      />
    {/if}
  {:else if $starmapStore}
    <!-- Starmap owns its own AppShell now; forward its rail's app-nav. -->
    <Starmap
      bind:this={starmapComponent}
      starmap={$starmapStore}
      rulePack={selectedRulepack}
      routesAttention={routesData.worstAttention}
      on:new={handleRequestNewStarmap}
      on:playerviews={() => showPlayerPresets = true}
      on:report={() => showReportConfigModal = true}
      on:systemclick={handleSystemClick}
      on:focusconstruct={(e) => enterSystemAndFocus(e.detail.systemId, e.detail.id)}
      on:openship={(e) => shipPanelJourneyId = e.detail.journeyId}
      on:systemzoom={handleSystemZoom}
      on:addsystemat={handleAddSystemAt}
      on:pasteintosystem={(e) => pasteIntoSystemFromMap(e.detail)}
      on:pasteasnewsystem={(e) => pasteClipAsNewSystem(e.detail)}
      pendingSystemName={pendingHubSystem?.name ?? null}
      on:placependingsystem={(e) => placePendingHubSystem(e.detail)}
      on:selectsystemforlink={handleSelectSystemForLink}
      on:editroute={handleEditRoute}
      on:deletesystem={handleDeleteSystem}
      on:renamesystem={handleRenameSystem}
      on:download={() => (showStarmapSaveModal = true)}
      on:upload={() => (showLoadStarmapSource = true)}
      on:clear={handleClearStarmap}
      on:settings={() => { settingsReturnSection = null; showSettingsModal = true; }}
      on:llmsettings={() => { settingsReturnSection = null; showLlmSettingsModal = true; }}
      on:allbodies={() => showAllBodies = true}
      on:findtag={() => showTagFinder = true}
      on:allships={() => showAllShips = true}
      on:routes={() => showRoutes = true}
      on:about={() => showAbout = true}
      on:whatsnew={() => (showWelcome = true)}
      on:help={() => showHelpMenu = true}
      on:updatestarmap={(e) => starmapStore.set(e.detail)}
      {selectedSystemForLink}
    />

  {/if}

  {#if showRouteEditorModal && routeToEdit && $starmapStore}
    <RouteEditorModal bind:showModal={showRouteEditorModal} route={routeToEdit} starmap={$starmapStore} on:save={handleSaveRoute} on:rescale={handleRescaleRoute} on:delete={handleDeleteRoute} />
  {/if}

  {#if showGenerationWizard && selectedRulepack}
    <GenerationWizard rulePack={selectedRulepack} {exampleSystems}
      on:generate={placeGeneratedSystem} on:close={() => { showGenerationWizard = false; pendingWizardPosition = null; }} />
  {/if}

  <!-- G16: align mode. Settings is closed while this is up, so the GM can see the map they are
       judging; Done hands them back to it at the Map section. -->
  {#if aligningBackground && $starmapStore}
    <MapBackgroundAlignBar starmap={$starmapStore}
      on:change={(e) => starmapStore.update((s) => (s ? { ...s, mapBackground: e.detail } : s))}
      on:done={endBackgroundAlign}
      on:cancel={endBackgroundAlign} />
  {/if}

  {#if showSettingsModal && $starmapStore}
    <SettingsModal
      bind:showModal={showSettingsModal}
      starmap={$starmapStore}
      initialSection={settingsReturnSection}
      preUpgradeName={preUpgradeSnapshotName}
      on:restorepreupgrade={restorePreUpgradeStarmap}
      on:save={handleSaveSettings}
      on:alignbackground={(e) => startBackgroundAlign(e.detail.mapBackground)}
      on:close={() => reprocessAllReasons()}
      on:edittemporal={() => { settingsReturnSection = 'time'; showTemporalModal = true; }}
      on:editfuel={() => { settingsReturnSection = 'technology'; showFuelModal = true; }}
      on:editatmospheres={() => { settingsReturnSection = 'planets'; showAtmosphereModal = true; }}
      on:editliquids={() => { settingsReturnSection = 'planets'; showLiquidsModal = true; }}
      on:editbiospheres={() => { settingsReturnSection = 'planets'; showBiospheresModal = true; }}
      on:editsensors={() => { settingsReturnSection = 'technology'; showSensorsModal = true; }}
      on:edittags={() => { settingsReturnSection = 'tagging'; showTagEditor = true; }}
      on:llm={() => { settingsReturnSection = 'system'; showLlmSettingsModal = true; }}
      on:diagnostics={buildDiagnosticsOnDemand}
      on:about={() => showAbout = true}
      on:whatsnew={() => (showWelcome = true)}
    />
  {/if}
  {#if showTagEditor}
    <TagCategoryEditor existingTags={allTagKeys} stranded={strandedRuleTagCount} on:cleanstranded={cleanStrandedRuleTags} on:close={() => { showTagEditor = false; reprocessAllReasons(); if (settingsReturnSection) showSettingsModal = true; }} />
  {/if}

  {#if showLlmSettingsModal}
    <LlmSettingsModal bind:showModal={showLlmSettingsModal} on:save={handleSaveLlmSettings} on:close={() => { showLlmSettingsModal = false; returnToSettings(); }} />
  {/if}

  {#if showFuelModal && $starmapStore && selectedRulepack}
    <EditFuelAndDrivesModal showModal={showFuelModal} rulePack={selectedRulepack} starmap={$starmapStore} on:save={(e) => applyStarmapOverrides(e.detail)} on:close={() => { showFuelModal = false; returnToSettings(); }} />
  {/if}
  {#if showAtmosphereModal && $starmapStore && selectedRulepack}
    <EditAtmospheresModal showModal={showAtmosphereModal} rulePack={selectedRulepack} effectivePack={effectiveRulePack ?? selectedRulepack} starmap={$starmapStore} on:save={(e) => applyStarmapOverrides(e.detail)} on:close={() => { showAtmosphereModal = false; returnToSettings(); }} />
  {/if}
  {#if showBiospheresModal && $starmapStore && selectedRulepack}
    <EditBiospheresModal showModal={showBiospheresModal} rulePack={selectedRulepack} starmap={$starmapStore} on:save={(e) => applyStarmapOverrides(e.detail)} on:close={() => { showBiospheresModal = false; returnToSettings(); }} />
  {/if}
  {#if showLiquidsModal && $starmapStore && selectedRulepack}
    <EditLiquidsModal showModal={showLiquidsModal} rulePack={selectedRulepack} starmap={$starmapStore} on:save={(e) => applyStarmapOverrides(e.detail)} on:close={() => { showLiquidsModal = false; returnToSettings(); }} />
  {/if}
  {#if showSensorsModal && $starmapStore && selectedRulepack}
    <EditSensorsModal showModal={showSensorsModal} rulePack={selectedRulepack} starmap={$starmapStore} on:save={(e) => applyStarmapOverrides(e.detail)} on:close={() => { showSensorsModal = false; returnToSettings(); }} />
  {/if}
  {#if showTemporalModal && $starmapStore}
    <EditTemporalModal showModal={showTemporalModal} starmap={$starmapStore} on:save={(e) => starmapStore.update((s) => s ? { ...s, temporal: e.detail.temporal } : s)} on:close={() => { showTemporalModal = false; returnToSettings(); }} />
  {/if}
  {#if showWelcome}
    <WelcomeModal on:close={dismissWelcome} on:help={() => { dismissWelcome(); showHelpMenu = true; }} />
  {/if}
  <!-- G42: a system save was dropped on Load Starmap. Top level so it also shows over the
       New Starmap modal's own "Upload a starmap file" path. Guide-only: whether this door may
       instead ADD the system to the campaign is an owner decision, deliberately not built. -->
  {#if sisterSystemFileName !== null}
    <SisterFileModal fileKind="system" context="starmap" fileName={sisterSystemFileName}
      on:close={() => (sisterSystemFileName = null)} />
  {/if}
  <!-- G42: the campaign save says, on screen, that this file is EVERYTHING. No GM/Player choice is
       offered because this path has only ever written the full GM file. -->
  {#if showStarmapSaveModal && $starmapStore}
    <SaveSystemModal scope="starmap" subjectName={$starmapStore.name} showOptions={false}
      on:save={handleDownloadStarmap} on:close={() => (showStarmapSaveModal = false)} />
  {/if}
  {#if showHelpMenu}
    <HelpMenuModal on:close={() => showHelpMenu = false} />
  {/if}
  <!-- WS8: only ever shown for a campaign that descends from an OLDER edition of a bundled map. Held back
       until the welcome screen is out of the way, so a first-run user is not hit with both at once. -->
  {#if baseMapOffer && $starmapStore && !showWelcome}
    <BaseMapUpgradeModal
      campaign={$starmapStore}
      offer={baseMapOffer}
      on:backup={handleDownloadStarmap}
      on:accept={(e) => acceptBaseMapUpgrade(e.detail)}
      on:dismiss={() => { if ($starmapStore) { dismissUpgrade($starmapStore.id); recordBaseMapAnswer('never'); } baseMapOffer = null; }}
      on:later={() => { recordBaseMapAnswer('later'); baseMapOffer = null; }}
      on:close={() => (baseMapOffer = null)}
    />
  {/if}
  <!-- G72: shown ONCE per campaign from KEEP_A_COPY_FROM, behind the base-map offer and the welcome screen so
       nobody meets two modals at once. Both answers stamp the campaign; there is no third way out. -->
  {#if keepACopyDue && $starmapStore && !baseMapOffer && !showWelcome}
    <KeepACopyModal
      on:download={async () => { await handleDownloadStarmap(); starmapStore.update((m) => (m ? recordKeptCopy(m) : m)); }}
      on:kept={() => starmapStore.update((m) => (m ? recordKeptCopy(m) : m))}
    />
  {/if}
  {#if showAbout}
    <AboutModal rulePack={$systemStore ? effectiveRulePack : null} on:close={() => showAbout = false} />
  {/if}

  {#if showReportConfigModal}
    <ReportConfigModal on:generate={handleStarmapReport} on:close={() => showReportConfigModal = false} />
  {/if}

  {#if showPlayerPresets}
    <PlayerViewModal sessionId={broadcastSessionId} on:close={() => showPlayerPresets = false} />
  {/if}

  {#if showInterstellarModal && $starmapStore}
    <InterstellarTransitModal starmap={$starmapStore} rulePack={effectiveRulePack || selectedRulepack} initialShipId={interstellarShipId} on:startjourney={handleStartJourney} on:close={() => showInterstellarModal = false} />
  {/if}

  {#if showAllBodies}
    <div class="allbodies-overlay" role="presentation" on:click={() => (showAllBodies = false)} use:foreground>
      <div class="allbodies-card" role="dialog" aria-label="Find a body" on:click|stopPropagation>
        <header class="allbodies-head">
          <span>All bodies &amp; constructs</span>
          <button class="allbodies-close" aria-label="Close" on:click={() => (showAllBodies = false)}>×</button>
        </header>
        <BodyPicker
          inline
          startOpen
          nodes={allBodies}
          focusedId={null}
          placeholder="Search every system…"
          emptyLabel="All bodies"
          contextOf={allBodiesContext}
          on:select={handleAllBodiesSelect}
        />
      </div>
    </div>
  {/if}

  {#if shipPanel}
    <ShipPanel
      construct={shipPanel.construct}
      system={shipPanel.system}
      hostBody={shipPanel.host}
      rulePack={effectiveRulePack || selectedRulepack}
      shippedRulePack={selectedRulepack}
      status={shipPanel.status}
      frac={shipPanel.frac}
      fromName={shipPanel.fromName}
      toName={shipPanel.toName}
      on:resolve={(e) => handleShipResolve(shipPanel.journey.id, e.detail.outcome, e.detail.coast)}
      on:resume={() => handleShipResume(shipPanel.journey.id)}
      on:newtransit={() => { interstellarShipId = shipPanel.construct.id; showInterstellarModal = true; shipPanelJourneyId = null; }}
      on:update={(e) => handleShipConstructUpdate(e.detail)}
      on:refuel={() => handleShipRefuel(shipPanel.construct.id)}
      on:close={() => (shipPanelJourneyId = null)}
    />
  {/if}

  {#if showTagFinder}
    <div class="allbodies-overlay" role="presentation" on:click={() => (showTagFinder = false)} use:foreground>
      <div class="allbodies-card" role="dialog" aria-label="Find by tag" on:click|stopPropagation>
        <header class="allbodies-head">
          <span>Find by tag</span>
          <button class="allbodies-close" aria-label="Close" on:click={() => (showTagFinder = false)}>×</button>
        </header>
        <TagFinder
          nodes={tagFinderNodes}
          currentSystemId={currentSystemId}
          systems={tagFinderSystems}
          distanceOf={tagFinderDistance}
          distanceUnit={$starmapStore?.distanceUnit ?? 'ly'}
          contextOf={allBodiesContext}
          on:select={handleTagFinderSelect}
        />
      </div>
    </div>
  {/if}

  {#if showRoutes}
    <div class="allbodies-overlay" role="presentation" on:click={() => (showRoutes = false)} use:foreground>
      <div class="allbodies-card" role="dialog" aria-label="Routes and journeys" on:click|stopPropagation>
        <header class="allbodies-head">
          <span>Routes &amp; journeys</span>
          <button class="allbodies-close" aria-label="Close" on:click={() => (showRoutes = false)}>×</button>
        </header>
        <div class="routes-body">
          <h4>In-system journeys ({routesData.journeys.length})</h4>
          {#if routesData.journeys.length === 0}
            <p class="routes-empty">No active or planned journeys.</p>
          {:else}
            {#each routesData.journeys as j (j.id)}
              <button class="route-row" on:click={() => { showRoutes = false; enterSystemAndFocus(j.systemId, j.constructId); }}>
                <span class="route-status {j.status}">{j.status}</span>
                <span class="route-col">
                  <span class="route-main"><strong>{j.constructName}</strong> · {j.origin} → {j.target}{j.legs > 1 ? ` (${j.legs} legs)` : ''}</span>
                  <span class="route-when">{j.when} · {j.systemName}</span>
                </span>
              </button>
            {/each}
          {/if}
          <h4>Interstellar journeys ({routesData.interstellarJourneys.length})</h4>
          {#if routesData.interstellarJourneys.length === 0}
            <p class="routes-empty">No interstellar journeys.</p>
          {:else}
            {#each routesData.interstellarJourneys as j (j.id)}
              <div class="route-row interstellar">
                <span class="route-status {j.status}">{j.status}{j.status === 'active' ? ` ${j.pct}%` : ''}</span>
                <div class="route-pills">
                  <button class="pill ship" title="Open the ship" on:click={() => { showRoutes = false; if (currentSystemId) handleBackToStarmap(); shipPanelJourneyId = j.id; }}>{j.shipName}</button>
                  <button class="pill" title="Go to origin system" on:click={() => { showRoutes = false; enterSystemAndFocus(j.fromSystemId, null); }}>{j.from}</button>
                  <span class="arrow">→</span>
                  <button class="pill" title="Go to destination system" on:click={() => { showRoutes = false; enterSystemAndFocus(j.toSystemId, j.toBodyId); }}>{j.to}{j.toBodyName ? ` (${j.toBodyName})` : ''}</button>
                </div>
                <span class="route-when">{j.when}</span>
              </div>
            {/each}
          {/if}
          <h4>Charted interstellar links ({routesData.interstellar.length})</h4>
          {#if routesData.interstellar.length === 0}
            <p class="routes-empty">No interstellar routes.</p>
          {:else}
            {#each routesData.interstellar as r (r.id)}
              <div class="route-row static">
                <span class="route-main"><strong>{r.source}</strong> → <strong>{r.target}</strong>{#if r.name}<span class="route-name-tag">{r.name}</span>{/if}</span>
                <span class="route-sys">{r.distance} {r.unit}</span>
              </div>
            {/each}
          {/if}
          {#if routesData.stranded.length}
            <h4>Stranded ships ({routesData.stranded.length})</h4>
            {#each routesData.stranded as s (s.id)}
              <div class="route-row static">
                <span class="route-main">
                  {#if s.interstellar && s.journeyId}
                    <button class="pill ship" title="Open the ship" on:click={() => { showRoutes = false; if (currentSystemId) handleBackToStarmap(); shipPanelJourneyId = s.journeyId; }}>{s.constructName}</button>
                  {:else if !s.interstellar}
                    <button class="pill ship" title="Go to the ship" on:click={() => { showRoutes = false; enterSystemAndFocus(s.systemId, s.id); }}>{s.constructName}</button>
                  {:else}<strong>{s.constructName}</strong>{/if}
                  <span class="route-stranded"> · adrift, coasting</span>
                </span>
                <span class="route-sys">{s.where}{#if s.wasBound} · was bound {s.wasBound}{/if}</span>
              </div>
            {/each}
          {/if}
          {#if routesData.autopilotShips.length}
            <h4 class="ap-heading"><AutopilotShipIcon size={14} /> Under autopilot ({routesData.autopilotShips.length})</h4>
            {#each routesData.autopilotShips as a (a.id)}
              <div class="route-row static ap-ship">
                <span class="route-main">
                  <button class="pill ship" title="Go to the ship" on:click={() => { showRoutes = false; enterSystemAndFocus(a.systemId, a.id); }}>{a.constructName}</button>
                  {#if a.attention}<span class="route-attention {a.attention}" title={a.attentionLabel}>!</span>{/if}
                  <span class="route-autopilot"> · {a.summary}</span>
                </span>
                <span class="route-sys">{a.where}</span>
              </div>
              {#if a.journeys.length}
                <details class="ap-legs">
                  <summary>{a.journeys.length} planned {a.journeys.length === 1 ? 'leg' : 'legs'}</summary>
                  {#each a.journeys as j (j.id)}
                    <button class="route-row ap-leg" on:click={() => { showRoutes = false; enterSystemAndFocus(j.systemId, j.constructId); }}>
                      <span class="route-status {j.status}">{j.status}</span>
                      <span class="route-col">
                        <span class="route-main">{j.origin} → {j.target}{j.legs > 1 ? ` (${j.legs} legs)` : ''}</span>
                        <span class="route-when">{j.when}</span>
                      </span>
                    </button>
                  {/each}
                </details>
              {/if}
            {/each}
          {/if}
        </div>
      </div>
    </div>
  {/if}

  {#if showAllShips}
    <div class="allbodies-overlay" role="presentation" on:click={() => (showAllShips = false)} use:foreground>
      <div class="allbodies-card" role="dialog" aria-label="Find a construct" on:click|stopPropagation>
        <header class="allbodies-head">
          <span>Constructs</span>
          <button class="allbodies-close" aria-label="Close" on:click={() => (showAllShips = false)}>×</button>
        </header>
        <BodyPicker
          inline
          startOpen
          nodes={allShips}
          focusedId={null}
          placeholder="Search every system…"
          emptyLabel="All constructs"
          contextOf={allBodiesContext}
          on:select={(e) => { showAllShips = false; handleAllBodiesSelect(e); }}
        />
      </div>
    </div>
  {/if}
</main>

<style>
  main {
    font-family: sans-serif;
    /* padding removed: the AppShell fills the viewport (100vh); setup screens
       (loading / new-starmap modal / wizard) provide their own spacing. */
    padding: 0;
  }
  .physics-overlay {
    position: fixed;
    inset: 0;
    z-index: 4000;
    background: var(--bg-app, #0b0d12);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }
  .physics-card {
    width: min(440px, 100%);
    text-align: center;
    color: var(--text, #e8e8e8);
  }
  .physics-card h2 { margin: 0 0 18px; font-weight: 600; }
  .physics-bar {
    height: 10px;
    background: var(--bg-control, #1c1f27);
    border: 1px solid var(--border, #2a2d36);
    border-radius: 6px;
    overflow: hidden;
  }
  .physics-fill {
    height: 100%;
    background: var(--accent, #6aa0d8);
    transition: width 0.15s ease;
  }
  .physics-meta {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: var(--text-faint, #8a8f9a);
    margin-top: 8px;
  }
  .physics-joke { margin: 18px 0 0; color: var(--text-muted, #aab); font-style: italic; min-height: 1.4em; }
  /* The system being processed RIGHT NOW — if the load hangs, this name is the diagnosis, so it is
     styled to survive a phone screenshot. */
  .physics-current { margin: 10px 0 0; font-size: 0.85rem; color: var(--text, #e8e8e8); overflow-wrap: anywhere; }
  .physics-stop {
    margin-top: 20px;
    padding: 8px 18px;
    background: var(--bg-control, #1c1f27);
    border: 1px solid var(--border, #2a2d36);
    border-radius: 6px;
    color: var(--text, #e8e8e8);
    cursor: pointer;
  }
  .physics-stop:hover:not(:disabled) { border-color: var(--accent, #6aa0d8); }
  .physics-stop:disabled { opacity: 0.5; cursor: default; }
  .physics-guard-detail { margin: 0 0 18px; color: var(--text-muted, #aab); }
  .physics-guard-actions { display: flex; flex-direction: column; gap: 10px; }
  .physics-guard-btn {
    padding: 10px 18px;
    background: var(--bg-control, #1c1f27);
    border: 1px solid var(--border, #2a2d36);
    border-radius: 6px;
    color: var(--text, #e8e8e8);
    cursor: pointer;
  }
  .physics-guard-btn:hover { border-color: var(--accent, #6aa0d8); }
  .physics-guard-btn.primary { border-color: var(--accent, #6aa0d8); }
  .mem-banner {
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 5000; /* above the physics overlay: a memory warning must survive any screen */
    max-width: min(560px, calc(100vw - 24px));
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 10px 14px;
    background: var(--bg-control, #1c1f27);
    border: 1px solid #ffb061;
    border-radius: 8px;
    color: var(--text, #e8e8e8);
    font-size: 0.85rem;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.5);
  }
  .mem-banner.critical { border-color: #ff6a6a; }
  .mem-banner-close {
    flex: 0 0 auto;
    background: none;
    border: none;
    color: var(--text-muted, #aab);
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
    padding: 0 2px;
  }
  .mem-banner-close:hover { color: var(--text, #e8e8e8); }
  .allbodies-overlay {
    position: fixed;
    inset: 0;
    z-index: 1500;
    background: rgba(0, 0, 0, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .allbodies-card {
    display: flex;
    flex-direction: column;
    width: min(520px, 100%);
    height: min(70vh, 640px);
    background: var(--bg-panel, #14161c);
    border: 1px solid var(--border, #2a2d36);
    border-radius: 12px;
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6);
    padding: 12px;
    box-sizing: border-box;
  }
  .allbodies-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 4px 10px;
    font-weight: 600;
    color: var(--text, #e8e8e8);
  }
  /* Phones: use nearly the whole screen — vertical space is scarce. */
  @media (max-width: 640px) {
    .allbodies-overlay { padding: 6px; }
    .allbodies-card { width: 100%; height: 94vh; padding: 10px; }
    .allbodies-head { padding: 0 2px 8px; }
  }
  .allbodies-close {
    width: 32px;
    height: 32px;
    border: 1px solid var(--border, #2a2d36);
    border-radius: 8px;
    background: var(--bg-control, #1b1e26);
    color: var(--text, #e8e8e8);
    font-size: 1.2rem;
    line-height: 1;
    cursor: pointer;
  }
  .routes-body { overflow-y: auto; overflow-x: hidden; padding: 4px 2px; }
  .ap-heading { display: flex; align-items: center; gap: 7px; }
  .ap-ship { border-left: 2px solid var(--accent, #ff5a1f); }
  .ap-legs { margin: 0 0 0.5em 0.6em; }
  .ap-legs > summary { cursor: pointer; color: var(--text-muted); font-size: 0.82em; padding: 0.2em 0; list-style-position: inside; user-select: none; }
  .ap-legs > summary:hover { color: var(--text); }
  .ap-legs .ap-leg { margin: 0.2em 0 0 0.4em; border-left: 2px solid #2f5d76; opacity: 0.92; }
  .routes-body .route-row { box-sizing: border-box; max-width: 100%; }
  .routes-body h4 {
    margin: 12px 0 6px;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-faint, #8a8f9a);
  }
  .routes-body h4:first-child { margin-top: 0; }
  .routes-empty { color: var(--text-faint, #8a8f9a); margin: 4px 0 8px; font-size: 0.9rem; }
  .route-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    text-align: left;
    padding: 9px 10px;
    margin-bottom: 4px;
    border: 1px solid var(--border, #2a2d36);
    border-radius: 8px;
    background: var(--bg-control, #1b1e26);
    color: var(--text, #e8e8e8);
    cursor: pointer;
  }
  .route-row.static { cursor: default; }
  .route-row:not(.static):hover { background: var(--bg-control-hover, #232733); }
  .route-status {
    flex: 0 0 auto;
    font-size: 0.7rem;
    text-transform: uppercase;
    padding: 2px 6px;
    border-radius: 999px;
  }
  .route-status.active { background: color-mix(in srgb, var(--accent, #ff5a1f) 30%, transparent); color: var(--accent, #ff5a1f); }
  .route-status.scheduled { background: var(--bg-panel, #14161c); color: var(--text-muted, #cfcfcf); }
  .route-status.completed { background: color-mix(in srgb, #4fa86a 26%, transparent); color: #6fcf8f; }
  .route-main { flex: 1 1 auto; min-width: 0; font-size: 0.9rem; }
  .route-name-tag { margin-left: 8px; color: #8fd6ff; font-size: 0.78rem; font-style: italic; }
  .route-sys { flex: 0 0 auto; color: var(--text-faint, #8a8f9a); font-size: 0.8rem; }
  .route-col { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1 1 auto; }
  .route-when { font-size: 0.74rem; color: var(--text-faint, #8a8f9a); flex-basis: 100%; }
  .route-stranded { color: #e8a857; font-size: 0.82em; }
  .route-autopilot { color: #6aa0d8; font-size: 0.82em; }
  .route-attention { color: #fff; background: #cc5555; border-radius: 50%; font-weight: 700; font-size: 0.72em; padding: 0 5px; margin-left: 4px; }
  .route-attention.stuck { background: #cc5555; }
  .route-attention.intervention { background: #d8922f; }
  .route-attention.done { background: #4a9e5c; }
  /* Interstellar journey rows: source / destination / ship are individually clickable pills. */
  .route-row.interstellar { cursor: default; flex-wrap: wrap; }
  .route-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0; }
  .route-pills .pill {
    border: 1px solid var(--border, #2a2d36); border-radius: 6px; padding: 3px 9px;
    background: var(--bg-panel, #14161c); color: var(--text, #e8e8e8); cursor: pointer; font-size: 0.85rem;
  }
  .route-pills .pill:hover { border-color: var(--accent, #ff5a1f); }
  .route-pills .pill.ship { font-weight: 600; }
  .route-pills .arrow { color: var(--text-faint, #8a8f9a); }
  footer {
      margin-top: 2em;
      padding-top: 1em;
      border-top: 1px solid #333;
      color: #999;
      font-size: 0.9em;
  }

  .starmap-footer {
    margin-top: 2em; /* Ensure it's below other content */
    background-color: rgba(0, 0, 0, 0.7);
    color: #ccc; /* Slightly lighter for readability */
    padding: 10px 20px;
    font-size: 0.8em; /* Increased font size */
    text-align: center;
    z-index: 100;
    /* No fixed or absolute positioning here */
  }
  .starmap-footer a {
    color: #88ccff;
    text-decoration: none;
    pointer-events: auto; /* Re-enable clicks on links */
  }
</style>
