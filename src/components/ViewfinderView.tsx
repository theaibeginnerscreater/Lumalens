import {
  Bookmark,
  BookmarkCheck,
  Camera,
  Check,
  Compass,
  Download,
  FolderHeart,
  Grid3x3,
  ImagePlus,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ScanEye,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  CAMERA_MOVEMENTS,
  getHeroBackdrop,
  getLightingProfile,
  getSeasonProfile,
} from '../data/cameraLibrary';
import {
  analyzeSceneFrame,
  fileToResizedJpeg,
  resizeImageSourceToJpeg,
} from '../services/visionApi';
import {CameraMovement, LightingId, OverlayType, SeasonId} from '../types/camera';
import {SceneAnalysisResult} from '../types/vision';
import {SceneInsightsPanel} from './SceneInsightsPanel';

interface ViewfinderViewProps {
  season: SeasonId;
  lighting: LightingId;
  activeMovement: CameraMovement;
  onMovementChange: (movement: CameraMovement) => void;
  onLightingChange?: (lighting: LightingId) => void;
  isSaved: boolean;
  onToggleSave: (movement: CameraMovement) => void;
  onSaveFrameToLibrary?: (blob: Blob, filename: string) => Promise<void>;
}

const OVERLAY_OPTIONS: {id: OverlayType; label: string}[] = [
  {id: 'thirds', label: 'Thirds'},
  {id: 'level', label: 'Level'},
  {id: 'cinema-bars', label: '2.39:1'},
  {id: 'golden', label: 'Spiral'},
  {id: 'safe-zone', label: 'Safe Zone'},
  {id: 'crosshair', label: 'Crosshair'},
];

const DURATION_OPTIONS = [4, 6, 8, 12];

export function ViewfinderView({
  season,
  lighting,
  activeMovement,
  onMovementChange,
  onLightingChange,
  isSaved,
  onToggleSave,
  onSaveFrameToLibrary,
}: ViewfinderViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [backdropError, setBackdropError] = useState(false);

  const [overlays, setOverlays] = useState<OverlayType[]>(['thirds', 'level']);
  const [durationSec, setDurationSec] = useState<number>(activeMovement.durationSec);
  const [isRunning, setIsRunning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [takeDone, setTakeDone] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [captureFlash, setCaptureFlash] = useState(false);
  const [librarySaveState, setLibrarySaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Smart scene analysis state
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [analyzedFrameData, setAnalyzedFrameData] = useState<{base64: string; mimeType: string} | null>(null);
  const [analysis, setAnalysis] = useState<SceneAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [showObjectBoxes, setShowObjectBoxes] = useState(true);
  const [highlightedObjectIdx, setHighlightedObjectIdx] = useState<number | null>(null);

  // Real gyroscope / horizon tilt state
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroSupported, setGyroSupported] = useState(true);
  const [rollDeg, setRollDeg] = useState(0);

  const seasonProfile = getSeasonProfile(season);
  const lightingProfile = getLightingProfile(lighting);
  const backdropUrl = getHeroBackdrop(season, lighting);

  useEffect(() => {
    setDurationSec(activeMovement.durationSec);
    setProgress(0);
    setIsRunning(false);
    setCountdown(null);
    setTakeDone(false);
  }, [activeMovement.id, activeMovement.durationSec]);

  useEffect(() => {
    setBackdropError(false);
  }, [backdropUrl]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (facing: 'environment' | 'user' = cameraFacing) => {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera access is unavailable in this browser. Preview mode stays active.');
        return;
      }

      stopCamera();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: {ideal: facing},
            width: {ideal: 1920},
            height: {ideal: 1080},
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
        setCameraFacing(facing);
      } catch {
        setCameraError('Camera permission declined or unavailable. Rehearsing on reference backdrop.');
        setCameraActive(false);
      }
    },
    [cameraFacing, stopCamera]
  );

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const playTick = useCallback(
    (accent = false) => {
      if (!soundEnabled) return;
      try {
        const AudioCtx =
          window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = accent ? 880 : 520;
        gain.gain.setValueAtTime(accent ? 0.09 : 0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } catch {
        // Ignore audio errors when autoplay is blocked
      }
    },
    [soundEnabled]
  );

  // Countdown + smooth movement pacing loop
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setIsRunning(true);
      setProgress(0);
      setTakeDone(false);
      playTick(true);
      return;
    }
    playTick(false);
    const id = window.setTimeout(() => setCountdown((c) => (c !== null ? c - 1 : null)), 850);
    return () => window.clearTimeout(id);
  }, [countdown, playTick]);

  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let lastSec = 0;
    const start = performance.now();
    const totalMs = durationSec * 1000;

    const frame = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / totalMs);
      setProgress(pct);

      const currentSec = Math.floor(elapsed / 1000);
      if (currentSec > lastSec && pct < 1) {
        lastSec = currentSec;
        playTick(false);
      }

      if (pct < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setIsRunning(false);
        setTakeDone(true);
        playTick(true);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [durationSec, isRunning, playTick]);

  // Device orientation listener (iOS 13+ permission safe)
  const enableGyro = async () => {
    const devOrient = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DeviceOrientationEvent === 'undefined') {
      setGyroSupported(false);
      return;
    }
    try {
      if (typeof devOrient.requestPermission === 'function') {
        const result = await devOrient.requestPermission();
        if (result !== 'granted') {
          setGyroSupported(false);
          return;
        }
      }
      setGyroEnabled(true);
    } catch {
      setGyroSupported(false);
    }
  };

  useEffect(() => {
    if (!gyroEnabled) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma === 'number') {
        const clamped = Math.max(-25, Math.min(25, e.gamma));
        setRollDeg(clamped);
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [gyroEnabled]);

  const toggleOverlay = (id: OverlayType) => {
    setOverlays((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartPractice = () => {
    if (isRunning || countdown !== null) {
      setIsRunning(false);
      setCountdown(null);
      return;
    }
    setTakeDone(false);
    setProgress(0);
    setCountdown(3);
  };

  const handleReset = () => {
    setIsRunning(false);
    setCountdown(null);
    setProgress(0);
    setTakeDone(false);
  };

  const handleSnapshot = () => {
    if (!cameraActive || !videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCaptureFlash(true);
    window.setTimeout(() => setCaptureFlash(false), 180);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/jpeg', 0.9);
    link.download = `lumalens-${activeMovement.id}.jpg`;
    link.click();
  };

  const handleSaveFrameToLibraryClick = () => {
    if (!cameraActive || !videoRef.current || !onSaveFrameToLibrary) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCaptureFlash(true);
    window.setTimeout(() => setCaptureFlash(false), 180);
    setLibrarySaveState('saving');
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          setLibrarySaveState('error');
          return;
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        try {
          await onSaveFrameToLibrary(
            blob,
            `lumalens-${activeMovement.id}-${timestamp}.jpg`
          );
          setLibrarySaveState('saved');
          window.setTimeout(() => setLibrarySaveState('idle'), 2800);
        } catch {
          setLibrarySaveState('error');
          window.setTimeout(() => setLibrarySaveState('idle'), 3200);
        }
      },
      'image/jpeg',
      0.9
    );
  };

  const runSceneAnalysis = useCallback(
    async (base64: string, mimeType: string) => {
      setIsAnalyzing(true);
      setAnalysisError(null);
      setHighlightedObjectIdx(null);
      try {
        const result = await analyzeSceneFrame({
          imageBase64: base64,
          mimeType,
          seasonHint: seasonProfile.label,
        });
        setAnalysis(result);
        setShowObjectBoxes(true);
      } catch (err) {
        setAnalysisError(
          err instanceof Error
            ? err.message
            : 'Unable to analyze this scene right now.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [seasonProfile.label]
  );

  const handleAnalyzeCurrentView = async () => {
    setAnalysisError(null);
    try {
      let frame: {base64: string; mimeType: string} | null = null;
      if (cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
        const resized = resizeImageSourceToJpeg(
          videoRef.current,
          videoRef.current.videoWidth,
          videoRef.current.videoHeight
        );
        frame = {base64: resized.base64, mimeType: resized.mimeType};
      } else if (uploadedPreviewUrl && analyzedFrameData) {
        frame = analyzedFrameData;
      } else if (backdropImgRef.current && backdropImgRef.current.complete && backdropImgRef.current.naturalWidth > 0) {
        const resized = resizeImageSourceToJpeg(
          backdropImgRef.current,
          backdropImgRef.current.naturalWidth,
          backdropImgRef.current.naturalHeight
        );
        frame = {base64: resized.base64, mimeType: resized.mimeType};
      }

      if (!frame) {
        setAnalysisError('No frame is ready yet. Start the camera or upload a photo.');
        return;
      }
      setAnalyzedFrameData(frame);
      await runSceneAnalysis(frame.base64, frame.mimeType);
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Could not capture frame for analysis.'
      );
    }
  };

  const handleUploadPhotoForAnalysis = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (cameraActive) stopCamera();
    setAnalysisError(null);
    try {
      const resized = await fileToResizedJpeg(file);
      setUploadedPreviewUrl(resized.dataUrl);
      setAnalyzedFrameData({base64: resized.base64, mimeType: resized.mimeType});
      await runSceneAnalysis(resized.base64, resized.mimeType);
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Could not read that image file.'
      );
    } finally {
      if (uploadInputRef.current) uploadInputRef.current.value = '';
    }
  };

  const handleApplyAnalysisRecommendation = (
    movementId: string,
    detectedLightingId: LightingId
  ) => {
    const found = CAMERA_MOVEMENTS.find((m) => m.id === movementId);
    if (found) onMovementChange(found);
    if (onLightingChange) onLightingChange(detectedLightingId);
  };

  // Smooth eased preview motion on simulated reference image
  const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

  const previewTransform = useMemo(() => {
    if (cameraActive) return 'none';
    switch (activeMovement.pathKind) {
      case 'push-in':
        return `scale(${1 + eased * 0.16})`;
      case 'pull-back':
        return `scale(${1.16 - eased * 0.16})`;
      case 'low-glide':
        return `scale(${1.06 + eased * 0.1}) translateY(${(0.5 - eased) * 4}%)`;
      case 'arc-orbit':
        return `scale(1.12) translateX(${(0.5 - eased) * 7}%)`;
      case 'foreground-wipe':
      case 'lateral-slide':
      case 'whip-reveal':
        return `scale(1.12) translateX(${(0.5 - eased) * 9}%)`;
      case 'pedestal-rise':
      case 'tilt-up':
        return `scale(1.14) translateY(${(eased - 0.5) * 8}%)`;
      case 'top-down-drift':
        return `scale(1.12) translate(${(0.5 - eased) * 4}%, ${(0.5 - eased) * 4}%)`;
      case 'breathing-handheld':
        return `scale(1.04) translateY(${Math.sin(progress * Math.PI * 2) * 0.8}%)`;
      case 'locked-hyperlapse':
        return `scale(1.03)`;
    }
  }, [activeMovement.pathKind, cameraActive, eased, progress]);

  // Compute live trajectory reticle coordinates
  const reticle = useMemo(() => {
    const {startPoint, endPoint, pathKind} = activeMovement;
    const t = progress > 0 || isRunning ? eased : 0;
    let x = startPoint.x + (endPoint.x - startPoint.x) * t;
    let y = startPoint.y + (endPoint.y - startPoint.y) * t;
    if (pathKind === 'arc-orbit') {
      const u = 1 - t;
      x = u * u * 18 + 2 * u * t * 50 + t * t * 82;
      y = u * u * 70 + 2 * u * t * 18 + t * t * 70;
    } else if (pathKind === 'locked-hyperlapse') {
      const u = 1 - t;
      x = u * u * 22 + 2 * u * t * 50 + t * t * 78;
      y = u * u * 68 + 2 * u * t * 32 + t * t * 68;
    } else if (pathKind === 'tilt-up') {
      const u = 1 - t;
      x = u * u * 50 + 2 * u * t * 48 + t * t * 64;
      y = u * u * 80 + 2 * u * t * 48 + t * t * 20;
    } else if (pathKind === 'breathing-handheld') {
      x = 50 + Math.sin(t * Math.PI * 2) * 5;
      y = 50 + Math.cos(t * Math.PI * 4) * 2.5;
    }
    return {x, y};
  }, [activeMovement, eased, isRunning, progress]);

  const isLevel = Math.abs(rollDeg) <= 1.5;

  return (
    <div className="space-y-6 pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F5F5F7] sm:text-3xl">
            Live viewfinder & motion pacer
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA3]">
            Rehearse exact movement pacing on your live iPhone camera or the seasonal reference frame.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleUploadPhotoForAnalysis}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            disabled={isAnalyzing}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#141417] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
            <span>Analyze Photo</span>
          </button>

          <button
            type="button"
            onClick={handleAnalyzeCurrentView}
            disabled={isAnalyzing}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F5B700]/60 bg-[#F5B700]/12 px-3.5 text-xs font-semibold text-[#F5B700] hover:bg-[#F5B700]/20 disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            <ScanEye className="h-4 w-4" aria-hidden="true" />
            <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Scene'}</span>
          </button>

          {!cameraActive ? (
            <button
              type="button"
              onClick={() => {
                setUploadedPreviewUrl(null);
                startCamera('environment');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B700] px-4 text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Start Live Camera</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  startCamera(cameraFacing === 'environment' ? 'user' : 'environment')
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#141417] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip Lens</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#2E2E35] bg-[#141417] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] whitespace-nowrap cursor-pointer"
              >
                Stop Camera
              </button>
            </>
          )}
        </div>
      </div>

      {cameraError && (
        <div className="rounded-xl border border-[#F5B700]/30 bg-[#141417] px-4 py-3 text-xs text-[#E5CFA3]">
          {cameraError}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main Viewfinder Stage */}
        <div className="space-y-4 lg:col-span-8">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#26262B] bg-[#050506] sm:aspect-video">
            {/* Live Camera Video */}
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`h-full w-full object-cover ${cameraActive ? 'block' : 'hidden'} ${
                cameraFacing === 'user' ? '-scale-x-100' : ''
              }`}
            />

            {/* Reference Backdrop or Uploaded Photo when Camera is Off */}
            {!cameraActive && !backdropError && (
              <img
                ref={backdropImgRef}
                src={uploadedPreviewUrl ?? backdropUrl}
                alt={
                  uploadedPreviewUrl
                    ? 'Uploaded photo for scene analysis'
                    : `${seasonProfile.label} ${lightingProfile.label} rehearsal backdrop`
                }
                referrerPolicy="no-referrer"
                onError={() => setBackdropError(true)}
                className="h-full w-full object-cover will-change-transform"
                style={{transform: uploadedPreviewUrl ? 'none' : previewTransform}}
              />
            )}
            {!cameraActive && backdropError && (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C1C21] via-[#121216] to-[#0A0A0B]" />
            )}

            {/* Detected Object Recognition Brackets Overlay */}
            {analysis && showObjectBoxes && analysis.objects.length > 0 && (
              <div className="pointer-events-none absolute inset-0">
                {analysis.objects.map((obj, idx) => {
                  const x = Math.max(0, Math.min(95, obj.box.x));
                  const y = Math.max(0, Math.min(95, obj.box.y));
                  const width = Math.max(6, Math.min(100 - x, obj.box.width));
                  const height = Math.max(6, Math.min(100 - y, obj.box.height));
                  const isHighlighted = highlightedObjectIdx === idx;
                  const dimmed =
                    highlightedObjectIdx !== null && !isHighlighted;
                  return (
                    <div
                      key={`${obj.label}-${idx}`}
                      className={`absolute rounded-lg border transition-opacity duration-150 ${
                        isHighlighted
                          ? 'border-[#F5B700] bg-[#F5B700]/12 shadow-[0_0_0_1px_rgba(245,183,0,0.45)]'
                          : 'border-[#F5B700]/65 bg-[#F5B700]/5'
                      } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                      style={{
                        left: `${x}%`,
                        top: `${y}%`,
                        width: `${width}%`,
                        height: `${height}%`,
                      }}
                    >
                      <span className="absolute -top-5 left-0 max-w-[140px] truncate rounded bg-[#0A0A0B]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#F5B700] border border-[#F5B700]/40">
                        {obj.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Snapshot Flash */}
            {captureFlash && (
              <div className="pointer-events-none absolute inset-0 bg-white/75" />
            )}

            {/* 2.39:1 Cinema Bars */}
            {overlays.includes('cinema-bars') && (
              <>
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-black/85" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-black/85" />
              </>
            )}

            {/* SVG Pro Overlays + Trajectory Guide */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Rule of Thirds */}
              {overlays.includes('thirds') && (
                <g stroke="rgba(245,245,247,0.38)" strokeWidth="0.25">
                  <line x1="33.33" y1="0" x2="33.33" y2="100" />
                  <line x1="66.66" y1="0" x2="66.66" y2="100" />
                  <line x1="0" y1="33.33" x2="100" y2="33.33" />
                  <line x1="0" y1="66.66" x2="100" y2="66.66" />
                </g>
              )}

              {/* Golden Ratio Lines */}
              {overlays.includes('golden') && (
                <g stroke="rgba(245,183,0,0.42)" strokeWidth="0.28" strokeDasharray="1.5 1.2">
                  <line x1="38.2" y1="0" x2="38.2" y2="100" />
                  <line x1="61.8" y1="0" x2="61.8" y2="100" />
                  <line x1="0" y1="38.2" x2="100" y2="38.2" />
                  <line x1="0" y1="61.8" x2="100" y2="61.8" />
                </g>
              )}

              {/* Safe Zone */}
              {overlays.includes('safe-zone') && (
                <rect
                  x="10"
                  y="10"
                  width="80"
                  height="80"
                  fill="none"
                  stroke="rgba(245,245,247,0.45)"
                  strokeWidth="0.3"
                  strokeDasharray="2 1.5"
                />
              )}

              {/* Center Crosshair */}
              {overlays.includes('crosshair') && (
                <g stroke="#F5B700" strokeWidth="0.35" opacity="0.85">
                  <line x1="47" y1="50" x2="53" y2="50" />
                  <line x1="50" y1="47" x2="50" y2="53" />
                </g>
              )}

              {/* Active Movement Guide Path */}
              <path
                d={activeMovement.svgPath}
                fill="none"
                stroke="#F5B700"
                strokeOpacity="0.65"
                strokeWidth="0.55"
                strokeDasharray="2 1.5"
                strokeLinecap="round"
              />
              <circle
                cx={activeMovement.startPoint.x}
                cy={activeMovement.startPoint.y}
                r="1.4"
                fill="#0A0A0B"
                stroke="#F5F5F7"
                strokeWidth="0.45"
              />
              <circle
                cx={activeMovement.endPoint.x}
                cy={activeMovement.endPoint.y}
                r="1.8"
                fill="none"
                stroke="#F5B700"
                strokeWidth="0.45"
              />
            </svg>

            {/* Horizon Level Overlay */}
            {overlays.includes('level') && (
              <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 items-center justify-center">
                <div
                  className="flex w-44 items-center justify-between transition-transform duration-100"
                  style={{transform: `rotate(${rollDeg}deg)`}}
                >
                  <div
                    className={`h-[2px] w-14 ${isLevel ? 'bg-[#F5B700]' : 'bg-white/75'}`}
                  />
                  <span
                    className={`font-mono-num rounded bg-black/65 px-1.5 py-0.5 text-[10px] ${
                      isLevel ? 'text-[#F5B700]' : 'text-white'
                    }`}
                  >
                    {rollDeg.toFixed(1)}°
                  </span>
                  <div
                    className={`h-[2px] w-14 ${isLevel ? 'bg-[#F5B700]' : 'bg-white/75'}`}
                  />
                </div>
              </div>
            )}

            {/* Moving Reticle (rendered with percent positions to keep true circular aspect) */}
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{left: `${reticle.x}%`, top: `${reticle.y}%`}}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F5B700]/80 bg-[#F5B700]/20">
                <div className="h-2.5 w-2.5 rounded-full bg-[#F5B700]" />
              </div>
            </div>

            {/* Top Viewfinder HUD */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 py-3">
              <div className="font-mono-num text-[11px] text-white/95">
                {activeMovement.settings.lens}
                <span className="mx-1.5 text-white/50" aria-hidden="true">·</span>
                {activeMovement.settings.fps}
                <span className="mx-1.5 text-white/50" aria-hidden="true">·</span>
                <span className="text-[#F5B700]">{activeMovement.settings.evOffset}</span>
              </div>
              <div className="font-mono-num text-[11px] text-white/80">
                {cameraActive ? 'Live Camera' : 'Preview Mode'}
              </div>
            </div>

            {/* 3-2-1 Countdown Overlay */}
            {countdown !== null && countdown > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                <span className="font-display text-7xl font-bold text-[#F5B700] drop-shadow-lg">
                  {countdown}
                </span>
              </div>
            )}

            {/* Completed Take Flash Banner */}
            {takeDone && (
              <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-lg bg-[#0A0A0B]/90 px-3 py-1.5 text-xs font-medium text-[#F5B700] border border-[#F5B700]/40">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Take complete · Hold 1s before stop</span>
              </div>
            )}

            {/* Bottom Progress Track */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-6">
              <div className="flex items-center justify-between text-[11px] text-white/90">
                <span>{activeMovement.name}</span>
                <span className="font-mono-num">
                  {(progress * durationSec).toFixed(1)}s / {durationSec.toFixed(1)}s
                </span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#F5B700] transition-[width] duration-75"
                  style={{width: `${progress * 100}%`}}
                />
              </div>
            </div>
          </div>

          {/* Transport Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#26262B] bg-[#141417] p-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartPractice}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F5B700] px-5 text-sm font-semibold text-[#0A0A0B] transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
              >
                {isRunning || countdown !== null ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause Pace</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start {durationSec}s Pace</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#2E2E35] bg-[#1C1C21] text-[#F5F5F7] hover:border-[#44444D] cursor-pointer"
                aria-label="Reset movement timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border cursor-pointer ${
                  soundEnabled
                    ? 'border-[#F5B700]/60 bg-[#F5B700]/12 text-[#F5B700]'
                    : 'border-[#2E2E35] bg-[#1C1C21] text-[#9A9AA3] hover:text-[#F5F5F7]'
                }`}
                aria-label={soundEnabled ? 'Mute pacing click' : 'Enable pacing click'}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>

              {cameraActive && (
                <>
                  <button
                    type="button"
                    onClick={handleSnapshot}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2E2E35] bg-[#1C1C21] px-3.5 text-xs font-medium text-[#F5F5F7] hover:border-[#44444D] whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Frame</span>
                  </button>
                  {onSaveFrameToLibrary && (
                    <button
                      type="button"
                      onClick={handleSaveFrameToLibraryClick}
                      disabled={librarySaveState === 'saving'}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#F5B700]/50 bg-[#F5B700]/12 px-3.5 text-xs font-medium text-[#F5B700] hover:bg-[#F5B700]/20 disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      <FolderHeart className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {librarySaveState === 'saving'
                          ? 'Saving...'
                          : librarySaveState === 'saved'
                            ? 'Saved to Library'
                            : librarySaveState === 'error'
                              ? 'Save failed'
                              : 'Save to Library'}
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Duration selector */}
            <div className="flex items-center gap-1 rounded-lg bg-[#0A0A0B] p-1">
              {DURATION_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    setDurationSec(sec);
                    handleReset();
                  }}
                  className={`font-mono-num min-h-[34px] rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    durationSec === sec
                      ? 'bg-[#26262B] text-[#F5F5F7]'
                      : 'text-[#9A9AA3] hover:text-[#F5F5F7]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          {/* Overlays & Gyro Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#26262B] bg-[#141417] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 pr-1 text-xs text-[#9A9AA3]">
                <Grid3x3 className="h-3.5 w-3.5" aria-hidden="true" />
                Guides
              </span>
              {OVERLAY_OPTIONS.map((opt) => {
                const active = overlays.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleOverlay(opt.id)}
                    className={`min-h-[36px] rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#F5B700]/70 bg-[#F5B700]/12 text-[#F5B700]'
                        : 'border-[#2A2A31] bg-[#0A0A0B] text-[#9A9AA3] hover:text-[#F5F5F7]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {!gyroEnabled && gyroSupported ? (
              <button
                type="button"
                onClick={enableGyro}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#2E2E35] bg-[#1C1C21] px-3 text-xs font-medium text-[#F5F5F7] hover:border-[#F5B700]/50 whitespace-nowrap cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />
                <span>Enable Gyro Level</span>
              </button>
            ) : !gyroEnabled ? (
              <label className="flex items-center gap-2 text-xs text-[#9A9AA3]">
                <span>Test tilt</span>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={rollDeg}
                  onChange={(e) => setRollDeg(Number(e.target.value))}
                  className="w-24 accent-[#F5B700]"
                />
              </label>
            ) : (
              <span className="font-mono-num text-xs text-[#F5B700]">
                Gyro active · {isLevel ? 'Level' : 'Adjust tilt'}
              </span>
            )}
          </div>
        </div>

        {/* Right Side Control & Cheat Sheet Rail */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Movement Switcher */}
          <div className="rounded-2xl border border-[#26262B] bg-[#141417] p-5">
            <label htmlFor="movement-select" className="block text-xs font-medium text-[#9A9AA3]">
              Active Camera Movement
            </label>
            <select
              id="movement-select"
              value={activeMovement.id}
              onChange={(e) => {
                const found = CAMERA_MOVEMENTS.find((m) => m.id === e.target.value);
                if (found) onMovementChange(found);
              }}
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#2E2E35] bg-[#0A0A0B] px-3.5 text-sm font-medium text-[#F5F5F7] focus:border-[#F5B700] focus:outline-none"
            >
              {CAMERA_MOVEMENTS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.durationSec}s)
                </option>
              ))}
            </select>

            <p className="mt-3 text-sm leading-relaxed text-[#B4B4BE]">
              {activeMovement.gripTechnique}
            </p>

            <button
              type="button"
              onClick={() => onToggleSave(activeMovement)}
              className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#F5B700]/50 bg-[#F5B700]/10 text-[#F5B700]'
                  : 'border-[#2E2E35] bg-[#1C1C21] text-[#F5F5F7] hover:border-[#44444D]'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Saved to Shot List</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>Save to Shot List</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Camera Spec Card */}
          <div className="rounded-2xl border border-[#26262B] bg-[#141417] p-5">
            <h2 className="text-sm font-semibold text-[#F5F5F7]">Lock before rolling</h2>
            <dl className="mt-3 divide-y divide-[#222227] text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#9A9AA3]">Lens</dt>
                <dd className="font-mono-num text-right text-xs font-medium text-[#F5F5F7]">
                  {activeMovement.settings.lens}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#9A9AA3]">Format / FPS</dt>
                <dd className="font-mono-num text-right text-xs font-medium text-[#F5F5F7]">
                  {activeMovement.settings.format} · {activeMovement.settings.fps}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#9A9AA3]">Exposure</dt>
                <dd className="font-mono-num text-right text-xs font-medium text-[#F5B700]">
                  {activeMovement.settings.evOffset}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#9A9AA3]">Focus</dt>
                <dd className="text-right text-xs font-medium text-[#F5F5F7]">
                  {activeMovement.settings.focusLock}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[#9A9AA3]">White Balance</dt>
                <dd className="text-right text-xs font-medium text-[#F5F5F7]">
                  {activeMovement.settings.whiteBalance}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* Live Scene Intelligence Results */}
      <SceneInsightsPanel
        analysis={analysis}
        isAnalyzing={isAnalyzing}
        error={analysisError}
        showBoxes={showObjectBoxes}
        highlightedObjectIndex={highlightedObjectIdx}
        onToggleBoxes={() => setShowObjectBoxes((prev) => !prev)}
        onHighlightObject={setHighlightedObjectIdx}
        onApplyRecommendation={handleApplyAnalysisRecommendation}
        onRetry={handleAnalyzeCurrentView}
        onDismiss={() => {
          setAnalysis(null);
          setAnalysisError(null);
          setUploadedPreviewUrl(null);
          setAnalyzedFrameData(null);
          setHighlightedObjectIdx(null);
        }}
      />
    </div>
  );
}
