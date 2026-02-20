<script>
  import { onMount } from 'svelte';

  let open = $state(false);
  let query = $state('');
  let results = $state([]);
  let pagefind = $state(null);
  let inputEl = $state(null);

  async function initPagefind() {
    if (!pagefind) {
      try {
        const pagefindPath = `${window.location.origin}/pagefind/pagefind.js`;
        pagefind = await import(/* @vite-ignore */ pagefindPath);
        await pagefind.init();
      } catch {
        // Pagefind not available (e.g., in dev mode before first build)
      }
    }
  }

  async function search() {
    if (!query.trim() || !pagefind) {
      results = [];
      return;
    }
    const searchResults = await pagefind.search(query);
    results = await Promise.all(
      searchResults.results.slice(0, 10).map((r) => r.data())
    );
  }

  function openSearch() {
    open = true;
    initPagefind();
    // Focus input on next tick
    setTimeout(() => inputEl?.focus(), 50);
  }

  function closeSearch() {
    open = false;
    query = '';
    results = [];
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') closeSearch();
  }

  onMount(() => {
    // Listen for search button clicks
    document.querySelectorAll('#search-button, #search-button-mobile').forEach((btn) => {
      btn.addEventListener('click', openSearch);
    });

    // Keyboard shortcut: Ctrl/Cmd + K
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (open) closeSearch();
        else openSearch();
      }
    });
  });
</script>

{#if open}
  <!-- Backdrop -->
  <div
    class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
    onclick={closeSearch}
    onkeydown={handleKeydown}
    role="button"
    tabindex="-1"
    aria-label="Close search"
  ></div>

  <!-- Modal -->
  <div class="fixed inset-x-4 top-20 z-50 mx-auto max-w-xl rounded-xl border border-obsidian-200 bg-white shadow-2xl dark:border-obsidian-700 dark:bg-obsidian-800" onkeydown={handleKeydown}>
    <div class="flex items-center border-b border-obsidian-200 px-4 dark:border-obsidian-700">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-obsidian-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        bind:this={inputEl}
        bind:value={query}
        oninput={search}
        type="text"
        placeholder="Search..."
        class="flex-1 border-0 bg-transparent px-3 py-4 text-obsidian-800 placeholder:text-obsidian-400 focus:outline-none dark:text-obsidian-200"
      />
      <kbd class="hidden sm:inline-block rounded border border-obsidian-300 px-1.5 py-0.5 text-xs text-obsidian-400 dark:border-obsidian-600">ESC</kbd>
    </div>

    <div class="max-h-96 overflow-y-auto p-2">
      {#if !pagefind}
        <p class="px-3 py-6 text-center text-sm text-obsidian-500 dark:text-obsidian-400">
          Search is available after building the site. Run <code class="rounded bg-obsidian-100 px-1 py-0.5 dark:bg-obsidian-700">npm run build</code> first.
        </p>
      {:else if query && results.length === 0}
        <p class="px-3 py-6 text-center text-sm text-obsidian-500 dark:text-obsidian-400">
          No results for "{query}"
        </p>
      {:else}
        {#each results as result}
          <a
            href={result.url}
            class="block rounded-lg px-3 py-2.5 hover:bg-obsidian-100 dark:hover:bg-obsidian-700 transition-colors"
            onclick={closeSearch}
          >
            <div class="font-medium text-sm text-obsidian-800 dark:text-obsidian-200">
              {result.meta?.title || result.url}
            </div>
            <div class="text-xs text-obsidian-500 dark:text-obsidian-400 mt-0.5 line-clamp-2">
              {@html result.excerpt}
            </div>
          </a>
        {/each}
      {/if}
    </div>
  </div>
{/if}
