import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  QrCode,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { GlowButton } from '../components/buttons/GlowButton';
import { adminService } from '../services/adminService';

function getCameraErrorMessage(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission denied. Please allow camera access in your browser site settings and try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was detected on this device. You can still enter the booking code manually below.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera is currently in use by another app or tab. Close it and try again.';
  }
  if (name === 'OverconstrainedError') {
    return 'Requested rear camera is unavailable. Try again or enter the booking code manually.';
  }
  return err?.message || 'Unable to access the camera. Enter the booking code manually below.';
}

export default function QRVerificationPage() {
  const [inputCode, setInputCode] = useState('');
  const [markUsed, setMarkUsed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // Real camera scanner state & refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const scanningActiveRef = useRef(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [detectorSupported, setDetectorSupported] = useState(true);

  const stopCamera = useCallback(() => {
    scanningActiveRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
    setCameraStarting(false);
  }, []);

  // Ensure camera stream stops cleanly on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const verifyCode = useCallback(
    async (rawCode) => {
      const cleaned = String(rawCode || '').trim();
      if (!cleaned) return;
      setLoading(true);
      setError('');
      setResult(null);

      try {
        const data = await adminService.verifyTicket(cleaned, markUsed);
        setResult(data);
      } catch (err) {
        setError(err.message || 'Verification failed.');
      } finally {
        setLoading(false);
      }
    },
    [markUsed]
  );

  const startCamera = async () => {
    setCameraError('');
    setError('');

    if (!window.isSecureContext) {
      setCameraError(
        'Camera access requires a secure HTTPS connection (or localhost). Please open the HTTPS site URL.'
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Your browser does not support camera access. Please enter the booking code manually below.'
      );
      return;
    }

    setCameraStarting(true);
    try {
      let stream;
      try {
        // Prefer rear camera on mobile devices
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (innerErr) {
        if (innerErr?.name === 'OverconstrainedError' || innerErr?.name === 'NotFoundError') {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw innerErr;
        }
      }

      streamRef.current = stream;
      setCameraOpen(true);
      setCameraStarting(false);

      // Attach stream on next frame once <video> mounts
      requestAnimationFrame(async () => {
        const videoEl = videoRef.current;
        if (!videoEl || !streamRef.current) return;
        videoEl.srcObject = streamRef.current;
        try {
          await videoEl.play();
        } catch {
          setCameraError('Could not start video preview. Please tap Start Camera again.');
          stopCamera();
          return;
        }

        // Real QR detection using native BarcodeDetector API
        if (!('BarcodeDetector' in window)) {
          setDetectorSupported(false);
          setCameraError(
            'Camera opened, but automatic QR decoding is not supported in this browser (try Chrome/Edge/Safari, or type the code below).'
          );
          return;
        }

        setDetectorSupported(true);
        let detector;
        try {
          detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        } catch {
          setDetectorSupported(false);
          return;
        }

        scanningActiveRef.current = true;
        let lastDetectAttempt = 0;

        const scanLoop = async (now) => {
          if (!scanningActiveRef.current || !videoRef.current) return;

          if (now - lastDetectAttempt >= 220 && videoRef.current.readyState >= 2) {
            lastDetectAttempt = now;
            try {
              const codes = await detector.detect(videoRef.current);
              const hit = codes.find((c) => c?.rawValue?.trim());
              if (hit) {
                const decoded = hit.rawValue.trim();
                setInputCode(decoded);
                stopCamera();
                verifyCode(decoded);
                return;
              }
            } catch {
              // Ignore single-frame decode errors and continue scanning
            }
          }

          rafRef.current = requestAnimationFrame(scanLoop);
        };

        rafRef.current = requestAnimationFrame(scanLoop);
      });
    } catch (err) {
      setCameraStarting(false);
      setCameraOpen(false);
      setCameraError(getCameraErrorMessage(err));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    verifyCode(inputCode);
  };

  return (
    <Layout showFooter={false}>
      <section className="mx-auto max-w-5xl px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <Link
          to="/admin"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-secondary hover:text-[#A855F7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Admin Dashboard</span>
        </Link>

        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-main sm:text-4xl">
            QR Ticket <span className="text-neon-gradient">Verification</span>
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Scan a pass with your camera or enter a booking code to validate atomically against Supabase PostgreSQL.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Left: Live Camera Scanner + Manual Input */}
          <div className="card-neon rounded-2xl p-6">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#00D4FF]">
              Verify QR Token or Booking ID
            </p>

            <div className="relative mx-auto mt-4 flex h-60 w-60 items-center justify-center overflow-hidden rounded-2xl border-2 border-[#3B82F6]/60 bg-main sm:h-64 sm:w-64">
              {cameraOpen ? (
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="h-full w-full object-cover"
                />
              ) : (
                <QrCode className="h-24 w-24 text-[#3B82F6]/45" />
              )}

              <motion.div
                animate={{ y: [-95, 95, -95] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-x-3 h-0.5 bg-[#A855F7] shadow-[0_0_16px_#3B82F6]"
              />
            </div>

            <div className="mt-4 flex justify-center">
              {cameraOpen ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-full border border-red-500/50 bg-red-500/12 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
                >
                  <CameraOff className="h-4 w-4" />
                  <span>Stop Camera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={cameraStarting}
                  className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/55 bg-[#00D4FF]/12 px-4 py-2 text-xs font-semibold text-[#00D4FF] transition hover:bg-[#00D4FF]/22 disabled:opacity-55 cursor-pointer"
                >
                  {cameraStarting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                  <span>{cameraStarting ? 'Opening Camera...' : 'Start Camera Scanner'}</span>
                </button>
              )}
            </div>

            {cameraError && (
              <div
                role="alert"
                className={`mt-4 rounded-xl border px-4 py-2.5 text-xs ${
                  !detectorSupported
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                    : 'border-red-500/40 bg-red-500/10 text-red-400'
                }`}
              >
                {cameraError}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <input
                id="verify-ticket-code"
                name="codeOrToken"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="Enter Booking Code or QR Token"
                className="w-full rounded-xl border border-subtle bg-main px-4 py-2.5 text-sm text-main placeholder:text-muted focus:border-[#3B82F6] focus:outline-none"
              />
              <label className="flex items-center gap-2 text-xs text-secondary cursor-pointer">
                <input
                  id="verify-mark-used"
                  name="markUsed"
                  type="checkbox"
                  checked={markUsed}
                  onChange={(e) => setMarkUsed(e.target.checked)}
                  className="accent-[#3B82F6]"
                />
                <span>Mark valid ticket as checked in (one-time entry)</span>
              </label>
              <GlowButton
                type="submit"
                disabled={loading}
                icon={loading ? Loader2 : ShieldCheck}
                className="w-full"
              >
                {loading ? 'Verifying...' : 'Verify Ticket'}
              </GlowButton>
            </form>
          </div>

          {/* Right: Result Panel */}
          <div className="flex items-center justify-center rounded-2xl border border-glow bg-surface p-8 text-center">
            {!result ? (
              <div>
                <ShieldCheck className="mx-auto h-14 w-14 text-[#3B82F6]/60" />
                <h2 className="mt-4 font-heading text-xl font-bold text-main">
                  Ready to Verify
                </h2>
                <p className="mt-2 text-sm text-secondary">
                  Scan a QR pass with your camera or enter a Booking ID for server-side validation.
                </p>
              </div>
            ) : result.status === 'valid' ? (
              <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="w-full">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <h2 className="mt-4 font-heading text-2xl font-bold text-emerald-400">
                  Valid Ticket!
                </h2>
                <div className="mt-5 space-y-2 rounded-xl border border-subtle bg-main p-4 text-left text-xs text-secondary">
                  <p>Booking Code: <span className="font-semibold text-[#00D4FF]">{result.booking_code}</span></p>
                  <p>Event: <span className="text-main">{result.event_title}</span></p>
                  <p>Attendee: <span className="text-main">{result.attendee_name}</span></p>
                  <p>Tickets: <span className="text-main">{result.ticket_quantity}</span></p>
                  <p>Checked In At: <span className="text-main">{result.checked_in_at ? new Date(result.checked_in_at).toLocaleString() : 'Not marked used'}</span></p>
                </div>
              </motion.div>
            ) : result.status === 'already_used' ? (
              <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/20 text-purple-300">
                  <AlertTriangle className="h-10 w-10" />
                </div>
                <h2 className="mt-4 font-heading text-2xl font-bold text-purple-300">
                  Already Used
                </h2>
                <p className="mt-2 text-xs text-secondary">
                  {result.booking_code} was already checked in at{' '}
                  {result.checked_in_at ? new Date(result.checked_in_at).toLocaleString() : 'an earlier time'}.
                </p>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-400">
                  <XCircle className="h-10 w-10" />
                </div>
                <h2 className="mt-4 font-heading text-2xl font-bold text-red-400">
                  {result.status === 'cancelled'
                    ? 'Cancelled Ticket'
                    : result.status === 'event_unavailable'
                    ? 'Event Unavailable'
                    : 'Invalid Ticket'}
                </h2>
                <p className="mt-2 text-sm text-secondary">
                  {result.message || `Status: ${result.status}`}
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
