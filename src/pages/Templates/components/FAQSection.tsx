import { memo } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FAQItem } from '../types/template';

interface FAQSectionProps {
  faqs: FAQItem[];
  isEnglish: boolean;
}

export const FAQSection = memo(function FAQSection({ faqs, isEnglish }: FAQSectionProps) {
  return (
    <section className="border-t border-border" aria-labelledby="faq-title">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="faq-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'Frequently Asked Questions' : '常见问题'}
          </h2>
          <p className="text-muted-foreground">
            {isEnglish ? 'Common questions about resume templates' : '关于简历模板的常见疑问解答'}
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left font-medium text-foreground hover:text-primary">
                {isEnglish ? faq.questionEn : faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {isEnglish ? faq.answerEn : faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
});
