/**
 * Official unedited logo images provided directly by the user.
 */

export const SKS_LOGO_SRC = '/assets/aistudio/image_e6d70aa9.png';
export const ESDM_LOGO_SRC = '/assets/aistudio/logo-esdm_efc85e63.jpg';

export function SksEmblem({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <img
      src={SKS_LOGO_SRC}
      alt="Logo PT. SKS Listrik Kalimantan IPP3 Kalteng-1 2x100MW"
      className={`${className} object-contain`}
    />
  );
}

export function EsdmLockup({ compact = false }: { compact?: boolean }) {
  return (
    <img
      src={ESDM_LOGO_SRC}
      alt="Logo Kementerian ESDM"
      className={`${compact ? 'h-8 w-auto' : 'h-12 sm:h-14 w-auto'} object-contain shrink-0`}
    />
  );
}

export function InstitutionalLogoStrip({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex flex-wrap items-center bg-white ${
        compact ? 'gap-3.5' : 'gap-5 sm:gap-6'
      }`}
    >
      <img
        src={SKS_LOGO_SRC}
        alt="Logo PT. SKS Listrik Kalimantan IPP3 Kalteng-1 2x100MW"
        className={
          compact
            ? 'h-9 w-auto object-contain shrink-0'
            : 'h-12 sm:h-14 w-auto object-contain shrink-0'
        }
      />
      <span
        className={`w-px bg-slate-200 shrink-0 ${compact ? 'h-7' : 'h-10 sm:h-11'}`}
        aria-hidden="true"
      />
      <EsdmLockup compact={compact} />
    </div>
  );
}
