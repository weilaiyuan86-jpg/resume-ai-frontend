/**
 * AI Chatbot Component - English Version
 * 在线客服组件 - 英文版
 */

import { useState, useRef, useEffect } from 'react';
import {
  MessageCircle, X, Send, Bot, User,
  Loader2, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import gsap from 'gsap';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const getAIResponse = (question: string): string => {
  const lowerQ = question.toLowerCase();

  if (lowerQ.includes('resume') || lowerQ.includes('optimize') || lowerQ.includes('improve')) {
    return `Key tips for optimizing your resume:

1. **Keyword Matching** - Tailor keywords to the job description
2. **Quantify Achievements** - Use numbers to showcase your accomplishments
3. **Keep It Concise** - Maintain 1-2 pages, highlight key points
4. **ATS-Friendly** - Use standard formats, avoid complex designs
5. **Customize** - Adjust content for different positions

You can use our ATS Check tool to evaluate your resume optimization!`;
  }

  if (lowerQ.includes('free') || lowerQ.includes('limit') || lowerQ.includes('plan')) {
    return `Our Free Plan includes:
✅ Basic resume editor
✅ 3 ATS-friendly templates
✅ Basic ATS check
✅ Job tracker (up to 10 items)

Paid Plans unlock:
⭐ 80+ professional templates
⭐ Advanced AI optimization
⭐ Unlimited ATS checks
⭐ AI interview simulation
⭐ Cover letter generation
⭐ Priority support

Monthly $9.99, Annual $79.99 (Save 33%)`;
  }

  if (lowerQ.includes('h1b') || lowerQ.includes('visa')) {
    return `H1B Visa Application Tips:

📋 **Timeline**
- Application starts April 1st
- Effective October 1st
- Prepare 6 months in advance

📄 **Resume Requirements**
- Position related to your degree
- Clear job responsibilities
- Quantifiable achievements

💡 **Tips**
- Prepare multiple backup options
- Consider cap-exempt employers
- Consult with immigration attorney

We offer resume templates specifically designed for H1B applicants!`;
  }

  if (lowerQ.includes('ats') || lowerQ.includes('check') || lowerQ.includes('compatible')) {
    return `ATS (Applicant Tracking System) Check:

🔍 **What We Check**
- Format compatibility
- Keyword matching
- Content completeness
- Readability score

📊 **Scoring**
- 90-100: Excellent
- 75-89: Good
- 60-74: Fair
- Below 60: Needs improvement

💡 **Common Issues**
- Complex layouts
- Missing keywords
- Tables and graphics
- Unusual fonts

Try our ATS Check tool for instant feedback!`;
  }

  if (lowerQ.includes('template') || lowerQ.includes('design')) {
    return `We offer 80+ professional resume templates:

📋 **Categories**
- Traditional (Classic, Professional)
- Modern (Creative, Minimalist)
- Industry-specific (Tech, Finance, Healthcare)

⭐ **Features**
- ATS-compatible scoring
- One-click apply
- Smart content adaptation

Browse our template library to find the perfect fit for you!`;
  }

  if (lowerQ.includes('interview')) {
    return `Our AI Interview feature helps you:

🎯 **Mock Interviews**
- Technical (Algorithms, System Design)
- Behavioral (STAR Method)
- Case Studies (Consulting)

📹 **Practice Modes**
- Text responses
- Voice recording
- Video simulation

📊 **Feedback Reports**
- Answer quality scoring
- Improvement suggestions
- Sample answers

Start AI interview practice to improve your performance!`;
  }

  if (lowerQ.includes('cover letter')) {
    return `Cover Letter Generation:

✨ **Features**
- AI-powered content generation
- Customizable templates
- Industry-specific examples

📝 **What to Include**
- Introduction (why this company)
- Relevant experience
- Enthusiasm and fit
- Call to action

Generate a professional cover letter in minutes!`;
  }

  return `Thank you for your question! I'm the EvalShare AI Assistant, here to help you with:

💼 Resume optimization tips
🎯 ATS check analysis
📋 Template recommendations
🎤 Interview preparation guidance
💰 Plan inquiries
📄 Cover letter generation

Please let me know what you'd like to know, and I'll provide detailed assistance!`;
};

interface AIChatbotProps {
  onClose?: () => void;
}

export default function AIChatbotEn({ onClose }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{
    id: 'welcome',
    type: 'bot',
    content: 'Hello! I\'m the EvalShare AI Assistant. How can I help you today?',
    timestamp: new Date(),
    suggestions: [
      'How to optimize my resume?',
      'What are the free plan limits?',
      'H1B visa tips',
      'What is ATS check?',
    ],
  }]);
  const idCounterRef = useRef(0);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const nextId = () => {
    idCounterRef.current += 1;
    return `msg_${idCounterRef.current}`;
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Animate chat window open/close
  useEffect(() => {
    if (chatWindowRef.current) {
      if (isOpen) {
        gsap.fromTo(
          chatWindowRef.current,
          { opacity: 0, y: 20, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.7)' }
        );
      }
    }
  }, [isOpen]);

  // Animate button pulse
  useEffect(() => {
    const node = buttonRef.current;
    if (node && !isOpen) {
      gsap.to(node, {
        scale: 1.05,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      });
    }
    return () => {
      if (node) {
        gsap.killTweensOf(node);
      }
    };
  }, [isOpen]);

  const handleSendMessage = async (content: string = '') => {
    if (!content.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: nextId(),
      type: 'user',
      content: content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const aiResponse: Message = {
        id: nextId(),
        type: 'bot',
        content: getAIResponse(content),
        timestamp: new Date(),
        suggestions: [
          'Tell me more',
          'Other tips',
          'Related questions',
        ],
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1200);

    return '';
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      <Button
        ref={buttonRef}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50 bg-brand-orange hover:bg-brand-orange/90"
        onClick={toggleChat}
        size="icon"
        aria-label="Toggle chat"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </Button>

      {isOpen && (
        <div
          ref={chatWindowRef}
          className="chatbot-window fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-brand-orange text-primary-foreground p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">EvalShare AI Assistant</h3>
                <p className="text-xs text-primary-foreground/80">Online</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => {
                setIsOpen(false);
                onClose?.();
              }}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className="h-[400px] p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.type === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className={
                      message.type === 'bot' ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    }>
                      {message.type === 'bot' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </AvatarFallback>
                  </Avatar>

                  <div className={`max-w-[80%] ${
                    message.type === 'user' ? 'items-end' : 'items-start'
                  }`}>
                    <div
                      className={`p-3 rounded-2xl text-sm whitespace-pre-line ${
                        message.type === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted text-foreground rounded-bl-md'
                      }`}
                    >
                      {message.content}
                    </div>

                    {/* Suggestions */}
                    {message.suggestions && message.suggestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {message.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-xs px-3 py-1.5 bg-background border border-border rounded-full hover:bg-muted hover:border-primary transition-colors text-left"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}

                    <span className="text-[10px] text-muted-foreground mt-1 block">
                      {message.timestamp.toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3">
                  <Avatar className="w-8 h-8 bg-primary">
                    <AvatarFallback className="text-primary-foreground">
                      <Bot className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-2xl rounded-bl-md p-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                value={messages[messages.length - 1]?.type === 'bot' ? '' : messages[messages.length - 1]?.content || ''}
                onChange={(e) => {
                  const lastMsg = messages[messages.length - 1];
                  if (lastMsg?.type === 'bot') {
                    setMessages([...messages, {
                      id: nextId(),
                      type: 'user',
                      content: e.target.value,
                      timestamp: new Date(),
                    }]);
                  } else {
                    setMessages(messages.map((m, i) => 
                      i === messages.length - 1 ? { ...m, content: e.target.value } : m
                    ));
                  }
                }}
                placeholder="Type your message..."
                className="flex-1"
              />
              <Button
                type="submit"
                size="icon"
                className="bg-brand-orange hover:bg-brand-orange/90"
                disabled={isTyping}
              >
                {isTyping ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>

            {/* Powered by */}
            <div className="text-center mt-2">
              <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3" />
                Powered by EvalShare AI
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
