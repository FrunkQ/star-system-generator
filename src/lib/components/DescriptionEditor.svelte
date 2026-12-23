<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { CelestialBody } from "$lib/types";
  import { aiSettings, systemStore } from '$lib/stores';
  import AIExpansionModal from './AIExpansionModal.svelte';
  import { createEventDispatcher } from 'svelte';
  import { get } from 'svelte/store';
  import { aiIsSetUp } from '$lib/ai/endpoint';
  import { PROMPT_TEMPLATE } from '$lib/ai/prompt';
  import { CONSTRUCT_PROMPT } from '$lib/ai/construct-prompt';
  import { summarizeBodyForLLM, summarizeStarForLLM, summarizeConstructForLLM } from '$lib/ai/curate';
  import styles from '$lib/ai/styles.json';
  import tags from '$lib/ai/tags.json';
  import constructStyles from '$lib/ai/construct-styles.json';
  import constructTags from '$lib/ai/construct-tags.json';

  export let body: CelestialBody;
  // Editing is now driven by the body's edit mode (FocusHeader "Edit"), so the
  // description is edited alongside the planetary data under a single Edit toggle —
  // no separate Edit button here.
  export let editing = false;

  let showAIModal = false;
  let descriptionText = '';
  let currentPromptTemplate = PROMPT_TEMPLATE;
  let currentPromptData = {};
  let currentStyles = styles;
  let currentTags = tags;
  const dispatch = createEventDispatcher();

  // Keep the textarea synced to the current body. While editing the textarea owns
  // the value; switching body (or re-entering edit) reloads from the body.
  let syncedKey = '';
  $: {
    const key = `${body?.id ?? ''}|${editing}`;
    if (key !== syncedKey) {
      syncedKey = key;
      descriptionText = body?.description || '';
    }
  }

  function commit() {
    if (!body) return;
    if ((body.description || '') === descriptionText) return;
    body.description = descriptionText;
    dispatch('update', body);
  }

  function handleAIDescription(event: CustomEvent<string>) {
    body.description = event.detail;
    descriptionText = event.detail;
    showAIModal = false;
    dispatch('update', body);
  }

  function openAIModal() {
    if (body.kind === 'construct') {
      currentPromptTemplate = CONSTRUCT_PROMPT;
      // Curated construct summary (real hull specs + ALL tags, no legacy class). Key must match the
      // template's %%CONSTRUCT_SPECS%% placeholder, else the data never reaches the prompt.
      currentPromptData = { CONSTRUCT_SPECS: summarizeConstructForLLM(body) };
      currentStyles = constructStyles;
      currentTags = constructTags;
    } else {
      const system = get(systemStore);
      const host = system?.nodes.find((n: any) => n.id === body.orbit?.hostId);
      currentPromptTemplate = PROMPT_TEMPLATE;
      // Feed curated, evocative summaries (constraint-grade physics + feature hints) rather than
      // the full physics dump, so the seed text + tags steer imaginative descriptions.
      currentPromptData = { HOST_STAR: summarizeStarForLLM(host as any), BODY: summarizeBodyForLLM(body) };
      currentStyles = styles;
      currentTags = tags;
    }
    showAIModal = true;
  }

  function renderMarkdown(text: string): string {
    if (!text) return '';
    return text.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>').replace(/## (.*)/g, '<h2>$1</h2>').replace(/\n/g, '<br>');
  }

  $: canUseAI = aiIsSetUp($aiSettings);

  onDestroy(() => {
    commit();
  });
</script>

<div class="description-editor">
  <div class="header-row">
      <button class="visibility-btn" on:click={() => {
          body.description_playerhidden = !body.description_playerhidden;
          dispatch('update', body);
      }} title={body.description_playerhidden ? "Description Hidden from Players" : "Description Visible to Players"}>
          {#if body.description_playerhidden}
              <!-- Eye Closed -->
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          {:else}
              <!-- Eye Open -->
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="color: var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {/if}
      </button>
      <h3>Detailed Information</h3>
  </div>
  {#if editing}
    <textarea bind:value={descriptionText} on:blur={commit} rows="6" placeholder="Describe this body…"></textarea>
    {#if canUseAI}
      <div class="actions">
        <button type="button" class="ai-button" on:click={openAIModal}>
          ✨ Expand with AI
        </button>
      </div>
    {/if}
  {:else}
    <div class="display">
      {@html renderMarkdown(body?.description || 'No description yet.')}
    </div>
  {/if}
</div>

{#if showAIModal}
  <AIExpansionModal
    bind:showModal={showAIModal}
    promptTemplate={currentPromptTemplate}
    promptData={currentPromptData}
    aiContextTarget={body}
    availableStyles={currentStyles}
    availableTags={currentTags}
    initialText={body.description || ''}
    on:close={() => showAIModal = false}
    on:generate={handleAIDescription}
  />
{/if}

<style>
  .description-editor {
    margin-top: 1em;
    border-top: 1px solid var(--border);
    padding-top: 1em;
  }
  .header-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 0.5em;
  }
  .visibility-btn {
      background-color: var(--bg-control, #252525);
      color: var(--text-muted);
      border: none;
      cursor: pointer;
      padding: 5px; /* Add some padding */
      border-radius: 4px; /* Slightly rounded corners */
      display: flex;
      align-items: center;
  }
  h3 {
      margin: 0;
      color: var(--accent);
  }
  textarea {
    /* A72: border-box — see GmNotesEditor's note; same fault, same fix. */
    box-sizing: border-box;
    width: 100%;
    min-height: 150px;
    background: var(--bg-panel);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 4px;
  }
  .display {
    white-space: pre-wrap;
    background: var(--bg-card, #252525);
    padding: 1em;
    border-radius: 4px;
    min-height: 50px;
  }
  .actions {
    margin-top: 0.5em;
    display: flex;
    gap: 0.5em;
  }
  .ai-button {
    background-color: #2d69a6;
    color: white;
  }
</style>
