import { AlertCircle, ArrowLeft, Loader2, Lock, Mail, ShieldX } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { ALLOWED_EMAIL, useAuth } from '../context/AuthContext.tsx';
import { InstitutionalLogoStrip } from './BrandLogos.tsx';

export function AccessGate() {
  const {
    signInWithGoogle,
    isSigningIn,
    authError,
    clearAuthError,
    deniedEmail,
    clearDeniedEmail,
  } = useAuth();

  const [emailInput, setEmailInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [localDeniedEmail, setLocalDeniedEmail] = useState<string | null>(null);

  const activeDeniedEmail = deniedEmail || localDeniedEmail;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    clearAuthError();

    const normalized = emailInput.trim().toLowerCase();
    if (!normalized) {
      setFormError('Masukkan alamat email terlebih dahulu.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setFormError('Format alamat email tidak valid.');
      return;
    }

    if (normalized !== ALLOWED_EMAIL) {
      setLocalDeniedEmail(normalized);
      return;
    }

    await signInWithGoogle();
  };

  const handleRetry = () => {
    setLocalDeniedEmail(null);
    clearDeniedEmail();
    clearAuthError();
    setFormError(null);
    setEmailInput('');
  };

  if (activeDeniedEmail) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-rose-200 rounded-2xl shadow-sm p-7 sm:p-9 space-y-6 text-center">
          <div className="flex justify-center">
            <InstitutionalLogoStrip compact />
          </div>

          <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700">
            <ShieldX className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Tidak Ada Akses</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Email <strong className="font-semibold text-rose-700 break-all">{activeDeniedEmail}</strong>{' '}
              tidak memiliki izin untuk membuka sistem{' '}
              <span className="font-medium text-slate-800">E-Review SMK2 IPP Kalteng-1</span>.
            </p>
            <p className="text-xs text-slate-500">
              Silakan gunakan alamat email resmi yang telah terdaftar.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm py-3 px-4 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali &amp; Masukkan Email Lain</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <InstitutionalLogoStrip />
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
              <Lock className="w-3.5 h-3.5" />
              <span>Akses Terbatas</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              E-Review SMK2 IPP Kalteng-1
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              PT. SKS Listrik Kalimantan (IPP3 Kalteng-1 2x100MW)
              <br />
              Masukkan alamat email Anda untuk melanjutkan ke sistem.
            </p>
          </div>
        </div>

        {(formError || authError) && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <p className="leading-relaxed">{formError || authError}</p>
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  clearAuthError();
                }}
                className="font-semibold text-rose-700 hover:text-rose-900 underline cursor-pointer"
              >
                Tutup pesan
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="gate-email-input" className="block text-xs font-semibold text-slate-700">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="gate-email-input"
                type="email"
                autoComplete="email"
                required
                value={emailInput}
                onChange={(e) => {
                  setEmailInput(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="nama@email.com"
                disabled={isSigningIn}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-600 disabled:bg-slate-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSigningIn}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-semibold text-sm py-3 px-4 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {isSigningIn ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi akun Google...</span>
              </>
            ) : (
              <span>Masuk ke Sistem</span>
            )}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-400 leading-relaxed">
          Setelah email sesuai, Anda akan diminta konfirmasi melalui akun Google untuk memastikan
          kepemilikan akun.
        </p>
      </div>
    </div>
  );
}
