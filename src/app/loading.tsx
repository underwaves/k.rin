import { DreamcatcherSvg } from '@/components/svg/DreamcatcherSvg';

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 py-16 text-center">
      <DreamcatcherSvg className="h-28 w-20 animate-pulse" tone="emerald" />
      <p className="mt-3 font-serif text-base font-semibold text-emerald-800">
        กำลังถักทอความฝัน...
      </p>
      <p className="font-jp text-xs tracking-[0.28em] text-ink/50">LOADING</p>
    </div>
  );
}
