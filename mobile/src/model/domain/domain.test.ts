import { buildYearGroups } from './entries';
import { formatDuration, formatKm, formatPeriod } from './format';
import { boundsOf, elevationAt, pointAt } from './geo';
import { atFromDistance, withPhotos } from './photoPosition';
import { composeTravel, durationMinutes } from './travel';
import type { TrajectoryActivity, TrajectoryPhoto } from './types';

const activity = (
  id: string,
  date: string,
  travelId: string | null = null,
  overrides: Partial<TrajectoryActivity> = {},
): TrajectoryActivity => ({
  id,
  title: id,
  date,
  km: 1000,
  gain: 0,
  duration: '10',
  track: [],
  elevation: [],
  travelId,
  photos: [],
  ...overrides,
});

const photo = (
  id: string,
  activityId: string,
  distanceM: number | null,
): TrajectoryPhoto => ({
  id,
  activityId,
  url: '',
  thumbnailUrl: '',
  distanceM,
  lng: null,
  lat: null,
  source: null,
  takenAt: null,
  at: null,
});

describe('buildYearGroups', () => {
  const travels = [
    { id: 't1', name: '戸隠' },
    { id: 'empty', name: '空' },
  ];
  const groups = buildYearGroups(
    [
      activity('a2026-08', '2026-08-30T08:00:00'),
      activity('t1-day2', '2026-05-11T08:00:00', 't1'),
      activity('t1-day1', '2026-05-10T08:00:00', 't1'),
      activity('a2025', '2025-12-31T08:00:00'),
      activity('unknown-travel', '2026-01-01T08:00:00', 'missing'),
    ],
    travels,
  );

  it('groups by year, newest first, travels mixed in by date', () => {
    expect(groups.map(g => g.year)).toEqual([2026, 2025]);
    expect(
      groups[0].entries.map(e =>
        e.kind === 'travel' ? `travel:${e.travel.id}` : e.activity.id,
      ),
    ).toEqual(['a2026-08', 'travel:t1', 'unknown-travel']);
  });

  it('lists the activities of a travel oldest first and counts them', () => {
    const travel = groups[0].entries.find(e => e.kind === 'travel');
    expect(travel?.kind === 'travel' && travel.children.map(c => c.id)).toEqual(
      ['t1-day1', 't1-day2'],
    );
    expect(groups[0].activityCount).toBe(4);
    expect(groups[0].distance).toBe(4000);
  });

  it('does not list a travel without activities', () => {
    const ids = groups.flatMap(g =>
      g.entries.flatMap(e => (e.kind === 'travel' ? [e.travel.id] : [])),
    );
    expect(ids).toEqual(['t1']);
  });
});

describe('format', () => {
  it('formats distance, duration and period', () => {
    expect(formatKm(86916)).toBe('86 km');
    expect(formatDuration('307')).toBe('307 min');
    expect(formatDuration('6h 12m')).toBe('6h 12m');
    expect(formatPeriod('2026-05-10T08:00:00', '2026-05-11T08:00:00')).toBe(
      '05.10–05.11',
    );
    expect(formatPeriod('2026-05-10T08:00:00', '2026-05-10T18:00:00')).toBe(
      '05.10',
    );
  });

  it('reads minutes from either duration format', () => {
    expect(durationMinutes('307')).toBe(307);
    expect(durationMinutes('6h 12m')).toBe(372);
    expect(durationMinutes('soon')).toBe(0);
  });
});

describe('geo', () => {
  it('interpolates elevation and position, clamping at the ends', () => {
    expect(elevationAt([], 0.5)).toBe(0);
    expect(elevationAt([0, 100], 0.25)).toBe(25);
    expect(elevationAt([0, 100], 2)).toBe(100);
    expect(
      pointAt(
        [
          [0, 0],
          [10, 20],
        ],
        0.5,
      ),
    ).toEqual([5, 10]);
    expect(pointAt([], 0.5)).toEqual([0, 0]);
  });

  it('bounds every line, or null without points', () => {
    expect(
      boundsOf([
        [
          [1, 2],
          [3, -1],
        ],
        [[-5, 4]],
      ]),
    ).toEqual([-5, -1, 3, 4]);
    expect(boundsOf([[]])).toBeNull();
  });
});

describe('photo position', () => {
  const track: [number, number][] = [
    [139, 35],
    [139.01, 35],
    [139.02, 35],
  ];

  it('maps a distance onto the chart, scaled to the activity distance', () => {
    expect(atFromDistance(track, 2000, 0)).toBe(0);
    expect(atFromDistance(track, 2000, 1000)).toBeCloseTo(0.5, 5);
    expect(atFromDistance(track, 2000, 5000)).toBe(1);
    expect(atFromDistance([[0, 0]], 2000, 1000)).toBe(0);
  });

  it('attaches only the photos of the activity, unplaced ones without a position', () => {
    const shown = withPhotos(
      activity('a', '2026-01-01', null, { track, km: 2000 }),
      [
      photo('p1', 'a', 1000),
      photo('p2', 'a', null),
      photo('other', 'b', 0),
    ]);
    expect(shown.photos.map(p => p.id)).toEqual(['p1', 'p2']);
    expect(shown.photos[0].at).toBeCloseTo(0.5, 5);
    expect(shown.photos[1].at).toBeNull();
  });
});

describe('composeTravel', () => {
  it('joins the days in order and remaps photos onto the joined chart', () => {
    const day1 = activity('d1', '2026-05-10T08:00:00', 't', {
      km: 1000,
      gain: 10,
      duration: '60',
      track: [
        [0, 0],
        [1, 1],
      ],
      elevation: [1, 2],
      photos: [{ ...photo('p', 'd1', 0), at: 1 }],
    });
    const day2 = activity('d2', '2026-05-11T08:00:00', 't', {
      km: 2000,
      gain: 20,
      duration: '30',
      track: [
        [2, 2],
        [3, 3],
      ],
      elevation: [3, 4],
    });
    const travel = composeTravel({ id: 't', name: '旅' }, [day2, day1]);

    expect(travel.id).toBe('travel:t');
    expect(travel.km).toBe(3000);
    expect(travel.gain).toBe(30);
    expect(travel.duration).toBe('90');
    expect(travel.elevation).toEqual([1, 2, 3, 4]);
    expect(travel.segments).toHaveLength(2);
    // last point of day 1 -> index 1 of 4
    expect(travel.photos[0].at).toBeCloseTo(1 / 3, 5);
  });
});
