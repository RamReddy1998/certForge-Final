import { useEffect, useState, useRef } from 'react';
import { practiceService } from '../../services/practice.service';
import { Question, AiHint, AiExplanation } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import {
  CheckCircle, XCircle, ChevronRight, ChevronLeft, Filter,
  BookOpen, Brain, Lightbulb, Target, HelpCircle, Check, Sparkles, Zap
} from 'lucide-react';
import { certificationService } from '../../services/certification.service';

export function SmartPracticePage({ certId, certName }: { certId: string; certName: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentOffset, setCurrentOffset] = useState(0);

  const [availableTopics, setAvailableTopics] = useState<string[]>([]);
  const [availableDifficulties, setAvailableDifficulties] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [limit, setLimit] = useState(20);
  const [showFilters, setShowFilters] = useState(false);

  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);

  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [correctAnswer, setCorrectAnswer] = useState<string>('');
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  const [aiHint, setAiHint] = useState<AiHint | null>(null);
  const [aiExplanation, setAiExplanation] = useState<AiExplanation | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    Promise.all([
      certificationService.getTopics(certId),
      certificationService.getDifficulties(certId),
    ]).then(([topics, diffs]) => {
      setAvailableTopics(topics);
      setAvailableDifficulties(diffs);
      setSelectedTopics([]);
      setSelectedDifficulties([]);
      loadQuestions([], []);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certId]);

  const loadQuestions = async (topics: string[], diffs: string[]) => {
    setLoadingInitial(true);
    try {
      const q = await practiceService.getFilteredQuestions(certId, {
        topic: topics.length > 0 ? topics.join(',') : undefined,
        difficulty: diffs.length > 0 ? diffs.join(',') : undefined,
        limit,
      });
      const count = await practiceService.getFilterCount(certId, {
        topic: topics.length > 0 ? topics : undefined,
        difficulty: diffs.length > 0 ? diffs : undefined,
      });
      setQuestions(q);
      setTotalCount(count);
      setCurrentOffset(0);
      resetQuestionState();
      setCurrentQ(q[0] || null);
    } catch (e) {
      console.error('Failed to load questions', e);
    } finally {
      setLoadingInitial(false);
    }
  };

  const applyFilters = () => {
    setShowFilters(false);
    loadQuestions(selectedTopics, selectedDifficulties);
  };

  const resetFilters = () => {
    setSelectedTopics([]);
    setSelectedDifficulties([]);
    setLimit(20);
  };

  const resetQuestionState = () => {
    setUserAnswer('');
    setCorrectAnswer('');
    setAiHint(null);
    setAiExplanation(null);
    startTimeRef.current = Date.now();
  };

  /** Fetch AI hint (before answering) */
  const loadHint = async () => {
    if (!currentQ) return;
    setLoadingHint(true);
    try {
      const hint = await practiceService.getHint(currentQ.id);
      setAiHint(hint);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHint(false);
    }
  };

  /** Submit answer — only records result, does NOT fetch AI explanation */
  const handleAnswer = async (ans: string) => {
    if (!currentQ || userAnswer) return;
    setLoadingSubmit(true);
    const timeSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    try {
      const res = await practiceService.submitAnswer(currentQ.id, ans, timeSpent);
      setUserAnswer(ans);
      setCorrectAnswer(res.correctAnswer);
      if (res.isCorrect) setCorrectCount((c) => c + 1);
      else setWrongCount((c) => c + 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSubmit(false);
    }
  };

  /** Fetch AI explanation — only called when user clicks "Analyze" */
  const handleAnalyze = async () => {
    if (!currentQ || !userAnswer || aiExplanation) return;
    setLoadingAnalysis(true);
    try {
      const expl = await practiceService.getExplanation(currentQ.id, userAnswer);
      setAiExplanation(expl);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const goNext = () => {
    if (currentOffset < questions.length - 1) {
      setCurrentOffset((c) => c + 1);
      resetQuestionState();
      setCurrentQ(questions[currentOffset + 1]);
    }
  };

  const goPrev = () => {
    if (currentOffset > 0) {
      setCurrentOffset((c) => c - 1);
      resetQuestionState();
      setCurrentQ(questions[currentOffset - 1]);
    }
  };

  if (loadingInitial) return <LoadingSpinner message="Loading Smart Practice..." />;

  const toggleAllTopics = (select: boolean) => setSelectedTopics(select ? availableTopics : []);

  return (
    <div className="font-sans text-gray-900">

      {/* Topic Modal */}
      {showTopicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold">Select Topics</h3>
              <div className="flex gap-3 items-center">
                <button onClick={() => toggleAllTopics(true)} className="text-xs font-bold text-orange-600">Select All</button>
                <button onClick={() => toggleAllTopics(false)} className="text-xs font-bold text-gray-400">Clear</button>
                <button onClick={() => setShowTopicModal(false)} className="p-2 hover:bg-gray-100 rounded-full ml-2">
                  <XCircle className="h-6 w-6 text-gray-400" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-3 custom-scrollbar">
              {availableTopics.map((t) => {
                const isSelected = selectedTopics.includes(t);
                return (
                  <button key={t} onClick={() => setSelectedTopics((prev) => isSelected ? prev.filter((x) => x !== t) : [...prev, t])}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${isSelected ? 'border-orange-500 bg-orange-50/50' : 'border-gray-100'}`}>
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-orange-600 border-orange-600' : 'border-gray-300'}`}>
                      {isSelected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span className="text-sm font-medium">{t}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <button onClick={() => setShowTopicModal(false)} className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg shadow-lg">Done</button>
            </div>
          </div>
        </div>
      )}

      {/* Difficulty Modal */}
      {showDifficultyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold">Select Difficulty</h3>
              <button onClick={() => setShowDifficultyModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <XCircle className="h-6 w-6 text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              {availableDifficulties.map((d) => {
                const isSelected = selectedDifficulties.includes(d);
                return (
                  <button key={d} onClick={() => setSelectedDifficulties((prev) => isSelected ? prev.filter((x) => x !== d) : [...prev, d])}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${isSelected ? 'border-orange-500 bg-orange-50' : 'border-gray-100 text-gray-400'}`}>
                    <span className="font-bold capitalize">{d}</span>
                  </button>
                );
              })}
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <button onClick={() => setShowDifficultyModal(false)} className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg shadow-lg">Done</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pt-4 px-2">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Smart Practice</h1>
          <p className="text-gray-500 font-medium">{certName}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-green-500" /> <span className="text-gray-700 font-bold">{correctCount}</span></div>
            <div className="w-px h-4 bg-gray-200"></div>
            <div className="flex items-center gap-1.5"><XCircle className="h-4 w-4 text-red-500" /> <span className="text-gray-700 font-bold">{wrongCount}</span></div>
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 font-bold rounded-lg hover:bg-gray-50 transition shadow-sm">
            <Filter className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      {/* Filters Section */}
      {showFilters && (
        <div className="border border-orange-200 rounded-2xl p-6 md:p-8 mb-8 bg-white shadow-sm ring-1 ring-orange-50 animate-in slide-in-from-top-4">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100/50 rounded-full text-orange-600 border border-orange-200">
                <Filter className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-black text-gray-800 text-xl">Filter Questions</h3>
                <p className="text-gray-500 text-sm font-medium">Refine your practice session</p>
              </div>
            </div>
            <button onClick={() => setShowFilters(false)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition">
              <XCircle className="h-6 w-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="p-5 bg-gray-50 border border-gray-100 rounded-xl">
              <div className="flex justify-between items-center mb-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                <span>Topic</span>
                <button onClick={() => setShowTopicModal(true)} className="text-orange-600 hover:text-orange-700 hover:underline">Manage</button>
              </div>
              <div className="font-black text-gray-800">{selectedTopics.length === 0 ? 'All Topics' : `${selectedTopics.length} Topics Selected`}</div>
            </div>
            <div className="p-5 bg-gray-50 border border-gray-100 rounded-xl">
              <div className="flex justify-between items-center mb-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                <span>Difficulty</span>
                <button onClick={() => setShowDifficultyModal(true)} className="text-orange-600 hover:text-orange-700 hover:underline">Manage</button>
              </div>
              <div className="font-black text-gray-800">{selectedDifficulties.length === 0 ? 'All Difficulties' : `${selectedDifficulties.length} Levels`}</div>
            </div>
            <div className="p-5 bg-gray-50 border border-gray-100 rounded-xl">
              <div className="flex justify-between items-center mb-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                <span>Limit</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setLimit(Math.max(5, limit - 5))} className="w-6 h-6 flex items-center justify-center bg-white border rounded text-gray-500 font-bold hover:bg-gray-100">-</button>
                  <button onClick={() => setLimit(Math.min(100, limit + 5))} className="w-6 h-6 flex items-center justify-center bg-white border rounded text-gray-500 font-bold hover:bg-gray-100">+</button>
                </div>
              </div>
              <div className="font-black text-gray-800">{limit}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={applyFilters} className="flex-1 bg-orange-600 text-white font-black py-4 rounded-xl hover:bg-orange-700 transition shadow-lg shadow-orange-600/20 active:scale-[0.98]">
              Apply Filters &amp; Reload
            </button>
            <button onClick={resetFilters} className="flex-1 bg-gray-100 text-gray-700 font-black py-4 rounded-xl hover:bg-gray-200 transition active:scale-[0.98]">
              Reset All Filters
            </button>
          </div>
        </div>
      )}

      {/* No questions */}
      {questions.length === 0 ? (
        <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-800 shadow-sm animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-orange-50 dark:bg-orange-950/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="h-12 w-12 text-orange-400" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Questions Under Construction</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto text-lg">
            {totalCount === 0 
              ? <span className="font-bold text-orange-600 dark:text-orange-400">questions are not available for this certification</span> 
              : "Try adjusting your filters to see more questions."}
          </p>
          {totalCount === 0 && (
            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl inline-flex items-center gap-2 border border-blue-100 dark:border-blue-900/30">
              <Zap className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-bold text-blue-700 dark:text-blue-400">Our AI is currently curating fresh questions for this track!</span>
            </div>
          )}
        </div>
      ) : currentQ ? (
        <>
          {/* Pagination bar */}
          <div className="flex justify-between items-center mb-6 text-sm font-medium text-gray-500 px-2">
            <div>Showing {currentOffset + 1}–{Math.min(currentOffset + 1, totalCount)} of {totalCount}</div>
            <div className="flex items-center gap-2">
              <button className="p-2 border rounded-md hover:bg-gray-100 disabled:opacity-50" onClick={goPrev} disabled={currentOffset === 0}><ChevronLeft className="h-4 w-4" /></button>
              <div className="w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-xs">{currentOffset + 1}</div>
              <button className="p-2 border rounded-md hover:bg-gray-100 disabled:opacity-50" onClick={goNext} disabled={currentOffset >= questions.length - 1}><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

            {/* ── LEFT: Question Card (Natural height, no scroll) ── */}
            <div className="lg:col-span-3 flex flex-col">
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col" style={{ minHeight: 'calc(100vh - 280px)' }}>
                {/* Meta badges */}
                <div className="flex flex-wrap items-center gap-3 px-6 md:px-8 pt-6 pb-0 text-sm text-gray-600">
                  <div className="flex items-center gap-2 font-bold bg-orange-50 text-orange-700 px-3 py-1.5 rounded-lg border border-orange-100">
                    <BookOpen className="h-4 w-4" /> Topic: {currentQ.topic}
                  </div>
                  <div className="flex items-center gap-2 font-bold bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                    Difficulty: <span className="capitalize ml-1">{currentQ.difficulty}</span>
                  </div>
                </div>

                {/* Question text */}
                <p className="text-gray-900 text-xl font-medium px-6 md:px-8 pt-6 pb-6 leading-relaxed tracking-tight">
                  {currentQ.questionText.split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
                </p>

                {/* Options — normal flow, no scrollbar */}
                <div className="space-y-3 px-6 md:px-8 flex-1 pb-2">
                  {Object.entries(currentQ.options).map(([key, value]) => {
                    let btnClass = 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-sm text-gray-700';
                    if (userAnswer) {
                      if (key === correctAnswer) {
                        btnClass = 'border-green-500 bg-green-50 text-green-800 ring-2 ring-green-500/20';
                      } else if (key === userAnswer && key !== correctAnswer) {
                        btnClass = 'border-red-500 bg-red-50 text-red-800 ring-2 ring-red-500/20';
                      } else {
                        btnClass = 'border-gray-100 opacity-50 text-gray-400';
                      }
                    }
                    return (
                      <button
                        key={key}
                        onClick={() => !userAnswer && !loadingSubmit && handleAnswer(key)}
                        disabled={!!userAnswer || loadingSubmit}
                        className={`w-full text-left p-4 border-2 rounded-xl transition-all duration-200 flex items-start gap-4 ${btnClass}`}
                      >
                        <div className={`mt-0.5 min-w-[28px] h-7 rounded-sm flex items-center justify-center font-black text-sm border-2 ${
                          userAnswer && key === correctAnswer ? 'border-green-600 bg-green-600 text-white' :
                          userAnswer && key === userAnswer && key !== correctAnswer ? 'border-red-600 bg-red-600 text-white' :
                          'border-gray-300 text-gray-500'
                        }`}>
                          {key}
                        </div>
                        <span className="font-medium leading-normal">{value as string}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Submitting spinner */}
                {loadingSubmit && (
                  <div className="flex items-center justify-center gap-2 px-6 md:px-8 pt-4 pb-2 text-sm text-orange-600 font-medium">
                    <div className="w-4 h-4 rounded-full border-2 border-orange-300 border-t-orange-600 animate-spin"></div>
                    Submitting answer…
                  </div>
                )}

                {/* Nav buttons */}
                <div className="flex gap-4 px-6 md:px-8 py-6 mt-2 border-t border-gray-100">
                  <button onClick={goPrev} disabled={currentOffset === 0} className="flex-1 py-4 bg-white border-2 border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 disabled:opacity-50 transition active:scale-[0.98]">
                    &lt; Previous
                  </button>
                  <button onClick={goNext} disabled={currentOffset >= questions.length - 1} className="flex-1 py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 shadow-lg shadow-orange-600/20 disabled:opacity-50 transition active:scale-[0.98]">
                    Next &gt;
                  </button>
                </div>
              </div>
            </div>

            {/* ── RIGHT: AI Assistant Card (Matches Left Card Height & Scrolls) ── */}
            <div className="lg:col-span-2 relative">
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm flex flex-col overflow-hidden absolute inset-0">

                {/* AI header */}
                <div className="flex items-center gap-4 px-6 md:px-8 pt-6 pb-4 border-b border-gray-100 flex-shrink-0">
                  <div className="p-3 bg-orange-50 rounded-[14px] border border-orange-100 shadow-inner flex-shrink-0">
                    <Brain className="h-7 w-7 text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-gray-900 text-xl tracking-tight">AI Study Assistant</h3>
                    <p className="text-xs text-gray-500 font-medium">Powered by Gemini AI</p>
                  </div>
                  {/* Hint button — only before answering */}
                  {!userAnswer && !aiHint && (
                    <button
                      onClick={loadHint}
                      disabled={loadingHint}
                      className="flex-shrink-0 flex items-center gap-1.5 border-2 border-orange-200 text-orange-600 px-3 py-2 rounded-lg hover:bg-orange-50 font-black text-sm hover:border-orange-300 transition shadow-sm bg-white disabled:opacity-60"
                    >
                      {loadingHint
                        ? <div className="w-4 h-4 rounded-full border-2 border-orange-300 border-t-orange-600 animate-spin" />
                        : <HelpCircle className="h-4 w-4" />}
                      Hint
                    </button>
                  )}
                </div>

                {/* Scrollable content area — visible slider on right */}
                <div
                  className="flex-1 px-6 md:px-8 py-5 space-y-4 sp-scrollbar"
                  style={{
                    overflowY: 'scroll',
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#f97316 #fff7ed',
                  }}
                >

                  {/* ── State: Before answer, no hint ── */}
                  {!userAnswer && !loadingHint && !aiHint && (
                    <div className="flex flex-col items-center justify-center text-center py-16 opacity-60">
                      <Brain className="h-16 w-16 text-gray-300 mb-4" />
                      <h4 className="text-lg font-bold text-gray-400 mb-2">Ready when you are</h4>
                      <p className="text-sm text-gray-400 max-w-xs">
                        Select an answer or click <strong>Hint</strong> to get guided without spoiling the answer.
                      </p>
                    </div>
                  )}

                  {/* ── State: Loading hint ── */}
                  {loadingHint && (
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="ce-ai-spinner Large mb-4">✦</div>
                      <div className="text-gray-500 font-medium text-sm">Generating hint…</div>
                    </div>
                  )}

                  {/* ── State: Hint shown (before answering) ── */}
                  {!userAnswer && aiHint && !loadingHint && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-100/60 rounded-2xl p-5 shadow-sm">
                        <h4 className="flex items-center gap-2 text-blue-700 font-black mb-3 text-sm tracking-wide">
                          <HelpCircle className="h-5 w-5" /> CONCEPTUAL HINTS
                        </h4>
                        <ul className="space-y-3">
                          {aiHint.hints.map((line: string, i: number) => (
                            <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed font-medium">
                              <span className="text-blue-400 mt-1">•</span>
                              <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-white border border-green-100/60 rounded-2xl p-5 shadow-sm">
                        <h4 className="flex items-center gap-2 text-green-700 font-black mb-3 text-sm tracking-wide">
                          <Lightbulb className="h-5 w-5" /> EXAM MASTERY TIPS
                        </h4>
                        <ul className="space-y-3">
                          {aiHint.tips.map((line: string, i: number) => (
                            <li key={i} className="flex gap-2 text-sm text-gray-700 leading-relaxed font-medium">
                              <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                              <span dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-100/60 rounded-2xl p-5 shadow-sm">
                        <h4 className="flex items-center gap-2 text-purple-700 font-black mb-3 text-sm tracking-wide">
                          <Target className="h-5 w-5" /> TACTICAL STRATEGY
                        </h4>
                        <p className="text-sm text-gray-700 leading-relaxed font-medium"
                          dangerouslySetInnerHTML={{ __html: aiHint.solvingStrategy.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                      </div>
                    </div>
                  )}

                  {/* ── State: Answer submitted, waiting for user to click Analyze ── */}
                  {userAnswer && !aiExplanation && !loadingAnalysis && (
                    <div className="flex flex-col items-center justify-center text-center py-12 animate-in fade-in duration-300">
                      {/* Result badge */}
                      {userAnswer === correctAnswer ? (
                        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4 border-2 border-green-300">
                          <CheckCircle className="h-9 w-9 text-green-600" />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4 border-2 border-red-300">
                          <XCircle className="h-9 w-9 text-red-500" />
                        </div>
                      )}
                      <h4 className={`text-xl font-black mb-1 ${userAnswer === correctAnswer ? 'text-green-700' : 'text-red-600'}`}>
                        {userAnswer === correctAnswer ? 'Correct!' : 'Incorrect'}
                      </h4>
                      {userAnswer !== correctAnswer && (
                        <p className="text-sm text-gray-500 mb-6 font-medium">
                          Correct answer: <span className="font-black text-gray-800">Option {correctAnswer}</span>
                        </p>
                      )}
                      {userAnswer === correctAnswer && (
                        <p className="text-sm text-gray-500 mb-6 font-medium">Great job! Want to understand the reasoning?</p>
                      )}
                      <button
                        onClick={handleAnalyze}
                        className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black px-6 py-3 rounded-xl shadow-lg shadow-orange-600/20 transition active:scale-[0.97]"
                      >
                        <Sparkles className="h-5 w-5" />
                        Analyze with AI
                      </button>
                      <p className="text-xs text-gray-400 mt-3 font-medium">Get a full AI breakdown of why each option is right or wrong</p>
                    </div>
                  )}

                  {/* ── State: Loading analysis ── */}
                  {loadingAnalysis && (
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="ce-ai-spinner Large mb-4">✦</div>
                      <div className="text-gray-500 font-medium text-sm">Analyzing with Gemini AI…</div>
                    </div>
                  )}

                  {/* ── State: AI explanation shown ── */}
                  {userAnswer && aiExplanation && !loadingAnalysis && (
                    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      {/* Result indicator */}
                      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm ${userAnswer === correctAnswer ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
                        {userAnswer === correctAnswer
                          ? <><CheckCircle className="h-5 w-5 flex-shrink-0" /> Correct! — Option {correctAnswer}</>
                          : <><XCircle className="h-5 w-5 flex-shrink-0" /> Incorrect — Correct answer is Option {correctAnswer}</>}
                      </div>

                      {/* Logic flow */}
                      <div className="p-5 bg-orange-50/70 border border-orange-200/60 rounded-2xl shadow-sm">
                        <h4 className="font-black text-orange-800 text-xs tracking-widest mb-3">THE LOGIC FLOW</h4>
                        <div className="text-sm text-gray-800 leading-relaxed space-y-2 font-medium">
                          {aiExplanation.stepByStep.split('\n').filter(Boolean).map((line, i) => (
                            <p key={i} dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                          ))}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-700 font-black bg-green-100/50 px-3 py-2 rounded-lg w-max mt-4">
                          <CheckCircle className="h-4 w-4" /> Why Option {correctAnswer} is Correct
                        </div>
                      </div>

                      {/* Option-by-option breakdown */}
                      <div className="space-y-3">
                        {Object.entries(aiExplanation.wrongOptionsExplanation || {}).map(([opt, text]) => (
                          <div key={opt} className="flex gap-3 text-sm bg-gray-50 border border-gray-100 rounded-xl p-4">
                            <div className="w-2.5 h-2.5 mt-1.5 rounded-full bg-orange-400 shrink-0"></div>
                            <div>
                              <span className="font-black text-gray-800 tracking-wide text-xs">OPTION {opt}</span>
                              <p className="text-gray-600 mt-1 leading-relaxed font-medium"
                                dangerouslySetInnerHTML={{ __html: (text as string).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Exam Trap & Memory Trick */}
                      <div className="grid grid-cols-1 gap-4">
                        <div className="bg-red-50/50 border border-red-100 rounded-2xl p-5 shadow-sm">
                          <h4 className="text-red-600 font-black text-xs tracking-wider mb-2">EXAM TRAP</h4>
                          <p className="text-sm text-gray-700 leading-relaxed font-medium"
                            dangerouslySetInnerHTML={{ __html: aiExplanation.examTrap.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                        </div>
                        <div className="bg-teal-50/50 border border-teal-100 rounded-2xl p-5 shadow-sm">
                          <h4 className="text-teal-700 font-black text-xs tracking-wider mb-2">MEMORY TRICK</h4>
                          <p className="text-sm text-gray-700 leading-relaxed font-medium"
                            dangerouslySetInnerHTML={{ __html: aiExplanation.memoryTrick.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

          </div>
        </>
      ) : null}
    </div>
  );
}
