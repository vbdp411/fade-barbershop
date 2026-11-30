import { STEPS, type StepId } from "./types";

/**
 * The progress bar is a barber pole that fills step by step. Finished steps
 * are buttons, so people can jump back and change one thing without
 * re-entering everything else.
 */
export function Progress({
  current,
  reachable,
  onJump,
}: {
  current: StepId;
  reachable: (id: StepId) => boolean;
  onJump: (id: StepId) => void;
}) {
  const currentIndex = STEPS.findIndex((s) => s.id === current);

  return (
    <nav aria-label="Booking progress">
      <p className="eyebrow text-navy-muted md:sr-only">
        Step {currentIndex + 1} of {STEPS.length}: {STEPS[currentIndex].label}
      </p>
      <ol className="mt-3 grid grid-cols-5 gap-1.5 md:mt-0">
        {STEPS.map((step, i) => {
          const done = i < currentIndex;
          const active = i === currentIndex;
          const canJump = !active && reachable(step.id);
          const bar = (
            <span
              aria-hidden="true"
              className={`block h-3 border-rule border-navy ${
                active ? "bg-pole-stripes" : done ? "bg-navy" : "bg-chalk"
              }`}
            />
          );
          const label = (
            <span className={`mt-2 hidden text-sm font-semibold uppercase tracking-wider md:block ${active ? "" : "text-navy-muted"}`}>
              {step.label}
            </span>
          );
          return (
            <li key={step.id} aria-current={active ? "step" : undefined}>
              {canJump ? (
                <button
                  type="button"
                  onClick={() => onJump(step.id)}
                  className="flex min-h-tap w-full flex-col justify-start text-left"
                >
                  {bar}
                  {label}
                  <span className="sr-only">
                    {step.label}, {done ? "done, " : ""}go back to this step
                  </span>
                </button>
              ) : (
                <div className="min-h-tap">
                  {bar}
                  {label}
                  <span className="sr-only md:hidden">
                    {step.label}
                    {active ? ", current" : ""}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
