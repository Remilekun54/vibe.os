import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Video,
  VideoOff,
  Circle,
  Square,
  CheckCircle,
  RotateCcw,
  Mic,
  MicOff,
  AlertTriangle,
  Camera,
} from 'lucide-react';

interface VideoRecorderProps {
  onRecordingComplete: (videoUrl: string, thumbnailUrl: string, durationSeconds: number) => void;
}

type RecorderState = 'idle' | 'requesting' | 'ready' | 'countdown' | 'recording' | 'preview' | 'error';

const MAX_DURATION_SECONDS = 300; // 5 minutes

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Captures a JPEG thumbnail from the first frame of a video element via canvas */
function captureThumbnail(videoEl: HTMLVideoElement): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth || 640;
    canvas.height = videoEl.videoHeight || 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.85);
    }
  } catch (_) {}
  return '';
}

export const VideoRecorder: React.FC<VideoRecorderProps> = ({ onRecordingComplete }) => {
  const [state, setState] = useState<RecorderState>('idle');
  const [countdown, setCountdown] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [micEnabled, setMicEnabled] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [recordedDuration, setRecordedDuration] = useState(0);

  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const clearTimers = useCallback(() => {
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    if (countdownTimerRef.current) clearTimeout(countdownTimerRef.current);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      releaseStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [clearTimers, releaseStream, previewUrl]);

  const requestCamera = async () => {
    setState('requesting');
    setErrorMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      });
      streamRef.current = stream;
      setState('ready');
      setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err: any) {
      const msg =
        err?.name === 'NotAllowedError'
          ? 'Camera/microphone access was denied. Please allow permissions in your browser and try again.'
          : err?.name === 'NotFoundError'
          ? 'No camera or microphone found on this device.'
          : `Could not access media devices: ${err?.message || 'Unknown error'}`;
      setErrorMsg(msg);
      setState('error');
    }
  };

  const toggleMic = () => {
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !t.enabled;
    });
    setMicEnabled((prev) => !prev);
  };

  const startCountdown = () => {
    setState('countdown');
    setCountdown(3);
    let count = 3;
    const tick = () => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        countdownTimerRef.current = setTimeout(tick, 1000);
      } else {
        beginRecording();
      }
    };
    countdownTimerRef.current = setTimeout(tick, 1000);
  };

  const beginRecording = () => {
    const stream = streamRef.current;
    if (!stream) return;
    chunksRef.current = [];
    setElapsed(0);

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : '';

    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setTimeout(() => {
        if (previewVideoRef.current) {
          previewVideoRef.current.src = url;
          previewVideoRef.current.currentTime = 0.1;
        }
      }, 100);
      setState('preview');
    };

    recorder.start(250);
    setState('recording');

    elapsedIntervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= MAX_DURATION_SECONDS) stopRecording();
        return next;
      });
    }, 1000);
  };

  const stopRecording = () => {
    clearTimers();
    setRecordedDuration(elapsed);
    recorderRef.current?.stop();
    releaseStream();
  };

  const handleUseVideo = () => {
    if (!previewUrl) return;
    let thumb = thumbnailUrl;
    if (!thumb && previewVideoRef.current) {
      thumb = captureThumbnail(previewVideoRef.current);
      setThumbnailUrl(thumb);
    }
    onRecordingComplete(previewUrl, thumb, recordedDuration || elapsed);
  };

  const handleRetake = async () => {
    clearTimers();
    releaseStream();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setThumbnailUrl('');
    setElapsed(0);
    setRecordedDuration(0);
    chunksRef.current = [];
    recorderRef.current = null;
    setState('idle');
  };

  const handlePreviewLoadedData = () => {
    if (previewVideoRef.current && !thumbnailUrl) {
      const thumb = captureThumbnail(previewVideoRef.current);
      setThumbnailUrl(thumb);
    }
  };

  // ── IDLE ──
  if (state === 'idle') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-8 px-4 bg-[#050505] rounded-xl border border-dashed border-white/15 text-center">
        <div className="w-14 h-14 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 flex items-center justify-center">
          <Camera className="w-7 h-7 text-[#F27D26]" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">Record Live Video</p>
          <p className="text-[11px] text-white/40 mt-1">
            Use your webcam &amp; mic to record directly — up to 5 minutes.
          </p>
        </div>
        <button
          type="button"
          onClick={requestCamera}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all"
        >
          <Video className="w-4 h-4" />
          <span>Enable Camera</span>
        </button>
      </div>
    );
  }

  // ── REQUESTING ──
  if (state === 'requesting') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 bg-[#050505] rounded-xl border border-white/10 text-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#F27D26]/40 border-t-[#F27D26] animate-spin" />
        <p className="text-xs text-white/60">Requesting camera &amp; microphone access…</p>
      </div>
    );
  }

  // ── ERROR ──
  if (state === 'error') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-8 px-5 bg-red-950/30 rounded-xl border border-red-500/30 text-center">
        <AlertTriangle className="w-8 h-8 text-red-400" />
        <div>
          <p className="text-sm font-bold text-red-300">Camera Access Error</p>
          <p className="text-[11px] text-red-400/80 mt-1 max-w-xs">{errorMsg}</p>
        </div>
        <button
          type="button"
          onClick={requestCamera}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  // ── PREVIEW ──
  if (state === 'preview') {
    return (
      <div className="flex flex-col gap-3">
        <div className="relative w-full bg-black rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
          <video
            ref={previewVideoRef}
            src={previewUrl}
            controls
            className="w-full h-full object-cover"
            onLoadedData={handlePreviewLoadedData}
          />
          <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/70 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded-full border border-emerald-500/30">
            <CheckCircle className="w-3 h-3" />
            <span>RECORDED · {formatTime(recordedDuration || elapsed)}</span>
          </div>
        </div>

        {thumbnailUrl && (
          <div className="flex items-center gap-2 text-[11px] text-white/50">
            <img src={thumbnailUrl} alt="Thumbnail" className="w-14 h-8 object-cover rounded border border-white/10" />
            <span>Auto-captured thumbnail</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRetake}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake</span>
          </button>
          <button
            type="button"
            onClick={handleUseVideo}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Use This Video</span>
          </button>
        </div>
      </div>
    );
  }

  // ── READY / COUNTDOWN / RECORDING ──
  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full bg-black rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <video
          ref={liveVideoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />

        {/* Countdown overlay */}
        {state === 'countdown' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div
              key={countdown}
              className="text-8xl font-black text-[#F27D26] drop-shadow-2xl"
              style={{ animation: 'vr-ping 0.8s ease-out forwards' }}
            >
              {countdown}
            </div>
          </div>
        )}

        {/* REC badge */}
        {state === 'recording' && (
          <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/70 text-red-400 text-[10px] font-bold px-2 py-1 rounded-full border border-red-500/40">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>REC · {formatTime(elapsed)}</span>
            <span className="text-white/40">/ {formatTime(MAX_DURATION_SECONDS)}</span>
          </div>
        )}

        {/* Mic mute toggle */}
        <div className="absolute top-2 right-2">
          <button
            type="button"
            onClick={toggleMic}
            title={micEnabled ? 'Mute microphone' : 'Unmute microphone'}
            className={`p-1.5 rounded-full backdrop-blur-sm border transition-colors ${
              micEnabled
                ? 'bg-black/50 border-white/20 text-white/70 hover:text-white'
                : 'bg-red-500/20 border-red-500/40 text-red-400'
            }`}
          >
            {micEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Progress bar */}
        {state === 'recording' && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
            <div
              className="h-full bg-red-500 transition-all duration-1000"
              style={{ width: `${(elapsed / MAX_DURATION_SECONDS) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {state === 'ready' && (
          <>
            <button
              type="button"
              onClick={startCountdown}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#F27D26]/20 transition-all"
            >
              <Circle className="w-3.5 h-3.5 fill-current" />
              <span>Start Recording</span>
            </button>
            <button
              type="button"
              onClick={handleRetake}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-xs font-semibold transition-colors"
            >
              <VideoOff className="w-3.5 h-3.5" />
              <span>Close Camera</span>
            </button>
          </>
        )}

        {state === 'countdown' && (
          <button
            type="button"
            onClick={() => { clearTimers(); setState('ready'); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white/80 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Cancel
          </button>
        )}

        {state === 'recording' && (
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-red-600/30 transition-all"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>Stop Recording</span>
          </button>
        )}
      </div>

      <p className="text-center text-[10px] text-white/30">
        Max 5 min · Audio &amp; video captured · Mirror preview only — final video is un-mirrored
      </p>

      <style>{`
        @keyframes vr-ping {
          0%   { transform: scale(1.5); opacity: 0; }
          30%  { opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
