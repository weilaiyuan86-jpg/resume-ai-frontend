import { memo } from 'react';
import { Star } from 'lucide-react';
import type { Testimonial } from '../types/template';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  isEnglish: boolean;
}

export const TestimonialsSection = memo(function TestimonialsSection({
  testimonials,
  isEnglish,
}: TestimonialsSectionProps) {
  return (
    <section
      className="border-t border-border bg-gradient-to-b from-muted/30 to-background"
      aria-labelledby="testimonials-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="testimonials-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'User Reviews' : '用户评价'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {isEnglish
              ? 'See what successful job seekers say about our templates'
              : '听听成功拿到Offer的用户怎么说'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="testimonial-card bg-card rounded-xl p-6 border shadow-sm"
            >
              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              {/* Content */}
              <p className="text-foreground mb-6">
                &ldquo;{isEnglish ? testimonial.contentEn : testimonial.content}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">
                    {testimonial.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {isEnglish ? testimonial.roleEn : testimonial.role} @ {testimonial.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
