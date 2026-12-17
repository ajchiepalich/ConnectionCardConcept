interface FloatingFormNavProps {
  step: 1 | 2;
  isSubmitting: boolean;
  onBack: () => void;
}

const pillShadow = "shadow-[0_6px_14px_0_#0b527329]";
const pillFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cc-blue-soft focus-visible:ring-offset-2";

/**
 * Pinned to the bottom of the window. These actions are not in document
 * flow, so they overlay the form instead of pushing it down.
 */
export function FloatingFormNav({
  step,
  isSubmitting,
  onBack,
}: FloatingFormNavProps) {
  const isFirstStep = step === 1;

  return (
    <nav
      aria-label="Form navigation"
      className="pointer-events-none fixed inset-x-0 bottom-[4.75rem] z-30"
    >
      <div
        className={`mx-auto flex w-full max-w-[390px] items-center px-6 ${
          isFirstStep ? "justify-end" : "justify-between"
        }`}
      >
        {!isFirstStep && (
          <button
            type="button"
            onClick={onBack}
            className={`pointer-events-auto inline-flex h-[46px] items-center gap-2 rounded-full bg-white px-[22px] text-[14px] font-bold text-cc-blue ${pillShadow} ${pillFocus}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/arrow-left.svg" alt="" className="shrink-0" />
            Back
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`pointer-events-auto inline-flex h-[46px] items-center gap-2 rounded-full bg-[#0b517a33] px-[22px] text-[14px] font-bold text-cc-navy disabled:opacity-60 ${pillShadow} ${pillFocus}`}
        >
          {isFirstStep ? "Next" : isSubmitting ? "Sending…" : "Finish"}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/arrow-right.svg" alt="" className="shrink-0" />
        </button>
      </div>
    </nav>
  );
}
