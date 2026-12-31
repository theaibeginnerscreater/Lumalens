import {
  CameraMovement,
  CityPreset,
  FieldChecklistItem,
  LightingId,
  LightingProfile,
  SeasonId,
  SeasonProfile,
} from '../types/camera';

export const SCENE_IMAGES = {
  springGolden: '/src/assets/images/spring_golden_hour_1798608198163.jpg',
  summerMidday: '/src/assets/images/summer_harsh_midday_1798608199231.jpg',
  autumnMist: '/src/assets/images/autumn_overcast_mist_1798608199834.jpg',
  winterBlue: '/src/assets/images/winter_blue_hour_1798608200297.jpg',
  rainNight: '/src/assets/images/rain_neon_night_1798608199607.jpg',
  windowLight: '/src/assets/images/window_light_interior_1798608200643.jpg',
} as const;

export const SEASONS: SeasonProfile[] = [
  {
    id: 'spring',
    label: 'Spring',
    monthsNorth: 'Mar – May',
    monthsSouth: 'Sep – Nov',
    sunAngle: '40° – 58° rising',
    lightCharacter: 'Fresh angled sun with translucent petals, crisp morning haze, and balanced sky-to-shadow luminance.',
    colorTempRange: '4800K – 5600K',
    directorTip: 'Backlight blooms and fresh leaves at 45°; pull exposure slightly down so delicate highlights never clip.',
    imageUrl: SCENE_IMAGES.springGolden,
    accentHex: '#E9B4B8',
  },
  {
    id: 'summer',
    label: 'Summer',
    monthsNorth: 'Jun – Aug',
    monthsSouth: 'Dec – Feb',
    sunAngle: '62° – 78° high',
    lightCharacter: 'High overhead sun creates deep vertical shadows, punchy water speculars, and crisp architectural geometry.',
    colorTempRange: '5400K – 6200K',
    directorTip: 'Shoot hard shadow lines straight down or through pergolas at midday; save faces and landscapes for late evening.',
    imageUrl: SCENE_IMAGES.summerMidday,
    accentHex: '#4FC3F7',
  },
  {
    id: 'autumn',
    label: 'Autumn',
    monthsNorth: 'Sep – Nov',
    monthsSouth: 'Mar – May',
    sunAngle: '28° – 46° falling',
    lightCharacter: 'Long raking amber beams paired with soft foggy mornings that saturate wet reds, rust, and dark evergreens.',
    colorTempRange: '3900K – 5000K',
    directorTip: 'Slow camera movement in autumn mist. Overcast days act like a giant softbox for rich foliage texture.',
    imageUrl: SCENE_IMAGES.autumnMist,
    accentHex: '#E69B56',
  },
  {
    id: 'winter',
    label: 'Winter',
    monthsNorth: 'Dec – Feb',
    monthsSouth: 'Jun – Aug',
    sunAngle: '16° – 28° low',
    lightCharacter: 'Low sun stays near the horizon all day, giving extended golden angles and dramatic warm-vs-cobalt blue hours.',
    colorTempRange: '6000K – 8500K shade',
    directorTip: 'Snow fools iPhone auto-exposure into muddy gray. Lock focus on bright snow and nudge exposure +0.5 EV if clean.',
    imageUrl: SCENE_IMAGES.winterBlue,
    accentHex: '#8FB4E8',
  },
];

export const LIGHTING_CONDITIONS: LightingProfile[] = [
  {
    id: 'golden-hour',
    label: 'Golden Hour',
    shortLabel: 'Golden',
    kelvin: '3200K – 4200K',
    evDefault: '-0.7 EV',
    contrast: 'Warm directional · Long shadows',
    summary: 'Sun sits between 0° and 12° above the horizon, casting rich rim light, gentle flares, and dimensional depth.',
    iphoneTrick: 'Tap-hold to AE/AF Lock on bright foliage or rim light, then slide sun icon slightly down to preserve sky color.',
    preferredLenses: ['1x Main (24mm)', '2x Optical (48mm)', '3x/5x Tele'],
    imageUrl: SCENE_IMAGES.springGolden,
    accentHex: '#F5B700',
  },
  {
    id: 'blue-hour',
    label: 'Blue Hour',
    shortLabel: 'Blue',
    kelvin: '7000K – 9500K',
    evDefault: '-0.3 EV',
    contrast: 'Cool ambient · Warm practicals',
    summary: 'Civil twilight (-6° to 0° sun angle) balances cobalt skies with glowing streetlamps and warm interior windows.',
    iphoneTrick: 'Drop to 4K 24fps or 30fps to maximize shutter light intake. Stay on the 1x Main sensor for cleanest low light.',
    preferredLenses: ['1x Main (24mm)'],
    imageUrl: SCENE_IMAGES.winterBlue,
    accentHex: '#6E9EF2',
  },
  {
    id: 'harsh-midday',
    label: 'Harsh Midday',
    shortLabel: 'Midday',
    kelvin: '5500K – 5800K',
    evDefault: '-1.0 EV',
    contrast: 'High contrast · Sharp shadows',
    summary: 'Overhead sun flattens faces but supercharges bold geometric shadows, stone textures, and coastal water color.',
    iphoneTrick: 'Shoot high-contrast silhouettes or open shade. Avoid wide empty skies; use structural shadows as leading lines.',
    preferredLenses: ['0.5x Ultra Wide', '1x Main (24mm)', '2x Optical'],
    imageUrl: SCENE_IMAGES.summerMidday,
    accentHex: '#F3D37A',
  },
  {
    id: 'overcast',
    label: 'Overcast & Soft',
    shortLabel: 'Overcast',
    kelvin: '6000K – 6800K',
    evDefault: '-0.3 EV',
    contrast: 'Low contrast · Even wrap',
    summary: 'Clouds diffuse sunlight evenly from all directions, removing harsh squints and bringing out deep natural color.',
    iphoneTrick: 'Exclude flat white sky from the top third of the frame. Push foreground color and foliage close to the lens.',
    preferredLenses: ['1x Main (24mm)', '2x Optical', '3x/5x Tele'],
    imageUrl: SCENE_IMAGES.autumnMist,
    accentHex: '#A7B1BA',
  },
  {
    id: 'rain-mist',
    label: 'Rain & Mist',
    shortLabel: 'Mist',
    kelvin: '4800K – 7200K',
    evDefault: '-0.7 EV',
    contrast: 'Atmospheric layers · Glossy reflections',
    summary: 'Wet pavement doubles practical light sources while mist separates foreground, midground, and background planes.',
    iphoneTrick: 'Get low over puddles for mirror symmetry. Wipe the front element with a dry cuff every couple of takes.',
    preferredLenses: ['1x Main (24mm)', '2x Optical'],
    imageUrl: SCENE_IMAGES.rainNight,
    accentHex: '#7EC4CF',
  },
  {
    id: 'night-city',
    label: 'Night City',
    shortLabel: 'Night',
    kelvin: '2900K – 4500K mixed',
    evDefault: '-1.3 EV',
    contrast: 'Deep shadows · Specular highlights',
    summary: 'Point lights, neon signs, and moving headlights thrive on smooth, minimal camera translation to avoid smear.',
    iphoneTrick: 'Never use 0.5x or zoom lenses at night. Shoot 1x Main at 24fps, lock exposure down until signage stops clipping.',
    preferredLenses: ['1x Main (24mm)'],
    imageUrl: SCENE_IMAGES.rainNight,
    accentHex: '#D8A24A',
  },
  {
    id: 'window-light',
    label: 'Window Light',
    shortLabel: 'Window',
    kelvin: '4200K – 5400K',
    evDefault: '-0.5 EV',
    contrast: 'Directional key · Clean falloff',
    summary: 'A single side window shapes subjects like a cinema softbox, ideal for portraits, coffee rituals, and quiet interiors.',
    iphoneTrick: 'Turn off overhead room lights so color temperatures never clash. Place subject 45° perpendicular to the glass.',
    preferredLenses: ['1x Main (24mm)', '2x Optical (48mm)'],
    imageUrl: SCENE_IMAGES.windowLight,
    accentHex: '#E5CFA3',
  },
];

export const CAMERA_MOVEMENTS: CameraMovement[] = [
  {
    id: 'slow-push-in',
    name: 'Slow Push-In',
    subtitle: 'Controlled dolly depth into your subject',
    category: 'Depth & Parallax',
    difficulty: 'Beginner',
    durationSec: 6,
    pace: 'Very slow · 1 small step per 2s',
    pathKind: 'push-in',
    bestSeasons: ['spring', 'autumn', 'winter'],
    bestLighting: ['golden-hour', 'window-light', 'overcast', 'blue-hour'],
    description:
      'Translate your body straight toward the subject while keeping the center horizon steady. Creates natural emotional tension without relying on digital zoom.',
    whyItWorks:
      'Diagonal golden rays, petals, or mist layers drift past the lens edges faster than the subject, turning flat phone video into true cinema depth.',
    gripTechnique: 'Two hands bracing elbows tight against ribs. Transfer weight heel-to-toe with bent knees (ninja walk).',
    steps: [
      'Hold phone horizontally with both hands, thumbs locking bottom corners.',
      'Tap-hold on the subject to engage AE/AF Lock and dial exposure down.',
      'Shift weight smoothly from your back foot to front foot over 6 full seconds.',
      'Hold the ending composition completely still for 1.5 seconds for editing ease.',
    ],
    commonMistake: 'Walking too fast or letting the lens pitch downward on each footstep.',
    bestSubjects: ['Walkways & blossoms', 'Portraits by a window', 'Steam & morning coffee', 'Illuminated doorways'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '24 fps (or 60 fps slowed)',
      evOffset: '-0.7 EV',
      mode: 'Standard Video',
      focusLock: 'AE/AF Lock on subject',
      style: 'Standard · Warmth +0',
      whiteBalance: 'Lock WB on highlight',
    },
    svgPath: 'M 20 76 L 80 28',
    startPoint: {x: 20, y: 76},
    endPoint: {x: 80, y: 28},
  },
  {
    id: 'low-tracking-glide',
    name: 'Low Tracking Glide',
    subtitle: 'Skim inches above ground or wet reflections',
    category: 'Depth & Parallax',
    difficulty: 'Intermediate',
    durationSec: 7,
    pace: 'Steady glide · Knee height',
    pathKind: 'low-glide',
    bestSeasons: ['autumn', 'winter', 'spring'],
    bestLighting: ['rain-mist', 'night-city', 'golden-hour', 'overcast'],
    description:
      'Flip your iPhone upside down so the camera lenses sit just centimeters above pavement, fallen leaves, snow, or rain puddles, then track smoothly forward.',
    whyItWorks:
      'Lowering the sensor exaggerates perspective, stretches glowing reflections vertically, and amplifies foreground texture speed.',
    gripTechnique: 'Invert the phone (lenses at bottom), hold lightly with fingertips near the ground, hinge gently from your waist.',
    steps: [
      'Invert iPhone upside down (rotate footage 180° or let auto-orientation lock).',
      'Spot a puddle, row of wet leaves, or stone edge leading straight into distance.',
      'Keep the horizon aligned across the upper third gridline.',
      'Glide forward along the texture line at one constant speed.',
    ],
    commonMistake: 'Bouncing shoulders vertically; keep knees slightly flexed like shock absorbers.',
    bestSubjects: ['Rain-slicked crosswalks', 'Leaf-covered lanes', 'Snowy footpaths', 'Beach shoreline foam'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '60 fps (smooth slow-mo)',
      evOffset: '-0.7 EV',
      mode: 'Video (Enhanced Stabilization off at night)',
      focusLock: 'AE/AF Lock 1.5m ahead',
      style: 'Rich Contrast',
      whiteBalance: '4300K – 5200K neutral',
    },
    svgPath: 'M 14 76 C 36 76, 62 74, 86 70',
    startPoint: {x: 14, y: 76},
    endPoint: {x: 86, y: 70},
  },
  {
    id: 'parallax-arc-orbit',
    name: 'Parallax Arc Orbit',
    subtitle: 'Curved semicircle around a hero subject',
    category: 'Depth & Parallax',
    difficulty: 'Intermediate',
    durationSec: 8,
    pace: 'Measured arc · 35° to 60°',
    pathKind: 'arc-orbit',
    bestSeasons: ['spring', 'summer', 'autumn'],
    bestLighting: ['golden-hour', 'window-light', 'harsh-midday'],
    description:
      'Keep your subject anchored to the center crosshair while stepping sideways in a gentle curved arc around them. Background moves opposite to your steps.',
    whyItWorks:
      'Creates effortless 3D depth separation and sweeps changing sun flares or window reflections cleanly across the frame.',
    gripTechnique: 'Side-step with toes angled slightly outward while rotating your torso gently around the subject pivot point.',
    steps: [
      'Enable the Center Crosshair or Rule of Thirds overlay.',
      'Stand 1.5 to 2.5 meters from the subject so parallax stays dramatic.',
      'Pick an anchor point on your subject (eye, spout, archway) and pin it to one intersection.',
      'Step smoothly sideways in a crescent curve for 8 seconds.',
    ],
    commonMistake: 'Pivoting feet in place instead of physically moving sideways along an arc.',
    bestSubjects: ['Sculptures & architecture', 'Tabletop coffee setups', 'Outdoor portraits', 'Coastal terrace chairs'],
    settings: {
      lens: '2x Optical (48mm)',
      format: '4K',
      fps: '60 fps (play back 40–50%)',
      evOffset: '-0.5 EV',
      mode: 'Cinematic Mode (f/2.8–f/4) or Video',
      focusLock: 'Lock on front edge of subject',
      style: 'Standard',
      whiteBalance: 'Auto locked before move',
    },
    svgPath: 'M 18 70 Q 50 18 82 70',
    startPoint: {x: 18, y: 70},
    endPoint: {x: 82, y: 70},
  },
  {
    id: 'foreground-wipe-reveal',
    name: 'Foreground Wipe Reveal',
    subtitle: 'Pass a close object to unveil the scene',
    category: 'Reveal',
    difficulty: 'Beginner',
    durationSec: 5,
    pace: 'Even slide · 5 seconds',
    pathKind: 'foreground-wipe',
    bestSeasons: ['spring', 'summer', 'autumn', 'winter'],
    bestLighting: ['golden-hour', 'harsh-midday', 'overcast', 'window-light'],
    description:
      'Start partially blocked by a branch, stone pillar, curtain, or doorframe inches from the lens, then slide laterally until the full landscape opens up.',
    whyItWorks:
      'Hides harsh exposure jumps, turns everyday corners into natural cinematic transitions, and builds immediate curiosity.',
    gripTechnique: 'Extend arms slightly and shift weight purely from left leg to right leg like a slider rail.',
    steps: [
      'Position a softly lit element 15–30cm from the lens filling 40–60% of the frame.',
      'Lock exposure on the sunlit destination scene *before* sliding back behind the object.',
      'Shift weight cleanly side-to-side past the edge without turning your wrist.',
      'Settle on the revealed vista for a calm 2-second beat.',
    ],
    commonMistake: 'Leaving auto-exposure unlocked so the background blows out white behind the dark foreground.',
    bestSubjects: ['Cherry blossom branches', 'Pergolas & coastal shadows', 'Wood window frames', 'Pine trunks in mist'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '24 fps or 60 fps',
      evOffset: '-0.7 EV',
      mode: 'Standard Video',
      focusLock: 'Lock focus on far scene first',
      style: 'Warm or Natural',
      whiteBalance: 'Locked on sunlit background',
    },
    svgPath: 'M 16 50 L 84 50',
    startPoint: {x: 16, y: 50},
    endPoint: {x: 84, y: 50},
  },
  {
    id: 'pedestal-rise-reveal',
    name: 'Pedestal Rise Reveal',
    subtitle: 'Vertical lift from texture to skyline',
    category: 'Reveal',
    difficulty: 'Beginner',
    durationSec: 6,
    pace: 'Smooth upward lift · Waist to eye',
    pathKind: 'pedestal-rise',
    bestSeasons: ['winter', 'autumn', 'summer'],
    bestLighting: ['blue-hour', 'golden-hour', 'harsh-midday'],
    description:
      'Rise vertically from behind a railing, wall, or ground texture straight up toward the sky without tilting your wrists upward.',
    whyItWorks:
      'Unfolds scale cleanly—starting grounded on intimate tactile details before revealing sweeping seasonal light across the horizon.',
    gripTechnique: 'Crouch gently with elbows braced, stand slowly upward pushing straight through both heels while keeping screen vertical.',
    steps: [
      'Start with the phone at knee or waist level behind a clean edge (railing, snow bank, stone step).',
      'Activate the Horizon Level overlay to keep pitch steady at 0°.',
      'Stand up slowly at an even tempo from count 1 to 6.',
      'Pause at eye height to let the horizon breathe.',
    ],
    commonMistake: 'Tilting the lens up too fast near the top, which bends vertical building lines.',
    bestSubjects: ['Snowy rooftops at dusk', 'Ocean cliffs over railings', 'Misty mountain bends', 'City bridges'],
    settings: {
      lens: '0.5x Ultra Wide (day) or 1x (low light)',
      format: '4K',
      fps: '24 fps',
      evOffset: '-0.5 EV',
      mode: 'Standard Video',
      focusLock: 'Lock on middle landscape',
      style: 'Natural',
      whiteBalance: 'Locked before rise',
    },
    svgPath: 'M 50 82 L 50 18',
    startPoint: {x: 50, y: 82},
    endPoint: {x: 50, y: 18},
  },
  {
    id: 'tilt-up-sky-bridge',
    name: 'Tilt-Up Sky Bridge',
    subtitle: 'Pivot smoothly from ground shadow to light',
    category: 'Reveal',
    difficulty: 'Beginner',
    durationSec: 6,
    pace: 'Slow continuous wrist pivot',
    pathKind: 'tilt-up',
    bestSeasons: ['spring', 'summer', 'autumn'],
    bestLighting: ['golden-hour', 'harsh-midday', 'overcast'],
    description:
      'Keep your feet planted firmly and rotate only upward along a vertical axis—moving from grounded shadows, puddles, or trunks up into canopies and sky.',
    whyItWorks:
      'Connects crisp midday or backlit ground patterns directly to their source overhead with zero walking shake.',
    gripTechnique: 'Plant feet shoulder-width apart, rest elbows lightly on torso, hinge forearms smoothly like a tripod fluid head.',
    steps: [
      'Frame your starting anchor cleanly in the bottom frame (shadow, cobblestone, reflection).',
      'Verify lens is locked to prevent jarring mid-tilt lens switches.',
      'Hold steady for 1 second, then tilt upward smoothly over 5 seconds.',
      'End framing a distinct crown, roofline, or sunbeam and hold for 1 second.',
    ],
    commonMistake: 'Jerking the stop at the top; ease out during the final second.',
    bestSubjects: ['Canopy blossom tunnels', 'Palm shadow grids', 'Cathedral/architectural facades', 'Tall autumn evergreens'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '30 fps or 60 fps',
      evOffset: '-1.0 EV',
      mode: 'Standard Video (Disable Auto Lens Switch)',
      focusLock: 'AE/AF Lock halfway up',
      style: 'Rich Contrast',
      whiteBalance: 'Daylight locked',
    },
    svgPath: 'M 50 80 Q 48 48 64 20',
    startPoint: {x: 50, y: 80},
    endPoint: {x: 64, y: 20},
  },
  {
    id: 'lateral-shadow-slide',
    name: 'Lateral Shadow Slide',
    subtitle: 'Steady sideways truck across geometry',
    category: 'Gimbal-Free',
    difficulty: 'Beginner',
    durationSec: 7,
    pace: 'Slow truck · Shoulder width shift',
    pathKind: 'lateral-slide',
    bestSeasons: ['summer', 'winter', 'autumn'],
    bestLighting: ['harsh-midday', 'window-light', 'blue-hour', 'night-city'],
    description:
      'Keep the camera square to a wall, shadow pattern, or row of windows and shift smoothly left-to-right across the crisp rhythm of light and dark.',
    whyItWorks:
      'Turns intense high-contrast midday sun and sharp diagonal window bars into minimalist graphic cinema.',
    gripTechnique: 'Lock elbows into sides, shift hips cleanly from one foot to the other without twisting shoulders.',
    steps: [
      'Align vertical architectural edges parallel to the side gridlines.',
      'Exposing for the *brightest* lit stripe keeps shadows rich and crisp.',
      'Slide continuously across 2 to 4 repeating shadow intervals.',
      'Keep horizontal speed consistent from start to finish.',
    ],
    commonMistake: 'Standing too close to the wall so tiny micro-shakes look magnified.',
    bestSubjects: ['Pergola stripes', 'Diagonal window beams', 'Storefront glow in rain', 'Minimalist concrete facades'],
    settings: {
      lens: '1x Main (24mm) or 2x',
      format: '4K',
      fps: '24 fps (or 60 fps slow)',
      evOffset: '-1.0 EV',
      mode: 'Standard Video',
      focusLock: 'AE/AF Lock on bright stripe',
      style: 'Rich Contrast',
      whiteBalance: '5400K crisp daylight',
    },
    svgPath: 'M 14 52 L 86 52',
    startPoint: {x: 14, y: 52},
    endPoint: {x: 86, y: 52},
  },
  {
    id: 'pull-back-establishing',
    name: 'Pull-Back Establishing',
    subtitle: 'Start intimate, widen to tell the full place',
    category: 'Reveal',
    difficulty: 'Intermediate',
    durationSec: 8,
    pace: 'Measured reverse drift',
    pathKind: 'pull-back',
    bestSeasons: ['winter', 'spring', 'summer', 'autumn'],
    bestLighting: ['golden-hour', 'blue-hour', 'overcast', 'window-light'],
    description:
      'Open tightly on a single tactile clue (hands, lantern, cup, blossoms), then slowly step backward to unveil the full seasonal landscape around it.',
    whyItWorks:
      'Hooks viewers immediately with closeness before delivering the wide environmental payoff—ideal for opening or closing reels.',
    gripTechnique: 'Glance behind you first to confirm clear flat ground. Roll heels backward slowly with elbows tucked.',
    steps: [
      'Clear your walking path completely behind you before pressing record.',
      'Begin within 40–60cm of your opening detail subject.',
      'Back away smoothly along a straight axis for 6–8 seconds.',
      'Stop gently once the horizon and key landmarks settle cleanly into thirds.',
    ],
    commonMistake: 'Stumbling on uneven curbs or speeding up halfway through.',
    bestSubjects: ['Cabin lamps in snow', 'Espresso cup by sunlit window', 'Blossom branch to full lane', 'Cliffside terrace view'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '60 fps (slowed to 24 fps)',
      evOffset: '-0.5 EV',
      mode: 'Standard Video',
      focusLock: 'Focus mid-range or tap-shift gently',
      style: 'Natural',
      whiteBalance: 'Locked',
    },
    svgPath: 'M 78 30 L 22 76',
    startPoint: {x: 78, y: 30},
    endPoint: {x: 22, y: 76},
  },
  {
    id: 'top-down-drift',
    name: 'Top-Down Drift',
    subtitle: 'Flat-lay glide directly over texture',
    category: 'Gimbal-Free',
    difficulty: 'Beginner',
    durationSec: 6,
    pace: 'Slow hover · Parallel to surface',
    pathKind: 'top-down-drift',
    bestSeasons: ['spring', 'summer', 'autumn'],
    bestLighting: ['window-light', 'overcast', 'harsh-midday'],
    description:
      'Point the camera straight down 90° parallel to a table, cobblestone pattern, fallen leaves, or rippling water and drift cleanly across the frame.',
    whyItWorks:
      'Removes cluttered horizons and lets pure seasonal texture, geometry, and diagonal sunlight dominate every pixel.',
    gripTechnique: 'Hold phone directly under chin/chest with both hands locked parallel; slide forward by bending gently at the waist.',
    steps: [
      'Watch the iPhone crosshairs level until the two + marks align directly.',
      'Avoid casting your own body shadow into the sunlit area of the frame.',
      'Drift smoothly in one direction over 6 seconds.',
      'Match subject texture to natural diagonals across the Rule of Thirds grid.',
    ],
    commonMistake: 'Standing between the window/sun and the table, throwing a dark head shadow on the shot.',
    bestSubjects: ['Notebooks & ceramic cups', 'Wet autumn maple leaves', 'Footprints in fresh snow', 'Tide pool ripples'],
    settings: {
      lens: '1x Main or 2x Optical (less distortion)',
      format: '4K',
      fps: '30 fps / 60 fps',
      evOffset: '-0.3 EV',
      mode: 'Standard Video',
      focusLock: 'Tap table surface & lock',
      style: 'Natural',
      whiteBalance: 'Locked to ambient light',
    },
    svgPath: 'M 22 24 L 78 76',
    startPoint: {x: 22, y: 24},
    endPoint: {x: 78, y: 76},
  },
  {
    id: 'locked-hyperlapse',
    name: 'Locked Drift Time-Lapse',
    subtitle: 'Compress clouds, shadows, and twilight shifts',
    category: 'Atmospheric',
    difficulty: 'Beginner',
    durationSec: 12,
    pace: 'Static lock · 2–5 min real capture',
    pathKind: 'locked-hyperlapse',
    bestSeasons: ['winter', 'summer', 'autumn', 'spring'],
    bestLighting: ['blue-hour', 'golden-hour', 'harsh-midday', 'night-city'],
    description:
      'Anchor your iPhone completely motionless against a ledge, tripod, or bag during sunset, rolling mist, or moving noon shadows to reveal time itself.',
    whyItWorks:
      'Turns slow seasonal transitions (lights turning on at blue hour, fog climbing pines, harsh shadows sweeping stone) into hypnotic motion.',
    gripTechnique: 'Zero handheld drift. Wedged against a solid railing, mini tripod, or water bottle. Do not touch the phone after starting.',
    steps: [
      'Switch to Time-Lapse mode on iPhone (or Pro video accelerated later).',
      'Frame 35–45% dynamic element (clouds, traffic, shadows, rising fog).',
      'Tap-hold to lock exposure so brightness does not flicker every time a cloud passes.',
      'Capture at least 3–5 minutes for a lush 10-second final sequence.',
    ],
    commonMistake: 'Leaving auto-exposure unlocked during sunset, causing pulsing exposure flicker.',
    bestSubjects: ['Blue hour village glow', 'Fog rising through pines', 'Midday shadow dial sweep', 'Night traffic trails'],
    settings: {
      lens: '1x Main (24mm)',
      format: '1080p / 4K Time-Lapse',
      fps: 'Auto Interval (~1–2s)',
      evOffset: '-0.7 EV',
      mode: 'Time-Lapse (AE/AF Locked)',
      focusLock: 'AE/AF Lock on mid horizon',
      style: 'Standard',
      whiteBalance: 'Locked',
    },
    svgPath: 'M 22 68 Q 50 32 78 68',
    startPoint: {x: 22, y: 68},
    endPoint: {x: 78, y: 68},
  },
  {
    id: 'breathing-handheld',
    name: 'Locked Breathing Hold',
    subtitle: 'Intentional stillness with gentle human warmth',
    category: 'Atmospheric',
    difficulty: 'Beginner',
    durationSec: 8,
    pace: 'Minimal drift · Exhale hold',
    pathKind: 'breathing-handheld',
    bestSeasons: ['winter', 'autumn', 'spring'],
    bestLighting: ['rain-mist', 'night-city', 'blue-hour', 'window-light'],
    description:
      'Instead of forcing artificial gliding in dark low-light scenes, let internal motion (falling rain, pedestrians, flickering windows, drifting petals) carry the shot while your hands stay quiet.',
    whyItWorks:
      'Eliminates smeared night shutter artifacts and delivers calm, Leica-like documentary poise that lets viewers linger on atmosphere.',
    gripTechnique: 'Add subtle strap/elbow tension against your ribs or lean your shoulder softly against a lamp post. Record during a slow exhale.',
    steps: [
      'Lean one shoulder gently against a wall, post, or tree for effortless stillness.',
      'Drop frame rate to 24 fps to pull maximum clean brightness without noise.',
      'Let subjects move *across* the frame (umbrellas, falling snow, passing headlights).',
      'Hold silently for at least 8 seconds before lifting your thumb.',
    ],
    commonMistake: 'Over-moving in dark environments where slow shutter speed causes jittery motion blur.',
    bestSubjects: ['Rainy streetlamps', 'People with umbrellas', 'Snow drifting past windows', 'Calm mist over roads'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '24 fps (low-light optimum)',
      evOffset: '-1.0 EV',
      mode: 'Standard Video (Night Auto off)',
      focusLock: 'Lock on glowing edge or silhouette',
      style: 'Rich Contrast',
      whiteBalance: '3800K – 4500K cozy warmth',
    },
    svgPath: 'M 44 50 C 46 44, 54 56, 56 50',
    startPoint: {x: 44, y: 50},
    endPoint: {x: 56, y: 50},
  },
  {
    id: 'whip-reveal',
    name: 'Matched Whip Pan',
    subtitle: 'Crisp kinetic snap between lighting moods',
    category: 'Reveal',
    difficulty: 'Advanced',
    durationSec: 4,
    pace: 'Hold → fast whip → instant settle',
    pathKind: 'whip-reveal',
    bestSeasons: ['summer', 'autumn'],
    bestLighting: ['night-city', 'harsh-midday', 'golden-hour'],
    description:
      'Hold steadily on one scene for 1.5s, snap horizontally with a fast chest turn to create motion blur, then stop cleanly into a contrasting light or location to stitch clips together.',
    whyItWorks:
      'Creates seamless in-camera energy transitions between contrasting seasons, neighborhoods, or day-to-night edits.',
    gripTechnique: 'Swivel purely from your hips while keeping your head tracking where the lens stops.',
    steps: [
      'Hold frame A cleanly for 1.5 seconds with horizon level.',
      'Turn briskly left or right for ~0.4 seconds to generate natural blur.',
      'Match exit direction when shooting clip B (always left-to-right or right-to-left).',
      'Settle cleanly into clip B for 2 seconds with zero rebound wobble.',
    ],
    commonMistake: 'Shooting at too fast a shutter or moving diagonally instead of dead-level horizontally.',
    bestSubjects: ['City street energy', 'Day-to-night cuts', 'Travel scene switches', 'Summer coast to cafe'],
    settings: {
      lens: '1x Main (24mm)',
      format: '4K',
      fps: '24 fps (adds silky natural blur)',
      evOffset: '-0.7 EV',
      mode: 'Standard Video',
      focusLock: 'Lock exposure on bright stop',
      style: 'Standard',
      whiteBalance: 'Locked per clip',
    },
    svgPath: 'M 14 52 C 30 52, 70 48, 86 48',
    startPoint: {x: 14, y: 52},
    endPoint: {x: 86, y: 48},
  },
];

export const CITY_PRESETS: CityPreset[] = [
  {id: 'la', name: 'Los Angeles', region: 'USA', lat: 34.05, lon: -118.24, utcOffset: -8},
  {id: 'nyc', name: 'New York', region: 'USA', lat: 40.71, lon: -74.01, utcOffset: -5},
  {id: 'london', name: 'London', region: 'UK', lat: 51.51, lon: -0.13, utcOffset: 0},
  {id: 'tokyo', name: 'Tokyo', region: 'Japan', lat: 35.68, lon: 139.69, utcOffset: 9},
  {id: 'reykjavik', name: 'Reykjavik', region: 'Iceland', lat: 64.15, lon: -21.94, utcOffset: 0},
  {id: 'sydney', name: 'Sydney', region: 'Australia', lat: -33.87, lon: 151.21, utcOffset: 11},
  {id: 'mumbai', name: 'Mumbai', region: 'India', lat: 19.08, lon: 72.88, utcOffset: 5.5},
  {id: 'cape-town', name: 'Cape Town', region: 'South Africa', lat: -33.92, lon: 18.42, utcOffset: 2},
];

export const FIELD_CHECKLIST: FieldChecklistItem[] = [
  {
    id: 'wipe-lens',
    title: 'Wipe the 1x lens clean',
    detail: 'Pocket smudges smear night streetlamps and golden sun rays instantly.',
    category: 'Camera',
  },
  {
    id: 'enable-grid',
    title: 'Turn on iOS Grid & Level',
    detail: 'Settings > Camera > Grid + Level keeps horizons razor-straight outdoors.',
    category: 'Camera',
  },
  {
    id: 'lock-camera',
    title: 'Lock White Balance & Lens in Video',
    detail: 'Prevents ugly color flicker and mid-pan lens jumps between 0.5x and 1x.',
    category: 'Exposure',
  },
  {
    id: 'ae-af-lock',
    title: 'Hold AE/AF Lock on highlights',
    detail: 'Tap-hold 2 seconds and nudge the sun slider down (-0.5 to -1.0 EV) before moving.',
    category: 'Exposure',
  },
  {
    id: 'match-fps',
    title: 'Match frame rate to light',
    detail: 'Use 24/30 fps at night or blue hour; save 60 fps for bright slow-motion glides.',
    category: 'Exposure',
  },
  {
    id: 'elbows-in',
    title: 'Tuck elbows & exhale on takes',
    detail: 'Move with your hips and knees instead of swinging your wrists.',
    category: 'Motion',
  },
  {
    id: 'hold-bookends',
    title: 'Hold 1.5s before and after every move',
    detail: 'Clean static bookends give effortless room for smooth editing transitions.',
    category: 'Motion',
  },
];

export function getSeasonProfile(id: SeasonId): SeasonProfile {
  return SEASONS.find((s) => s.id === id) ?? SEASONS[0];
}

export function getLightingProfile(id: LightingId): LightingProfile {
  return LIGHTING_CONDITIONS.find((l) => l.id === id) ?? LIGHTING_CONDITIONS[0];
}

export function getRecommendedMovements(
  season: SeasonId,
  lighting: LightingId
): {recommended: CameraMovement[]; others: CameraMovement[]} {
  const scored = CAMERA_MOVEMENTS.map((movement) => {
    const seasonMatch = movement.bestSeasons.includes(season) ? 2 : 0;
    const lightMatch = movement.bestLighting.includes(lighting) ? 3 : 0;
    return {movement, score: seasonMatch + lightMatch};
  });

  scored.sort((a, b) => b.score - a.score);

  const recommended = scored.filter((item) => item.score >= 5).map((item) => item.movement);
  const fallback = scored.filter((item) => item.score >= 3).map((item) => item.movement);

  const topList = recommended.length >= 3 ? recommended : fallback.slice(0, 4);
  const topIds = new Set(topList.map((m) => m.id));
  const others = CAMERA_MOVEMENTS.filter((m) => !topIds.has(m.id));

  return {recommended: topList, others};
}

export function getHeroBackdrop(season: SeasonId, lighting: LightingId): string {
  if (lighting === 'night-city' || lighting === 'rain-mist') return SCENE_IMAGES.rainNight;
  if (lighting === 'window-light') return SCENE_IMAGES.windowLight;
  if (lighting === 'blue-hour') return SCENE_IMAGES.winterBlue;
  if (lighting === 'harsh-midday') return SCENE_IMAGES.summerMidday;
  if (lighting === 'overcast') return SCENE_IMAGES.autumnMist;
  if (season === 'spring') return SCENE_IMAGES.springGolden;
  if (season === 'summer') return SCENE_IMAGES.summerMidday;
  if (season === 'autumn') return SCENE_IMAGES.autumnMist;
  return SCENE_IMAGES.winterBlue;
}

export function detectCurrentSeason(lat = 37): SeasonId {
  const month = new Date().getMonth(); // 0-11
  const north = lat >= 0;
  if (month >= 2 && month <= 4) return north ? 'spring' : 'autumn';
  if (month >= 5 && month <= 7) return north ? 'summer' : 'winter';
  if (month >= 8 && month <= 10) return north ? 'autumn' : 'spring';
  return north ? 'winter' : 'summer';
}
