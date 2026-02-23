import { useEffect, useRef, useCallback } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface AnimationTargets {
  headerRef: React.RefObject<HTMLElement | null>;
  gridRef: React.RefObject<HTMLElement | null>;
  whyChooseRef: React.RefObject<HTMLElement | null>;
  atsRef: React.RefObject<HTMLElement | null>;
  guideRef: React.RefObject<HTMLElement | null>;
  stylesRef: React.RefObject<HTMLElement | null>;
  industryRef: React.RefObject<HTMLElement | null>;
  faqRef: React.RefObject<HTMLElement | null>;
  testimonialRef: React.RefObject<HTMLElement | null>;
}

export function useTemplateAnimations(targets: AnimationTargets) {
  const prefersReducedMotion = useReducedMotion();
  const triggersRef = useRef<ScrollTrigger[]>([]);
  const contextRef = useRef<gsap.Context | null>(null);

  const clearAnimations = useCallback(() => {
    // 清除所有 ScrollTrigger
    triggersRef.current.forEach(trigger => trigger.kill());
    triggersRef.current = [];

    // 清除 GSAP Context
    if (contextRef.current) {
      contextRef.current.revert();
      contextRef.current = null;
    }
  }, []);

  useEffect(() => {
    // 如果用户偏好减少动画，则不执行
    if (prefersReducedMotion) return;

    // 清除之前的动画
    clearAnimations();

    // 创建新的 GSAP Context
    contextRef.current = gsap.context(() => {
      const { headerRef, gridRef, whyChooseRef, atsRef, guideRef, stylesRef, industryRef, faqRef, testimonialRef } = targets;

      // Header 动画
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // 模板网格动画
      if (gridRef.current) {
        const cards = gridRef.current.querySelectorAll('.template-card');
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.05,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // Why Choose 区域动画
      if (whyChooseRef.current) {
        const cards = whyChooseRef.current.querySelectorAll('.why-choose-card');
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: whyChooseRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // ATS 区域动画
      if (atsRef.current) {
        const items = atsRef.current.querySelectorAll('.ats-item');
        gsap.fromTo(
          items,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.05,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: atsRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // 指南步骤动画
      if (guideRef.current) {
        const steps = guideRef.current.querySelectorAll('.guide-step');
        gsap.fromTo(
          steps,
          { x: -30, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.15,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: guideRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // 风格介绍动画
      if (stylesRef.current) {
        const cards = stylesRef.current.querySelectorAll('.style-card');
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: stylesRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // 行业推荐动画
      if (industryRef.current) {
        const cards = industryRef.current.querySelectorAll('.industry-card');
        gsap.fromTo(
          cards,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: industryRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // FAQ 区域动画
      if (faqRef.current) {
        gsap.fromTo(
          faqRef.current,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: faqRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }

      // 用户评价动画
      if (testimonialRef.current) {
        const cards = testimonialRef.current.querySelectorAll('.testimonial-card');
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: testimonialRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
              onEnter: (self) => triggersRef.current.push(self),
            },
          }
        );
      }
    });

    return () => {
      clearAnimations();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion, clearAnimations, 
    // targets 对象的 refs 是稳定的引用，不需要添加到依赖数组
    // 但我们需要确保 targets 对象的属性在 effect 中可以访问
    targets.headerRef?.current,
    targets.gridRef?.current,
    targets.whyChooseRef?.current,
    targets.atsRef?.current,
    targets.guideRef?.current,
    targets.stylesRef?.current,
    targets.industryRef?.current,
    targets.faqRef?.current,
    targets.testimonialRef?.current,
  ]);

  return { clearAnimations };
}
