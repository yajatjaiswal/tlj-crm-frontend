import { ArrowLeft, Copy, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import SvgLoader from "../ui/SvgLoader";

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8A6.4 6.4 0 1 1 12 5.6c1.8 0 3 .8 3.7 1.4l2.5-2.4C16.8 3.2 14.6 2.2 12 2.2 6.9 2.2 2.8 6.3 2.8 11.4S6.9 20.6 12 20.6c5.2 0 8.6-3.6 8.6-8.7 0-.6-.1-1-.2-1.5H12z"
      />
    </svg>
  );
}

export function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#F25022" d="M3 3h8.4v8.4H3z" />
      <path fill="#7FBA00" d="M12.6 3H21v8.4h-8.4z" />
      <path fill="#00A4EF" d="M3 12.6h8.4V21H3z" />
      <path fill="#FFB900" d="M12.6 12.6H21V21h-8.4z" />
    </svg>
  );
}

export function AuthenticatorApps() {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="grid size-8 place-items-center rounded-lg bg-white">
          <GoogleMark />
        </span>
        <span className="text-xs font-medium text-slate-800">Google Authenticator</span>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
        <span className="grid size-8 place-items-center rounded-lg bg-white">
          <MicrosoftMark />
        </span>
        <span className="text-xs font-medium text-slate-800">Microsoft Authenticator</span>
      </div>
    </div>
  );
}

function CodeField({ code, onCodeChange, disabled }) {
  return (
    <input
      id="authenticator-code"
      name="otp"
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      maxLength={6}
      value={code}
      disabled={disabled}
      onChange={(event) => onCodeChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
      className="w-full rounded-xl border border-slate-300 bg-white py-3 text-center text-2xl tracking-[0.4em] text-slate-900 outline-none transition placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20"
      placeholder="6-digit code"
      aria-label="6-digit authenticator code"
    />
  );
}

function StepButton({ isSubmitting, label }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSubmitting ? (
        <span className="flex items-center gap-2">
          <SvgLoader /> Checking code...
        </span>
      ) : (
        <>
          {label}
          <ShieldCheck size={18} />
        </>
      )}
    </button>
  );
}

function BackButton({ onBack, disabled }) {
  return (
    <button
      type="button"
      onClick={onBack}
      disabled={disabled}
      className="mx-auto flex items-center gap-2 text-sm font-medium text-brand transition hover:text-brand-hover disabled:opacity-60"
    >
      <ArrowLeft size={16} />
      Back to password
    </button>
  );
}

export function AuthenticatorCodeStep({
  email,
  code,
  onCodeChange,
  onSubmit,
  onBack,
  isSubmitting,
}) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900">Authenticator code</h2>
        <p className="mt-1 text-sm text-slate-600">
          Open Google Authenticator or Microsoft Authenticator
          {email ? ` for ${email}` : ""} and enter the current 6-digit code.
        </p>
      </div>
      <AuthenticatorApps />
      <CodeField code={code} onCodeChange={onCodeChange} disabled={isSubmitting} />
      <StepButton isSubmitting={isSubmitting} label="Verify and sign in" />
      <BackButton onBack={onBack} disabled={isSubmitting} />
      <p className="text-center text-xs text-slate-500">
        Lost the app? Ask an admin to reset your authenticator.
      </p>
    </form>
  );
}

export function AuthenticatorSetupStep({
  qrDataUrl,
  manualKey,
  code,
  onCodeChange,
  onSubmit,
  onBack,
  isSubmitting,
}) {
  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(String(manualKey || "").replace(/\s/g, ""));
      toast.success("Setup key copied");
    } catch {
      toast.error("Could not copy the key. Type it into the app instead.");
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-900">Set up your authenticator</h2>
        <p className="mt-1 text-sm text-slate-600">
          The same code works in Google Authenticator and Microsoft Authenticator.
        </p>
      </div>

      {qrDataUrl && (
        <div className="mx-auto rounded-2xl bg-white p-3">
          <img
            src={qrDataUrl}
            alt="QR code to scan with Google Authenticator or Microsoft Authenticator"
            className="h-52 w-52"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          <p className="mb-2 flex items-center gap-2 font-semibold text-slate-900">
            <GoogleMark /> Google Authenticator
          </p>
          Tap +, then Scan a QR code. If you cannot scan, choose Enter a setup key.
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          <p className="mb-2 flex items-center gap-2 font-semibold text-slate-900">
            <MicrosoftMark /> Microsoft Authenticator
          </p>
          Tap +, then Other account. Scan the code, or enter the key manually.
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-xs font-medium text-slate-500">Manual setup key</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <code className="break-all text-sm text-brand">{manualKey}</code>
          <button
            type="button"
            onClick={copyKey}
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"
            aria-label="Copy setup key"
          >
            <Copy size={16} />
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Account name: TLJ CRM. Time based.</p>
      </div>

      <label htmlFor="authenticator-code" className="text-sm font-medium text-slate-800">
        Code from the app
      </label>
      <CodeField code={code} onCodeChange={onCodeChange} disabled={isSubmitting} />
      <StepButton isSubmitting={isSubmitting} label="Confirm and sign in" />
      <BackButton onBack={onBack} disabled={isSubmitting} />
    </form>
  );
}
