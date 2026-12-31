// Same palette as the web trajectory page (frontend/src/trajectory/presentation/page/TrajectoryPage.css).
export const colors = {
  ink: '#1a1a1a',
  inkSoft: '#8a8a8a',
  inkFaint: '#c7c7c7',
  paper: '#ffffff',
  paper2: '#f4f4f5',
  rule: '#e2e2e1',
  accent: '#2b2b30',
  pin: '#d33b3b',
  mutedDot: '#5d6062',
  elevation: '#ff0000',
  tagBackground: '#e6efff',
  tagText: '#2b5fd9',
} as const;

export const radius = {
  card: 10,
  pill: 999,
} as const;

// Free-for-prototyping raster tiles, same as the web app. Swap before real traffic.
export const MAP_STYLE = {
  version: 8 as const,
  sources: {
    base: {
      type: 'raster' as const,
      tiles: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenTopoMap (CC-BY-SA), © OpenStreetMap',
    },
  },
  layers: [
    {
      id: 'bg',
      type: 'background' as const,
      paint: { 'background-color': colors.paper2 },
    },
    { id: 'base', type: 'raster' as const, source: 'base' },
  ],
};
