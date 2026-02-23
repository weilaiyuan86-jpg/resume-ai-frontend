import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const logos = [
  { name: 'Harvard', label: 'Harvard', color: 'from-red-500 to-red-700' },
  { name: 'MIT', label: 'MIT', color: 'from-rose-500 to-red-500' },
  { name: 'Stanford', label: 'Stanford', color: 'from-red-500 to-amber-500' },
  { name: 'UC Berkeley', label: 'Berkeley', color: 'from-sky-500 to-blue-700' },
  { name: 'CMU', label: 'CMU', color: 'from-orange-500 to-red-600' },
  { name: 'UCLA', label: 'UCLA', color: 'from-blue-400 to-sky-500' },
  { name: '清华大学', label: '清华', color: 'from-purple-500 to-violet-600' },
  { name: '复旦大学', label: '复旦', color: 'from-blue-500 to-indigo-600' },
];

export default function ClientLogos() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const track = sectionRef.current?.querySelector('.logo-track');
      if (track) {
        gsap.fromTo(
          track,
          { x: 0 },
          {
            x: '-50%',
            duration: 30,
            ease: 'none',
            repeat: -1,
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-12 px-4 sm:px-6 lg:px-8 bg-muted/30 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-center text-sm font-semibold text-muted-foreground mb-8">
          来自顶尖高校的学子信赖
        </h2>

        <div className="relative">
          <div className="logo-track flex gap-16 items-center">
            {[...logos, ...logos].map((logo, index) => (
              <div
                key={`${logo.name}-${index}`}
                className="flex-shrink-0 w-32 h-16 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center hover:scale-105 transition-transform duration-300"
              >
                <div className={`w-20 h-12 rounded-md bg-gradient-to-br ${logo.color} opacity-90 flex items-center justify-center`}>
                  <span className="text-xs font-semibold text-white text-center leading-tight">
                    {logo.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Gradient overlays for fade effect */}
          <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent" />
          <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-background to-transparent" />
        </div>
      </div>
    </section>
  );
}
