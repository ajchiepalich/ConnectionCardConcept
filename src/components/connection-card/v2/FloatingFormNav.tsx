import { GlassSurface } from "./GlassSurface";

interface FloatingFormNavProps {
  step: 1 | 2;
  isSubmitting: boolean;
  onBack: () => void;
}

const pillShadow = "shadow-[0_6px_14px_0_#0b527329]";
const pillFocus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cc-blue-soft focus-visible:ring-offset-2";
const pillShape =
  "pointer-events-auto relative inline-flex h-[52px] items-center gap-2 overflow-hidden rounded-full px-[22px] text-[17px] font-bold";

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
            className={`${pillShape} text-cc-blue ${pillShadow} ${pillFocus}`}
          >
            <GlassSurface tint="clear" />
            <span className="relative z-10 inline-flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icons/arrow-left.svg" alt="" className="shrink-0" />
              Back
            </span>
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`${pillShape} text-cc-navy disabled:opacity-60 ${pillShadow} ${pillFocus}`}
        >
          <GlassSurface tint="blue" />
          <span className="relative z-10 inline-flex items-center gap-2">
            {isFirstStep ? "Next" : isSubmitting ? "Sending…" : "Finish"}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/arrow-right.svg" alt="" className="shrink-0" />
          </span>
        </button>
      </div>
    </nav>
  );
}
