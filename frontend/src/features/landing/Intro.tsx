import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { JIHC_MARK_PATHS } from "@/components/shared/brandMark";

/**
 * Opening logo animation, played once per browser session on the landing page.
 * The mark is built strictly one piece after another, from the centre out:
 *   centre dot (comes down from above) → inner orbit → its dot
 *   → middle orbit → its dot → outer orbit → its dot.
 * Each orbit draws along its own measured circle; each dot leaves the tip of
 * the orbit it belongs to and glides to its place. One smooth curve, no bounce.
 * Then "JIHC Portal" slides out from under a mask and everything lifts away.
 * Click, Esc or any key skips it. Reduced motion never shows it.
 */

const KEY = "jihc.intro.seen";

/** one curve for the whole piece: expo-out, decisive and soft at the end */
const EASE = [0.16, 1, 0.3, 1] as const;
/** for drawing lines: starts gently, ends gently */
const DRAW_EASE = [0.45, 0, 0.15, 1] as const;

/**
 * Geometry measured from the official vector logo (0..100 space).
 * Each orbit: its circle (centre, radius), where it starts and how far it sweeps
 * clockwise; then the dot that sits just past its end, and at what angle.
 */
const STEPS = [
  {
    orbit: 4,
    cx: 50.27,
    cy: 56.03,
    r: 25.9,
    width: 20,
    from: 327,
    sweep: 215,
    dot: 5,
    dotAt: 206,
  }, // inner
  {
    orbit: 3,
    cx: 57.62,
    cy: 56.75,
    r: 37.1,
    width: 30,
    from: 221,
    sweep: 231,
    dot: 6,
    dotAt: 109,
  }, // middle
  {
    orbit: 2,
    cx: 49.97,
    cy: 50.39,
    r: 44.8,
    width: 24,
    from: 112,
    sweep: 160,
    dot: 0,
    dotAt: 287,
  }, // outer
] as const;
const CORE = 1;

/** where each dot ends up, for the light wave it sends out when it lands */
const DOT_AT: Record<number, [number, number]> = {
  0: [63.5, 5.09],
  5: [25.08, 43.49],
  6: [44.76, 94.22],
};
const CORE_AT = [51.17, 52.87] as const;

/** timeline, seconds */
const CORE_IN = 0.65;
const START = 0.5; // first orbit begins as the core settles
const ORBIT = 0.42; // one orbit draws
const DOT = 0.32; // one dot glides out
const NEXT = 0.42; // from one orbit's start to the next one's
const BUILT = START + NEXT * 2 + ORBIT + DOT; // the mark is complete
const T = { word: BUILT + 0.05, leave: BUILT + 1.45 };

/** a thin ring that opens out from a point and fades: the "touch" of a landing piece */
function Wave({
  x,
  y,
  at,
  size = 14,
  width = 1.6,
}: {
  x: number;
  y: number;
  at: number;
  size?: number;
  width?: number;
}) {
  return (
    <motion.circle
      cx={x}
      cy={y}
      fill="none"
      stroke="#0077FF"
      strokeWidth={width}
      initial={{ r: 2, opacity: 0 }}
      animate={{ r: size, opacity: [0, 0.55, 0] }}
      transition={{
        duration: 0.7 * S,
        delay: at * S,
        ease: EASE,
        opacity: { duration: 0.7 * S, delay: at * S, times: [0, 0.15, 1] },
      }}
    />
  );
}

/** dev-only slow motion for reviewing the choreography: /?introSlow=10 */
const S = import.meta.env.DEV
  ? Number(new URLSearchParams(location.search).get("introSlow")) || 1
  : 1;

export function useIntro() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(KEY);
    } catch {
      return false;
    }
  });
  const done = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: just close */
    }
    setShow(false);
  }, []);
  return { visible: show && !reduce, done };
}

export function Intro({
  visible,
  onDone,
}: {
  visible: boolean;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState(0); // 0 mark, 1 wordmark, 2 leave

  useEffect(() => {
    if (!visible) return;
    const timers = [
      setTimeout(() => setPhase(1), T.word * 1000 * S),
      setTimeout(() => setPhase(2), T.leave * 1000 * S),
    ];
    const skip = () => setPhase(2);
    window.addEventListener("keydown", skip);
    document.documentElement.style.overflow = "hidden";
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      document.documentElement.style.overflow = "";
    };
  }, [visible]);

  useEffect(() => {
    if (phase === 2) onDone();
  }, [phase, onDone]);

  return (
    <AnimatePresence>
      {visible && phase < 2 && (
        <motion.div
          key="intro"
          aria-hidden
          onClick={() => setPhase(2)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-white"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 * S, delay: 0.15 * S, ease: EASE }}
        >
          <motion.div
            className="relative flex items-center"
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.45 * S, ease: EASE }}
          >
            <svg
              viewBox="-2 -2 104 104"
              className="size-[84px] shrink-0 overflow-visible md:size-[120px]"
            >
              <defs>
                {STEPS.map((s, k) => (
                  <mask
                    key={s.orbit}
                    id={`intro-orbit-${s.orbit}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width="140"
                    height="140"
                  >
                    <motion.circle
                      cx={s.cx}
                      cy={s.cy}
                      r={s.r}
                      fill="none"
                      stroke="#fff"
                      strokeWidth={s.width}
                      transform={`rotate(${s.from - 7} ${s.cx} ${s.cy})`}
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: (s.sweep + 14) / 360 }}
                      transition={{
                        duration: ORBIT * S,
                        delay: (START + k * NEXT) * S,
                        ease: DRAW_EASE,
                      }}
                    />
                  </mask>
                ))}
              </defs>

              {/* the whole mark turns a quarter into place while it is built: it feels like it is spinning up */}
              <motion.g
                style={{
                  transformBox: "view-box",
                  transformOrigin: `${CORE_AT[0]}px ${CORE_AT[1]}px`,
                }}
                initial={{ rotate: -50, scale: 0.92 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{
                  duration: (BUILT + 0.3) * S,
                  delay: 0.25 * S,
                  ease: EASE,
                }}
              >
                <g fill="#0077FF">
                  {/* 1. the centre dot comes down from above and settles */}
                  <motion.path
                    d={JIHC_MARK_PATHS[CORE]}
                    style={{
                      transformBox: "fill-box",
                      transformOrigin: "center",
                    }}
                    initial={{ y: -150, opacity: 0, scaleY: 1.9, scaleX: 0.7 }}
                    animate={{ y: 0, opacity: 1, scaleY: 1, scaleX: 1 }}
                    transition={{
                      y: { duration: CORE_IN * S, ease: EASE },
                      scaleY: { duration: CORE_IN * 0.8 * S, ease: EASE },
                      scaleX: { duration: CORE_IN * 0.8 * S, ease: EASE },
                      opacity: { duration: 0.25 * S },
                    }}
                  />

                  {STEPS.map((s, k) => {
                    const at = START + k * NEXT;
                    // how far past the orbit's end its dot sits
                    const gap =
                      (((s.dotAt - (s.from + s.sweep)) % 360) + 360) % 360;
                    return (
                      <g key={s.orbit}>
                        {/* 2. the orbit draws along its own circle */}
                        <path
                          d={JIHC_MARK_PATHS[s.orbit]}
                          mask={`url(#intro-orbit-${s.orbit})`}
                        />
                        {/* 3. its dot leaves the orbit's tip and glides into place */}
                        <motion.g
                          style={{
                            transformBox: "view-box",
                            transformOrigin: `${s.cx}px ${s.cy}px`,
                          }}
                          initial={{ rotate: -gap, opacity: 0 }}
                          animate={{ rotate: 0, opacity: 1 }}
                          transition={{
                            rotate: {
                              duration: DOT * S,
                              delay: (at + ORBIT - 0.12) * S,
                              ease: EASE,
                            },
                            opacity: {
                              duration: 0.18 * S,
                              delay: (at + ORBIT - 0.12) * S,
                            },
                          }}
                        >
                          <path d={JIHC_MARK_PATHS[s.dot]} />
                        </motion.g>
                      </g>
                    );
                  })}
                </g>

                {/* light waves: the core as it settles, each dot as it lands, and one wide one when the mark is whole */}
                <Wave
                  x={CORE_AT[0]}
                  y={CORE_AT[1]}
                  at={CORE_IN * 0.55}
                  size={22}
                />
                {STEPS.map((s, k) => (
                  <Wave
                    key={s.dot}
                    x={DOT_AT[s.dot][0]}
                    y={DOT_AT[s.dot][1]}
                    at={START + k * NEXT + ORBIT + DOT * 0.45}
                  />
                ))}
                <Wave
                  x={CORE_AT[0]}
                  y={CORE_AT[1]}
                  at={BUILT - 0.1}
                  size={78}
                  width={1.2}
                />
              </motion.g>
            </svg>

            {/* wordmark opens beside the finished mark */}
            <motion.div
              className="overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: phase >= 1 ? "auto" : 0 }}
              transition={{ duration: 0.85 * S, ease: EASE }}
            >
              <div className="pl-4 whitespace-nowrap md:pl-6">
                <div className="overflow-hidden pb-[0.06em]">
                  <motion.p
                    className="text-[36px] leading-none font-semibold tracking-[-0.045em] text-ink md:text-[60px]"
                    initial={{ y: "105%" }}
                    animate={phase >= 1 ? { y: "0%" } : {}}
                    transition={{
                      duration: 0.85 * S,
                      delay: 0.12 * S,
                      ease: EASE,
                    }}
                  >
                    JIHC <span className="font-medium text-muted">Portal</span>
                  </motion.p>
                </div>
                <div className="mt-2 overflow-hidden">
                  <motion.p
                    className="text-[12px] font-medium text-muted md:text-[14.5px]"
                    initial={{ y: "110%" }}
                    animate={phase >= 1 ? { y: "0%" } : {}}
                    transition={{
                      duration: 0.8 * S,
                      delay: 0.26 * S,
                      ease: EASE,
                    }}
                  >
                    Jambyl Innovation High College
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
