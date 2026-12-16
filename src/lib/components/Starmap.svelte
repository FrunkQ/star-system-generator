<script lang="ts">
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';
  import { playerConnections } from '$lib/playerConnections';
  import { uniqueSystemId } from '$lib/starmap/systemIds';
  import { constructIconPath, constructIconShape } from '$lib/constructs/constructIcon';
  import { gestures } from '$lib/input/gestures';
  // G26/C17: the glyph is a SCREEN quantity — its size, its members' spread and its band scale come
  // from the shared glyph law, and WHAT it draws (band, activity, jets, shedding) from the shared
  // systemVisualStars — one reader for this map and the 3D starmap, so they cannot disagree.
  import { systemVisualStars, starmapViewBearing } from '$lib/starmap/systemStars';
  import { occlusionRingArcs, ringArcPath, OCCLUSION_RING } from '$lib/starmap/starGlyphLaw';
  import { clusterLayout, clusterHalfExtent, type GlyphMember } from '$lib/starmap/starGlyphLaw';
  import AppShell from './AppShell.svelte';
  import RailNav from './RailNav.svelte';
  import BodyPicker from './BodyPicker.svelte';
  import FullscreenButton from './FullscreenButton.svelte';
  import type { Starmap, System, RulePack, Barycenter } from '$lib/types';
  import { constructDisplayPlacement, flybyTurn, interstellarConstructIds } from '$lib/transit/interstellar';
  import StarmapInfoPanel from './StarmapInfoPanel.svelte';
  // A82: the hover summary. ONE builder for the counts, ONE component for the card.
  import StarSummaryCard from '$lib/starmap/StarSummaryCard.svelte';
  import SizeComparisonView from './SizeComparisonView.svelte';
  import { itemsForStarmap } from '$lib/comparison/items';
  import { systemSummary, type SystemSummary } from '$lib/starmap/systemSummary';
  import BottomSheet from './BottomSheet.svelte';
  import TimeDisplayOverlay from './TimeDisplayOverlay.svelte';
  import { railCollapsed } from '$lib/railStore';
  import Grid from './Grid.svelte';
  import { starmapUiStore } from '$lib/starmapUiStore';
  import type { SnapGridType } from '$lib/map/mapOverlay';
  import { systemSeparation, zCounts } from '$lib/map/systemDistance';
  import ImportTravellerModal from './ImportTravellerModal.svelte';
  import RealSkyImportModal from './RealSkyImportModal.svelte';
  import { completeImportedStars } from '$lib/import/realsky/stardefaults';
  import { fillOutImported } from '$lib/import/realsky/fillout';
  import { systemProcessor } from '$lib/core/SystemProcessor';
  import { fixUpImportedSystem } from '$lib/system/importFixup';
  import AddTravellerSystemModal from './AddTravellerSystemModal.svelte';
  import StarmapScaleBar from './StarmapScaleBar.svelte';
  import SystemPlacementDialog from './SystemPlacementDialog.svelte';
  import { TravellerImporter } from '$lib/traveller/importer';
  import { get } from 'svelte/store';
  import { APP_VERSION, APP_DATE } from '$lib/constants';
  import { ensureTemporalState, setMasterToDisplay } from '$lib/temporal/defaults';
  import TimeControls from './TimeControls.svelte';


  // MAP HIGHLIGHTS — a system badges the union of what everything INSIDE it carries, not just its
  // star. The interesting cases are never on the star: a faction holding one moon, a refuelling stop
  // at a gas giant. Several factions in one system is a real answer, so they all show.
  import { rollUpMarkers, capMarkers, describeHighlightRef, type MapHighlights } from '$lib/tags/mapHighlights';
  import type { TagCategory } from '$lib/tags/tagCategories';
  // A system's badge IS the panel's tag chip, drawn small — see tags/tagPill.ts. The pill's width is
  // now MEASURED; it used to be guessed from the character count, so a wide label overflowed its own
  // rect and a narrow one sat in a rect too big for it.
  import { tagPillMetrics, tagPillSvg, tagPillText, TAG_PILL_OVERFLOW_BG, TAG_PILL_OVERFLOW_FG } from '$lib/tags/tagPill';
  const markerPill = tagPillMetrics(6);
  import { liveOverrides } from '$lib/player/liveOverrides';
  import { tagCategories } from '$lib/tags/tagCategories';
  import { campaignUnit } from '$lib/map/distanceUnits';
  // G16 — the picture behind the stars. The geometry lives in ONE module because four surfaces draw
  // it and a map-fixed image drawn even slightly differently on one of them is a WRONG map, not a
  // different look. This surface supplies only its own world transform.
  import { resolveMapBackground, backgroundRectMap, backgroundPixelsPerUnit } from '$lib/map/mapBackground';
  import { BUILTIN_ASSETS } from '$lib/player/presets';
  import { chrome } from '$lib/ui/foreground';
  import UndoPill from './UndoPill.svelte';
  // The starmap had no idea anything was in hand: every paste affordance lived in the system view,
  // which is not where a GM lands when they come back from the map library (owner, 2026-09-06).
  import { detectedClip, clipPulse, watchClipboard, readClipboardOnGesture, clipboardHint } from '$lib/io/clipDetect';
  import { systemNodesFromClip, isRulesOnlyClip } from '$lib/io/hubClip';  import { systemRootNode } from '$lib/system/barycentres';
  import { buildClip } from '$lib/io/hubClip';
  import { putClip } from '$lib/io/clipBuffer';
  import { starmapUndoStatus, undoStarmap, redoStarmap } from '$lib/undo/starmapUndo';
  $: activeHighlights = $liveOverrides.highlightsMuted ? [] : $liveOverrides.mapHighlights;
  // THE SELECTION IS PASSED IN, NEVER CLOSED OVER. `{@const hl = systemMarkers(systemNode)}` inside the
  // each-block only re-evaluates when a value it MENTIONS changes; a helper that reads `activeHighlights`
  // out of scope hides that dependency from the compiler, so the badges were computed once — against an
  // empty selection — and never again. The fade worked throughout, because its expression names
  // `highlightsActive` directly, which is why the map looked half-alive: systems dimmed, nothing badged.
  const systemMarkers = (sysNode: any, highlights: MapHighlights, cats: TagCategory[]) =>
    capMarkers(rollUpMarkers(sysNode?.system?.nodes ?? [], highlights, cats));
  // A HIGHLIGHT IS A FILTER on the starmap, by default and with no extra control: once something is
  // highlighted, the systems carrying none of it fade back. "Show me where the refuelling is" then
  // reads as a map answer instead of a hunt for small badges. Clearing the selection restores
  // everything — it is a visual emphasis, never a hide.
  $: highlightsActive = activeHighlights.length > 0;
  // Same rule as systemMarkers above: the caller names the reactive values, so the dependency is visible.
  const systemMatches = (sysNode: any, highlights: MapHighlights, cats: TagCategory[]) =>
    rollUpMarkers(sysNode?.system?.nodes ?? [], highlights, cats).length > 0;
  // The KEY. Badges alone do not explain themselves at starmap zoom, so the selection is listed with
  // its colours. Built from the same resolution the markers use, so it cannot disagree with them.
  $: highlightKey = (() => {
    const seen = new Map<string, { label: string; color: string; textColor: string }>();
    for (const sys of starmap?.systems ?? []) {
      for (const m of rollUpMarkers((sys as any)?.system?.nodes ?? [], activeHighlights, $tagCategories)) {
        if (!seen.has(m.key)) seen.set(m.key, { label: m.label, color: m.color, textColor: m.textColor });
      }
    }
    return [...seen.values()];
  })();
  // THE NOTE THAT SAYS WHY STARS HAVE FADED (UI-C23). The fade above is a filter with no control
  // of its own, the selection that drives it is PERSISTED (it survives a reload and was probably
  // made in another panel), and the key only ever appeared when something MATCHED - so a
  // selection nothing on the map carries dimmed every system and said nothing at all. A user
  // asked exactly that: "why are stars faded in the starmap?"
  //
  // The count is taken with `systemMatches`, the very call the fade's `class:hl-dim` makes, so the
  // number in the note and the number of dimmed systems are one answer.
  $: highlightNames = activeHighlights.map((h) => describeHighlightRef(h.ref, $tagCategories).label);
  $: fadedSystemCount = highlightsActive
    ? (starmap?.systems ?? []).filter((s) => !systemMatches(s, activeHighlights, $tagCategories)).length
    : 0;
  $: totalSystemCount = starmap?.systems?.length ?? 0;
  // Dismissing hides the NOTE, not the highlight, and only for the selection it was dismissed on:
  // a different selection is a different question and brings the note back.
  $: highlightSelectionKey = activeHighlights.map((h) => h.ref).join('|');
  let highlightNoteDismissedFor: string | null = null;
  $: highlightNoteOpen = highlightsActive && highlightNoteDismissedFor !== highlightSelectionKey;
  // The selection is one store shared by every map, the GM's and the players' - the same write
  // Find by tag and the Player Views panel make. Clearing here clears it everywhere, as theirs does.
  function clearHighlights() {
    liveOverrides.update((o) => ({ ...o, mapHighlights: [] }));
  }

  export let starmap: Starmap;
  export let rulePack: RulePack; // We need this prop to show defaults!
  export let routesAttention: 'stuck' | 'intervention' | 'done' | null = null; // worst fleet attention → rail Routes dot
  export let linkingMode: boolean = false;
  export let selectedSystemForLink: string | null = null;
  /**
   * R-18: a single system that arrived by an "Add System to SSE" link and is waiting for the GM to
   * choose where it goes. The owner, 2026-09-11, asked for exactly that - "you pick the spot" - so
   * the empty-space menu offers it beside "Add System Here", the gesture that already picks a spot.
   */
  export let pendingSystemName: string | null = null;

  const dispatch = createEventDispatcher();

  // Phase 03: Starmap owns its own AppShell (same shared rail as SystemView). RailNav app
  // nav forwards up to +page via dispatch; the niche bulk-editors stay in the header menu.
  let mode: 'desktop' | 'phone' = 'desktop';

  // ── A82 THE HOVER SUMMARY ──────────────────────────────────────────────────────────────────
  // Owner, 2026-08-31: hovering a star showed nothing, and he wants the system's contents at a
  // glance — star type, what is in orbit, whether anything lives there, "and any special stuff
  // like ringworld stuff".
  //
  // MOUSE ONLY, AND THAT IS NOT AN OVERSIGHT. There is no hover on a touch screen: a tap is a
  // selection, and a card that appeared on tap would cover the star the tap was aimed at and
  // fight the pan gesture. Phones get the bottom sheet, which already shows this and more.
  let hoverSummary: SystemSummary | null = null;
  let hoverX = 0, hoverY = 0;
  let canvasEl: HTMLElement | null = null;
  let hoverBounds = { w: 0, h: 0 };

  function pointerInCanvas(e: PointerEvent) {
      const r = canvasEl?.getBoundingClientRect();
      if (!r) return null;
      hoverBounds = { w: r.width, h: r.height };
      return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function showStarSummary(e: PointerEvent, systemNode: any) {
      if (e.pointerType !== 'mouse' || mode === 'phone') return;
      const p = pointerInCanvas(e);
      if (!p) return;
      hoverX = p.x; hoverY = p.y;
      // Rebuilt per hover rather than cached: a system that gains a moon while the map is open
      // must say so, and counting a system is a walk of its node list, not work worth keeping.
      hoverSummary = systemSummary(systemNode.name, systemNode.system, rulePack);
  }

  function moveStarSummary(e: PointerEvent) {
      if (!hoverSummary) return;
      const p = pointerInCanvas(e);
      if (p) { hoverX = p.x; hoverY = p.y; }
  }

  const hideStarSummary = () => { hoverSummary = null; };
  let railOpen = false; // phone slide-in rail (opened by the + menu FAB)
  const starmapFabActions = [{ id: 'reset', label: 'Reset view', icon: '↺' }];
  function handleStarmapFabAction(e: CustomEvent<string>) {
    if (e.detail === 'reset') resetView();
  }

  let svgElement: SVGSVGElement;
  let groupElement: SVGGElement;
  let starmapContainer: HTMLDivElement;

  let showContextMenu = false;
  let contextMenuX = 0;
  let contextMenuY = 0;
  let contextMenuSystemId: string | null = null;
  let contextMenuRoute: Starmap['routes'][number] | null = null;
  let detectedSubsector: any = null;
  let isStarContextMenu = false;

  // Header State
  let showDropdown = false;
  let showImportModal = false;
  let showAddTravellerModal = false;
  
  let travellerImportCoords = { x: 0, y: 0 };

  // WS7b relative placement: the system being measured FROM, the live ghost position, and which side of the
  // map the dialogue is docked to. Non-null `placeOrigin` is what opens the dialogue.
  let placeOrigin: Starmap['systems'][number] | null = null;
  let placeGhost: { x: number; y: number; z?: number } | null = null;
  let placeSide: 'left' | 'right' = 'right';
  let placeInset = 16;

  const aboutContent = `
<h1>Star System Explorer</h1>

<p><strong>Version:</strong> ${APP_VERSION}<br>
<strong>Date:</strong> ${APP_DATE}</p>

<p>A tool for creating and exploring scientifically-plausible star systems.</p>

<hr>

<p><strong>Community & Support:</strong><br>
<a href="https://github.com/FrunkQ/star-system-generator/issues/new/choose" target="_blank">Report a problem or an idea</a><br>
<a href="https://discord.gg/UAEq4zzjD8" target="_blank">Join us on Discord!</a><br>
<a href="https://youtu.be/LrgNh2PVOlg" target="_blank">Watch the Tutorial Video</a></p>
`;

  let panX = 0;
  let panY = 0;
  let zoom = 1;
  // Map text must not grow with the map. Everything below lives INSIDE the world transform, so it tracks
  // its system as you pan and zoom — which is right — but it also inherits the scale, so zooming in blew
  // the names up to headlines and zooming out made them illegible. Dividing each text's font size and
  // its offset from the marker by the zoom cancels exactly that one inherited factor, leaving a constant
  // SCREEN size. (The 3D starmap gets the same result a different way: its labels are sprites with an
  // explicit size, which never inherit scene scale in the first place.)
  $: labelK = 1 / Math.max(0.05, zoom);
  // Whether the depth cue is shown AT ALL for this campaign. Named here rather than computed inside a
  // helper for the same reason as labelColumn's `k`: the badge stack sits below the cue, so its offset
  // has to depend on this, and a dependency hidden in a function body is not a dependency (TAG-17).
  $: zDepthOn = zCounts(starmap) && activeScale.pixelsPerUnit > 0;

  let lastMouseX = 0;
  let lastMouseY = 0;
  let dragStartX = 0;
  let dragStartY = 0;
  // A node drag only "moves" (and so suppresses the follow-up select click) once it
  // crosses this many screen px. Without it, finger jitter on a touch tap would mark
  // a drag and you could never tap-to-select a system.
  const NODE_DRAG_THRESHOLD_PX = 5;

  let gridSize = 50;
  let svgScale = 1;
  let draggedSystemId: string | null = null;
  let dragMoved = false;
  let dragSvgScale = { x: 1, y: 1 };
  let dragRawPosition: { x: number; y: number } | null = null;
  let mapMode: 'diagrammatic' | 'scaled' = 'diagrammatic';
  let isScaled = false;
  let invertDisplay = false;
  let activeScale = { unit: 'LY', pixelsPerUnit: 25, showScaleBar: true };
  let scaleBarVisible = false;
  // Time-scrubber/playback state now lives in <TimeControls>; this view just
  // passes `temporal` down and persists `updatetemporal` events.
  $: ensuredTemporal = ensureTemporalState(starmap).temporal!;

  function handleTemporalUpdate(event: CustomEvent) {
    dispatch('updatestarmap', { ...ensureTemporalState(starmap), temporal: event.detail });
  }

  // Star Map clock actions are instant (no orbit animation here).
  function handleResetDisplay() {
    const normalized = ensureTemporalState(starmap);
    dispatch('updatestarmap', {
      ...normalized,
      temporal: { ...normalized.temporal!, displayTimeSec: normalized.temporal!.masterTimeSec }
    });
  }

  function handleSetActual() {
    const normalized = ensureTemporalState(starmap);
    dispatch('updatestarmap', { ...normalized, temporal: setMasterToDisplay(normalized.temporal!) });
  }

  let showAlphaDisclaimer = false;
  let alphaAcknowledged = false;
  let pendingAddSystemCoords: { x: number, y: number } | null = null;

  function cancelAlpha() {
    showAlphaDisclaimer = false;
    alphaAcknowledged = false;
    pendingAddSystemCoords = null;
  }

  function proceedAlpha() {
    showAlphaDisclaimer = false;
    alphaAcknowledged = true;
    if (pendingAddSystemCoords) {
      dispatch('addsystemat', pendingAddSystemCoords);
      pendingAddSystemCoords = null;
    }
  }

  $: mapMode = starmap.mapMode ?? 'diagrammatic';
  $: isScaled = mapMode === 'scaled';
  $: invertDisplay = starmap.invertDisplay ?? false;
  $: activeScale = starmap.scale ?? { unit: campaignUnit(starmap), pixelsPerUnit: 25, showScaleBar: true }; // A43
  $: scaleBarVisible = isScaled && (activeScale.showScaleBar ?? true);
  // --- G16: the picture behind the stars -----------------------------------------------------
  //
  // TWO ATTACHMENTS, TWO MECHANISMS ON THIS SURFACE, and which is which is the whole feature:
  //   screen-fixed — a CSS background on the <svg> ELEMENT, i.e. outside the world transform. That
  //     is why it holds still while the stars move, and it is exactly what the shipped Milky Way
  //     has always done.
  //   map-fixed — an <image> INSIDE the `translate(pan) scale(zoom)` group at the foot of this
  //     file, drawn before the grid, the routes and the systems. Registration with the stars is
  //     then automatic and free: they share one transform, so nothing has to be kept in step.
  //
  // This is [[A4]] running in reverse. A4 had to DIVIDE zoom out of the label fonts because they
  // sat inside the world transform; here we deliberately want to be inside it, so the picture
  // scales with the map. Same trap family, opposite sign.
  //
  // INVERT (print) SUPPRESSES THE BACKGROUND RATHER THAN CLEARING IT. It used to write the toggle
  // off, which was tolerable when the background was local chrome and is not now that it is
  // campaign content: a print switch must not edit the GM's map.
  $: bgAssets = [...BUILTIN_ASSETS, ...(starmap.playerAssets ?? [])];
  $: resolvedBg = invertDisplay ? null : resolveMapBackground(starmap, bgAssets);
  // Natural bitmap size. An uploaded asset records it, so the picture never flashes at the wrong
  // aspect while it decodes; the shipped Milky Way and older uploads are measured once here.
  let bgNatural: { url: string; w: number; h: number } | null = null;
  function measureBackground(url: string) {
    if (bgNatural?.url === url) return;
    const im = new Image();
    im.onload = () => { bgNatural = { url, w: im.naturalWidth, h: im.naturalHeight }; };
    im.src = url;
  }
  $: if (typeof window !== 'undefined' && resolvedBg?.attach === 'map' && !(resolvedBg.naturalW && resolvedBg.naturalH)) {
    measureBackground(resolvedBg.url);
  }
  $: bgAspect = !resolvedBg ? 0
    : resolvedBg.naturalW && resolvedBg.naturalH ? resolvedBg.naturalW / resolvedBg.naturalH
    : bgNatural && bgNatural.url === resolvedBg.url && bgNatural.h > 0 ? bgNatural.w / bgNatural.h
    : 0;
  // MAP COORDINATES, straight from the shared module — the same rectangle the player 2D/3D scene and
  // the starmap document ask for. This surface adds nothing but its own pan/zoom.
  $: bgRect = resolvedBg && resolvedBg.attach === 'map' && bgAspect > 0
    ? backgroundRectMap(resolvedBg.bg, bgAspect, backgroundPixelsPerUnit(starmap))
    : null;
  $: bgScreen = resolvedBg && resolvedBg.attach === 'screen' ? resolvedBg : null;
  // Fade on a CSS background needs a scrim rather than `opacity`, which would fade the whole <svg>
  // and take the stars with it. A black scrim over a black map IS the fade.
  $: bgScreenStyle = bgScreen
    ? `--sm-bg-layers: linear-gradient(rgba(0,0,0,${(1 - bgScreen.opacity).toFixed(3)}), rgba(0,0,0,${(1 - bgScreen.opacity).toFixed(3)})), url("${cssUrl(bgScreen.url)}"); ` +
      `--sm-bg-size: 100% 100%, ${bgScreen.sizePct >= 100 ? 'cover' : `${bgScreen.sizePct}% auto`};`
    : '';
  /** A url() value is a string in a stylesheet: a quote or a backslash in it would break out of it. */
  function cssUrl(u: string): string { return u.replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }


  function roundDistance(value: number): number {
    return Math.round(value * 100) / 100;
  }

  function updateSvgScale() {
    if (!svgElement) return;
    const viewBox = svgElement.viewBox.baseVal;
    if (!viewBox.width) return;
    svgScale = svgElement.clientWidth / viewBox.width;
  }

  // WS7: distances come from the ONE shared module so routes, the measure tool and journey duration
  // can never disagree about whether depth counts. Depth counts unless the campaign opts out.
  function getRouteDistance(source: { x: number; y: number; z?: number }, target: { x: number; y: number; z?: number }, pixelsPerUnit: number): number {
    return roundDistance(systemSeparation(source, target, pixelsPerUnit, !zCounts(starmap)));
  }

  function formatRouteDistance(distance: number): string {
    return Number.isFinite(distance) ? distance.toFixed(2) : '0.00';
  }

  function recomputeScaledRoutes(updatedSystems: Starmap['systems'], force = false) {
    if ((!force && !isScaled) || !activeScale || activeScale.pixelsPerUnit <= 0) return starmap.routes;
    const byId = new Map(updatedSystems.map((s) => [s.id, s]));
    return starmap.routes.map((route) => {
      const source = byId.get(route.sourceSystemId);
      const target = byId.get(route.targetSystemId);
      if (!source || !target) return route;
      return {
        ...route,
        distance: getRouteDistance(source.position, target.position, activeScale.pixelsPerUnit),
        unit: starmap.distanceUnit
      };
    });
  }

  function handleScaleBarToggle(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const scale = starmap.scale ?? { unit: starmap.distanceUnit || 'LY', pixelsPerUnit: 25, showScaleBar: true };
    dispatch('updatestarmap', { ...starmap, scale: { ...scale, showScaleBar: checked } });
  }

  function handleInvertDisplayToggle(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    dispatch('updatestarmap', { ...starmap, invertDisplay: checked });
  }

  // Routes: stopPropagation keeps the root gesture layer from capturing the pointer,
  // so the route's own on:click (open editor) still fires for a tap — same treatment
  // as nodes below. Without it the SVG root's pointer capture retargets the click and
  // the route editor can never open.
  function handleRoutePointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.stopPropagation();
  }

  // Node drag (Phase 02): pointer-based. stopPropagation keeps the root gesture layer
  // from ever registering this pointer (so it can't pan), and we track move/up on the
  // window so a drag that leaves the node still works. No pointer-capture, so the node's
  // own on:click (select) still fires for a tap.
  function handleSystemPointerDown(event: PointerEvent, systemId: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    draggedSystemId = systemId;
    dragMoved = false;
    lastMouseX = dragStartX = event.clientX;
    lastMouseY = dragStartY = event.clientY;

    const svgRect = svgElement.getBoundingClientRect();
    const viewBox = svgElement.viewBox.baseVal;
    dragSvgScale = {
      x: viewBox.width / svgRect.width,
      y: viewBox.height / svgRect.height
    };

    const draggedSystem = starmap.systems.find((s) => s.id === systemId);
    dragRawPosition = draggedSystem ? { x: draggedSystem.position.x, y: draggedSystem.position.y } : null;

    window.addEventListener('pointermove', onSystemDragMove);
    window.addEventListener('pointerup', onSystemDragEnd);
    window.addEventListener('pointercancel', onSystemDragEnd);
  }

  function onSystemDragMove(event: PointerEvent) {
    if (!draggedSystemId) return;
    const deltaX = event.clientX - lastMouseX;
    const deltaY = event.clientY - lastMouseY;
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;

    // Hold position until the press clearly becomes a drag, so a tap still selects.
    if (!dragMoved) {
      if (Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY) < NODE_DRAG_THRESHOLD_PX) return;
      dragMoved = true;
    }

    const worldDeltaX = (deltaX * dragSvgScale.x) / zoom;
    const worldDeltaY = (deltaY * dragSvgScale.y) / zoom;
    if (dragRawPosition) {
      dragRawPosition = {
        x: dragRawPosition.x + worldDeltaX,
        y: dragRawPosition.y + worldDeltaY
      };
    }
    const updatedSystems = starmap.systems.map((systemNode) => {
      if (systemNode.id !== draggedSystemId) return systemNode;
      const nextX = dragRawPosition ? dragRawPosition.x : systemNode.position.x + worldDeltaX;
      const nextY = dragRawPosition ? dragRawPosition.y : systemNode.position.y + worldDeltaY;
      const snapped = snapPointToCurrentGrid(nextX, nextY);
      // Spread the old position first: dragging moves a system ACROSS the map plane, it does not reset its
      // depth. Naming x/y explicitly here would silently drop z on every drag.
      return { ...systemNode, position: { ...systemNode.position, x: snapped.x, y: snapped.y } };
    });
    const updatedStarmap = {
      ...starmap,
      systems: updatedSystems,
      routes: recomputeScaledRoutes(updatedSystems)
    };
    dispatch('updatestarmap', updatedStarmap);
  }

  function onSystemDragEnd() {
    draggedSystemId = null;
    dragRawPosition = null;
    window.removeEventListener('pointermove', onSystemDragMove);
    window.removeEventListener('pointerup', onSystemDragEnd);
    window.removeEventListener('pointercancel', onSystemDragEnd);
  }

  // Traveller mode uses the 1-hex-=-1-parsec geometry for SNAPPING, parsec scaling, subsector
  // detection and import placement — that logic stays on effectiveGridType.
  $: effectiveGridType = $starmapUiStore.travellerMode ? 'traveller-hex' : $starmapUiStore.gridType;
  // …but the VISIBLE grid obeys the snap-grid switch in Settings: Traveller mode no longer FORCES
  // the numbered hex overlay. Choose "Hex" to see it; "None"/"Grid" hides it while Traveller data,
  // parsec scale and snapping keep working underneath.
  // WS3: picking "Traveller hex" explicitly shows the numbered overlay for ANY user, mode or not.
  // A45: typed as the shared subset now, so a value the SVG grid cannot draw is a compile error here
  // rather than a silent blank. Traveller MODE still promotes a plain hex to the numbered one.
  $: displayGridType = ($starmapUiStore.gridType === 'traveller-hex'
    ? 'traveller-hex'
    : $starmapUiStore.travellerMode
      ? ($starmapUiStore.gridType === 'hex' ? 'traveller-hex' : $starmapUiStore.gridType)
      : $starmapUiStore.gridType) as SnapGridType;

  // --- Active interstellar journeys: ships in flight along the starmap, driven by the game clock. ---
  $: journeyNowSec = Number(ensuredTemporal?.displayTimeSec ?? 0);
  $: activeJourneys = starmap.activeJourneys ?? [];
  const systemById = (id: string) => starmap.systems.find((s) => s.id === id);
  // The construct node behind a journey (for its assigned icon). It still lives in a system until reconcile.
  const journeyShip = (j: any): any => {
    for (const s of starmap.systems) { const n = (s.system?.nodes ?? []).find((x: any) => x.id === j.shipId); if (n) return n; }
    return null;
  };
  // SVG path for a construct's icon_type, from the ONE glyph vocabulary (inbox A34). The private copy
  // this replaces had already drifted: it fell back to a DIAMOND where every other surface falls back
  // to a triangle, so a construct with no authored icon_type drew as a different shape here than on
  // the orrery, in the holo scene and in its own info block. Circle still renders as a <circle>.
  const iconPath = (type?: string): string => constructIconPath(constructIconShape(type), 0, 0, 10);
  // Edge colour by journey state: black under way, red stranded, green arrived.
  const EDGE_TRANSIT = '#111', EDGE_STRANDED = '#d04545', EDGE_ARRIVED = '#2f9e57';

  // Clicking a ship opens the starmap-level ship panel (+page owns it: full construct editor + the
  // in-flight controls). All journey resolution + construct edits are handled there against the store.
  function requestCancelJourney(j: any, mx?: number, my?: number) {
    // A construct endpoint needs no z here: `resolveMeasure` re-derives its whole position (depth
    // included) from the clock on every frame, so the ship stays tracked as time advances.
    if (measureMode && mx !== undefined && my !== undefined) { measurePick(mx, my, undefined, j.shipName, j.shipId); return; }
    dispatch('openship', { journeyId: j.id });
  }

  function snapPointToCurrentGrid(x: number, y: number): { x: number; y: number } {
    if (effectiveGridType === 'off') return { x, y };

    const originX = 0;
    const originY = 0;

    if (effectiveGridType === 'square') {
      const cellIndexX = Math.floor((x - originX) / gridSize);
      const cellIndexY = Math.floor((y - originY) / gridSize);
      return {
        x: (cellIndexX * gridSize) + (gridSize / 2) + originX,
        y: (cellIndexY * gridSize) + (gridSize / 2) + originY
      };
    }

    if (effectiveGridType === 'hex' || effectiveGridType === 'traveller-hex') {
      const hexSize = gridSize / 2;
      const hexHeight = Math.sqrt(3) * hexSize;
      const horizDist = 1.5 * hexSize;

      const approxCol = (x - originX) / horizDist;
      const approxRow = (y - originY) / hexHeight - (Math.abs(Math.round(approxCol)) % 2) * 0.5;

      const c = Math.round(approxCol);
      const r = Math.round(approxRow);

      let minDistSq = Infinity;
      let closestCenter = { x, y };

      for (let dc = -1; dc <= 1; dc++) {
        for (let dr = -1; dr <= 1; dr++) {
          const nr = r + dr;
          const nc = c + dc;
          const nx = originX + nc * horizDist;
          const ny = originY + nr * hexHeight + (Math.abs(nc) % 2) * (hexHeight / 2);

          const dx = x - nx;
          const dy = y - ny;
          const distSq = dx * dx + dy * dy;
          if (distSq < minDistSq) {
            minDistSq = distSq;
            closestCenter = { x: nx, y: ny };
          }
        }
      }
      return closestCenter;
    }

    return { x, y };
  }

  $: if (effectiveGridType === 'traveller-hex') {
    // Traveller convention: 1 hex center-to-center equals 1 parsec.
    //
    // A43 — THIS IS A THIRD KIND OF UNIT CHANGE AND IT IS NOT A BUG, but it was silent, which is why the
    // fault was hard to see. Settings offers RELABEL or CONVERT (`distanceUnits.applyUnitChange`); this
    // path does NEITHER. It ADOPTS A RULER DEFINED BY THE GRID: the hex spacing IS the parsec, so both
    // the unit and `pixelsPerUnit` are redefined together from geometry. That is correct for Traveller —
    // a hex map's scale is a property of its hexes — but it means a map can arrive stamped 'pc' with
    // figures that were never parsecs, and a later CONVERT in Settings then multiplies them by 3.26.
    // That relabel-then-convert pair is the whole of "Alpha Centauri reads 14.33 ly".
    // Do not "unify" this with applyUnitChange: it answers a different question. Keep it stated.
    const hexSize = gridSize / 2;
    const hexCenterToCenterPx = Math.sqrt(3) * hexSize;
    const currentScale = starmap.scale ?? { unit: starmap.distanceUnit || 'LY', pixelsPerUnit: 25, showScaleBar: true };

    const needsUnitUpdate = starmap.distanceUnit !== 'pc' || starmap.unitIsPrefix;
    const needsModeUpdate = (starmap.mapMode ?? 'diagrammatic') !== 'scaled';
    const needsScaleUpdate =
      currentScale.unit !== 'pc' ||
      Math.abs((currentScale.pixelsPerUnit || 0) - hexCenterToCenterPx) > 0.0001;

    if (needsUnitUpdate || needsModeUpdate || needsScaleUpdate) {
      const newStarmap = {
        ...starmap,
        distanceUnit: 'pc',
        unitIsPrefix: false,
        mapMode: 'scaled' as const,
        scale: {
          ...currentScale,
          unit: 'pc',
          pixelsPerUnit: hexCenterToCenterPx,
          showScaleBar: currentScale.showScaleBar ?? true
        }
      };
      dispatch('updatestarmap', newStarmap);
    }
  }

  // G42: the campaign save that used to live here (handleSaveStarmap + its own SaveSystemModal) was
  // DEAD - `showSaveModal` was declared here and never set true by anything, in this file or outside
  // it - and it had drifted from the live one: no stripStarmapForExport, no asset bundling, no model
  // embedding. The live campaign save is `handleDownloadStarmap` in routes/+page.svelte, reached from
  // the rail's Save Starmap. Removed rather than synced, per the duplicate-code rule.

  // Zoom about a canvas-relative point (old handleWheel logic, generalised to a factor so
  // wheel and pinch share it). Respects the "disable mouse zoom" setting for both.
  function zoomAt(factor: number, localX: number, localY: number) {
    const svgRect = svgElement.getBoundingClientRect();
    const viewBox = svgElement.viewBox.baseVal;
    const scaleX = viewBox.width / svgRect.width;
    const scaleY = viewBox.height / svgRect.height;
    const mouseX = localX * scaleX;
    const mouseY = localY * scaleY;
    panX = mouseX - (mouseX - panX) * factor;
    panY = mouseY - (mouseY - panY) * factor;
    zoom = zoom * factor;
  }

  // Bridge the gesture long-press / right-click (canvas-relative point) to the existing
  // map context menu, which expects a MouseEvent with screen coords.
  function openMapContextMenuAt(localX: number, localY: number) {
    const svgRect = svgElement.getBoundingClientRect();
    handleMapContextMenu({
      clientX: localX + svgRect.left,
      clientY: localY + svgRect.top,
      preventDefault: () => {},
      stopPropagation: () => {}
    } as unknown as MouseEvent);
  }

  // Unified pointer gestures on the SVG root: pan / pinch-zoom / long-press menu. Pointers
  // that start on a system node are stopPropagation'd by handleSystemPointerDown, so they
  // never reach here (no pan-while-dragging-a-node). Tap on blank does nothing (as before),
  // so onTap is intentionally omitted. Starmap pan has no inertia (unchanged).
  const starmapGestures = {
    onPan: ({ dx, dy }: { dx: number; dy: number }) => { panX += dx; panY += dy; },
    onZoom: ({ factor, x, y }: { factor: number; x: number; y: number }) => zoomAt(factor, x, y),
    onLongPress: ({ x, y }: { x: number; y: number }) => openMapContextMenuAt(x, y)
  };

  function resetView() {
    if (starmap.systems.length === 0) {
      // Center on World (0,0)
      const viewBox = svgElement.viewBox.baseVal;
      panX = viewBox.width / 2;
      panY = viewBox.height / 2;
      zoom = 1;
      return;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const system of starmap.systems) {
      minX = Math.min(minX, system.position.x);
      minY = Math.min(minY, system.position.y);
      maxX = Math.max(maxX, system.position.x);
      maxY = Math.max(maxY, system.position.y);
    }

    const paddingLeft = 75;
    const paddingRight = 160; // Extra space for long system names
    const paddingVertical = 50;

    const bboxWidth = maxX - minX + paddingLeft + paddingRight;
    const bboxHeight = maxY - minY + paddingVertical * 2;

    const viewBox = svgElement.viewBox.baseVal;

    // G40: a chosen map centre wins — Reset View centres on THAT star, zoomed so every star still
    // fits. The fit must be the largest half-extent FROM THE CENTRE STAR, not the bounding box: a
    // bbox fit recentred on an off-centre star would push the far stars out of frame.
    const centreSys = starmap.gridCenterId ? starmap.systems.find((sy) => sy.id === starmap.gridCenterId) : null;
    if (centreSys) {
      const halfX = Math.max(centreSys.position.x - minX + paddingLeft, maxX - centreSys.position.x + paddingRight, 1e-6);
      const halfY = Math.max(centreSys.position.y - minY + paddingVertical, maxY - centreSys.position.y + paddingVertical, 1e-6);
      zoom = Math.min(Math.min(viewBox.width / (2 * halfX), viewBox.height / (2 * halfY)), 1);
      panX = viewBox.width / 2 - centreSys.position.x * zoom;
      panY = viewBox.height / 2 - centreSys.position.y * zoom;
      return;
    }

    const zoomX = viewBox.width / bboxWidth;
    const zoomY = viewBox.height / bboxHeight;
    const newZoom = Math.min(zoomX, zoomY) * 1.2; // Zoom in 20% more than the tightest fit

    // Cap the newZoom at the default starting zoom of 1
    zoom = Math.min(newZoom, 1);

    // Center point calculation:
    // We want the visual center of the viewBox to align with the center of the bounding box
    // BUT shifted to account for the asymmetric padding.
    // The "center" of the content is (minX + maxX) / 2.
    // The "center" of the padded area is (minX - paddingLeft + maxX + paddingRight) / 2.
    // This shifts the view so that more space is visible on the right.
    const centerX = (minX - paddingLeft + maxX + paddingRight) / 2;
    const centerY = minY + (maxY - minY) / 2;

    panX = viewBox.width / 2 - centerX * zoom;
    panY = viewBox.height / 2 - centerY * zoom;
  }

  onMount(async () => {
    document.addEventListener('click', handleClickOutside);
    window.addEventListener('resize', updateSvgScale);
    resetView();
    updateSvgScale();
  });

  onDestroy(() => {
    document.removeEventListener('click', handleClickOutside);
    window.removeEventListener('resize', updateSvgScale);
    onSystemDragEnd(); // clear any in-flight node-drag window listeners
  });

  function handleClickOutside(event: MouseEvent) {
    if (showContextMenu) {
      closeContextMenu();
    }
  }

  // Star colour comes through systemVisualStars -> getPlanetColor, so a star is the SAME colour
  // here, in the orrery, on summary cards and on the 3D starmap — all token-driven.
  // A system is hidden from the players' field guide when its ROOT node is player-hidden — for a
  // multi-star system that's the top barycenter, for a single star it's the star itself. Hiding an
  // underlying star only hides that star (not the whole system). Flagged on the GM map with a
  // crossed-eye reminder.
  function isSystemHidden(node: Starmap['systems'][number]): boolean {
      const root = systemRootNode(node.system);
      return !!root && !!(root as any).object_playerhidden;
  }

  // The system's visible stars — the SHARED reader (starmap/systemStars), which this map used to
  // duplicate as `getVisualNodes` + `getBlackHoleType`. Same mass order, same root-body fallback.
  const getVisualStars = (system: System) => systemVisualStars(system);
  // G54: THE DRAWN GLYPH TAKES THE OBSERVED COLOUR — the intrinsic one through whatever stands
  // between that star and where the map is being looked at from, which for a ringworld is a
  // different answer for a system in its plane and one over its pole.
  //
  // A SEPARATE FUNCTION FROM `getVisualStars`, ON PURPOSE. The two callers above measure the glyph
  // CLUSTER (band, letter, black-hole-ness) and colour means nothing to them; and `map` must be
  // PASSED IN and named at the call site rather than closed over, or the colours freeze at the
  // mount value when the GM moves the map's centre — the TAG-17 fault this file has paid for once.
  const getObservedStars = (system: System, id: string, map: Starmap) =>
      systemVisualStars(system, { viewDir: starmapViewBearing(map, id) });

  // ── WHERE A SYSTEM'S WRITING GOES, and why it is measured off the GLYPH rather than the position ──
  //
  // The star glyphs are a SCREEN size now (G26/C17): `STAR_R` viewBox units at zoom 1, divided by the
  // zoom like the labels (A4), so a star is the same size on screen at every zoom and a triple stays
  // the same compact cluster. They used to be r = 5 in WORLD units inside the map transform, growing
  // with the zoom — which put the name on top of the glyph zoomed in and left it floating zoomed out.
  //
  // Clear the object's own drawn extent, then add a constant gap. Everything here is in screen px
  // times labelK: the glyph half-extent from the shared law, the gap, the member offsets.
  const STAR_R_BASE = 5;   // the glyph's layout radius in viewBox units at zoom 1 and base size 1 — the r = 5 the map shipped with
  // The base size multiplier (GM-local, 0.5..2) scales the unit everything below is stated in.
  $: STAR_R = STAR_R_BASE * ($starmapUiStore.starSize ?? 1);
  const membersOf = (vs: { band: any; letter?: string; bh?: string }[]): GlyphMember[] => vs.map((v) => ({ band: v.band, letter: v.letter, fixed: !!v.bh }));
  // `starScale` and the unit `r` are passed in, not closed over — TAG-17 (see labelColumn).
  function glyphHalf(systemNode: any, k: number, starScale: number, r: number): { w: number; h: number } {
    const vs = getVisualStars(systemNode.system);
    const half = clusterHalfExtent(clusterLayout(membersOf(vs), starScale));
    return { w: half.w * r * k, h: half.h * r * k };
  }
  /**
   * The RIGHT-HAND COLUMN a system's writing occupies: name at the top, then the depth cue, then the
   * tag badges, all sharing one left edge clear of the glyph. Keeping them in one column is what stops
   * the name and the badges colliding — they used to be independently placed and both to the right.
   */
  // `k` IS PASSED IN, NOT CLOSED OVER — TAG-17, and it bit again while this was being written.
  // A `{@const}` re-evaluates only when a value its OWN expression mentions changes. The first version
  // of this read `labelK` from the component scope, so every column was computed once at mount, when
  // labelK was 1, and frozen: the gap came out as 6 WORLD units instead of 6 screen px, which is the
  // zoom-dependent offset this whole change exists to remove. Measured, not guessed — 6.00 against an
  // expected 15.11 at zoom 0.397. Name the reactive value at the call site and the compiler tracks it.
  const LABEL_GAP_PX = 6;
  function labelColumn(systemNode: any, k: number, starScale: number, r: number): { x: number; topY: number } {
    // `starScale` and `r` are PASSED IN for the same TAG-17 reason as `k`: the {@const} that calls
    // this must name every reactive value it depends on, or the column freezes at the mount values.
    const vs = getVisualStars(systemNode.system);
    const half = clusterHalfExtent(clusterLayout(membersOf(vs), starScale));
    return {
      x: systemNode.position.x + (half.w * r + LABEL_GAP_PX) * k,
      topY: systemNode.position.y - half.h * r * k
    };
  }

  // --- BodyPicker (starmap-scoped: pick a system by name, OR an interstellar ship) ---
  // Ships in transit / stranded belong to no system, so the orrery pickers hide them; here at starmap
  // level they DO belong — listed under their own "Interstellar" group (and findable by name).
  $: interstellarPickerNodes = (() => {
      const ids = interstellarConstructIds(starmap, journeyNowSec);
      const out: any[] = [];
      for (const id of ids) {
          let construct: any = null, journeyId: string | null = null;
          const j = (activeJourneys ?? []).find((x) => x.shipId === id);
          if (j) { journeyId = j.id; construct = journeyShip(j); }
          if (!construct) construct = (starmap.adriftConstructs ?? []).find((a) => a.construct?.id === id)?.construct;
          if (!construct) continue;
          const p = constructDisplayPlacement(starmap, id, journeyNowSec);
          out.push({ ...construct, kind: 'construct', __interstellar: true, __journeyId: journeyId, __state: p.kind });
      }
      return out;
  })();
  $: pickerNodes = [...starmap.systems, ...interstellarPickerNodes];

  const systemPickerCategorize = (n: any) => n?.kind === 'construct' ? ['Constructs'] : ['Systems'];
  function systemPickerColor(sysNode: any): string {
      if (sysNode?.kind === 'construct') return sysNode.icon_color || '#ffd23f';
      const vis = getVisualStars(sysNode.system);
      return vis.length ? vis[0].color : '#888';
  }
  function countNodes(n: any[]) {
      let stars = 0, planets = 0, moons = 0, constructs = 0;
      for (const x of n) {
          if (x.kind === 'construct') constructs++;
          else if (x.kind === 'body') {
              if (x.roleHint === 'star') stars++;
              else if (x.roleHint === 'planet') planets++;
              else if (x.roleHint === 'moon') moons++;
          }
      }
      return { stars, planets, moons, constructs };
  }
  function systemPickerContext(sysNode: any): string {
      if (sysNode?.kind === 'construct') return sysNode.__state === 'adrift' ? 'adrift in interstellar space' : 'in transit';
      const c = countNodes(sysNode.system?.nodes ?? []);
      const bits = [] as string[];
      if (c.stars) bits.push(`${c.stars}★`);
      if (c.planets) bits.push(`${c.planets} plt`);
      if (c.moons) bits.push(`${c.moons} mn`);
      if (c.constructs) bits.push(`${c.constructs} con`);
      return bits.join(' · ');
  }
  // Aggregate summary across the whole starmap, shown at the top of the picker dropdown.
  $: starmapSummary = (() => {
      let stars = 0, planets = 0, moons = 0, constructs = 0;
      for (const sys of starmap.systems) {
          const c = countNodes(sys.system?.nodes ?? []);
          stars += c.stars; planets += c.planets; moons += c.moons; constructs += c.constructs;
      }
      return `${starmap.systems.length} systems · ${stars} stars · ${planets} planets · ${moons} moons · ${constructs} constructs`;
  })();
  function handlePickSystem(e: CustomEvent<string>) {
      const ship = interstellarPickerNodes.find((n) => n.id === e.detail);
      if (ship) { if (ship.__journeyId) dispatch('openship', { journeyId: ship.__journeyId }); return; }
      dispatch('systemclick', e.detail);
  }

  // --- Measure tool (scaled maps only): tap two targets — any stars or interstellar ships — to read the
  //     distance between them, in the map's scale units. ---
  let measureMode = false;
  // G66: the size-comparison view, reached from the sub-button under Measure. On the starmap the
  // cast is every system's STARS, multi-star aware through `systemVisualStars`.
  //
  // A TAP HERE DOES NOT LEAVE THE VIEW, and that is a correction: the first wiring sent it out as
  // `systemclick`, which is not a selection at all — it ENTERS the system, so tapping a star to
  // compare it threw you off the strip and onto that system's map. The GM starmap has no per-system
  // shared selection for a click to join (its info panel is about the whole map, and
  // `selectedSystemForLink` exists only while a route is being drawn), so the tap centres, rescales
  // and rings the star HERE. The system map is the surface that does have one, and it uses it.
  let sizeCompareOn = false;
  let sizeCompareSelected: string | null = null;
  // An endpoint is a fixed point (star) or — when constructId is set — a moving construct, in which case
  // its position is re-derived from the clock so the ruler TRACKS the ship as time advances.
  // WS7: an endpoint carries DEPTH. Without it `posZ` reads both ends as the reference plane and the
  // 3D branch of `systemSeparation` returns the planar answer however the campaign is configured — the
  // flag looks wired and does nothing. A construct's z is not picked up here (it is re-derived from the
  // clock in `resolveMeasure` every frame, so anything stored at pick time is immediately overwritten).
  type MeasureEnd = { x: number; y: number; z?: number; label: string; constructId?: string };
  let measureA: MeasureEnd | null = null;
  let measureB: MeasureEnd | null = null;
  function toggleMeasure() { measureMode = !measureMode; if (!measureMode) { measureA = null; measureB = null; } }
  function measurePick(x: number, y: number, z: number | undefined, label: string, constructId?: string) {
    // Depth is part of identity: two systems CAN share an x/y and differ only in z, which is exactly
    // what WS7 made possible, and picking one then the other must read as two distinct ends.
    const same = (e: MeasureEnd) => constructId ? e.constructId === constructId : (!e.constructId && x === e.x && y === e.y && (z ?? 0) === (e.z ?? 0));
    if (!measureA || (measureA && measureB)) { measureA = { x, y, z, label, constructId }; measureB = null; }
    else if (!same(measureA)) { measureB = { x, y, z, label, constructId }; }
  }
  // Resolve an endpoint to a live position: a construct endpoint follows its clock-derived placement
  // (transit/adrift point, or the system it's resting in); a plain point stays put. Takes nowSec + sm as
  // args so the reactive statements below re-run when the clock or starmap changes.
  function resolveMeasure(ep: MeasureEnd | null, nowSec: number, sm: Starmap): MeasureEnd | null {
    if (!ep) return null;
    if (ep.constructId) {
      const pl = constructDisplayPlacement(sm, ep.constructId, nowSec);
      if (pl.kind === 'transit' || pl.kind === 'adrift') return { ...ep, x: pl.x, y: pl.y, z: pl.z };
      // Resting in a system: the ship's depth IS that system's depth, known exactly.
      if (pl.kind === 'system') { const s = systemById(pl.systemId); if (s) return { ...ep, x: s.position.x, y: s.position.y, z: s.position.z }; }
    }
    return ep;
  }
  $: mA = resolveMeasure(measureA, journeyNowSec, starmap);
  $: mB = resolveMeasure(measureB, journeyNowSec, starmap);
  $: measureDist = (mA && mB && activeScale.pixelsPerUnit > 0)
    ? roundDistance(systemSeparation(mA, mB, activeScale.pixelsPerUnit, !zCounts(starmap)))
    : null;

  function handleStarClick(event: MouseEvent, systemId: string) {
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    if (event.button === 0) { // Left click
      if (measureMode) {
        const s = systemById(systemId);
        if (s) measurePick(s.position.x, s.position.y, s.position.z, s.name);
      } else if (linkingMode) {
        dispatch('selectsystemforlink', systemId);
      } else {
        dispatch('systemclick', systemId);
      }
    }
  }

  function handleStarDblClick(systemId: string) {
    dispatch('systemzoom', systemId);
  }

  function handleStarContextMenu(event: MouseEvent, systemId: string) {
    event.preventDefault();
    void readClipboardOnGesture().then(() => (clipHint = clipboardHint()));
    clipHint = clipboardHint();
    event.stopPropagation();
    showContextMenu = true;
    isStarContextMenu = true;
    const rect = starmapContainer.getBoundingClientRect();
    contextMenuX = event.clientX - rect.left;
    contextMenuY = event.clientY - rect.top;
    contextMenuSystemId = systemId;
    contextMenuRoute = null;
  }

  // Can what is in hand become a system of its own? Asked of the clip module rather than answered
  // here, so the menu and the paste cannot disagree about it.
  onMount(() => watchClipboard());

  // Re-asked each time a menu opens, because a gesture read may have just settled the answer.
  let clipHint: string | null = null;

  // A RULES CLIP IS PASTEABLE HERE TOO (G99). It is not a system, so `systemNodesFromClip` rightly
  // says no - and the menu used to grey "Paste Rules (a liquid) here" on that answer, although the
  // route's `pasteClipAsNewSystem` has merged a rules clip at this exact door since R-19. With Copy on
  // the Settings editors a rules clip is the thing most often in hand here, so the item is enabled
  // and the route does what it already did.
  $: pasteAsSystem = $detectedClip
    ? (isRulesOnlyClip($detectedClip.clip) ? ({ ok: true } as const) : systemNodesFromClip($detectedClip.clip))
    : ({ ok: false, problem: 'Nothing is copied.' } as const);

  /**
   * COPY A WHOLE SYSTEM OFF THE MAP. Owner, 2026-09-07, looking at a starmap right-click menu that
   * could paste a system but not produce one: *"why am I not offered to copy starsystem here? So it
   * will appear on the paste tab and let me duplicate here - or another map"*.
   *
   * The map already held everything needed - `StarSystemNode.system` is the whole system, not a
   * summary - so this is the same `buildClip` the system view's Copy uses, rooted at the top of the
   * system rather than at a body inside it. That matters for a BINARY: the top is the pair
   * container, and rooting at the star would have copied one half of a double star and left its
   * partner behind. `systemRootNode` is the shared answer to which node that is.
   *
   * THE SYSTEM'S NAME TRAVELS SEPARATELY from its root node's, because the GM may have renamed the
   * system without renaming the star (`isNameUserDefined`). Without that, duplicating "Epsilon
   * Rukroteinorum" would hand back a system named after whatever its primary star is called.
   *
   * Credits ride along exactly as they do in the system view, so duplicating a system somebody
   * shared keeps saying whose it was - and `putClip` writes the system clipboard too, which is what
   * makes "or another map" work: another campaign, another tab, another window.
   */
  function handleContextMenuCopySystem() {
    const sysNode = starmap.systems.find((sy) => sy.id === contextMenuSystemId);
    closeContextMenu();
    const root = systemRootNode(sysNode?.system);
    if (!sysNode || !root) return;
    const clip = buildClip(sysNode.system, String((root as any).id), {
      credits: starmap.contentCredits ?? [],
      systemName: sysNode.name,
      rulePackOverrides: starmap.rulePackOverrides
    });
    if (!clip) return;
    putClip(clip, String(sysNode.name ?? 'system'));
  }

  /** Paste into the system that was right-clicked: the system is known, the body is not. */
  function handleContextMenuPasteInto() {
    const systemId = contextMenuSystemId;
    showContextMenu = false;
    if (systemId) dispatch('pasteintosystem', systemId);
  }

  /** Paste into a system chosen on the screen - the route for anything that is not a system itself. */
  function handleContextMenuPasteIntoAny() {
    showContextMenu = false;
    dispatch('pasteintosystem', null);
  }

  /** Paste a copied system into empty space as a system of its own, where it was right-clicked. */
  function handleContextMenuPasteAsSystem() {
    const at = contextMenuClickCoords;
    showContextMenu = false;
    dispatch('pasteasnewsystem', at);
  }

  /** R-18: put the system a link delivered here. Same coordinates as a paste or "Add System Here". */
  function handleContextMenuPlacePending() {
    const at = contextMenuClickCoords;
    showContextMenu = false;
    dispatch('placependingsystem', at);
  }

  let contextMenuClickCoords = { x: 0, y: 0 };

  function handleMapContextMenu(event: MouseEvent) {
    event.preventDefault();
    void readClipboardOnGesture().then(() => (clipHint = clipboardHint())); // the empty-space menu is where a copied SYSTEM lands
    clipHint = clipboardHint();
    event.stopPropagation();
    showContextMenu = true;
    isStarContextMenu = false;
    const rect = starmapContainer.getBoundingClientRect();
    contextMenuX = event.clientX - rect.left;
    contextMenuY = event.clientY - rect.top;
    contextMenuSystemId = null;
    contextMenuRoute = null;

    const svgRect = svgElement.getBoundingClientRect();
    const viewBox = svgElement.viewBox.baseVal;
    const scaleX = viewBox.width / svgRect.width;
    const scaleY = viewBox.height / svgRect.height;

    let clickX = ((event.clientX - svgRect.left) * scaleX - panX) / zoom;
    let clickY = ((event.clientY - svgRect.top) * scaleY - panY) / zoom;

    const snapped = snapPointToCurrentGrid(clickX, clickY);
    clickX = snapped.x;
    clickY = snapped.y;

    contextMenuClickCoords = { x: clickX, y: clickY };

    // Subsector Detection
    detectedSubsector = null;
    if (effectiveGridType === 'traveller-hex' && starmap.travellerMetadata) {
        const size = gridSize / 2;
        const hexWidth = 2 * size;
        const hexHeight = Math.sqrt(3) * size;
        const horizDist = 1.5 * size;

        for (const sub of starmap.travellerMetadata.importedSubsectors) {
            const dx = clickX - sub.originX;
            const dy = clickY - sub.originY;
            // Buffer checks to handle edge of hexes
            if (dx >= -size && dx < (8 * horizDist) && 
                dy >= -hexHeight/2 && dy < (10 * hexHeight)) {
                detectedSubsector = sub;
                break;
            }
        }
    }
  }

  function closeContextMenu() {
    showContextMenu = false;
    contextMenuSystemId = null;
    contextMenuRoute = null;
  }

  // Links: LEFT-click is inert (no accidental edit modals mid-pan); right-click / long-press opens
  // this menu with Edit Link as its only option.
  function handleRouteContextMenu(event: MouseEvent, route: Starmap['routes'][number]) {
    event.preventDefault();
    event.stopPropagation();
    showContextMenu = true;
    isStarContextMenu = false;
    const rect = starmapContainer.getBoundingClientRect();
    contextMenuX = event.clientX - rect.left;
    contextMenuY = event.clientY - rect.top;
    contextMenuSystemId = null;
    contextMenuRoute = route;
  }

  function handleContextMenuEditRoute() {
    if (contextMenuRoute) dispatch('editroute', contextMenuRoute);
    closeContextMenu();
  }

  function handleContextMenuAddSystem() {
    dispatch('addsystemat', contextMenuClickCoords);
    closeContextMenu();
  }

  // Real-sky import at a clicked point: the region lands centred here,
  // co-located with whatever the map already holds. Same shape as the
  // Traveller subsector import above, but from the astronomy catalogues.
  let showRealSkyModal = false;
  let realSkyAnchor = { x: 0, y: 0 };
  let realSkyPreviewR = 0; // live footprint ring radius, in map px

  function handleContextMenuRealSky() {
    realSkyAnchor = { ...contextMenuClickCoords };
    realSkyPreviewR = 0;
    showRealSkyModal = true;
    closeContextMenu();
  }

  function handleRealSkyAppend(event: CustomEvent<any>) {
    const { systems } = event.detail;
    // Same completion + processing every imported system gets on load:
    // pack-band star field/tilt, then the full physics pass (the Traveller
    // importer processes before dispatching for the same reason).
    completeImportedStars(systems, rulePack);
    // G33: the dials the GM set in the modal, not the defaults.
    fillOutImported(event.detail, systems, rulePack);
    for (const entry of systems) {
      entry.system = systemProcessor.process(fixUpImportedSystem(entry.system, rulePack), rulePack);
    }
    const existingIds = new Set(starmap.systems.map((s) => s.id));
    const added = systems.filter((s: any) => !existingIds.has(s.id));
    dispatch('updatestarmap', { ...starmap, systems: [...starmap.systems, ...added] });
    showRealSkyModal = false;
    realSkyPreviewR = 0;
  }

  // WS7b — place a new system RELATIVE to this one, by bearing / elevation / distance. The dialogue docks
  // to whichever side of the map the origin ISN'T on, so the live ghost stays visible while you drag.
  function handleContextMenuAddNear() {
    if (contextMenuSystemId) {
      const sys = starmap.systems.find((s) => s.id === contextMenuSystemId);
      if (sys) {
        placeOrigin = sys;
        placeGhost = null;
        // Dock the panel to whichever side of the MAP CANVAS the origin is not on, so the ghost stays in
        // sight. Both measurements have to be in the container's frame (which is what contextMenuX is in)
        // and the inset has to clear the rail and the detail sidebar — the container spans those too.
        const cont = starmapContainer?.getBoundingClientRect();
        const svg = svgElement?.getBoundingClientRect();
        if (cont && svg) {
          const svgLeft = svg.left - cont.left;
          placeSide = contextMenuX > svgLeft + svg.width / 2 ? 'left' : 'right';
          placeInset = Math.round((placeSide === 'left' ? svgLeft : cont.right - svg.right) + 16);
        } else {
          placeSide = 'right';
          placeInset = 16;
        }
      }
    }
    closeContextMenu();
  }
  // The distance slider's top end: a tenth of the map's own diagonal, rounded to something friendly, so the
  // range suits a 12 ly neighbourhood and a 4000 ly sector alike without the GM configuring anything.
  $: placeMaxDistance = (() => {
    const perUnit = activeScale.pixelsPerUnit > 0 ? activeScale.pixelsPerUnit : 25;
    const xs = starmap.systems.map((s) => s.position.x), ys = starmap.systems.map((s) => s.position.y);
    if (!xs.length) return 50;
    const span = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / perUnit;
    const raw = Math.max(5, span / 2);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return Math.ceil(raw / mag) * mag;
  })();
  function handlePlaceSystem(pos: { x: number; y: number; z?: number }) {
    placeOrigin = null;
    placeGhost = null;
    dispatch('addsystemat', pos);
  }

  // WS7 — the SIMPLE depth path, for GMs who think in 2D: type how far above or below the map plane the
  // system sits, in the campaign's own distance unit. (Spherical RA/Dec entry is the power tool; this is
  // the plain door.) Stored in MAP units, so it converts through the scale like every other coordinate.
  // G40: the chosen star becomes the map's display centre — the 3D map's polar rings radiate from
  // it and measure distance from it, and Reset View centres on it (zoomed so every star still fits).
  // Campaign data on the starmap, so it rides saves and reaches every player snapshot. Display and
  // navigation only: snap lattices, hex addresses and stored distances never move.
  function handleContextMenuCentre() {
    if (contextMenuSystemId) dispatch('updatestarmap', { ...starmap, gridCenterId: contextMenuSystemId });
    showContextMenu = false;
  }
  function handleContextMenuClearCentre() {
    const next = { ...starmap };
    delete (next as any).gridCenterId;
    dispatch('updatestarmap', next);
    showContextMenu = false;
  }

  function handleContextMenuDepth() {
    if (contextMenuSystemId) {
      const sys = starmap.systems.find((s) => s.id === contextMenuSystemId);
      if (sys) {
        const perUnit = activeScale.pixelsPerUnit > 0 ? activeScale.pixelsPerUnit : 1;
        const unit = starmap.distanceUnit || 'ly';
        const currentUnits = (sys.position.z ?? 0) / perUnit;
        const reply = prompt(
          `Depth of ${sys.name} in ${unit}\n\nPositive is above the map plane, negative below. 0 puts it back on the plane.`,
          String(Number(currentUnits.toFixed(3)))
        );
        if (reply !== null) {
          const v = Number(reply.trim());
          if (Number.isFinite(v)) {
            const nextSystems = starmap.systems.map((s) =>
              s.id === contextMenuSystemId ? { ...s, position: { ...s.position, z: v * perUnit } } : s
            );
            // Depth counts toward distance unless the campaign opted out, so any route touching this
            // system needs its stored distance recomputed — force it even on a diagrammatic map.
            dispatch('updatestarmap', { ...starmap, systems: nextSystems, routes: recomputeScaledRoutes(nextSystems, true) });
          }
        }
      }
    }
    closeContextMenu();
  }

  // Rename the SYSTEM (the map node) independently of its central star — the star name is only the
  // default, so a system can carry its own name (e.g. "Hyperspace bypass hub" vs the star "Sol").
  function handleContextMenuRename() {
    if (contextMenuSystemId) {
      const sys = starmap.systems.find((s) => s.id === contextMenuSystemId);
      const next = prompt('Rename system', sys?.name ?? '');
      if (next !== null && next.trim() && next.trim() !== sys?.name) {
        dispatch('renamesystem', { systemId: contextMenuSystemId, name: next.trim() });
      }
    }
    closeContextMenu();
  }

  function handleContextMenuLink() {
    if (contextMenuSystemId) {
      dispatch('selectsystemforlink', contextMenuSystemId);
    }
    closeContextMenu();
  }

  function handleContextMenuDelete() {
    if (contextMenuSystemId) {
      dispatch('deletesystem', contextMenuSystemId);
    }
    closeContextMenu();
  }

  function handleDeleteSubsector() {
      if (!detectedSubsector || !starmap.travellerMetadata) return;
      
      const subId = detectedSubsector.id;
      const subName = detectedSubsector.name;
      
      if (confirm(`Delete entire subsector ${subName} and all its systems?`)) {
          const newSystems = starmap.systems.filter(s => s.subsectorId !== subId);
          const newImported = starmap.travellerMetadata.importedSubsectors.filter(s => s.id !== subId);
          
          const newStarmap = {
              ...starmap,
              systems: newSystems,
              travellerMetadata: {
                  ...starmap.travellerMetadata,
                  importedSubsectors: newImported
              }
          };
          
          dispatch('updatestarmap', newStarmap);
      }
      closeContextMenu();
  }

  function handleContextMenuTravellerImport() {
      // Snap to nearest hex center if in hex mode
      if (effectiveGridType === 'hex' || effectiveGridType === 'traveller-hex') {
          // Re-calculate closest center using the logic from handleMapContextMenu
          // We can't reuse local vars from that function, so we must recalc or store the snapped coord.
          // contextMenuClickCoords is currently set to the snapped center in handleMapContextMenu!
          // Let's verify...
          // Yes: "contextMenuClickCoords = { x: clickX, y: clickY };" where clickX/Y are updated to closestCenter.
          // So it is already snapped?
          // Let's double check handleMapContextMenu logic.
          
          /* 
             In handleMapContextMenu:
             ...
             clickX = closestCenter.x;
             clickY = closestCenter.y;
             ...
             contextMenuClickCoords = { x: clickX, y: clickY };
          */
          
          // It seems it IS already snapped. 
          // However, the user mentioned "snapping to the centre and stra alignment".
          // If I already snapped it, maybe the issue is that "Import Here" usually implies "This Hex becomes 0101".
          // If the click was on 0202, we want 0101 to be at (0202_x - delta_x, 0202_y - delta_y).
          // But the importer currently takes (originX, originY) and places 0101 AT that location.
          // So if I click 0202, the importer puts "Cronor 0101" at 0202. 
          // That is correct behavior for "Import Here" (Start the subsector at this hex).
          
          travellerImportCoords = { ...contextMenuClickCoords };
      } else {
          travellerImportCoords = { ...contextMenuClickCoords };
      }
      
      showImportModal = true;
      closeContextMenu();
  }

  function handleTravellerImport(event: CustomEvent<any>) {
      const { sector, subsectorCode, rawData } = event.detail;
      const importer = new TravellerImporter();
      
      const { systems, metadata } = importer.processSubsectorData(
          sector,
          subsectorCode,
          rawData,
          travellerImportCoords.x,
          travellerImportCoords.y,
          gridSize,
          rulePack
      );

      const newMetadata = starmap.travellerMetadata || { importedSubsectors: [] };
      if (metadata) {
          newMetadata.importedSubsectors.push(metadata);
      }

      const newStarmap = {
          ...starmap,
          systems: [...starmap.systems, ...systems],
          travellerMetadata: newMetadata
      };

      dispatch('updatestarmap', newStarmap);
      showImportModal = false;
  }

  function handleContextMenuAddTravellerSystem() {
      // Use the same coordinates logic as Import
      travellerImportCoords = { ...contextMenuClickCoords };
      showAddTravellerModal = true;
      closeContextMenu();
  }

  function handleAddTravellerSystem(event: CustomEvent<any>) {
      const { infillKnobs, infillAgeGyr, placeMainWorldInHabitableZone, ...data } = event.detail;
      const importer = new TravellerImporter();

      // G33: the dials the GM set in the modal reach the infill step, which is what
      // importer.ts's own comment always promised.
      const generated = importer.generateTravellerSystem(data, rulePack, { knobs: infillKnobs, ageGyr: infillAgeGyr, placeMainWorldInHabitableZone });
      // A107: the first free spelling of the id at the door, the same rule as the wizard's.
      const id = uniqueSystemId(generated.id, starmap.systems.map((s) => s.id));
      const system = id === generated.id ? generated : { ...generated, id };

      const newSystemNode = {
          id,
          name: data.name,
          position: { x: travellerImportCoords.x, y: travellerImportCoords.y },
          system: system,
          subsectorId: 'manual-add' // Optional marker
      };

      const newStarmap = {
          ...starmap,
          systems: [...starmap.systems, newSystemNode]
      };

      dispatch('updatestarmap', newStarmap);
      showAddTravellerModal = false;
  }
</script>

<div class="starmap-container" class:invert-display={invertDisplay} style="touch-action: none;" bind:this={starmapContainer}>
  <AppShell bind:mode bind:railOpen sheetTitle={starmap.name}>
    <svelte:fragment slot="rail">
      <RailNav
        activeView="starmap"
        rulerOn={measureMode}
        rulerAvailable={isScaled}
        {sizeCompareOn}
        {routesAttention}
        playerConns={{ local: $playerConnections.local, remote: $playerConnections.remote }}
        playerConnSummary={$playerConnections.summary}
        on:ruler={() => { railOpen = false; toggleMeasure(); }}
        on:sizecompare={() => { railOpen = false; sizeCompareOn = !sizeCompareOn; }}
        on:starmap={() => { railOpen = false; }}
        on:new={() => dispatch('new')}
        on:open={() => dispatch('upload')}
        on:save={() => dispatch('download')}
        on:settings={() => dispatch('settings')}
        on:llmsettings={() => dispatch('llmsettings')}
        on:about={() => dispatch('about')}
        on:whatsnew={() => dispatch('whatsnew')}
        on:help={() => dispatch('help')}
        on:navigate={() => (railOpen = false)}
        on:allbodies={() => { railOpen = false; dispatch('allbodies'); }}
        on:findtag={() => { railOpen = false; dispatch('findtag'); }}
        on:allships={() => { railOpen = false; dispatch('allships'); }}
        on:routes={() => { railOpen = false; dispatch('routes'); }}
        on:playerviews={() => { railOpen = false; dispatch('playerviews'); }}
        on:report={() => { railOpen = false; dispatch('report'); }}
        on:clear={() => { railOpen = false; dispatch('clear'); }}
      />
    </svelte:fragment>
    <svelte:fragment slot="canvas">
  <div class="starmap-canvas" bind:this={canvasEl}>
    {#if ensuredTemporal}
      <TimeDisplayOverlay temporal={ensuredTemporal} />
    {/if}
    <BodyPicker
      floating
      nodes={pickerNodes}
      focusedId={null}
      emptyLabel="Starmap"
      placeholder="Search systems & ships…"
      top={mode === 'phone' ? 64 : 56}
      categorize={systemPickerCategorize}
      colorOf={systemPickerColor}
      contextOf={systemPickerContext}
      summaryText={starmapSummary}
      roleOf={(n) => n?.kind === 'construct' ? 'construct' : 'system'}
      filterItems={() => true}
      on:select={handlePickSystem}
    />
    <!-- Desktop: a draggable floating info panel. Phone uses the bottom sheet instead. -->
    {#if mode !== 'phone'}
      <StarmapInfoPanel {starmap} on:update={(e) => dispatch('updatestarmap', e.detail)} />
    {/if}
    <div class="ov-topright">
      {#if mode === 'phone'}<FullscreenButton />{/if}
      <button class="ov-reset" title="Reset view" aria-label="Reset view" on:click={resetView}>⟲{#if !$railCollapsed} Reset View{/if}</button>
    </div>
    <svg
      bind:this={svgElement}
      class="starmap"
      class:with-background={!!bgScreen}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 800 600"
      use:gestures={starmapGestures}
      role="button"
      tabindex="0"
      style="touch-action: none; {bgScreenStyle}"
    >
      <defs>
        <!-- The jet fade, along the beam: bright at the star (the gradient's middle), dimming
             outward, GONE well before the tip — the quick fade the owner asked for. bbox units, so
             one definition serves every jet at every size. -->
        <linearGradient id="sm-jet-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#7fd4ff" stop-opacity="0" />
          <stop offset="0.14" stop-color="#8fdcff" stop-opacity="0.45" />
          <stop offset="0.32" stop-color="#c8f2ff" stop-opacity="0.9" />
          <stop offset="0.5" stop-color="#eafeff" stop-opacity="1" />
          <stop offset="0.68" stop-color="#c8f2ff" stop-opacity="0.9" />
          <stop offset="0.86" stop-color="#8fdcff" stop-opacity="0.45" />
          <stop offset="1" stop-color="#7fd4ff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <g bind:this={groupElement} transform={`translate(${panX}, ${panY}) scale(${zoom})`}>
      <!-- G16 MAP-FIXED BACKGROUND. First child of the world transform, so it is BEHIND the grid,
           the routes and every system, and holds registration with them at any pan or zoom for
           free. `preserveAspectRatio="none"` is exact rather than lax: the height was derived from
           the bitmap's own aspect ratio, so there is nothing left to fit. -->
      {#if bgRect && resolvedBg}
        <image
          href={resolvedBg.url}
          x={bgRect.cx - bgRect.w / 2}
          y={bgRect.cy - bgRect.h / 2}
          width={bgRect.w}
          height={bgRect.h}
          opacity={resolvedBg.opacity}
          preserveAspectRatio="none"
          transform={bgRect.rotationDeg ? `rotate(${bgRect.rotationDeg} ${bgRect.cx} ${bgRect.cy})` : undefined}
          style="pointer-events: none;"
          aria-hidden="true"
        />
      {/if}
      <Grid
        gridType={displayGridType}
        {gridSize} 
        {panX} 
        {panY} 
        {zoom} 
        viewWidth={800} 
        viewHeight={600} 
        originX={0} 
        originY={0} 
        travellerMetadata={starmap.travellerMetadata}
      />
      {#each starmap.routes as route}
        {@const sourceSystem = starmap.systems.find(s => s.id === route.sourceSystemId)}
        {@const targetSystem = starmap.systems.find(s => s.id === route.targetSystemId)}
        {#if sourceSystem && targetSystem}
          {@const strokeWidth = 2}
          {@const midX = (sourceSystem.position.x + targetSystem.position.x) / 2}
          {@const midY = (sourceSystem.position.y + targetSystem.position.y) / 2}
          <line
            x1={sourceSystem.position.x}
            y1={sourceSystem.position.y}
            x2={targetSystem.position.x}
            y2={targetSystem.position.y}
            class="route-clickable-area"
            on:pointerdown={handleRoutePointerDown}
            on:contextmenu={(e) => handleRouteContextMenu(e, route)}
          />
          <line
            x1={sourceSystem.position.x}
            y1={sourceSystem.position.y}
            x2={targetSystem.position.x}
            y2={targetSystem.position.y}
            class="route"
            class:jump-route={route.lineStyle === 'dashed'}
            style="stroke-width: {strokeWidth}px;"
          />
          <!-- A8: constant SCREEN size under zoom, like the system names (A4). Both the font and the
               offset from the line divide by the zoom, cancelling the one factor inherited from the
               world transform. -->
          <text
            x={midX}
            y={midY - 5 * labelK}
            class="route-label"
            style="font-size:{10 * labelK}px; stroke-width:{2 * labelK}px"
            on:pointerdown={handleRoutePointerDown}
            on:contextmenu={(e) => handleRouteContextMenu(e, route)}
          >
            {starmap.unitIsPrefix ? starmap.distanceUnit : ''}{formatRouteDistance(route.distance)}{!starmap.unitIsPrefix ? ` ${starmap.distanceUnit}` : ''}
          </text>
          {#if route.name}
            <!-- Name runs along the line: rotated about the midpoint, flipped to stay readable. -->
            {@const rawAngle = Math.atan2(targetSystem.position.y - sourceSystem.position.y, targetSystem.position.x - sourceSystem.position.x) * 180 / Math.PI}
            {@const nameAngle = rawAngle > 90 ? rawAngle - 180 : rawAngle < -90 ? rawAngle + 180 : rawAngle}
            <!-- The rotation is about the midpoint, so scaling the offset keeps the name the same
                 distance off the line at every zoom; the transform itself needs no change. -->
            <text
              x={midX}
              y={midY + 10 * labelK}
              class="route-name"
              style="font-size:{7 * labelK}px; stroke-width:{1.5 * labelK}px"
              transform={`rotate(${nameAngle}, ${midX}, ${midY})`}
              on:pointerdown={handleRoutePointerDown}
              on:contextmenu={(e) => handleRouteContextMenu(e, route)}
            >
              {route.name}
            </text>
          {/if}
        {/if}
      {/each}

      <!-- Active journeys, placed by deriving from the log at the current clock: a moving ship
           (trail behind, dashed path ahead) while in transit, or a static glyph when stranded. -->
      {#each activeJourneys as journey (journey.id)}
        {@const p = constructDisplayPlacement(starmap, journey.shipId, journeyNowSec)}
        {@const ship = journeyShip(journey)}
        {@const fill = ship?.icon_color || '#ffd23f'}
        {#if p.kind === 'transit'}
          {@const from = (journey.fromX != null && journey.fromY != null) ? { position: { x: journey.fromX, y: journey.fromY }, name: journey.fromLabel || 'Deep space' } : systemById(journey.fromSystemId)}
          {@const to = (journey.toX != null && journey.toY != null) ? { position: { x: journey.toX, y: journey.toY }, name: journey.toLabel || 'Deep space' } : systemById(journey.toSystemId)}
          {#if from && to}
            <line class="journey-trail" x1={from.position.x} y1={from.position.y} x2={p.x} y2={p.y} />
            <line class="journey-ahead" x1={p.x} y1={p.y} x2={to.position.x} y2={to.position.y} />
            {#if journey.cannotStop}
              <!-- Can't brake: the powered leg (yellow) reaches the destination, then it drifts on (red),
                   shown from departure so you can see the overshoot — and the slingshot — coming. The
                   drift heading is the incoming direction turned by the star's flyby deflection. -->
              {@const turn = flybyTurn(starmap, journey, from.position, to.position)}
              {@const ddx0 = to.position.x - from.position.x}
              {@const ddy0 = to.position.y - from.position.y}
              {@const ddx = turn ? ddx0 * Math.cos(turn) - ddy0 * Math.sin(turn) : ddx0}
              {@const ddy = turn ? ddx0 * Math.sin(turn) + ddy0 * Math.cos(turn) : ddy0}
              {@const dmag = Math.hypot(ddx, ddy) || 1}
              <line class="journey-drift" x1={to.position.x} y1={to.position.y} x2={to.position.x + (ddx / dmag) * 4000} y2={to.position.y + (ddy / dmag) * 4000} />
            {/if}
            <g class="journey-ship" role="button" tabindex="0" transform="translate({p.x}, {p.y})"
               on:pointerdown|stopPropagation={() => requestCancelJourney(journey, p.x, p.y)}
               on:keydown={(e) => { if (e.key === 'Enter') requestCancelJourney(journey); }}>
              <title>{journey.shipName} → {journey.toBodyName || to.name} ({Math.round(p.frac * 100)}%) — click for options</title>
              {#if ship?.icon_type === 'circle'}<circle r="5" {fill} stroke={EDGE_TRANSIT} stroke-width="1.6" />
              {:else}<path d={iconPath(ship?.icon_type)} {fill} stroke={EDGE_TRANSIT} stroke-width="1.6" />{/if}
              <text class="journey-label" x="8" y="3">{journey.shipName}</text>
              {#if ship?.object_playerhidden}<g class="hidden-eye" transform="translate(7,-7) scale(0.5)" pointer-events="none"><title>Hidden from players — not shown in the field guide</title><path d="M-5 0 C -3 -3.2, 3 -3.2, 5 0 C 3 3.2, -3 3.2, -5 0 Z" fill="none" stroke="#ff6b6b" stroke-width="1.4" /><circle cx="0" cy="0" r="1.5" fill="#ff6b6b" /><line x1="-6" y1="4.5" x2="6" y2="-4.5" stroke="#ff6b6b" stroke-width="1.6" /></g>{/if}
            </g>
          {/if}
        {:else if p.kind === 'adrift'}
          <g class="journey-ship adrift" role="button" tabindex="0" transform="translate({p.x}, {p.y})"
             on:pointerdown|stopPropagation={() => requestCancelJourney(journey, p.x, p.y)}
             on:keydown={(e) => { if (e.key === 'Enter') requestCancelJourney(journey); }}>
            <title>{journey.shipName} — {(p.vx || p.vy) ? 'coasting (out of fuel to stop)' : 'stranded'} in interstellar space. Click for options.</title>
            {#if p.vx || p.vy}
              {@const mag = Math.hypot(p.vx, p.vy) || 1}
              <!-- Project the onward heading a long way so a fly-by visibly tears off across (and off) the
                   map; the SVG clips it at the edge. -->
              <line class="journey-drift" x1="0" y1="0" x2={(p.vx / mag) * 4000} y2={(p.vy / mag) * 4000} />
            {/if}
            {#if ship?.icon_type === 'circle'}<circle r="5.5" {fill} stroke={EDGE_STRANDED} stroke-width="2.2" />
            {:else}<path d={iconPath(ship?.icon_type)} {fill} stroke={EDGE_STRANDED} stroke-width="2.2" />{/if}
            <text class="journey-label" x="8" y="3">{journey.shipName} (adrift)</text>
            {#if ship?.object_playerhidden}<g class="hidden-eye" transform="translate(7,-7) scale(0.5)" pointer-events="none"><title>Hidden from players — not shown in the field guide</title><path d="M-5 0 C -3 -3.2, 3 -3.2, 5 0 C 3 3.2, -3 3.2, -5 0 Z" fill="none" stroke="#ff6b6b" stroke-width="1.4" /><circle cx="0" cy="0" r="1.5" fill="#ff6b6b" /><line x1="-6" y1="4.5" x2="6" y2="-4.5" stroke="#ff6b6b" stroke-width="1.6" /></g>{/if}
          </g>
        {:else if p.kind === 'system' && p.systemId === journey.toSystemId}
          <!-- Arrived: parked marker at the destination (until reconcile moves the node into it). -->
          {@const to = systemById(journey.toSystemId)}
          {#if to}
            <g class="journey-ship arrived" role="button" tabindex="0" transform="translate({to.position.x}, {to.position.y})"
               on:pointerdown|stopPropagation={() => requestCancelJourney(journey, to.position.x, to.position.y)}
               on:keydown={(e) => { if (e.key === 'Enter') requestCancelJourney(journey); }}>
              <title>{journey.shipName} — arrived at {to.name}. Click for options.</title>
              {#if ship?.icon_type === 'circle'}<circle r="5" {fill} stroke={EDGE_ARRIVED} stroke-width="1.8" />
              {:else}<path d={iconPath(ship?.icon_type)} {fill} stroke={EDGE_ARRIVED} stroke-width="1.8" />{/if}
              {#if ship?.object_playerhidden}<g class="hidden-eye" transform="translate(7,-7) scale(0.5)" pointer-events="none"><title>Hidden from players — not shown in the field guide</title><path d="M-5 0 C -3 -3.2, 3 -3.2, 5 0 C 3 3.2, -3 3.2, -5 0 Z" fill="none" stroke="#ff6b6b" stroke-width="1.4" /><circle cx="0" cy="0" r="1.5" fill="#ff6b6b" /><line x1="-6" y1="4.5" x2="6" y2="-4.5" stroke="#ff6b6b" stroke-width="1.6" /></g>{/if}
            </g>
          {/if}
        {/if}
      {/each}

          {#each starmap.systems as systemNode}
        {@const hl = systemMarkers(systemNode, activeHighlights, $tagCategories)}
        {#if hl.shown.length}
          <!-- Same column as the name, starting below it — and below the depth cue when that is shown,
               which is why this needs the same predicate rather than a guess. The group is SCALED by
               labelK, so everything inside is in screen px: `off` is a pixel figure. -->
          {@const col = labelColumn(systemNode, labelK, $starmapUiStore.starScale, STAR_R)}
          {@const off = zDepthOn && (systemNode.position.z ?? 0) !== 0 ? 20 : 9}
          <g class="hl-markers" transform="translate({col.x}, {col.topY + off * labelK}) scale({labelK})" pointer-events="none" style="font-size:{markerPill.fontPx}px; font-family:{markerPill.fontFamily}">
            {#each hl.shown as m, i (m.key)}
              {#if m.style === 'ring' || m.style === 'both'}
                <!-- A ring encircles the STAR, so it has to undo the column offset. Inside this group
                     one unit is one screen px, and the glyph's half-extent is a screen figure too now
                     (glyphHalf returns world = px * labelK, so times zoom is px again). Derived rather
                     than the old hardcoded (-8, 10), which was tuned to the origin this transform used
                     to have. -->
                {@const half = glyphHalf(systemNode, labelK, $starmapUiStore.starScale, STAR_R)}
                <circle cx={-(half.w * zoom + LABEL_GAP_PX)} cy={half.h * zoom - off} r={9 + i * 2.5} fill="none" stroke={m.color} stroke-width="1.4" />
              {/if}
              {#if m.style !== 'ring'}
                {@const p = tagPillSvg(tagPillText(m), 0, i * markerPill.rowStep, markerPill)}
                <rect x={p.x} y={p.y} width={p.width} height={p.height} rx={p.rx} fill={m.color} />
                <text x={p.textX} y={p.textY} class="hl-text" fill={m.textColor}>{tagPillText(m)}</text>
              {/if}
            {/each}
            {#if hl.overflow}
              {@const p = tagPillSvg(`+${hl.overflow}`, 0, hl.shown.length * markerPill.rowStep, markerPill)}
              <rect x={p.x} y={p.y} width={p.width} height={p.height} rx={p.rx} fill={TAG_PILL_OVERFLOW_BG} />
              <text x={p.textX} y={p.textY} class="hl-text" fill={TAG_PILL_OVERFLOW_FG}>+{hl.overflow}</text>
            {/if}
          </g>
        {/if}
        {@const visualStars = getObservedStars(systemNode.system, systemNode.id, starmap)}
        {@const slots = clusterLayout(membersOf(visualStars), $starmapUiStore.starScale)}
        <g
          role="button"
          tabindex="0"
          class:hl-dim={highlightsActive && !systemMatches(systemNode, activeHighlights, $tagCategories)}
          on:pointerdown={(e) => handleSystemPointerDown(e, systemNode.id)}
          on:click={(e) => handleStarClick(e, systemNode.id)}
          on:dblclick={() => handleStarDblClick(systemNode.id)}
          on:contextmenu={(e) => handleStarContextMenu(e, systemNode.id)}
          on:keydown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleStarClick(e, systemNode.id); }}
          on:pointerenter={(e) => showStarSummary(e, systemNode)}
          on:pointermove={moveStarSummary}
          on:pointerleave={hideStarSummary}
          on:pointerdown|capture={hideStarSummary}
        >
          {#if isSystemHidden(systemNode)}
            <!-- Crossed-eye reminder: this system's main star is player-hidden, so it won't appear
                 in the players' field guide. -->
            <g class="hidden-eye" transform="translate({systemNode.position.x + 6}, {systemNode.position.y - 6}) scale(0.7)" pointer-events="none">
              <title>Hidden from players (main star hidden) — not shown in the field guide</title>
              <path d="M-5 0 C -3 -3.2, 3 -3.2, 5 0 C 3 3.2, -3 3.2, -5 0 Z" fill="none" stroke="#ff6b6b" stroke-width="1" />
              <circle cx="0" cy="0" r="1.5" fill="#ff6b6b" />
              <line x1="-6" y1="4.5" x2="6" y2="-4.5" stroke="#ff6b6b" stroke-width="1.2" />
            </g>
          {/if}
          {#if visualStars.length === 0}
              <!-- Fallback for empty/invalid system -->
              <circle cx={systemNode.position.x} cy={systemNode.position.y} r={3 * labelK} fill="#555" />
          {:else}
              <!-- G26/C17: ONE loop over the shared layout — the old hand-written 1/2/3/4+ branches
                   drew the same arrangement with r = 5 WORLD units. Every figure here is screen px
                   times labelK: the member offset, the radius (its band at the GM scaler) and the
                   decorations, which are the star's TAGS drawn as marks — the shed shell under the
                   disc, the jet through it, the flare sparks on its limb. Same tags the 3D map reads. -->
              {#each visualStars as s, i (s.id)}
                {@const slot = slots[i] ?? { dx: 0, dy: 0, scale: 1 }}
                {@const r = STAR_R * slot.scale * labelK}
                {@const sx = systemNode.position.x + slot.dx * STAR_R * labelK}
                {@const sy = systemNode.position.y + slot.dy * STAR_R * labelK}
                {#if s.shedding}
                  <circle class="star-shell" cx={sx} cy={sy} r={r * (s.shedding >= 2 ? 2.6 : 2)} style="stroke:{s.color}; stroke-width:{r * (s.shedding >= 2 ? 0.5 : 0.32)}px; opacity:{s.shedding >= 2 ? 0.42 : 0.28}" />
                {/if}
                <!-- G54: THE OCCLUSION RING, and its GAPS ARE THE LIGHT STILL GETTING OUT — a 30%
                     swarm draws a ring 30% closed, a complete Dyson sphere draws a closed one. Drawn
                     from ONE number on the glyph record, exactly like the jet and the shed shell, and
                     from the shared arc list so this map and the player's and the 3D one agree. -->
                {#if s.occluded > 0}
                  {@const arcs = occlusionRingArcs(s.occluded)}
                  {#if arcs}
                    <g class="star-occluded" style="stroke-width:{r * OCCLUSION_RING.widthMul}px">
                      {#each arcs as a, ai (ai)}
                        <path d={ringArcPath(sx, sy, r * OCCLUSION_RING.radiusMul, a)} />
                      {/each}
                    </g>
                  {/if}
                {/if}
                {#if s.jets}
                  <!-- A jet NARROWS TO THE STAR and widens as it goes, the cyan-white core inside a
                       soft sheath, fading out along the beam (the gradient) and gone by the tip —
                       the 3D map's look, at three-quarters the old length with a quick fade (owner,
                       2026-08-19). Two cones per layer, drawn as one bowtie polygon each. -->
                  {@const jl = r * (s.jets >= 2 ? 4 : 3)}
                  {@const w0 = r * 0.14}
                  {@const wt = r * (s.jets >= 2 ? 0.8 : 0.62)}
                  {@const wc = r * (s.jets >= 2 ? 0.32 : 0.25)}
                  <polygon class="star-jet-sheath" points="{sx - w0},{sy} {sx - wt},{sy - jl} {sx + wt},{sy - jl} {sx + w0},{sy} {sx + wt},{sy + jl} {sx - wt},{sy + jl}" />
                  <polygon class="star-jet" points="{sx - w0 * 0.5},{sy} {sx - wc},{sy - jl * 0.95} {sx + wc},{sy - jl * 0.95} {sx + w0 * 0.5},{sy} {sx + wc},{sy + jl * 0.95} {sx - wc},{sy + jl * 0.95}" />
                {/if}
                <circle
                  cx={sx}
                  cy={sy}
                  r={r}
                  style="fill: {s.color};"
                  class="star"
                  class:selected={systemNode.id === selectedSystemForLink}
                  class:bh-active={s.bh === 'active'}
                  class:bh-quiescent={s.bh === 'quiescent'}
                />
                {#if s.flares && !s.bh}
                  <g class="star-flares" style="stroke:{s.color}; stroke-width:{r * 0.26}px">
                    {#each [0.785, 2.356, 3.927, 5.498] as a}
                      <line x1={sx + Math.cos(a) * r * 1.2} y1={sy + Math.sin(a) * r * 1.2} x2={sx + Math.cos(a) * r * 1.75} y2={sy + Math.sin(a) * r * 1.75} />
                    {/each}
                  </g>
                {/if}
              {/each}
              {#if visualStars.length > 4}
                  <text
                    x={systemNode.position.x}
                    y={systemNode.position.y + 15 * labelK}
                    class="plus-indicator"
                    style="font-size:{14 * labelK}px; stroke-width:{2 * labelK}px"
                    text-anchor="middle"
                  >+</text>
              {/if}
          {/if}
        </g>
        <!-- The name takes the TOP of the label column (owner, 2026-08-17), with the badges below it
             rather than beside it, so the two can no longer collide. 11px rather than 12: at the old
             size a long name dominated a crowded sector. -->
        {@const col = labelColumn(systemNode, labelK, $starmapUiStore.starScale, STAR_R)}
        <text
          x={col.x}
          y={col.topY}
          class="star-label"
          style="font-size:{11 * labelK}px; stroke-width:{2 * labelK}px"
        >
          {systemNode.name}
        </text>
        <!-- WS7 DEPTH CUE: the GM map is 2D and cannot show height, so a system that sits off the plane
             says so in words. Without this, editing depth here is editing blind — you would only see the
             result by switching to the 3D view. Signed, in the campaign's own unit.
             A12: hidden when the campaign has opted out of counting depth — an annotation of a number
             that no longer affects any distance is noise. Gated on `zCounts`, the one predicate for
             that flag, so this can never disagree with what the measure tool is actually doing. -->
        {#if zDepthOn && (systemNode.position.z ?? 0) !== 0}
          {@const dz = (systemNode.position.z ?? 0) / activeScale.pixelsPerUnit}
          <text
            x={col.x}
            y={col.topY + 11 * labelK}
            class="depth-label"
            style="font-size:{9 * labelK}px"
          >{dz > 0 ? '+' : ''}{Math.abs(dz) < 10 ? dz.toFixed(1) : Math.round(dz)} {activeScale.unit}</text>
        {/if}
      {/each}

      <!-- Real-sky import footprint: the live ring showing where an imported region will land and
           which existing systems it will surround, updating as the dialogue's radius slides. -->
      {#if showRealSkyModal && realSkyPreviewR > 0}
        <circle class="realsky-ring" cx={realSkyAnchor.x} cy={realSkyAnchor.y} r={realSkyPreviewR} />
        <circle class="realsky-anchor" cx={realSkyAnchor.x} cy={realSkyAnchor.y} r="3" />
      {/if}

      <!-- WS7b GHOST: where the system being placed would land. A tether back to the origin so the bearing
           is unmistakable, a dashed ring for the system itself, and — when it has depth — the same signed
           label the real systems carry, since a flat map cannot show height any other way. -->
      {#if placeOrigin && placeGhost}
        {@const gz = (placeGhost.z ?? 0) / (activeScale.pixelsPerUnit > 0 ? activeScale.pixelsPerUnit : 1)}
        <line class="ghost-tether" x1={placeOrigin.position.x} y1={placeOrigin.position.y} x2={placeGhost.x} y2={placeGhost.y} />
        <circle class="ghost-ring" cx={placeGhost.x} cy={placeGhost.y} r="9" />
        <circle class="ghost-core" cx={placeGhost.x} cy={placeGhost.y} r="3" />
        <text class="ghost-label" x={placeGhost.x + 14 * labelK} y={placeGhost.y + 5 * labelK} style="font-size:{10 * labelK}px">New system</text>
        {#if zCounts(starmap) && Math.abs(gz) > 1e-6 && activeScale.pixelsPerUnit > 0}
          <text class="depth-label" x={placeGhost.x + 14 * labelK} y={placeGhost.y + 16 * labelK} style="font-size:{9 * labelK}px"
          >{gz > 0 ? '+' : ''}{Math.abs(gz) < 10 ? gz.toFixed(1) : Math.round(gz)} {activeScale.unit}</text>
        {/if}
      {/if}

      <!-- Measure tool overlay: line + distance between the two picked targets (stars or ships). -->
      {#if measureMode && mA}
        <circle class="measure-pt" cx={mA.x} cy={mA.y} r="4" />
        {#if mB}
          <line class="measure-line" x1={mA.x} y1={mA.y} x2={mB.x} y2={mB.y} />
          <circle class="measure-pt" cx={mB.x} cy={mB.y} r="4" />
          <text
            class="measure-label"
            x={(mA.x + mB.x) / 2}
            y={(mA.y + mB.y) / 2 - 6 * labelK}
            text-anchor="middle"
            style="font-size:{11 * labelK}px; stroke-width:{3 * labelK}px"
          >{measureDist} {activeScale.unit}</text>
        {/if}
      {/if}
      </g>
    </svg>
    <!-- A82: the hover card sits OUTSIDE the svg — it is HTML, so it wraps text, takes the house
         chrome and never inherits the map's pan/zoom transform. -->
    <StarSummaryCard summary={hoverSummary} x={hoverX} y={hoverY} bounds={hoverBounds} />
    {#if sizeCompareOn}
      <SizeComparisonView
        items={itemsForStarmap(starmap)}
        scope="starmap"
        mapId={starmap?.id ?? null}
        {mode}
        selectedId={sizeCompareSelected}
        on:select={(e) => (sizeCompareSelected = e.detail.id)}
        on:close={() => (sizeCompareOn = false)}
      />
    {/if}
    {#if highlightKey.length || highlightNoteOpen}
      <!-- The key. Screen-fixed like the scale bar, not part of the panned/zoomed scene. While a
           highlight is fading systems it is also the NOTE that says so: what is highlighted, how
           many systems that has faded, and a Clear. -->
      <div class="hl-key" class:hl-note={highlightNoteOpen} role={highlightNoteOpen ? 'status' : undefined}>
        {#if highlightNoteOpen}
          <span class="hl-key-top">
            <span class="hl-key-head">Highlighting: <span class="hl-key-names">{highlightNames.join(', ')}</span></span>
            <button type="button" class="hl-key-x" aria-label="Hide this note"
              title="Hide this note. The highlight stays on."
              on:click={() => (highlightNoteDismissedFor = highlightSelectionKey)}>×</button>
          </span>
        {:else}
          <span class="hl-key-head">Highlighted</span>
        {/if}
        {#each highlightKey as k (k.label)}
          <span class="hl-key-row"><span class="hl-key-dot" style="background:{k.color}"></span>{k.label}</span>
        {/each}
        {#if highlightNoteOpen}
          <span class="hl-key-foot">
            <span class="hl-key-count">
              {#if fadedSystemCount === 0}Every system carries it.
              {:else if fadedSystemCount === totalSystemCount}Nothing on this map carries it, so all {totalSystemCount} {totalSystemCount === 1 ? 'system is' : 'systems are'} faded.
              {:else}{fadedSystemCount} {fadedSystemCount === 1 ? 'system' : 'systems'} faded.{/if}
            </span>
            <button type="button" class="hl-key-clear" on:click={clearHighlights}
              title="Stop highlighting. Clears the selection on your maps and the players'.">Clear</button>
          </span>
        {/if}
      </div>
    {/if}
    <StarmapScaleBar
      {zoom}
      {svgScale}
      calibration={{ pixelsPerUnit: activeScale.pixelsPerUnit }}
      distanceUnit={starmap.distanceUnit}
      unitIsPrefix={starmap.unitIsPrefix}
      isScaled={scaleBarVisible}
    />
    <!-- G28: the campaign's undo/redo. Same component as the system view's, handed the STARMAP
         history instead - moving, renaming, adding and deleting systems, the routes, and the map's
         own description and notes. The two views are never on screen together, so one pill each. -->
    <UndoPill {mode} status={starmapUndoStatus} undo={undoStarmap} redo={redoStarmap}
      clip={$detectedClip} clipPulse={$clipPulse} />

    {#if ensuredTemporal}
      <div class="time-overlay" class:phone={mode === 'phone'} use:chrome>
        <TimeControls
          compact={mode === 'phone'}
          temporal={ensuredTemporal}
          on:updatetemporal={handleTemporalUpdate}
          on:resetdisplay={handleResetDisplay}
          on:setactual={handleSetActual}
        />
      </div>
    {/if}
  </div>
    </svelte:fragment>
  </AppShell>

  <!-- Phone only: starmap Description + GM Notes in a bottom sheet (the draggable floating
       panel is desktop-only). Rendered directly (not via the AppShell detail slot) so the
       desktop right panel stays collapsed.
       A52 — THIS IS THE BAR THE USER REPORTED. There is deliberately NO condition here: BottomSheet
       marks itself `use:chrome`, so an open dialog on a small screen hides it through the one rule in
       styles/tokens.css. It carries the only phone route to the starmap description and the GM notes,
       so it is hidden rather than unmounted and comes back holding exactly what it held. -->
  {#if mode === 'phone'}
    <BottomSheet title={starmap.name}>
      <div class="starmap-detail-mobile">
        <label class="sdm-field">
          <span class="sdm-label">Description</span>
          <textarea bind:value={starmap.description} on:change={() => dispatch('updatestarmap', starmap)} placeholder="Describe this starmap…" rows="4"></textarea>
        </label>
        <label class="sdm-field">
          <span class="sdm-label gm">GM Notes</span>
          <textarea bind:value={starmap.gmNotes} on:change={() => dispatch('updatestarmap', starmap)} placeholder="Secret GM-only notes…" rows="5"></textarea>
        </label>
      </div>
    </BottomSheet>
  {/if}

  {#if showContextMenu}
    <div class="context-menu" style="left: {contextMenuX}px; top: {contextMenuY}px;">
      <ul>
        {#if contextMenuRoute}
            <li on:click={handleContextMenuEditRoute}>Edit Link…</li>
        {:else if contextMenuSystemId}
            <li on:click={handleContextMenuRename}>Rename System…</li>
            <li on:click={handleContextMenuDepth}>Set Depth…</li>
            {#if starmap.gridCenterId === contextMenuSystemId}
              <li on:click={handleContextMenuClearCentre}>Clear Map Centre</li>
            {:else}
              <li on:click={handleContextMenuCentre}>Centre Map Here</li>
            {/if}
            <li on:click={handleContextMenuAddNear}>Add System near here…</li>
            <!-- The other half of the paste below it, and deliberately directly above it: this is
                 what fills the buffer that one reads. Named "Copy System" rather than "Copy" because
                 the menu also offers to paste a body INTO this system, and two bare verbs would not
                 say which scale each works at. -->
            <li on:click={handleContextMenuCopySystem}>Copy System</li>
            <!-- Paste into the system that was right-clicked. The system is known, the host is not,
                 so this opens the paste screen with the system already chosen - which is the shape
                 the owner picked for the starmap on 2026-09-03. -->
            {#if $detectedClip}
              <li on:click={handleContextMenuPasteInto}>
                Paste {$detectedClip.label} into this system
              </li>
            {:else if clipHint}
              <li class="disabled" title="This browser will not let a page read the clipboard, so the app cannot see what you copied until you paste it.">{clipHint}</li>
            {/if}
            <li on:click={handleContextMenuLink}>
              {#if selectedSystemForLink === null}
                Start Link
              {:else if selectedSystemForLink === contextMenuSystemId}
                Cancel Link
              {:else}
                Complete Link
              {/if}
            </li>
            <li on:click={handleContextMenuDelete}>Delete System</li>
        {:else}
                    {#if pendingSystemName}
                      <li class="pending-place" on:click={handleContextMenuPlacePending}>Add {pendingSystemName} here</li>
                    {/if}
                    <li on:click={handleContextMenuAddSystem}>Add System Here</li>
                    <!-- SHOWN, AND GREYED WHEN IT DOES NOT APPLY (owner, 2026-09-06: "show but grey
                         out if not applicable"). Only a star and what orbits it can become a system
                         on the map; a planet or a ship in empty space has nothing to go round. The
                         item stays visible with the reason in its tooltip, so the GM can see the
                         whole shape of what paste can do rather than wondering where it went. -->
                    {#if $detectedClip}
                      <li
                        class:disabled={!pasteAsSystem.ok}
                        title={pasteAsSystem.ok ? '' : pasteAsSystem.problem}
                        on:click={() => { if (pasteAsSystem.ok) handleContextMenuPasteAsSystem(); }}
                      >
                        Paste {$detectedClip.label} here
                      </li>
                      <!-- AND THE ROUTE A PLANET ACTUALLY HAS. Owner, 2026-09-06, on pasting Jupiter
                           and its moons into empty space: *"on the right click menu never lets me
                           place them. If you tried pasting at the starmap level it asks for the
                           system to include it in"*. Greying the first item said WHY it could not be
                           a system of its own and then left him with nowhere to go; a planet has a
                           perfectly good home, it just needs to be asked which one. This opens the
                           paste screen with no system chosen, so it asks - which is the shape the
                           owner picked for the starmap on 2026-09-03. -->
                      <li on:click={handleContextMenuPasteIntoAny}>
                        Paste {$detectedClip.label} into a system…
                      </li>
                    {:else if clipHint}
                      <li class="disabled" title="This browser will not let a page read the clipboard, so the app cannot see what you copied until you paste it.">{clipHint}</li>
                    {/if}
                    <li on:click={handleContextMenuRealSky}>Import Real Stars Here…</li>
                    {#if $starmapUiStore.travellerMode}
                        <li on:click={handleContextMenuAddTravellerSystem}>Add Traveller UWP Here</li>
                        <li on:click={handleContextMenuTravellerImport}>Add Traveller Map SubSector Here</li>
                        {#if detectedSubsector}
                            <li on:click={handleDeleteSubsector} class="danger">
                                Delete {detectedSubsector.sectorName ? detectedSubsector.sectorName + ' ' : ''}Subsector {detectedSubsector.subsectorCode}{detectedSubsector.name !== 'Subsector ' + detectedSubsector.subsectorCode ? ' (' + detectedSubsector.name + ')' : ''}
                            </li>
                        {/if}
                    {/if}
                  {/if}
                </ul>
              </div>
          {/if}

  {#if placeOrigin}
    <SystemPlacementDialog
      originName={placeOrigin.name}
      originPos={placeOrigin.position}
      unit={activeScale.unit}
      pixelsPerUnit={activeScale.pixelsPerUnit}
      maxDistance={placeMaxDistance}
      side={placeSide}
      inset={placeInset}
      on:change={(e) => (placeGhost = e.detail)}
      on:place={(e) => handlePlaceSystem(e.detail)}
      on:cancel={() => { placeOrigin = null; placeGhost = null; }}
    />
  {/if}

  {#if showImportModal}
      <ImportTravellerModal
          showModal={showImportModal}
          on:import={handleTravellerImport}
          on:close={() => showImportModal = false}
      />
  {/if}

  {#if showRealSkyModal}
      <RealSkyImportModal
          {rulePack}
          mode="append"
          anchorPx={realSkyAnchor}
          existingSystems={starmap.systems}
          pixelsPerUnit={activeScale.pixelsPerUnit > 0 ? activeScale.pixelsPerUnit : 43.30127018922193}
          on:previewRadius={(e) => (realSkyPreviewR = e.detail)}
          on:import={handleRealSkyAppend}
          on:close={() => { showRealSkyModal = false; realSkyPreviewR = 0; }}
      />
  {/if}

  {#if showAddTravellerModal}
      <AddTravellerSystemModal 
          showModal={showAddTravellerModal} 
          {rulePack}
          on:generate={handleAddTravellerSystem} 
          on:close={() => showAddTravellerModal = false} 
      />
  {/if}

  {#if showAlphaDisclaimer}
    <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
    <div class="alpha-disclaimer-overlay" on:click|stopPropagation>
      <div class="alpha-modal" on:click|stopPropagation>
        <h2>DANGER --- DANGER</h2>
        <h3>You are entering the Alpha Zone</h3>
        
        <p>Over the next few months, I want to mess around with Generation V2 functionality.</p>
        <p>You are very welcome to jump in, have a play, and share feedback on the Discord forum.</p>
        <p><strong>Just bear in mind: this is not complete.</strong> For example, it does not generate full star systems yet.</p>
        <p>Right now, it is basically a proof of concept — a place to try out a bunch of ideas, see what works, and figure out what people actually like.</p>
        <p>The goal is to move away from the current simple procedural generation and head more toward physical simulation.</p>
        <p>Have a poke around, break things, see what you find, and let me know what feels good, what feels weird, and what feels rubbish.</p>

        <div class="alpha-buttons">
          <button class="cancel-alpha" on:click={cancelAlpha}>Get me out of here...</button>
          <button class="proceed-alpha" on:click={proceedAlpha}>Lemme see...</button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  /* Alpha Disclaimer Styles */
  .alpha-disclaimer-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.85);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 5000;
    backdrop-filter: blur(4px);
  }

  .alpha-modal {
    background: var(--bg-panel);
    border: 2px solid var(--status-bad);
    padding: 2.5rem;
    border-radius: 12px;
    max-width: 600px;
    width: 90%;
    box-shadow: 0 0 50px rgba(229, 62, 62, 0.3);
    text-align: left;
    color: var(--text);
  }

  .alpha-modal h2 {
    color: var(--status-bad);
    margin-top: 0;
    text-align: center;
    letter-spacing: 2px;
    font-family: monospace;
  }

  .alpha-modal h3 {
    color: #f6ad55;
    text-align: center;
    margin-bottom: 1.5rem;
  }

  .alpha-modal p {
    line-height: 1.6;
    margin-bottom: 1rem;
    color: var(--text);
  }

  .alpha-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 2rem;
  }

  .alpha-buttons button {
    flex: 1;
    padding: 12px;
    border-radius: 6px;
    font-weight: bold;
    cursor: pointer !important;
    border: none;
    transition: all 0.2s;
    pointer-events: auto;
  }

  .cancel-alpha {
    background: #4a5568;
    color: white;
  }

  .cancel-alpha:hover {
    background: #2d3748 !important;
  }

  .proceed-alpha {
    background: var(--status-bad);
    color: white;
  }

  .proceed-alpha:hover {
    background: #c53030 !important;
    box-shadow: 0 0 15px rgba(229, 62, 62, 0.5);
  }

  /* The system a link is waiting to place is the one thing the GM came to this menu for. */
  .context-menu li.pending-place {
    color: var(--accent, #7aa2f7);
    font-weight: 600;
  }
  .context-menu li.disabled {
    opacity: 0.45;
    cursor: default;
  }
  .context-menu li.disabled:hover {
    background: none;
  }
  .context-menu {
    position: absolute;
    background-color: var(--bg-panel);
    border: 1px solid var(--border);
    border-radius: 5px;
    z-index: 100;
    color: var(--text);
  }
  .context-menu ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .context-menu li {
    padding: 0.5em 1em;
    cursor: pointer;
  }
  .context-menu li:hover {
    background-color: var(--bg-control-hover);
  }

  .starmap-container {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .starmap-detail-mobile {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .sdm-field { display: flex; flex-direction: column; gap: 4px; }
  .sdm-label {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-faint, #8a8f9a);
  }
  .sdm-label.gm { color: var(--accent, #ff5a1f); }
  .starmap-detail-mobile textarea {
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
    background: var(--bg-panel, #14161c);
    border: 1px solid var(--border, #2a2d36);
    border-radius: 6px;
    color: var(--text, #e8e8e8);
    padding: 8px;
    font: inherit;
    font-size: 0.9rem;
  }
  .ov-topright {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 56;
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }
  .ov-reset {
    height: 32px;
    padding: 0 10px;
    display: flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--border, #2a2d36);
    border-radius: 8px;
    background: color-mix(in srgb, var(--bg-panel, #14161c) 86%, transparent);
    color: var(--text, #e8e8e8);
    font-size: 0.9rem;
    cursor: pointer;
    opacity: 0.55;
    backdrop-filter: blur(6px);
    white-space: nowrap;
  }
  .ov-reset:hover { opacity: 1; background: var(--bg-control-hover, #232733); }
  .ov-reset.active { opacity: 1; border-color: var(--accent, #5b8def); color: var(--accent, #5b8def); }
  .measure-line { stroke: var(--accent, #5b8def); stroke-width: 1.5; stroke-dasharray: 5 4; vector-effect: non-scaling-stroke; }
  .measure-pt { fill: var(--accent, #5b8def); }
  .measure-label { fill: var(--accent, #5b8def); font-size: 11px; font-weight: 600; paint-order: stroke; stroke: #000; stroke-width: 3px; stroke-linejoin: round; }
  .time-overlay {
    position: absolute;
    bottom: 14px;
    left: 14px;
    z-index: 55;
    max-width: min(460px, calc(100% - 28px));
  }
  .time-overlay.phone {
    position: fixed;
    z-index: 1150;
    bottom: 98px;
    left: 84px; /* clear the bottom-left menu FAB */
    right: 8px;
    transform: none;
    width: auto;
  }
  .starmap-canvas {
    position: relative;
    flex: 1;
    min-height: 0;
    /* Fill the AppShell canvas slot (desktop grid row / phone inset:0 wrapper),
       which aren't flex containers — so flex:1 alone gives no height and the SVG
       falls back to its 800x600 aspect ratio. height:100% makes it fill. */
    height: 100%;
  }

  .starmap-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 0.5rem 0;
    flex-shrink: 0; /* Prevent header from shrinking */
    margin-top: 10px;
    margin-bottom: 10px;
    gap: 10px;
  }

  .starmap-header h1 {
    margin: 0;
    font-size: 1.5rem;
  }

  .starmap-heading {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }


  .header-controls {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  
  .header-controls label {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.9em;
      color: var(--text-muted);
      cursor: pointer;
      white-space: nowrap;
  }

  .dropdown {
    position: relative;
    display: inline-block;
  }

  .dropdown-content {
    display: block;
    position: absolute;
    background-color: var(--bg-panel);
    min-width: 200px;
    box-shadow: 0px 8px 16px 0px rgba(0,0,0,0.5);
    z-index: 1000;
    right: 0;
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 5px 0;
  }

  .dropdown-content button {
    color: var(--text);
    padding: 10px 16px;
    text-decoration: none;
    display: block;
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    cursor: pointer;
  }

  .dropdown-content button:hover {background-color: var(--bg-control);}
  .dropdown-content button.danger { color: var(--status-bad); }
  .dropdown-content button.danger:hover { background-color: #442222; }

  .grid-select {
      padding: 4px;
      background: var(--bg-panel);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 3px;
  }
  .grid-select.inline {
      width: auto;
  }

  .hamburger-button {
    font-size: 1.5em;
    background: none;
    border: none;
    color: var(--text);
    cursor: pointer;
    padding: 0 10px;
  }

  hr { border: 0; border-top: 1px solid var(--border); margin: 5px 0; }

  .starmap {
    width: 100%;
    height: 100%;
    border: 1px solid #ccc;
    background-color: #000; /* Default background */
    /* A drag is a PAN here, never a text selection. Without this the browser treats a
       left-drag across the map as selecting the system labels it passes over, and a
       cluster of names lights up highlighted (A49). Scoped to the svg deliberately —
       the description box outside it is prose a GM may want to select and copy.
       Same guard the map's own hex numbering already carries (Grid.svelte). */
    user-select: none;
    -webkit-user-select: none;
  }

  .starmap.with-background {
    /* G16 SCREEN-FIXED BACKGROUND: a CSS background on the ELEMENT, outside the world transform —
       which is precisely why it holds still while the stars move. The layers and the size are set
       from the campaign's MapBackground (see bgScreenStyle above); the shipped default resolves to
       the ESO Milky Way it has always been:
         Image Credit: ESO/S. Brunier — https://www.eso.org/public/images/eso0932a/
       The first layer is a black scrim carrying the fade, because `opacity` here would fade the
       whole svg and take the stars with it. The MAP-FIXED case is an <image> inside the transform
       group instead, and shares none of this. */
    background-image: var(--sm-bg-layers, url('/images/ui/MilkyWay.jpg'));
    background-size: var(--sm-bg-size, cover);
    background-position: center center;
    background-repeat: no-repeat;
  }

  .starmap-container.invert-display .starmap {
    background-color: #ffffff;
    border-color: #333;
  }

  .starmap-container.invert-display .star-label,
  .starmap-container.invert-display .plus-indicator,
  .starmap-container.invert-display .route-label {
    fill: #111;
    stroke: #fff;
  }

  .starmap-container.invert-display .route-name {
    fill: #004a66;
    stroke: #fff;
  }

  .starmap-container.invert-display .route {
    stroke: #004a66;
  }

  .star {
    cursor: pointer;
  }

  .star.selected {
    stroke: #00ff00;
    stroke-width: 2;
  }

  .star.bh-active {
    stroke: #ffaa00;
    stroke-width: 2px;
  }

  .star.bh-quiescent {
    stroke: #444444;
    stroke-width: 1px;
  }
  /* G26: tag-driven glyph marks. Stroke colour and width are inline (the star's own colour, sized
     to its radius); these hold what does not change. */
  .star-shell { fill: none; pointer-events: none; }
  /* Both layers take the along-beam fade gradient; the sheath is simply fainter overall. */
  .star-jet-sheath { fill: url(#sm-jet-fade); opacity: 0.3; pointer-events: none; }
  .star-jet { fill: url(#sm-jet-fade); opacity: 0.95; pointer-events: none; }
  .star-flares line { stroke-linecap: round; opacity: 0.85; pointer-events: none; }
  /* THE RING IS NOT THE STAR'S COLOUR, deliberately: every other decoration here is drawn in the
     star's own light because it IS the star's own light, and this one is the thing standing in
     front of it. A fixed warning amber also survives the dimming — a ring in the colour of a
     star that has been dimmed to an ember would be as hard to see as the ember. */
  .star-occluded path { fill: none; stroke: var(--warning, #e8a33d); stroke-linecap: butt; opacity: 0.95; pointer-events: none; }

  .star-label {
    fill: #fff;
    font-size: 12px;
    paint-order: stroke;
    stroke: #000;
    stroke-width: 2px;
  }
  /* WS7 depth cue — quieter than the name, so it reads as an annotation not a second label. */
  .depth-label { font-size: 9px; fill: #8fb4e0; opacity: 0.85; pointer-events: none; }

  /* WS7b: the not-yet-real system. Dashed and warm so it reads as a proposal, never as map content. */
  .ghost-tether { stroke: #ff7a45; stroke-width: 1; stroke-dasharray: 3 3; opacity: 0.6; pointer-events: none; }
  .ghost-ring { fill: none; stroke: #ff7a45; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.9; pointer-events: none; }
  .realsky-ring { fill: rgba(120, 180, 255, 0.06); stroke: #7ab8ff; stroke-width: 1.5; stroke-dasharray: 6 4; opacity: 0.9; pointer-events: none; }
  .realsky-anchor { fill: #7ab8ff; opacity: 0.9; pointer-events: none; }
  .ghost-core { fill: #ff7a45; opacity: 0.9; pointer-events: none; }
  .ghost-label { font-size: 10px; fill: #ff9a6b; pointer-events: none; }

  .plus-indicator {
    fill: #fff;
    font-size: 14px;
    font-weight: bold;
    pointer-events: none;
    paint-order: stroke;
    stroke: #000;
    stroke-width: 2px;
  }

  .route {
    stroke: #00ccff;
    stroke-width: 1;
  }

  .route.jump-route {
    stroke-dasharray: 4;
  }

  .route-clickable-area {
    stroke: transparent;
    stroke-width: 10px;
    cursor: pointer;
  }

  .route-label {
    fill: #FFFF00;
    font-size: 10px;
    text-anchor: middle;
    paint-order: stroke;
    stroke: #000;
    stroke-width: 2px;
    cursor: pointer;
  }

  .route-name {
    fill: #8fd6ff;
    font-size: 7px;
    letter-spacing: 0.05em;
    text-anchor: middle;
    paint-order: stroke;
    stroke: #000;
    stroke-width: 1.5px;
    cursor: pointer;
  }

  /* Active journeys: the travelled trail is a faint solid line; the path still to go is dashed. */
  /* Powered journey = deep yellow (the planner's #ffcc00); the unavoidable drift = danger red. Yellow vs
     red reads far more clearly than the old orange-vs-red. */
  .journey-trail { stroke: #ffcc00; stroke-width: 1.5; opacity: 0.5; }
  .journey-ahead { stroke: #ffcc00; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.9; }
  .journey-drift { stroke: #d04545; stroke-width: 1.5; stroke-dasharray: 4 3; opacity: 0.9; }
  .journey-ship { cursor: pointer; }
  /* The ship marker uses the construct's own icon (fill = its icon_color) with a state-coloured edge
     (black under way, red stranded, green arrived) applied inline. */
  .journey-ship path, .journey-ship circle { paint-order: stroke; }
  .journey-ship:hover path, .journey-ship:hover circle { filter: brightness(1.25); }
  .journey-label {
    fill: #ffd23f; font-size: 9px; paint-order: stroke; stroke: #000; stroke-width: 2px;
    pointer-events: none;
  }
  .journey-cancel-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.6);
    display: flex; align-items: center; justify-content: center; z-index: 2100;
  }
  .journey-cancel {
    background: var(--bg-panel); color: var(--text); border: 1px solid var(--border);
    border-radius: 8px; padding: 1.2rem 1.4rem; width: 360px; max-width: 92vw;
    box-shadow: 0 12px 40px rgba(0,0,0,0.5);
  }
  .journey-cancel h3 { margin: 0 0 0.5rem; }
  .journey-cancel p { margin: 0 0 1rem; font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; }
  .jc-buttons { display: flex; justify-content: flex-end; gap: 0.6rem; flex-wrap: wrap; }
  .jc-buttons button { padding: 8px 14px; border: none; border-radius: 4px; cursor: pointer; background: var(--bg-control); color: var(--text); font: inherit; }
  .jc-buttons button.danger { background: var(--status-bad, #e0484d); color: #fff; }
  .jc-buttons button.primary { background: var(--accent, #ff5a1f); color: var(--on-accent, #fff); }

  /* Size and family are set on the .hl-markers group from the shared pill metrics — never restated here. */
  .hl-text { dominant-baseline: middle; }
  .hl-markers { pointer-events: none; }

  /* A highlight filters by emphasis: unmatched systems fade, they never vanish. */
  .hl-dim { opacity: 0.22; transition: opacity 120ms ease; }

  .hl-key { position: absolute; top: 10px; right: 10px; z-index: 6; display: flex; flex-direction: column; gap: 3px;
            background: rgba(12,15,22,0.82); border: 1px solid var(--border); border-radius: 5px; padding: 6px 8px;
            font-size: 0.68rem; color: var(--text); pointer-events: none; max-width: 190px; }
  .hl-key-head { font-size: 0.58rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-faint); }
  .hl-key-row { display: flex; align-items: center; gap: 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hl-key-dot { width: 8px; height: 8px; border-radius: 2px; flex: 0 0 auto; }
  /* The note form of the key. The box itself stays click-through so it never eats a map drag; only
     its two buttons take the pointer. */
  .hl-key.hl-note { max-width: 230px; }
  .hl-key-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; }
  .hl-key-names { text-transform: none; letter-spacing: 0; font-size: 0.68rem; color: var(--text); }
  .hl-key-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px; }
  .hl-key-count { color: var(--text-muted); }
  .hl-key-x, .hl-key-clear { pointer-events: auto; cursor: pointer; font: inherit; }
  .hl-key-x { background: none; border: none; color: var(--text-faint); padding: 0 2px; line-height: 1; font-size: 0.9rem; }
  .hl-key-x:hover { color: var(--text); }
  .hl-key-clear { background: var(--bg-control); border: 1px solid var(--border); border-radius: 3px; color: var(--text); padding: 1px 7px; flex: 0 0 auto; }
  .hl-key-clear:hover { border-color: var(--accent, #ff5a1f); }
</style>