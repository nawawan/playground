import type { TrajectoryActivity, Travel } from './types';

// `duration` is minutes as a string ("307"); "6h 12m" is also accepted.
export const durationMinutes = (duration: string): number => {
  if (/^\d+$/.test(duration)) {
    return Number(duration);
  }
  const match = /^(?:(\d+)h)?\s*(?:(\d+)m)?$/.exec(duration.trim());
  if (!match || (match[1] === undefined && match[2] === undefined)) {
    return 0;
  }
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
};

export const startTimeOf = (activity: TrajectoryActivity): number => {
  const time = Date.parse(activity.date);
  return Number.isNaN(time) ? 0 : time;
};

export type TravelSummary = {
  count: number;
  // meters
  distance: number;
  gain: number;
  minutes: number;
  startDate: string;
  endDate: string;
};

// Oldest first; a travel reads as a story from its first day.
export const sortByStart = (
  activities: TrajectoryActivity[],
): TrajectoryActivity[] =>
  [...activities].sort((a, b) => startTimeOf(a) - startTimeOf(b));

export const summarizeTravel = (
  children: TrajectoryActivity[],
): TravelSummary => {
  const sorted = sortByStart(children);
  return {
    count: sorted.length,
    distance: sorted.reduce((sum, a) => sum + a.km, 0),
    gain: sorted.reduce((sum, a) => sum + a.gain, 0),
    minutes: sorted.reduce((sum, a) => sum + durationMinutes(a.duration), 0),
    startDate: sorted[0]?.date ?? '',
    endDate: sorted[sorted.length - 1]?.date ?? '',
  };
};

const axisLength = (activity: TrajectoryActivity) =>
  activity.elevation.length > 0
    ? activity.elevation.length
    : activity.track.length;

// Shows a travel as one activity so the detail, chart and photos work unchanged:
// the days are joined in order (`segments` keeps them apart on the map) and the
// photos are remapped onto the joined chart. Children must carry resolved photos.
export const composeTravel = (
  travel: Travel,
  children: TrajectoryActivity[],
): TrajectoryActivity => {
  const days = sortByStart(children);
  const summary = summarizeTravel(days);
  const total = days.reduce((sum, d) => sum + Math.max(axisLength(d), 1), 0);

  let offset = 0;
  const photos = days.flatMap(day => {
    const length = Math.max(axisLength(day), 1);
    const start = offset;
    offset += length;
    return day.photos.map(photo => ({
      ...photo,
      at:
        photo.at === null || total < 2
          ? null
          : (start + photo.at * (length - 1)) / (total - 1),
    }));
  });

  return {
    id: `travel:${travel.id}`,
    title: travel.name,
    date: summary.startDate,
    km: summary.distance,
    gain: summary.gain,
    duration: String(summary.minutes),
    track: days.flatMap(d => d.track),
    segments: days.map(d => d.track),
    elevation: days.flatMap(d => d.elevation),
    travelId: null,
    photos,
  };
};
