import { useState, useEffect, useRef, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mic,
  MicOff,
  SkipForward,
  Lightbulb,
  Volume2,
  Type,
  Pause,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  BarChart3,
  MessageSquare,
  RotateCcw,
  ChevronRight,
  Lock,
  LogIn,
  FileText,
  Target,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useFeatureAccess, recordFeatureUsage } from '@/hooks/useFeatureAccess';
import { useEntitlements } from '@/hooks/useEntitlements';
import { useAuth } from '@/contexts/auth-core';
import useSpeechRecognition from '@/hooks/useSpeechRecognition';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { toast } from 'sonner';
import { interviewQuestions } from './AIInterview';
import { interviewApi, type InterviewEvaluation } from '@/lib/interviewApi';

interface InterviewQuestion {
  id: string;
  question: string;
  questionEn?: string | null;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hints: string[];
  sampleAnswer?: string | null;
}

interface InterviewAnswerMetrics {
  wpm: number;
  clarity: number;
  confidence: number;
  relevance: number;
}

interface InterviewAnswer {
  questionId: string;
  audioBlob?: Blob;
  transcript: string;
  duration: number;
  metrics: InterviewAnswerMetrics;
  evaluation?: InterviewEvaluation;
}

interface InterviewReport {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  suggestions: string[];
  reliability: number;
  metrics: {
    wpm: number;
    clarity: number;
    confidence: number;
    relevance: number;
  };
}

function computeMetrics(text: string, durationSec: number) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const wpm =
    durationSec > 0 ? Math.round((words / durationSec) * 60) : 0;
  const clarity = Math.max(
    60,
    Math.min(
      95,
      80 +
        Math.min(20, Math.floor(words / 50)) -
        (wpm > 160 ? 10 : 0),
    ),
  );
  const confidence = Math.max(
    60,
    Math.min(95, 78 + Math.min(15, Math.floor(words / 80))),
  );
  const relevance = Math.max(
    60,
    Math.min(
      95,
      82 + (text.toLowerCase().includes('team') ? 3 : 0),
    ),
  );
  return { wpm, clarity, confidence, relevance };
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

export default function AIInterviewEn() {
  const { isLoggedIn, isLoading } = useAuth();
  const navigate = useNavigate();
  const { config } = useSiteConfig();
  const brandName =
    (config.header?.logo && config.header.logo.trim()) || 'EvalShare';
  const brandInitial = brandName.charAt(0).toUpperCase();

  const { hasAccess: hasAiTools } = useFeatureAccess('ai_tools');
  const { hasAccess: hasAiInterview } = useFeatureAccess('ai_interview');
  const { entitlements } = useEntitlements();
  const interviewRemaining =
    (entitlements &&
      (() => {
        const aiInterview = entitlements.entitlements?.ai_interview;
        const aiTools = entitlements.entitlements?.ai_tools;
        const remainingInterview =
          typeof aiInterview?.limit === 'number'
            ? aiInterview.limit - (aiInterview.currentUsage ?? 0)
            : undefined;
        const remainingTools =
          typeof aiTools?.limit === 'number'
            ? aiTools.limit - (aiTools.currentUsage ?? 0)
            : undefined;
        if (typeof remainingInterview === 'number') return remainingInterview;
        if (typeof remainingTools === 'number') return remainingTools;
        return undefined;
      })()) ??
    -1;
  const canUseInterview = hasAiTools || hasAiInterview;

  const [showLoginDialog] = useState(!isLoading && !isLoggedIn);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [inputMode, setInputMode] = useState<'voice' | 'text'>('voice');
  const [textAnswer, setTextAnswer] = useState('');
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [answers, setAnswers] = useState<InterviewAnswer[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mediaRecorder, setMediaRecorder] =
    useState<MediaRecorder | null>(null);
  const [, setAudioChunks] = useState<Blob[]>([]);
  const [permissionError, setPermissionError] = useState<string | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] =
    useState<string>('all');
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [reportState, setReportState] =
    useState<InterviewReport | null>(null);
  const [isReportLoading, setIsReportLoading] = useState(false);
  const [questionBank, setQuestionBank] =
    useState<InterviewQuestion[]>(interviewQuestions as InterviewQuestion[]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [questionSets, setQuestionSets] = useState<
    Array<{
      id: string;
      name: string;
      jobTitle?: string | null;
      company?: string | null;
      description?: string | null;
      isActive: boolean;
      questionsCount: number;
    }>
  >([]);
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const {
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported: isSpeechSupported,
  } = useSpeechRecognition({ lang: 'en-US' });

  const effectiveQuestions =
    questionBank && questionBank.length > 0
      ? questionBank
      : interviewQuestions;

  const categories = [
    'all',
    ...Array.from(new Set(effectiveQuestions.map((q) => q.category))),
  ];

  const filteredQuestions =
    selectedCategory === 'all'
      ? effectiveQuestions
      : effectiveQuestions.filter(
          (q) => q.category === selectedCategory,
        );

  const currentQuestion =
    filteredQuestions[currentQuestionIndex] || effectiveQuestions[0] || interviewQuestions[0];

  const startInterview = useCallback(
    async (category: string = 'all') => {
      const result = await recordFeatureUsage('ai_interview', 1, {
        category,
        questionSetId: selectedSetId || undefined,
      });
      if (!result.success) {
        console.log(
          'AI interview usage not recorded:',
          result.error,
        );
      }
      setSelectedCategory(category);
      setInterviewStarted(true);
      setCurrentQuestionIndex(0);
      setRecordingTime(0);
      setTextAnswer('');
      setShowHint(false);
      resetTranscript();
    },
    [resetTranscript, selectedSetId],
  );

  useEffect(() => {
    let cancelled = false;
    const loadQuestions = async () => {
      setQuestionsLoading(true);
      setQuestionsError(null);
      try {
        const remote = await interviewApi.fetchQuestions(
          selectedSetId ? { setId: selectedSetId, limit: 200 } : { limit: 200 },
        );
        if (!cancelled && Array.isArray(remote) && remote.length > 0) {
          const normalized = remote.map((q) => ({
            id: q.id,
            question: q.question,
            questionEn: q.questionEn || q.question,
            category: q.category || 'General',
            difficulty: q.difficulty || 'medium',
            hints: Array.isArray(q.hints) ? q.hints : [],
            sampleAnswer: q.sampleAnswer || undefined,
          }));
          setQuestionBank(normalized as typeof interviewQuestions);
        }
      } catch (error) {
        console.error(
          'Failed to fetch interview questions for EN page, using local seed',
          error,
        );
        setQuestionsError(
          'Question bank service is temporarily unavailable. Using built-in questions.',
        );
      } finally {
        if (!cancelled) {
          setQuestionsLoading(false);
        }
      }
    };
    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [selectedSetId]);

  useEffect(() => {
    let cancelled = false;
    const loadQuestionSets = async () => {
      try {
        const sets = await interviewApi.fetchQuestionSets();
        if (!cancelled && Array.isArray(sets)) {
          setQuestionSets(sets.filter((s) => s.isActive && s.questionsCount > 0));
        }
      } catch {
        setQuestionsError('Failed to load question sets. Please try again later.');
      }
    };
    loadQuestionSets();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) return;

    let localStream: MediaStream | null = null;

    const requestPermissions = async () => {
      try {
        if (
          typeof navigator === 'undefined' ||
          !navigator.mediaDevices ||
          !navigator.mediaDevices.getUserMedia
        ) {
          setPermissionError(
            'Your browser does not support microphone access. Please try the latest Chrome or Edge.',
          );
          return;
        }

        localStream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
        setStream(localStream);
        setPermissionError(null);
      } catch {
        setPermissionError(
          'Unable to access microphone. Please check browser and system permissions.',
        );
      }
    };

    requestPermissions();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isLoggedIn]);

  useEffect(() => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isVideoOn;
      }
    }
  }, [isVideoOn, stream]);

  useEffect(() => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMicOn;
      }
    }
  }, [isMicOn, stream]);

  useEffect(() => {
    if (!isRecording) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRecording]);

  const stopAllRecording = useCallback(() => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    stopListening();
    setIsRecording(false);
  }, [mediaRecorder, stopListening]);

  const startRecording = useCallback(async () => {
    if (!stream) return;

    try {
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const text =
          transcript && transcript.trim().length > 0
            ? transcript
            : textAnswer;
        const durationSec = recordingTime || 1;
        const metricsFallback = computeMetrics(text, durationSec);
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        const wpm =
          durationSec > 0 ? Math.round((words / durationSec) * 60) : 0;
        let metrics = metricsFallback;
        let evaluation: InterviewEvaluation | undefined;
        try {
          const question = effectiveQuestions.find(
            (q) => q.id === currentQuestion.id,
          );
          if (question) {
            const evalResult = await interviewApi.evaluate({
              question: question.questionEn || question.question,
              answer: text,
              category: question.category,
              duration: durationSec,
              wpm,
              language: 'en',
            });
            metrics = {
              wpm,
              clarity: evalResult.dimensionScores.clarity,
              confidence: evalResult.dimensionScores.confidence,
              relevance: evalResult.dimensionScores.relevance,
            };
            evaluation = evalResult;
          }
        } catch (error) {
          console.error(
            'AI interview evaluate (EN) failed, using local metrics',
            error,
          );
        }
        const answer: InterviewAnswer = {
          questionId: currentQuestion.id,
          audioBlob,
          transcript: text,
          duration: recordingTime,
          metrics,
          evaluation,
        };
        setAnswers((prev) => [...prev, answer]);
        resetTranscript();
      };

      recorder.start(100);
      setMediaRecorder(recorder);
      setAudioChunks([]);
      setIsRecording(true);
      setRecordingTime(0);
      if (inputMode === 'voice' && isSpeechSupported) {
        startListening();
      }
    } catch {
      toast.error('Failed to start recording. Please try again.');
    }
  }, [
    stream,
    transcript,
    textAnswer,
    recordingTime,
    currentQuestion,
    inputMode,
    isSpeechSupported,
    startListening,
    resetTranscript,
    effectiveQuestions,
  ]);

  const handleStopRecording = useCallback(() => {
    stopAllRecording();
  }, [stopAllRecording]);

  const handleNextQuestion = () => {
    if (!interviewStarted) {
      setInterviewStarted(true);
      recordFeatureUsage('ai_interview');
    }

    const hasMore = currentQuestionIndex < filteredQuestions.length - 1;
    if (hasMore) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setRecordingTime(0);
      setTextAnswer('');
      setShowHint(false);
      resetTranscript();
    } else {
      setInterviewComplete(true);
      handleGenerateReport();
    }
  };

  const handleSkipQuestion = () => {
    const hasMore = currentQuestionIndex < filteredQuestions.length - 1;
    if (hasMore) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setRecordingTime(0);
      setTextAnswer('');
      setShowHint(false);
      resetTranscript();
    } else {
      setInterviewComplete(true);
      handleGenerateReport();
    }
  };

  const handleGenerateReport = async () => {
    if (!answers.length) {
      toast.error(
        'Please answer at least one question before generating a report.',
      );
      return;
    }

    setIsReportLoading(true);
    setReportState(null);

    try {
      const totalMetrics = answers.reduce(
        (acc, answer) => {
          return {
            wpm: acc.wpm + answer.metrics.wpm,
            clarity: acc.clarity + answer.metrics.clarity,
            confidence: acc.confidence + answer.metrics.confidence,
            relevance: acc.relevance + answer.metrics.relevance,
            count: acc.count + 1,
          };
        },
        {
          wpm: 0,
          clarity: 0,
          confidence: 0,
          relevance: 0,
          count: 0,
        },
      );

      const count = totalMetrics.count || 1;
      const avgMetrics = {
        wpm: Math.round(totalMetrics.wpm / count),
        clarity: Math.round(totalMetrics.clarity / count),
        confidence: Math.round(totalMetrics.confidence / count),
        relevance: Math.round(totalMetrics.relevance / count),
      };

      try {
        const apiReport = await interviewApi.report({
          answers: answers.map((a) => {
            const question = effectiveQuestions.find(
              (q) => q.id === a.questionId,
            );
            const metricsRecord: Record<string, number> = {
              wpm: a.metrics.wpm,
              clarity: a.metrics.clarity,
              confidence: a.metrics.confidence,
              relevance: a.metrics.relevance,
            };
            return {
              questionId: a.questionId,
              question: question
                ? question.questionEn || question.question
                : '',
              answerText: a.transcript,
              duration: a.duration,
              wpm: a.metrics.wpm,
              metrics: metricsRecord,
              evaluation: a.evaluation,
            };
          }),
          category:
            effectiveQuestions.find(
              (q) => q.id === answers[0]?.questionId,
            )?.category || 'general',
          language: 'en',
        });

        const report: InterviewReport = {
          overallScore: apiReport.overallScore,
          summary:
            apiReport.feedback ||
            (apiReport.overallScore >= 80
              ? 'Strong interview performance with clear communication and relevant answers.'
              : 'Solid foundation with clear opportunities to improve structure and delivery.'),
          strengths: apiReport.strengths,
          improvements: apiReport.improvements,
          suggestions: [
            'Prepare 5–7 STAR stories that you can adapt to different questions.',
            'Record yourself answering and review body language and filler words.',
            'Research the company and role to tailor your examples.',
          ],
          reliability: 82,
          metrics: avgMetrics,
        };

        setReportState(report);
        setShowReport(true);
        setIsReportLoading(false);
        return;
      } catch (error) {
        console.error(
          'Interview report API (EN) failed, falling back to local report',
          error,
        );
      }

      const overallScore = Math.round(
        (avgMetrics.clarity +
          avgMetrics.confidence +
          avgMetrics.relevance) /
          3,
      );

      const report: InterviewReport = {
        overallScore,
        summary:
          overallScore >= 80
            ? 'Strong interview performance with clear communication and relevant answers.'
            : 'Solid foundation with clear opportunities to improve structure and delivery.',
        strengths: [
          'Demonstrates structured thinking in most answers.',
          'Shows genuine motivation and ownership in past projects.',
          'Communicates key points with reasonable clarity.',
        ],
        improvements: [
          'Use more concrete metrics and outcomes when describing achievements.',
          'Add more depth when reflecting on failures or challenges.',
          'Slow down slightly to give the interviewer space to follow.',
        ],
        suggestions: [
          'Prepare 5–7 STAR stories that you can adapt to different questions.',
          'Record yourself answering and review body language and filler words.',
          'Research the company and role to tailor your examples.',
        ],
        reliability: 82,
        metrics: avgMetrics,
      };

      setReportState(report);
      setShowReport(true);
      setIsReportLoading(false);
    } catch {
      setIsReportLoading(false);
      toast.error('Failed to generate report. Please try again.');
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setRecordingTime(0);
    setTextAnswer('');
    setShowHint(false);
    setInterviewComplete(false);
    setShowReport(false);
    setAnswers([]);
    resetTranscript();
  };

  const remainingText =
    interviewRemaining < 0
      ? 'Unlimited sessions'
      : `${interviewRemaining} sessions left`;

  const showLogin = !isLoggedIn && showLoginDialog;

  if (showLogin) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-foreground">
        <Helmet>
          <title>AI Mock Interview | EvalShare</title>
          <meta
            name="description"
            content="Practice real-time AI mock interviews in English and get structured feedback to improve your interview performance."
          />
          <link
            rel="canonical"
            href="https://evalshare.com/en/ai-interview"
          />
        </Helmet>
        <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-16 justify-between">
            <Link
              to="/en"
              className="flex items-center gap-2 text-foreground"
            >
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="font-semibold text-primary">
                  {brandInitial}
                </span>
              </div>
              <span className="font-semibold tracking-tight">
                {brandName}
              </span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/en/login')}
              className="gap-2"
            >
              <LogIn className="w-4 h-4" />
              Log in
            </Button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-lg w-full border-slate-800 bg-slate-900/80 backdrop-blur">
            <CardHeader className="space-y-2">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Lock className="w-5 h-5 text-primary" />
                AI Mock Interview
              </CardTitle>
              <CardDescription>
                Please log in to start AI-powered mock interviews and
                save your practice history.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>
                  Personalized behavioral and product interview questions
                  in English.
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <BarChart3 className="w-4 h-4 text-sky-400" />
                <span>
                  Real-time feedback on clarity, confidence, and
                  relevance.
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>
                  Structured written report to review and iterate on your
                  answers.
                </span>
              </div>
              <div className="pt-4 flex gap-3">
                <Button
                  className="flex-1 gap-2"
                  onClick={() => navigate('/en/register')}
                >
                  <Sparkles className="w-4 h-4" />
                  Create account
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => navigate('/en/login')}
                >
                  <LogIn className="w-4 h-4" />
                  Log in
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!canUseInterview) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-foreground">
        <Helmet>
          <title>AI Mock Interview | EvalShare</title>
          <meta
            name="description"
            content="Practice real-time AI mock interviews in English and get structured feedback to improve your interview performance."
          />
          <link
            rel="canonical"
            href="https://evalshare.com/en/ai-interview"
          />
        </Helmet>
        <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-16 justify-between">
            <Link
              to="/en"
              className="flex items-center gap-2 text-foreground"
            >
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="font-semibold text-primary">
                  {brandInitial}
                </span>
              </div>
              <span className="font-semibold tracking-tight">
                {brandName}
              </span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/en/pricing')}
              className="gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Upgrade
            </Button>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-xl w-full border-slate-800 bg-slate-900/80 backdrop-blur">
            <CardHeader className="space-y-2">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Target className="w-5 h-5 text-primary" />
                Unlock AI Mock Interviews
              </CardTitle>
              <CardDescription>
                This feature is available on paid plans. Upgrade to
                practice structured mock interviews and receive detailed
                feedback.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 text-sky-400" />
                  <span>
                    Dynamic behavioral and product questions tailored for
                    tech roles.
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <span>
                    Multi-dimensional scoring on content, structure, and
                    delivery.
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>
                    Time-boxed practice sessions that mirror real
                    interviews.
                  </span>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <Button
                  className="flex-1 gap-2"
                  onClick={() => navigate('/en/pricing')}
                >
                  <Sparkles className="w-4 h-4" />
                  View plans
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => navigate('/en')}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to home
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-foreground">
      <Helmet>
        <title>AI Mock Interview | EvalShare</title>
        <meta
          name="description"
          content="Practice realistic AI-powered mock interviews in English and receive structured feedback to improve your interview performance."
        />
        <meta
          property="og:title"
          content="AI Mock Interview | EvalShare"
        />
        <meta
          property="og:description"
          content="Answer realistic interview questions with AI feedback on clarity, confidence, and relevance."
        />
        <meta
          property="og:url"
          content="https://evalshare.com/en/ai-interview"
        />
        <link
          rel="canonical"
          href="https://evalshare.com/en/ai-interview"
        />
      </Helmet>

      <header className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center h-16 justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/en"
              className="flex items-center gap-2 text-foreground"
            >
              <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="font-semibold text-primary">
                  {brandInitial}
                </span>
              </div>
              <span className="font-semibold tracking-tight">
                {brandName}
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-2 text-xs text-muted-foreground border-l border-slate-800 pl-3">
              <MessageSquare className="w-3 h-3" />
              AI Mock Interview
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="w-3 h-3 text-primary" />
              {remainingText}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-xs"
              onClick={() => navigate('/ai-interview')}
            >
              <RotateCcw className="w-3 h-3" />
              Chinese version
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/profile')}
            >
              <span className="sr-only">Profile</span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/20 via-primary/40 to-primary/70 flex items-center justify-center text-xs font-semibold">
                {brandInitial}
              </div>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="border-b border-slate-800/60 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10 grid md:grid-cols-[3fr,2fr] gap-8 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="w-3 h-3" />
                AI-powered mock interview in English
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight">
                Practice interview answers with
                <span className="text-primary"> real-time AI feedback</span>
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
                Get comfortable answering behavioral and product questions
                in English. Practice out loud, track your pacing, and
                receive a structured summary of strengths and areas to
                improve.
              </p>
              <div className="grid gap-3 sm:grid-cols-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Behavioral and product scenarios</span>
                </div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-sky-400" />
                  <span>Clarity, confidence, relevance scores</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Time-boxed practice per question</span>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <Card className="border-slate-800/80 bg-slate-900/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    Live feedback snapshot
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Scores are simulated for demo purposes and will be
                    more accurate with real AI evaluation.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Clarity</span>
                      <span>82</span>
                    </div>
                    <Progress value={82} className="h-1.5" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Confidence</span>
                      <span>79</span>
                    </div>
                    <Progress value={79} className="h-1.5" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Relevance</span>
                      <span>85</span>
                    </div>
                    <Progress value={85} className="h-1.5" />
                  </div>
                  <div className="rounded-lg border border-slate-800/80 bg-slate-900/80 p-3 flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-primary mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-foreground">
                        Tip from AI coach
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Use specific numbers and outcomes when describing
                        your impact. For example: “reduced response time
                        by 35%”.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {questionSets.length > 0 && (
          <section className="border-b border-slate-800/60 bg-slate-950/60">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h2 className="text-xs sm:text-sm font-semibold text-foreground">
                  Practice by curated question set (optional)
                </h2>
                <p className="text-[11px] sm:text-xs text-muted-foreground">
                  HR or recruiters can define role/company-specific sets in the admin panel.
                  If you pick one here, questions will be pulled from that set first.
                </p>
              </div>
              <div className="w-full md:w-80">
                <Select
                  value={selectedSetId || ''}
                  onValueChange={(value) => setSelectedSetId(value || null)}
                >
                  <SelectTrigger className="h-9 border-slate-800 bg-slate-950">
                    <SelectValue placeholder="No specific set (use general bank)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">
                      No specific set (general questions)
                    </SelectItem>
                    {questionSets.map((set) => (
                      <SelectItem key={set.id} value={set.id}>
                        {set.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>
        )}

        <section className="border-b border-slate-800/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(questionsLoading || questionsError) && (
              <div className="md:col-span-2 lg:col-span-3 text-xs text-muted-foreground">
                {questionsLoading
                  ? 'Loading latest interview questions from server...'
                  : questionsError}
              </div>
            )}
            {categories.map((category) => {
              const questionCount =
                category === 'all'
                  ? effectiveQuestions.length
                  : effectiveQuestions.filter(
                      (q) => q.category === category,
                    ).length;

              const categoryNames: Record<string, string> = {
                all: 'All questions',
                Behavioral: 'Behavioral',
                'Project Experience': 'Project experience',
                Technical: 'Technical',
                Motivation: 'Motivation',
                Career: 'Career',
                Leadership: 'Leadership',
                'Problem Solving': 'Problem solving',
                'Company Knowledge': 'Company knowledge',
              };

              const categoryDescriptions: Record<string, string> = {
                all: 'Mix of all interview question types',
                Behavioral:
                  'Past experiences, collaboration, and ownership',
                'Project Experience':
                  'Deep dives into your key projects',
                Technical:
                  'System, coding, and technical decision-making',
                Motivation:
                  'Why this role, company, and career direction',
                Career:
                  'Long-term goals and growth expectations',
                Leadership:
                  'Leading projects, influencing stakeholders',
                'Problem Solving':
                  'Handling conflicts and tough situations',
                'Company Knowledge':
                  'Understanding of the company and products',
              };

              return (
                <button
                  key={category}
                  onClick={() => startInterview(category)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedCategory === category
                      ? 'border-primary bg-primary/10 shadow-lg'
                      : 'border-slate-800 bg-slate-950/40 hover:border-primary/60 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-sm sm:text-base">
                      {categoryNames[category] || category}
                    </h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-900/80 text-muted-foreground">
                      {questionCount} questions
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mb-3">
                    {categoryDescriptions[category] || ''}
                  </p>
                  <div className="flex items-center text-[11px] sm:text-xs text-primary">
                    <span>
                      {selectedCategory === category
                        ? 'Currently practicing'
                        : 'Start with this focus area'}
                    </span>
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="py-6 md:py-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[3fr,2.2fr] gap-6 md:gap-8">
            <Card className="border-slate-800/80 bg-slate-900/80 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    Interview question
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Answer out loud or type your response. Aim for
                    1–2 minutes per question.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>{formatTime(recordingTime)}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-xs sm:text-sm border border-slate-800 rounded-lg px-3 py-2 bg-slate-950/50">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {currentQuestionIndex + 1}
                    </span>
                    <span className="font-medium">
                      {currentQuestion.questionEn}
                    </span>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <Target className="w-3 h-3" />
                    {currentQuestion.category}
                  </span>
                </div>

                <Tabs
                  value={inputMode}
                  onValueChange={(value) =>
                    setInputMode(value as 'voice' | 'text')
                  }
                >
                  <TabsList className="grid grid-cols-2 mb-3">
                    <TabsTrigger
                      value="voice"
                      className="flex items-center gap-2 text-xs sm:text-sm"
                    >
                      <Mic className="w-3 h-3" />
                      Speak answer
                    </TabsTrigger>
                    <TabsTrigger
                      value="text"
                      className="flex items-center gap-2 text-xs sm:text-sm"
                    >
                      <Type className="w-3 h-3" />
                      Type answer
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="voice" className="space-y-3">
                    <div className="border border-slate-800 rounded-lg px-4 py-3 bg-slate-950/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setIsMicOn((prev) => !prev)
                          }
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-slate-700 bg-slate-900 text-foreground hover:bg-slate-800 transition-colors"
                        >
                          {isMicOn ? (
                            <Mic className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <MicOff className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium">
                            {isRecording
                              ? 'Recording in progress'
                              : 'Ready to record'}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Speak naturally as if talking to a real
                            interviewer.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={isRecording ? 'outline' : 'default'}
                          className="gap-2 text-xs"
                          onClick={
                            isRecording
                              ? handleStopRecording
                              : startRecording
                          }
                          disabled={!stream || !!permissionError}
                        >
                          {isRecording ? (
                            <>
                              <Pause className="w-3 h-3" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Mic className="w-3 h-3" />
                              Start recording
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/30 px-4 py-3 text-xs text-muted-foreground flex items-center gap-3">
                      <Volume2 className="w-4 h-4 text-primary" />
                      <span>
                        Your transcript will appear here after you
                        finish recording. Use this to review wording
                        and structure.
                      </span>
                    </div>
                    {transcript && (
                      <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs sm:text-sm max-h-40 overflow-y-auto">
                        {transcript}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="text" className="space-y-3">
                    <Textarea
                      value={textAnswer}
                      onChange={(e) =>
                        setTextAnswer(e.target.value)
                      }
                      placeholder="Type your answer here. Aim for 6–10 sentences with a clear structure: situation, task, actions, and results."
                      className="min-h-[160px] text-sm bg-slate-950/40 border-slate-800"
                    />
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        Hint: use concrete numbers, stakeholders, and
                        trade-offs.
                      </span>
                      <span>
                        Approx. words:{' '}
                        {textAnswer
                          .trim()
                          .split(/\s+/)
                          .filter(Boolean).length || 0}
                      </span>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full"
                      onClick={() =>
                        setShowHint((prev) => !prev)
                      }
                    >
                      <Lightbulb className="w-4 h-4 text-amber-400" />
                    </Button>
                    <span className="text-xs text-muted-foreground">
                      Show structure hints
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-xs"
                      onClick={handleSkipQuestion}
                    >
                      <SkipForward className="w-3 h-3" />
                      Skip
                    </Button>
                    <Button
                      size="sm"
                      className="gap-2 text-xs"
                      onClick={handleNextQuestion}
                    >
                      <ChevronRight className="w-3 h-3" />
                      Next question
                    </Button>
                  </div>
                </div>

                {showHint && (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">
                      Suggested structure (STAR)
                    </p>
                    <p>
                      Situation: Briefly set the context in 1–2
                      sentences.
                    </p>
                    <p>Task: Clarify your responsibility or target.</p>
                    <p>
                      Actions: Describe 3–4 concrete actions you took,
                      focusing on decisions and trade-offs.
                    </p>
                    <p>
                      Result: End with measurable impact or learning.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-800/80 bg-slate-900/80 backdrop-blur">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    Session overview
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Track your progress and generate a structured
                    summary after practice.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRestart}
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                    <span>
                      Questions answered: {answers.length}/
                      {filteredQuestions.length}
                    </span>
                    <span>
                      {interviewComplete
                        ? 'Session complete'
                        : 'In progress'}
                    </span>
                  </div>
                  <Progress
                    value={
                      (answers.length /
                        Math.max(filteredQuestions.length, 1)) *
                      100
                    }
                    className="h-1.5"
                  />
                </div>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Average clarity
                    </span>
                    <span className="font-medium">
                      {answers.length
                        ? Math.round(
                            answers.reduce(
                              (sum, a) =>
                                sum + a.metrics.clarity,
                              0,
                            ) / answers.length,
                          )
                        : 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Average confidence
                    </span>
                    <span className="font-medium">
                      {answers.length
                        ? Math.round(
                            answers.reduce(
                              (sum, a) =>
                                sum + a.metrics.confidence,
                              0,
                            ) / answers.length,
                          )
                        : 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      Average relevance
                    </span>
                    <span className="font-medium">
                      {answers.length
                        ? Math.round(
                            answers.reduce(
                              (sum, a) =>
                                sum + a.metrics.relevance,
                              0,
                            ) / answers.length,
                          )
                        : 0}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full gap-2 text-sm"
                  variant="secondary"
                  onClick={handleGenerateReport}
                  disabled={!answers.length || isReportLoading}
                >
                  <FileText className="w-4 h-4" />
                  {isReportLoading
                    ? 'Generating report...'
                    : 'Generate interview report'}
                </Button>

                <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/40 px-4 py-3 text-[11px] text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground text-xs">
                    How to use this tool effectively
                  </p>
                  <p>
                    Treat each question as if you were in a real
                    interview. After you finish, review the report and
                    refine your stories.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {showReport && reportState && (
          <section className="py-8 md:py-10 bg-slate-950/80 border-t border-slate-800/60">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[2.2fr,2fr] gap-6 md:gap-8 items-start">
              <Card className="border-slate-800/80 bg-slate-900/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      Interview summary
                    </span>
                    <span className="text-xs rounded-full px-2 py-0.5 bg-primary/10 text-primary">
                      Experimental preview
                    </span>
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Scores are simulated for now. In future versions,
                    AI will analyze your actual content and delivery in
                    more detail.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xl font-semibold text-primary">
                          {reportState.overallScore}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          Overall performance
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Target 85+ for onsite interviews at top tech
                          companies.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="text-muted-foreground">
                          Clarity
                        </p>
                        <p className="font-medium">
                          {reportState.metrics.clarity}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">
                          Confidence
                        </p>
                        <p className="font-medium">
                          {reportState.metrics.confidence}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-muted-foreground">
                          Relevance
                        </p>
                        <p className="font-medium">
                          {reportState.metrics.relevance}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {reportState.summary}
                  </p>

                  <div className="grid md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="space-y-2">
                      <p className="font-medium text-foreground flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Strengths
                      </p>
                      <ul className="space-y-1.5 list-disc list-inside text-muted-foreground">
                        {reportState.strengths.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <p className="font-medium text-foreground flex items-center gap-2">
                        <Target className="w-4 h-4 text-amber-400" />
                        Areas to improve
                      </p>
                      <ul className="space-y-1.5 list-disc list-inside text-muted-foreground">
                        {reportState.improvements.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-medium text-foreground flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-primary" />
                      Suggestions for your next practice
                    </p>
                    <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-muted-foreground">
                      {reportState.suggestions.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-800/80 bg-slate-900/80 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    What to do next
                  </CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Turn this practice session into concrete action
                    items before your next interview.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-xs sm:text-sm">
                    <p className="font-medium text-foreground">
                      1. Save your best answers
                    </p>
                    <p className="text-muted-foreground">
                      Pick 2–3 answers that felt strong. Copy them into
                      your personal interview document and refine the
                      wording.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <p className="font-medium text-foreground">
                      2. Schedule another session
                    </p>
                    <p className="text-muted-foreground">
                      Practice 3–5 questions per day instead of doing
                      everything at once. Consistency matters more than
                      volume.
                    </p>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <p className="font-medium text-foreground">
                      3. Share with a friend or mentor
                    </p>
                    <p className="text-muted-foreground">
                      Use this summary to get human feedback from
                      someone who knows your background and target role.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Button
                      size="sm"
                      className="gap-2 text-xs"
                      onClick={handleRestart}
                    >
                      <RotateCcw className="w-3 h-3" />
                      Practice another round
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-xs"
                      onClick={() => navigate('/ai-interview/history')}
                    >
                      <Clock className="w-3 h-3" />
                      View interview history
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </main>

      <WhyChooseSectionEn />
      <QuestionBankSectionEn />
      <ScoringDimensionsSectionEn />
      <FAQSectionEn />
      <BlogArticlesSectionEn />
    </div>
  );
}

function WhyChooseSectionEn() {
  return (
    <section className="border-t border-slate-800/60 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14 grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Why this tool
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
            Designed for candidates interviewing in English
          </h2>
          <p className="text-sm text-muted-foreground">
            Built for international candidates preparing for tech and product
            roles, with question styles and pacing aligned to real interviews.
          </p>
        </div>
        <div className="md:col-span-2 grid sm:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs font-semibold text-primary mb-1">
              Safe environment
            </p>
            <p className="text-sm text-foreground mb-1">
              Practice before talking to real companies.
            </p>
            <p className="text-xs text-muted-foreground">
              Make mistakes, experiment with different stories, and refine your
              answers without pressure.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs font-semibold text-primary mb-1">
              Structured feedback
            </p>
            <p className="text-sm text-foreground mb-1">
              Go beyond “good” or “bad” answers.
            </p>
            <p className="text-xs text-muted-foreground">
              Understand how you are doing on clarity, confidence and
              relevance, so you know exactly what to fix.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs font-semibold text-primary mb-1">
              Fits your schedule
            </p>
            <p className="text-sm text-foreground mb-1">
              Short, focused practice blocks.
            </p>
            <p className="text-xs text-muted-foreground">
              Answer a few questions per day instead of cramming everything
              into one long session.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function QuestionBankSectionEn() {
  const companies = [
    'Google',
    'Amazon',
    'Meta',
    'Apple',
    'Microsoft',
    'Stripe',
    'Airbnb',
  ];

  const categories = [
    { name: 'Behavioral', count: 120, color: 'bg-blue-500' },
    { name: 'Technical', count: 90, color: 'bg-purple-500' },
    { name: 'Product / PM', count: 60, color: 'bg-emerald-500' },
    { name: 'Leadership', count: 40, color: 'bg-orange-500' },
  ];

  const difficulties = [
    { label: 'Entry level', count: 80, color: 'bg-emerald-400' },
    { label: 'Mid level', count: 140, color: 'bg-sky-400' },
    { label: 'Senior', count: 70, color: 'bg-amber-400' },
    { label: 'Staff+', count: 20, color: 'bg-purple-400' },
  ];

  return (
    <section className="bg-slate-950 border-t border-slate-800/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase mb-2">
            Question bank
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">
            Built from real interview patterns
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
            Question themes are inspired by real interviews at global tech
            companies, with a focus on behavioral and product scenarios.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-slate-800 bg-slate-900/70">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                Companies and scenarios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {companies.map((company) => (
                  <span
                    key={company}
                    className="px-3 py-1.5 rounded-full border border-slate-700 bg-slate-950/60 text-xs text-muted-foreground"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/70">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Topic coverage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center gap-3 text-xs text-muted-foreground"
                >
                  <div
                    className={`w-3 h-3 rounded-full ${cat.color}`}
                  />
                  <span className="flex-1 text-foreground">
                    {cat.name}
                  </span>
                  <span className="text-xs">{cat.count} questions</span>
                  <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${cat.color}`}
                      style={{
                        width: `${(cat.count / 140) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6 border-slate-800 bg-slate-900/70">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Difficulty bands
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4 text-center">
              {difficulties.map((diff) => (
                <div key={diff.label} className="space-y-2">
                  <div
                    className={`w-full h-16 rounded-lg ${diff.color}`}
                  />
                  <p className="text-xs font-medium text-foreground">
                    {diff.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {diff.count} questions
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function ScoringDimensionsSectionEn() {
  const dimensions = [
    {
      title: 'Clarity',
      description:
        'How easy it is for the interviewer to follow your story and key points.',
    },
    {
      title: 'Confidence',
      description:
        'Tone, phrasing and pacing that signal confidence without sounding arrogant.',
    },
    {
      title: 'Relevance',
      description:
        'How tightly your examples map to the question and target role.',
    },
    {
      title: 'Structure',
      description:
        'Whether your answer follows a clear beginning, middle and end (e.g. STAR).',
    },
  ];

  return (
    <section className="border-t border-slate-800/60 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase mb-2">
            Scoring dimensions
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">
            Focus on what actually matters in interviews
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
            Instead of generic comments, you get feedback along four concrete
            dimensions that hiring managers care about.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {dimensions.map((dim) => (
            <Card
              key={dim.title}
              className="border-slate-800 bg-slate-900/70 h-full"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-foreground">
                  {dim.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  {dim.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSectionEn() {
  const faqs = [
    {
      q: 'Is this a real interview with a company?',
      a: 'No. This is a practice environment. You can use it to prepare for real interviews at any company.',
    },
    {
      q: 'Will my answers be shared with anyone?',
      a: 'No. Your practice sessions stay in your account and are not shared with employers.',
    },
    {
      q: 'What languages are supported?',
      a: 'You can currently practice in Chinese and English. More languages may be added later.',
    },
    {
      q: 'How should I use this before an onsite?',
      a: 'Pick 4–6 questions and practice them out loud, then review the report and refine your stories.',
    },
  ];

  return (
    <section className="border-t border-slate-800/60 bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="text-center mb-8">
          <p className="text-xs font-semibold tracking-wide text-primary uppercase mb-2">
            FAQ
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground mb-3">
            Common questions
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Answers to frequent questions from candidates preparing for
            international interviews.
          </p>
        </div>
        <Accordion type="single" collapsible>
          {faqs.map((item, index) => (
            <AccordionItem
              key={item.q}
              value={`item-${index}`}
              className="border border-slate-800 rounded-lg mb-3 bg-slate-900/60 px-4"
            >
              <AccordionTrigger className="text-left text-sm">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs sm:text-sm text-muted-foreground pb-3">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function BlogArticlesSectionEn() {
  const articles = [
    {
      title: 'How to answer behavioral questions with the STAR method',
      summary:
        'A practical guide with examples you can adapt for your own stories.',
      category: 'Interview basics',
      readTime: '7 min read',
      link: '/en/blog',
    },
    {
      title: 'Common mistakes non-native speakers make in interviews',
      summary:
        'Learn what actually bothers interviewers and how to avoid these pitfalls.',
      category: 'Communication',
      readTime: '6 min read',
      link: '/en/blog',
    },
  ];

  return (
    <section className="border-t border-slate-800/60 bg-slate-950 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-wide text-primary uppercase mb-2">
              Learn more
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
              Articles to deepen your preparation
            </h2>
          </div>
          <Link
            to="/en/blog"
            className="hidden md:inline-flex items-center gap-2 text-xs text-primary hover:underline"
          >
            View all
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {articles.map((article) => (
            <Link key={article.title} to={article.link}>
              <Card className="border-slate-800 bg-slate-900/70 hover:border-primary/60 hover:shadow-lg transition-all h-full">
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-center gap-3 mb-3 text-xs">
                    <span className="px-2 py-1 rounded-full bg-primary/10 text-primary">
                      {article.category}
                    </span>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-2">
                    {article.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {article.summary}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-6 md:hidden text-center">
          <Link to="/en/blog" className="inline-flex items-center gap-2 text-xs text-primary">
            View all articles
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
