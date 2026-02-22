<script>
  import { onMount } from 'svelte';

  let { gpxFile = '', gpxFiles = [] } = $props();
  let mapContainer = $state(null);
  let loading = $state(true);
  let error = $state('');

  const TRACK_COLORS = ['#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#ec4899'];

  async function loadGpxTrack(L, map, url, color) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load GPX file: ${response.status}`);
    }

    const gpxText = await response.text();
    const parser = new DOMParser();
    const gpxDoc = parser.parseFromString(gpxText, 'text/xml');

    // Extract track name for popup
    const trackName = gpxDoc.querySelector('trk > name')?.textContent || '';

    // Extract track points
    const trkpts = gpxDoc.querySelectorAll('trkpt');
    const coords = Array.from(trkpts).map((pt) => [
      parseFloat(pt.getAttribute('lat')),
      parseFloat(pt.getAttribute('lon')),
    ]);

    let polyline = null;
    if (coords.length > 0) {
      polyline = L.polyline(coords, {
        color,
        weight: 4,
        opacity: 0.85,
      }).addTo(map);

      if (trackName) {
        polyline.bindPopup(`<strong>${trackName}</strong>`);
      }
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

    return polyline;
  }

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

      // Determine which files to load
      const files = gpxFiles.length > 0 ? gpxFiles : gpxFile ? [gpxFile] : [];

      if (files.length === 0) {
        throw new Error('No GPX file(s) provided');
      }

      const bounds = L.latLngBounds();
      const polylines = await Promise.all(
        files.map((file, i) => loadGpxTrack(L, map, file, TRACK_COLORS[i % TRACK_COLORS.length]))
      );

      polylines.forEach((polyline) => {
        if (polyline) {
          bounds.extend(polyline.getBounds());
        }
      });

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [30, 30] });
      }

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
