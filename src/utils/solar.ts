import {DailySolarSummary, HourlySolarPoint, LightingId, SolarWindow} from '../types/camera';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Computes solar elevation and azimuth (degrees) using NOAA simplified equations.
 * localMinutes is minutes from local midnight (0..1440).
 */
export function getSolarPosition(
  dayOfYear: number,
  localMinutes: number,
  lat: number,
  lon: number,
  utcOffsetHours: number
): {elevation: number; azimuth: number} {
  const gamma =
    ((2 * Math.PI) / 365) * (dayOfYear - 1 + (localMinutes / 60 - 12) / 24);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const timeOffset = eqTime + 4 * lon - 60 * utcOffsetHours;
  let tst = localMinutes + timeOffset;
  while (tst < 0) tst += 1440;
  while (tst >= 1440) tst -= 1440;

  const hourAngleDeg = tst / 4 - 180;
  const ha = hourAngleDeg * DEG2RAD;
  const latRad = lat * DEG2RAD;

  const sinZenithCos =
    Math.sin(latRad) * Math.sin(decl) +
    Math.cos(latRad) * Math.cos(decl) * Math.cos(ha);
  const clamped = Math.max(-1, Math.min(1, sinZenithCos));
  const zenithRad = Math.acos(clamped);
  const elevation = 90 - zenithRad * RAD2DEG;

  const denom = Math.cos(latRad) * Math.sin(zenithRad);
  let azimuth = 180;
  if (Math.abs(denom) > 1e-6) {
    const cosAz = Math.max(
      -1,
      Math.min(1, (Math.sin(latRad) * Math.cos(zenithRad) - Math.sin(decl)) / denom)
    );
    const baseAz = Math.acos(cosAz) * RAD2DEG;
    azimuth = hourAngleDeg > 0 ? (baseAz + 180) % 360 : (540 - baseAz) % 360;
  }

  return {elevation, azimuth};
}

export function classifyLightingFromElevation(elevation: number): {
  lightingId: LightingId;
  lightingLabel: string;
} {
  if (elevation < -6) {
    return {lightingId: 'night-city', lightingLabel: 'Night'};
  }
  if (elevation < 0) {
    return {lightingId: 'blue-hour', lightingLabel: 'Blue Hour'};
  }
  if (elevation < 12) {
    return {lightingId: 'golden-hour', lightingLabel: 'Golden Hour'};
  }
  if (elevation < 32) {
    return {lightingId: 'overcast', lightingLabel: 'Angled Daylight'};
  }
  return {lightingId: 'harsh-midday', lightingLabel: 'High Midday'};
}

function findCrossing(
  dayOfYear: number,
  lat: number,
  lon: number,
  utcOffsetHours: number,
  targetElev: number,
  startMin: number,
  endMin: number,
  rising: boolean
): number | null {
  let prevElev = getSolarPosition(dayOfYear, startMin, lat, lon, utcOffsetHours).elevation;
  for (let m = startMin + 4; m <= endMin; m += 4) {
    const elev = getSolarPosition(dayOfYear, m, lat, lon, utcOffsetHours).elevation;
    const crossed = rising
      ? prevElev < targetElev && elev >= targetElev
      : prevElev >= targetElev && elev < targetElev;
    if (crossed) {
      const ratio = (targetElev - prevElev) / (elev - prevElev || 0.001);
      return Math.round(m - 4 + ratio * 4);
    }
    prevElev = elev;
  }
  return null;
}

export function calculateDailySolar(
  dayOfYear: number,
  lat: number,
  lon: number,
  utcOffsetHours: number
): DailySolarSummary {
  const hourly: HourlySolarPoint[] = [];
  let maxElevation = -90;
  let solarNoonMin = 720;

  for (let h = 0; h <= 24; h += 0.5) {
    const pos = getSolarPosition(dayOfYear, h * 60, lat, lon, utcOffsetHours);
    if (pos.elevation > maxElevation) {
      maxElevation = pos.elevation;
      solarNoonMin = Math.round(h * 60);
    }
    const {lightingId, lightingLabel} = classifyLightingFromElevation(pos.elevation);
    hourly.push({
      hour: h,
      elevation: pos.elevation,
      azimuth: pos.azimuth,
      lightingId,
      lightingLabel,
    });
  }

  const morningBlueStart = findCrossing(dayOfYear, lat, lon, utcOffsetHours, -6, 0, solarNoonMin, true);
  const sunriseMin = findCrossing(dayOfYear, lat, lon, utcOffsetHours, -0.83, 0, solarNoonMin, true);
  const morningGoldenEnd = findCrossing(dayOfYear, lat, lon, utcOffsetHours, 12, 0, solarNoonMin, true);

  const eveningGoldenStart = findCrossing(dayOfYear, lat, lon, utcOffsetHours, 12, solarNoonMin, 1440, false);
  const sunsetMin = findCrossing(dayOfYear, lat, lon, utcOffsetHours, -0.83, solarNoonMin, 1440, false);
  const eveningBlueEnd = findCrossing(dayOfYear, lat, lon, utcOffsetHours, -6, solarNoonMin, 1440, false);

  const dayLengthHours =
    sunriseMin !== null && sunsetMin !== null
      ? Math.max(0, (sunsetMin - sunriseMin) / 60)
      : maxElevation > 0
        ? 24
        : 0;

  const windows: SolarWindow[] = [
    {
      id: 'blue-hour',
      label: 'Morning Blue Hour',
      startMin: morningBlueStart,
      endMin: sunriseMin,
      description: 'Calm cobalt sky balanced with city lamps and warm interior windows.',
    },
    {
      id: 'golden-hour',
      label: 'Morning Golden Hour',
      startMin: sunriseMin,
      endMin: morningGoldenEnd,
      description: 'Crisp raking morning rays for backlighting petals, fog, and slow push-ins.',
    },
    {
      id: 'harsh-midday',
      label: 'High Sun Window',
      startMin: morningGoldenEnd,
      endMin: eveningGoldenStart,
      description: 'Best for bold overhead shadows, coastal textures, and open-shade framing.',
    },
    {
      id: 'golden-hour',
      label: 'Evening Golden Hour',
      startMin: eveningGoldenStart,
      endMin: sunsetMin,
      description: 'Deepest amber skin tones and long dimensional rim lighting across landscapes.',
    },
    {
      id: 'blue-hour',
      label: 'Evening Blue Hour',
      startMin: sunsetMin,
      endMin: eveningBlueEnd,
      description: 'Peak warm-vs-cool contrast for locked holds and wet urban reflections.',
    },
  ];

  return {
    sunriseMin,
    sunsetMin,
    solarNoonMin,
    maxElevation,
    dayLengthHours,
    windows,
    hourly,
  };
}

export function formatMinutes(totalMin: number | null): string {
  if (totalMin === null) return '—';
  const clamped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.max(1, Math.min(365, Math.floor(diff / (1000 * 60 * 60 * 24))));
}

export function formatDayOfYear(dayOfYear: number): string {
  const date = new Date(new Date().getFullYear(), 0, dayOfYear);
  return date.toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
}

export function getAzimuthLabel(az: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((az % 360) + 360) % 360 / 45) % 8;
  return `${Math.round(az)}° ${dirs[idx]}`;
}
