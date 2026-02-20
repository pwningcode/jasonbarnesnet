<script>
  import { onMount } from 'svelte';

  let { gpxFile = '' } = $props();
  let mapContainer = $state(null);
  let loading = $state(true);
  let error = $state('');

  onMount(async () => {
    try {
      const L = (await import('leaflet')).default;

      // Fix default marker icon paths (common Leaflet + bundler issue)
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapContainer).setView([0, 0], 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      // Fetch and parse GPX
      const response = await fetch(gpxFile);
      if (!response.ok) {
        throw new Error(`Failed to load GPX file: ${response.status}`);
      }

      const gpxText = await response.text();
      const parser = new DOMParser();
      const gpxDoc = parser.parseFromString(gpxText, 'text/xml');

      // Extract track points
      const trkpts = gpxDoc.querySelectorAll('trkpt');
      const coords = Array.from(trkpts).map((pt) => [
        parseFloat(pt.getAttribute('lat')),
        parseFloat(pt.getAttribute('lon')),
      ]);

      if (coords.length > 0) {
        const polyline = L.polyline(coords, {
          color: '#8b5cf6',
          weight: 4,
          opacity: 0.85,
        }).addTo(map);
        map.fitBounds(polyline.getBounds(), { padding: [30, 30] });
      }

      // Extract and render waypoints
      const wpts = gpxDoc.querySelectorAll('wpt');
      wpts.forEach((wpt) => {
        const lat = parseFloat(wpt.getAttribute('lat'));
        const lon = parseFloat(wpt.getAttribute('lon'));
        const name = wpt.querySelector('name')?.textContent || 'Waypoint';
        const ele = wpt.querySelector('ele')?.textContent;

        L.marker([lat, lon])
          .addTo(map)
          .bindPopup(
            `<strong>${name}</strong>${ele ? `<br>Elevation: ${Math.round(parseFloat(ele))}m` : ''}`
          );
      });

      loading = false;
    } catch (e) {
      error = e.message || 'Failed to load map';
      loading = false;
    }
  });
</script>

<svelte:head>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
</svelte:head>

<div class="relative rounded-lg overflow-hidden shadow-md border border-obsidian-200 dark:border-obsidian-700">
  {#if loading}
    <div class="absolute inset-0 z-10 flex items-center justify-center bg-obsidian-100 dark:bg-obsidian-800">
      <span class="text-sm text-obsidian-500 dark:text-obsidian-400">Loading map...</span>
    </div>
  {/if}
  {#if error}
    <div class="absolute inset-0 z-10 flex items-center justify-center bg-obsidian-100 dark:bg-obsidian-800">
      <span class="text-sm text-red-600 dark:text-red-400">{error}</span>
    </div>
  {/if}
  <div bind:this={mapContainer} class="h-96 w-full"></div>
</div>
