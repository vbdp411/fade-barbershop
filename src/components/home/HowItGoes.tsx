"use client";

import { useRef } from "react";
import { HOW_IT_GOES } from "@/content/shop";
import { EASE, FULL_MOTION, gsap, refreshTriggers, SIMPLE_MOTION, useGSAP } from "@/lib/motion";

/**
 * Desktop: the section pins and the four steps scroll sideways, so the
 * visit reads as one continuous story. Mobile and reduced motion: a plain
 * vertical list (sideways scrolling on a phone fights the thumb).
 */
export function HowItGoes() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Numbers drift slower than their cards: a small depth cue inside the pin.
        track.querySelectorAll<HTMLElement>("[data-num]").forEach((num) => {
          gsap.fromTo(
            num,
            { xPercent: 30 },
            {
              xPercent: -30,
              ease: "none",
              scrollTrigger: {
                trigger: num.parentElement,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        // The pin adds scroll length: every trigger below must be re-measured.
        refreshTriggers();
      });

      mm.add(SIMPLE_MOTION, () => {
        const items = Array.from(track.children).filter(
          (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92,
        );
        items.forEach((el) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 0.7, ease: EASE, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} aria-labelledby="how-title" className="overflow-hidden border-y-rule border-navy bg-sky">
      <div className="flex min-h-full flex-col md:h-svh md:justify-center">
        <div className="container-page pt-section md:pt-0">
          <p className="eyebrow text-navy">Your visit</p>
          <h2 id="how-title" className="mt-3 text-display-md">
            How it goes
          </h2>
        </div>
        <ol
          ref={trackRef}
          className="will-transform mt-10 flex flex-col gap-6 px-gutter pb-section md:w-max md:flex-row md:gap-8 md:pb-0 md:pr-[10vw]"
        >
          {HOW_IT_GOES.map((step) => (
            <li
              key={step.n}
              className="relative overflow-hidden border-rule border-navy bg-chalk p-6 shadow-poster md:flex md:h-[56svh] md:w-[min(42rem,70vw)] md:flex-col md:justify-end md:p-10"
            >
              <span
                data-num
                aria-hidden="true"
                className="pointer-events-none block font-display text-[6rem] leading-none text-outline-navy md:absolute md:right-6 md:top-2 md:text-[14rem]"
              >
                {step.n}
              </span>
              <h3 className="mt-2 text-display-md">
                <span className="sr-only">Step {Number(step.n)}: </span>
                {step.title}
              </h3>
              <p className="mt-3 max-w-prose text-lg">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
