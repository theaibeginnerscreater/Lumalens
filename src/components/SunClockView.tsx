import {ArrowRight, MapPin, Sun} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CITY_PRESETS, detectCurrentSeason} from '../data/cameraLibrary';
import {LightingId, SeasonId} from '../types/camera';
import {
  calculateDailySolar,
  classifyLightingFromElevation,
  formatDayOfYear,
  formatMinutes,
  getAzimuthLabel,
  getDayOfYear,
  getSolarPosition,
} from '../utils/solar';

interface SunClockViewProps {
  onApplyConditions: (season: SeasonId, lighting: LightingId) => void;
}

export function SunClockView({onApplyConditions}: SunClockViewProps) {
  const [cityId, setCityId] = useState<string>('tokyo');
  const [customCoords, setCustomCoords] = useState<{
    name: string;
    lat: number;
    lon: number;
    utcOffset: number;
  } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [dayOfYear, setDayOfYear] = useState<number>(() => getDayOfYear());
  const [selectedHour, setSelectedHour] = useState<number>(() => {
    const now = new Date();
    return Math.round((now.getHours() + now.getMinutes() / 60) * 2) / 2;
  });

  const activeLocation = useMemo(() => {
    if (customCoords) return customCoords;
    return CITY_PRESETS.find((c) => c.id === cityId) ?? CITY_PRESETS[0];
  }, [cityId, customCoords]);

  const solar = useMemo(
    () =>
      calculateDailySolar(
        dayOfYear,
        activeLocation.lat,
        activeLocation.lon,
        activeLocation.utcOffset
      ),
    [dayOfYear, activeLocation]
  );

  const selectedPos = useMemo(
    () =>
      getSolarPosition(
        dayOfYear,
        selectedHour * 60,
        activeLocation.lat,
        activeLocation.lon,
        activeLocation.utcOffset
      ),
    [dayOfYear, selectedHour, activeLocation]
  );

  const selectedLight = useMemo(
    () => classifyLightingFromElevation(selectedPos.elevation),
    [selectedPos.elevation]
  );

  const seasonForDate = useMemo((): SeasonId => {
    const d = new Date(new Date().getFullYear(), 0, dayOfYear);
    const month = d.getMonth();
    const north = activeLocation.lat >= 0;
    if (month >= 2 && month <= 4) return north ? 'spring' : 'autumn';
    if (month >= 5 && month <= 7) return north ? 'summer' : 'winter';
    if (month >= 8 && month <= 10) return north ? 'autumn' : 'spring';
    return north ? 'winter' : 'summer';
  }, [dayOfYear, activeLocation.lat]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Location unavailable on this device.');
      return;
    }
    setGeoStatus('Locating...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const utcOffset = -new Date().getTimezoneOffset() / 60;
        setCustomCoords({
          name: 'Current Location',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          utcOffset,
        });
        setGeoStatus(null);
      },
      () => {
        setGeoStatus('Location permission declined. Showing preset city.');
      },
      {timeout: 8000}
    );
  };

  // Chart coordinate projection
  const W = 720;
  const H = 240;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const minElev = -25;
  const maxElev = 85;
  const xForHour = (h: number) => padL + (h / 24) * (W - padL - padR);
  const yForElev = (e: number) =>
    padT + ((maxElev - Math.max(minElev, Math.min(maxElev, e))) / (maxElev - minElev)) * (H - padT - padB);

  const linePath = solar.hourly
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForHour(pt.hour).toFixed(1)} ${yForElev(pt.elevation).toFixed(1)}`)
    .join(' ');

  const horizonY = yForElev(0);
  const goldenTopY = yForElev(12);
  const blueBottomY = yForElev(-6);
  const selectedX = xForHour(selectedHour);
  const selectedY = yForElev(selectedPos.elevation);

  const solsticePresets = [
    {label: 'Mar 20', day: 79},
    {label: 'Jun 21', day: 172},
    {label: 'Sep 22', day: 265},
    {label: 'Dec 21', day: 355},
    {label: 'Today', day: getDayOfYear()},
  ];

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F5F5F7] sm:text-3xl">
            Sun clock & light windows
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA3]">
            Real solar elevation angles for any date and location, computed completely offline.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseGPS}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2E2E35] bg-[#141417] px-4 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-[#F5B700]/60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
          <span>Use My Location</span>
        </button>
      </div>

      {geoStatus && (
        <p className="text-xs text-[#E5CFA3]">{geoStatus}</p>
      )}

      {/* Location & Date Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#26262B] bg-[#141417] p-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <label htmlFor="city-select" className="block text-xs text-[#9A9AA3]">
            Location ({activeLocation.lat.toFixed(1)}°, {activeLocation.lon.toFixed(1)}°)
          </label>
          <select
            id="city-select"
            value={customCoords ? 'custom' : cityId}
            onChange={(e) => {
              setCustomCoords(null);
              setCityId(e.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3.5 text-sm font-medium text-[#F5F5F7] focus:border-[#F5B700] focus:outline-none"
          >
            {customCoords && (
              <option value="custom">Current Location (GPS)</option>
            )}
            {CITY_PRESETS.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}, {city.region}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2 lg:col-span-7">
          <div className="flex items-center justify-between text-xs text-[#9A9AA3]">
            <span>Season Date Scrubber</span>
            <span className="font-mono-num text-[#F5F5F7]">
              {formatDayOfYear(dayOfYear)} · {seasonForDate.charAt(0).toUpperCase() + seasonForDate.slice(1)}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={365}
            value={dayOfYear}
            onChange={(e) => setDayOfYear(Number(e.target.value))}
            aria-label="Day of year"
            className="mt-2 h-2 w-full cursor-pointer accent-[#F5B700]"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {solsticePresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDayOfYear(preset.day)}
                className={`min-h-[30px] rounded-md px-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  dayOfYear === preset.day
                    ? 'bg-[#F5F5F7] text-[#0A0A0B]'
                    : 'bg-[#0A0A0B] text-[#9A9AA3] hover:text-[#F5F5F7]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Day Summary Strip */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#26262B] bg-[#26262B] sm:grid-cols-4">
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Sunrise</div>
          <div className="font-mono-num mt-1 text-base font-medium text-[#F5F5F7]">
            {formatMinutes(solar.sunriseMin)}
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Sunset</div>
          <div className="font-mono-num mt-1 text-base font-medium text-[#F5F5F7]">
            {formatMinutes(solar.sunsetMin)}
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Peak Sun Angle</div>
          <div className="font-mono-num mt-1 text-base font-medium text-[#F5B700]">
            {solar.maxElevation.toFixed(1)}°
          </div>
        </div>
        <div className="bg-[#141417] px-5 py-4">
          <div className="text-xs text-[#9A9AA3]">Daylight</div>
          <div className="font-mono-num mt-1 text-base font-medium text-[#F5F5F7]">
            {solar.dayLengthHours.toFixed(1)} hrs
          </div>
        </div>
      </div>

      {/* Interactive Solar Elevation Chart */}
      <section className="rounded-2xl border border-[#26262B] bg-[#141417] p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F7]">
              24-Hour Solar Path
            </h2>
            <p className="text-xs text-[#9A9AA3]">
              Scrub the hour slider below to inspect sun height, direction, and light mood.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono-num text-[#F5B700]">
              {formatMinutes(selectedHour * 60)}
            </span>
            <span className="text-[#52525B]" aria-hidden="true">·</span>
            <span className="text-[#F5F5F7] font-medium">{selectedLight.lightingLabel}</span>
            <span className="text-[#52525B]" aria-hidden="true">·</span>
            <span className="font-mono-num text-[#9A9AA3]">
              {selectedPos.elevation.toFixed(1)}° / {getAzimuthLabel(selectedPos.azimuth)}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full min-w-[520px]"
            role="img"
            aria-label="Solar elevation curve across 24 hours"
          >
            {/* Golden Hour elevation band (0° to 12°) */}
            <rect
              x={padL}
              y={goldenTopY}
              width={W - padL - padR}
              height={Math.max(0, horizonY - goldenTopY)}
              fill="rgba(245, 183, 0, 0.14)"
            />
            {/* Blue Hour elevation band (-6° to 0°) */}
            <rect
              x={padL}
              y={horizonY}
              width={W - padL - padR}
              height={Math.max(0, blueBottomY - horizonY)}
              fill="rgba(110, 158, 242, 0.16)"
            />

            {/* Y-axis ticks */}
            {[-20, 0, 12, 30, 60, 80].map((deg) => (
              <g key={deg}>
                <line
                  x1={padL}
                  y1={yForElev(deg)}
                  x2={W - padR}
                  y2={yForElev(deg)}
                  stroke={deg === 0 ? '#52525B' : '#222227'}
                  strokeWidth={deg === 0 ? 1.2 : 0.8}
                  strokeDasharray={deg === 0 ? undefined : '3 4'}
                />
                <text
                  x={padL - 8}
                  y={yForElev(deg) + 3.5}
                  textAnchor="end"
                  fill={deg === 0 ? '#D4D4DA' : '#7E7E88'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {deg}°
                </text>
              </g>
            ))}

            {/* X-axis ticks */}
            {[0, 4, 8, 12, 16, 20, 24].map((h) => (
              <text
                key={h}
                x={xForHour(h)}
                y={H - 10}
                textAnchor="middle"
                fill="#7E7E88"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {h === 0 || h === 24 ? '12a' : h === 12 ? '12p' : h < 12 ? `${h}a` : `${h - 12}p`}
              </text>
            ))}

            {/* Band labels */}
            <text x={padL + 6} y={goldenTopY + 11} fill="#F5B700" fontSize="9" opacity="0.85">
              Golden 0°–12°
            </text>
            <text x={padL + 6} y={blueBottomY - 3} fill="#8FB4E8" fontSize="9" opacity="0.85">
              Blue -6°–0°
            </text>

            {/* Solar curve */}
            <path d={linePath} fill="none" stroke="#F5B700" strokeWidth="2.4" strokeLinecap="round" />

            {/* Selected hour vertical guide */}
            <line
              x1={selectedX}
              y1={padT}
              x2={selectedX}
              y2={H - padB}
              stroke="#F5F5F7"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.55"
            />

            {/* Selected sun marker */}
            <circle cx={selectedX} cy={selectedY} r="9" fill="#F5B700" fillOpacity="0.24" />
            <circle cx={selectedX} cy={selectedY} r="4.8" fill="#F5B700" stroke="#0A0A0B" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Hour scrubber */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <Sun className="h-4 w-4 shrink-0 text-[#F5B700]" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={23.5}
              step={0.5}
              value={selectedHour}
              onChange={(e) => setSelectedHour(Number(e.target.value))}
              aria-label="Inspect time of day"
              className="w-full cursor-pointer accent-[#F5B700]"
            />
          </div>
          <button
            type="button"
            onClick={() => onApplyConditions(seasonForDate, selectedLight.lightingId)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#F5B700] px-4 text-xs font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open {selectedLight.lightingLabel} Moves</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Daily Light Windows */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#F5F5F7]">Today’s light windows</h2>
        <div className="divide-y divide-[#222227] overflow-hidden rounded-2xl border border-[#26262B] bg-[#141417]">
          {solar.windows.map((win) => (
            <div
              key={win.label}
              className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#F5F5F7]">{win.label}</h3>
                  <span className="font-mono-num text-xs text-[#F5B700]">
                    {formatMinutes(win.startMin)} – {formatMinutes(win.endMin)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9A9AA3]">{win.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onApplyConditions(seasonForDate ?? detectCurrentSeason(), win.id)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-[#2E2E35] bg-[#1C1C21] px-3 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-[#F5B700]/60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View moves</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
