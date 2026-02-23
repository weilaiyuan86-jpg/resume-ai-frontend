import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Eye, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OptimizedImage } from '@/components/OptimizedImage';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const templates = [
  {
    id: 1,
    name: '现代专业',
    category: '通用',
    rating: 4.9,
    views: '12K+',
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=550&fit=crop',
    color: 'from-blue-500 to-blue-600',
  },
  {
    id: 2,
    name: '创意科技',
    category: '技术',
    rating: 4.8,
    views: '8K+',
    image: 'https://images.unsplash.com/photo-1626197031507-c17099753214?w=400&h=550&fit=crop',
    color: 'from-purple-500 to-purple-600',
  },
  {
    id: 3,
    name: '极简商务',
    category: '商务',
    rating: 4.9,
    views: '15K+',
    image: 'https://images.unsplash.com/photo-1602407294553-6ac9170b3ed3?w=400&h=550&fit=crop',
    color: 'from-brand-orange to-orange-500',
  },
  {
    id: 4,
    name: '学术研究',
    category: '学术',
    rating: 4.7,
    views: '5K+',
    image: 'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=400&h=550&fit=crop',
    color: 'from-green-500 to-green-600',
  },
  {
    id: 5,
    name: '设计创意',
    category: '设计',
    rating: 4.8,
    views: '7K+',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=550&fit=crop',
    color: 'from-pink-500 to-pink-600',
  },
];

export default function Templates() {
  const [activeIndex, setActiveIndex] = useState(2);
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        titleRef.current?.querySelectorAll('.word') || [],
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Carousel items animation
      if (carouselRef.current) {
        const items = carouselRef.current.querySelectorAll('.template-card');
        gsap.fromTo(
          items,
          { scale: 0.9, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const next = () => {
    setActiveIndex((prev) => (prev + 1) % templates.length);
  };

  const prev = () => {
    setActiveIndex((prev) => (prev - 1 + templates.length) % templates.length);
  };

  return (
    <section ref={sectionRef} className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div ref={titleRef} className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            专业简历模板
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            专为美国求职市场设计的 ATS 友好模板
          </p>
        </div>

        <div ref={carouselRef} className="relative">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {templates.map((template, index) => (
              <div
                key={template.id}
                className={`template-card group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${
                  index === activeIndex ? 'ring-2 ring-brand-orange scale-105' : ''
                }`}
                onClick={() => setActiveIndex(index)}
              >
                <OptimizedImage
                  src={template.image}
                  alt={template.name}
                  containerClassName="aspect-[3/4] overflow-hidden"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-semibold mb-1">{template.name}</h3>
                    <p className="text-white/70 text-xs mb-2">{template.category}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-white text-xs">{template.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3 text-white" />
                        <span className="text-white text-xs">{template.views}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`absolute inset-0 bg-gradient-to-br ${template.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
              </div>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={prev}
              className="rounded-full"
              aria-label="Previous template"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2">
              {templates.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === activeIndex
                      ? 'w-8 bg-brand-orange'
                      : 'bg-muted hover:bg-muted-foreground/50'
                  }`}
                  aria-label={`Go to template ${index + 1}`}
                />
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={next}
              className="rounded-full"
              aria-label="Next template"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
