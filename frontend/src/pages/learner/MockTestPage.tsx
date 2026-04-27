import { useEffect, useState, useCallback, useRef } from 'react';
import { certificationService } from '../../services/certification.service';
import { mockTestService } from '../../services/mocktest.service';
import { practiceService } from '../../services/practice.service';
import { Certification, Question, MockTestResult } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Clock, ChevronRight, ChevronLeft, Flag, CheckCircle, XCircle, Minus, AlertTriangle, Check, Search, Filter, Settings, Info, Lock, Maximize, Minimize, Server, Globe, Database, Brain } from 'lucide-react';
import { useJourneyStore } from '../../store/slices/journeyStore';
import { useAuthStore } from '../../store/slices/authStore';
import { useNavigate } from 'react-router-dom';

type TestState = 'select' | 'config' | 'active' | 'result' | 'history';
type ResultTab = 'all' | 'correct' | 'wrong' | 'unattempted';

interface AnswerMap {
  [questionId: string]: { answer: string; timeSpent: number };
}

interface ResultQuestion {
  question: Question;
  userAnswer: string;
  userAnswerText: string;
  correctAnswer: string;
  correctAnswerText: string;
  isCorrect: boolean;
  status: 'correct' | 'wrong' | 'unattempted';
}

export function MockTestPage({ certId: propCertId }: { certId?: string }) {
  const [testState, setTestState] = useState<TestState>(propCertId ? 'config' : 'select');
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [selectedCertId, setSelectedCertId] = useState(propCertId || '');

  useEffect(() => {
    if (propCertId) {
      setSelectedCertId(propCertId);
      setTestState(prev => (prev === 'select' || prev === 'history') ? 'config' : prev);
    }
  }, [propCertId]);
  const [questionCount, setQuestionCount] = useState(30);
  const [mockName, setMockName] = useState('');
  const [mockNameError, setMockNameError] = useState('');
  const [mockTestId, setMockTestId] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<MockTestResult | null>(null);
  const [resultQuestions, setResultQuestions] = useState<ResultQuestion[]>([]);
  const [resultTab, setResultTab] = useState<ResultTab>('all');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [showReviewScreen, setShowReviewScreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [availableTopics, setAvailableTopics] = useState<string[]>([]);
  const [availableDifficulties, setAvailableDifficulties] = useState<string[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [availableCount, setAvailableCount] = useState<number | null>(null);
  const [history, setHistory] = useState<Array<{ id: string; mockName: string; totalScore: number; startedAt: string; completedAt: string | null; certification?: { name: string }; certificationName?: string }>>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const questionStartRef = useRef(Date.now());
  const { selectedCertificationId, selectedCertificationName, completedTopics, selectedProvider } = useJourneyStore();

  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // Helper to robustly normalize certification names for accurate deduplication
    const normalizeCertName = (name: string) => {
      return name
        .toLowerCase()
        .replace(/\bcertified\b/g, '') // Remove the word 'certified'
        .replace(/[^a-z0-9]/g, '')     // Strip all punctuation, dashes, spaces
        .trim();
    };

    Promise.all([
      certificationService.getAll(),
      mockTestService.getHistory(1, 10),
    ]).then(([certs, hist]) => {
      // Deduplicate certifications by normalized name, prefer the one with most questions
      const uniqueCerts = new Map<string, Certification>();
      for (const cert of certs) {
        const normalizedKey = normalizeCertName(cert.name);
        const existing = uniqueCerts.get(normalizedKey);
        const questionsCount = cert._count?.questions || 0;
        const existingCount = existing?._count?.questions || 0;
        if (!existing || questionsCount > existingCount) {
          uniqueCerts.set(normalizedKey, cert);
        }
      }
      setCertifications(Array.from(uniqueCerts.values()));
      setHistory(hist.data as typeof history);
      setLoading(false);
    });
  }, []);

  // Timer
  useEffect(() => {
    if (testState === 'active' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testState]);

  // Fetch topics and difficulties when certification is selected
  useEffect(() => {
    if (selectedCertId && testState === 'config') {
      Promise.all([
        certificationService.getTopics(selectedCertId),
        certificationService.getDifficulties(selectedCertId),
      ]).then(([topics, diffs]) => {
        // Provide intelligent defaults for AI-generated certs that have 0 questions in DB
        const defaultTopics = topics.length > 0 ? topics : [
          "Core Services", "Security & Identity", "Networking", 
          "Compute", "Storage", "Database", "Architecture Best Practices"
        ];
        const defaultDiffs = diffs.length > 0 ? diffs : ["Easy", "Medium", "Hard"];

        setAvailableTopics(defaultTopics);
        setAvailableDifficulties(defaultDiffs);
        setSelectedTopics(defaultTopics);
        setSelectedDifficulties(defaultDiffs);
      });
    }
  }, [selectedCertId, testState]);

  // Fetch live availability count
  useEffect(() => {
    if (selectedCertId && testState === 'config') {
      practiceService.getFilterCount(selectedCertId, {
        topic: selectedTopics,
        difficulty: selectedDifficulties
      }).then(setAvailableCount);
    }
  }, [selectedCertId, testState, selectedTopics, selectedDifficulties]);

  const handleStartTest = async () => {
    // Validate mock name
    if (!mockName.trim()) {
      setMockNameError('Please enter a name for this mock test');
      return;
    }
    setMockNameError('');
    setLoading(true);
    try {
      const testName = mockName.trim();
      const test = await mockTestService.start(selectedCertId, questionCount, selectedTopics, selectedDifficulties, testName);
      setMockTestId(test.mockTestId);
      setQuestions(test.questions);
      setTimeLeft(test.questions.length * 90); // 90 seconds per question
      setCurrentIdx(0);
      setAnswers({});
      questionStartRef.current = Date.now();
      setTestState('active');
    } catch (err) {
      console.error('Failed to start test:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartAiTest = async () => {
    if (!mockName.trim()) {
      setMockNameError('Please enter a name for this AI mock test');
      return;
    }
    setMockNameError('');
    setLoading(true);
    try {
      const testName = mockName.trim();
      const test = await mockTestService.startAi(selectedCertId, questionCount, testName, selectedTopics, selectedDifficulties);
      setMockTestId(test.mockTestId);
      setQuestions(test.questions);
      setTimeLeft(test.questions.length * 90);
      setCurrentIdx(0);
      setAnswers({});
      questionStartRef.current = Date.now();
      setTestState('active');
    } catch (err) {
      console.error('Failed to start AI test:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (answer: string) => {
    const qId = questions[currentIdx].id;
    const timeSpent = Math.round((Date.now() - questionStartRef.current) / 1000);
    setAnswers((prev) => ({
      ...prev,
      [qId]: { answer, timeSpent: (prev[qId]?.timeSpent || 0) + timeSpent },
    }));
    questionStartRef.current = Date.now();
  };

  const handleSubmitTest = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const formattedAnswers = questions.map((q) => ({
      questionId: q.id,
      userAnswer: answers[q.id]?.answer || '',
      timeSpentSec: answers[q.id]?.timeSpent || 0,
    }));

    try {
      const res = await mockTestService.submit(mockTestId, formattedAnswers);
      setResult(res);

      // Load full results (includes correct answers + topic) for the grid
      try {
        const detail = await mockTestService.getResult(mockTestId);
        const questionMetaById = new Map(questions.map((q) => [q.id, q]));

        const rqs: ResultQuestion[] = detail.attempts.map((a) => {
          const meta = questionMetaById.get(a.questionId);
          const opts = a.options as unknown as Record<string, string>;
          const userAns = a.userAnswer || '';
          const correct = a.correctAnswer || '';

          const status: 'correct' | 'wrong' | 'unattempted' =
            userAns === '' ? 'unattempted' : a.isCorrect ? 'correct' : 'wrong';

          return {
            question: {
              id: a.questionId,
              questionText: a.questionText,
              options: a.options,
              difficulty: meta?.difficulty || 'unknown',
              topic: a.topic || meta?.topic || 'unknown',
              certificationId: selectedCertId,
            },
            userAnswer: userAns,
            userAnswerText: userAns ? `${userAns}: ${opts[userAns] || ''}` : '',
            correctAnswer: correct,
            correctAnswerText: correct ? `${correct}: ${opts[correct] || ''}` : '',
            isCorrect: userAns !== '' && a.isCorrect,
            status,
          };
        });

        setResultQuestions(rqs);
      } catch (e) {
        console.error('Failed to load detailed mock test results:', e);
        setResultQuestions([]);
      }

      setResultTab('all');
      setTestState('result');
    } catch (err) {
      console.error('Failed to submit test:', err);
    } finally {
      setSubmitting(false);
    }
  }, [answers, questions, mockTestId, submitting]);

  const handleAutoSubmit = useCallback(() => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(e => console.error(e));
      setIsFullscreen(false);
    }
    setShowReviewScreen(false);
    handleSubmitTest();
  }, [handleSubmitTest]);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getDurationString = (startedAt: string, completedAt: string | null) => {
    if (!completedAt) return '';
    const start = new Date(startedAt).getTime();
    const end = new Date(completedAt).getTime();
    const seconds = Math.floor((end - start) / 1000);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  if (loading) return <LoadingSpinner message="Loading..." />;

  // Certification selection
  if (testState === 'select') {
    return (
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mock Tests</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Simulate real exam conditions</p>
          </div>
          <button onClick={() => setTestState('history')} className="btn-secondary">
            View History
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certifications.map((cert) => (
            <button
              key={cert.id}
              onClick={() => { setSelectedCertId(cert.id); setTestState('config'); }}
              className="card hover:shadow-md transition-shadow text-left group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600">
                    {cert.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{cert._count.questions - (cert._count.unverifiedQuestions || 0)} questions available</p>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Test configuration
  if (testState === 'config') {
    const cert = certifications.find((c) => c.id === selectedCertId);
      const availableQs = (cert?._count.questions || 0) - (cert?._count.unverifiedQuestions || 0);
      const maxQ = Math.min(availableQs || 30, 100);

    const toggleAllTopics = (select: boolean) => {
      setSelectedTopics(select ? availableTopics : []);
    };

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Modals */}
        {showTopicModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select Topics</h3>
                  <p className="text-sm text-gray-500">{selectedTopics.length} of {availableTopics.length} selected</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => toggleAllTopics(true)} className="text-xs font-bold text-orange-600">Select All</button>
                  <button onClick={() => toggleAllTopics(false)} className="text-xs font-bold text-gray-400">Clear</button>
                  <button onClick={() => setShowTopicModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full ml-2">
                    <XCircle className="h-6 w-6 text-gray-400" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-3 custom-scrollbar">
                {availableTopics.map(topic => {
                  const isSelected = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopics(prev => isSelected ? prev.filter(t => t !== topic) : [...prev, topic])}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                        isSelected 
                          ? 'border-orange-500 bg-orange-50/50 dark:border-orange-800/50' 
                          : 'border-gray-100 dark:border-gray-800'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-orange-600 border-orange-600' : 'border-gray-300'}`}>
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <span className="text-sm font-medium">{topic}</span>
                    </button>
                  );
                })}
              </div>
              <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <button onClick={() => setShowTopicModal(false)} className="btn-primary w-full py-3 !bg-orange-600 hover:!bg-orange-700 shadow-lg shadow-orange-500/20">Done</button>
              </div>
            </div>
          </div>
        )}

        {showDifficultyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Select Difficulty</h3>
                <button onClick={() => setShowDifficultyModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                  <XCircle className="h-6 w-6 text-gray-400" />
                </button>
              </div>
              <div className="p-6 space-y-3">
                {availableDifficulties.map(diff => {
                  const isSelected = selectedDifficulties.includes(diff);
                  return (
                    <button
                      key={diff}
                      onClick={() => setSelectedDifficulties(prev => isSelected ? prev.filter(d => d !== diff) : [...prev, diff])}
                      className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                        isSelected ? 'border-orange-500 bg-orange-50' : 'border-gray-100 text-gray-400'
                      }`}
                    >
                      <span className="font-bold">{diff.charAt(0).toUpperCase() + diff.slice(1)}</span>
                      <div className={`w-3 h-3 rounded-full ${diff.toLowerCase() === 'easy' ? 'bg-green-500' : diff.toLowerCase() === 'medium' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                    </button>
                  );
                })}
              </div>
              <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <button onClick={() => setShowDifficultyModal(false)} className="btn-primary w-full py-3 !bg-orange-600 hover:!bg-orange-700 shadow-lg shadow-orange-500/20">Done</button>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configure Mock Test</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50"></div>
              {cert?.name}
            </p>
          </div>
          <button onClick={() => setTestState('history')} className="btn-secondary flex items-center gap-2">
            <Clock className="h-4 w-4" /> View History
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card shadow-sm border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2 mb-6 text-gray-900 dark:text-white font-semibold">
                <Settings className="h-5 w-5 text-primary-500" />
                General Settings
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mock Test Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={mockName}
                    onChange={(e) => { setMockName(e.target.value); setMockNameError(''); }}
                    placeholder="e.g., My Mock Test - Week 1"
                    className={`input-field w-full ${mockNameError ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
                  />
                  {mockNameError && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{mockNameError}</p>
                  )}
                </div>

                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Number of Questions</label>
                    <div className="flex items-center gap-2">
                      {availableCount !== null && (
                         <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                           availableCount >= questionCount ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                         }`}>
                           {availableCount} available
                         </span>
                      )}
                      <span className="px-3 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-full text-sm font-bold">
                        {questionCount} Questions
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={Math.min(5, availableCount || 5)}
                    max={Math.min(maxQ, availableCount || maxQ)}
                    value={Math.min(questionCount, availableCount || questionCount)}
                    onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-2">
                    <span>min: 5</span>
                    <span>max: {availableCount !== null ? Math.min(maxQ, availableCount) : maxQ}</span>
                  </div>
                  {availableCount !== null && availableCount < questionCount && (
                    <div className="mt-3 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] text-orange-700 dark:text-orange-300">
                        Only {availableCount} questions match your filters. The test will be limited to this amount.
                      </p>
                    </div>
                  )}
              </div>
            </div>

            {/* Structured Selection View */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <div className="card shadow-sm border-gray-100 dark:border-gray-800 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold">
                    <Filter className="h-5 w-5 text-orange-500" />
                    Topics
                  </div>
                  <button onClick={() => setShowTopicModal(true)} className="text-xs font-bold text-orange-600 hover:underline">Manage</button>
                </div>
                <div className="flex-1 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl overflow-hidden flex flex-col">
                   {selectedTopics.length === availableTopics.length ? (
                     <div className="text-sm font-bold text-green-600 mb-2">All topics selected</div>
                   ) : selectedTopics.length > 0 ? (
                     <div className="flex flex-wrap gap-1.5 mb-2 max-h-24 overflow-y-auto custom-scrollbar">
                        {selectedTopics.slice(0, 6).map(t => (
                          <span key={t} className="px-2 py-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-[10px] font-medium text-gray-600 dark:text-gray-400 truncate max-w-[120px]">
                            {t}
                          </span>
                        ))}
                        {selectedTopics.length > 6 && (
                          <span className="text-[10px] font-bold text-orange-600 ml-1">+{selectedTopics.length - 6} more</span>
                        )}
                     </div>
                   ) : (
                     <div className="text-sm font-bold text-red-500 mb-2">No topics selected</div>
                   )}
                   <p className="text-[10px] text-gray-400 mt-auto">Focus your practice session.</p>
                </div>
              </div>

              <div className="card shadow-sm border-gray-100 dark:border-gray-800 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Difficulty
                  </div>
                  <button onClick={() => setShowDifficultyModal(true)} className="text-xs font-bold text-orange-600 hover:underline">Manage</button>
                </div>
                <div className="flex-1 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl flex flex-col">
                   {selectedDifficulties.length === availableDifficulties.length ? (
                     <div className="text-sm font-bold text-green-600 mb-2">All levels selected</div>
                   ) : selectedDifficulties.length > 0 ? (
                     <div className="flex flex-wrap gap-2 mb-2">
                        {selectedDifficulties.map(d => (
                          <span key={d} className="flex items-center gap-1.5 px-2 py-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-[10px] font-bold text-orange-600 capitalize">
                            <div className={`w-1.5 h-1.5 rounded-full ${d.toLowerCase() === 'easy' ? 'bg-green-500' : d.toLowerCase() === 'medium' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                            {d}
                          </span>
                        ))}
                     </div>
                   ) : (
                     <div className="text-sm font-bold text-red-500 mb-2">No levels selected</div>
                   )}
                   <p className="text-[10px] text-gray-400 mt-auto">Adjust the challenge level.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Config */}
          <div className="space-y-6">
            <div className="card bg-gray-50 dark:bg-gray-800/50 border-dashed border-2 border-gray-200 dark:border-gray-700">
               <div className="flex items-center gap-2 mb-4 text-gray-900 dark:text-white font-semibold">
                <Info className="h-5 w-5 text-primary-500" />
                Test Summary
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Questions</span>
                  <span className="text-gray-900 dark:text-white font-medium">{questionCount}</span>
                </div>
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Topics</span>
                  <span className="text-orange-600 dark:text-orange-400 font-bold">{selectedTopics.length} selected</span>
                </div>
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>Time Limit</span>
                  <span className="text-gray-900 dark:text-white font-medium">{formatTime(questionCount * 90)}</span>
                </div>
              </div>
              <hr className="my-4 border-gray-200 dark:border-gray-700" />
              {availableCount === 0 && (
                <div className="mb-4 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl animate-in fade-in slide-in-from-top-2">
                  <p className="text-sm text-orange-800 dark:text-orange-400 font-bold mb-1">
                    ⚠️ Bank questions unavailable
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                    Questions for this certification are currently under development. 
                    <span className="block mt-2 text-primary-600 dark:text-primary-400 font-bold">Please go with AI mock test below! ✨</span>
                  </p>
                </div>
              )}
              <div className="space-y-3">
                <button 
                  onClick={handleStartTest} 
                  disabled={availableCount === 0 || selectedTopics.length === 0 || selectedDifficulties.length === 0}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-2 !bg-orange-600 hover:!bg-orange-700 shadow-lg shadow-orange-500/20 disabled:opacity-50"
                >
                  Start Bank Mock <ChevronRight className="h-4 w-4" />
                </button>
                
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">OR</span>
                  <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                </div>

                <button 
                  onClick={handleStartAiTest}
                  className="w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 transition-all active:scale-95"
                >
                  <Brain className="h-4 w-4" /> Generate Fresh AI Test
                </button>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-3 italic">
                * Final score is based on correct answers. No negative marking.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  

  // Active test
  if (testState === 'active') {
    const currentQ = questions[currentIdx];
    const currentAnswer = answers[currentQ?.id]?.answer || '';

    let navClasses = 'bg-white dark:bg-[#1a1a1a] border-b border-gray-300 dark:border-gray-700 shadow-sm';
    let brandTextClass = 'text-gray-900 dark:text-gray-100 font-sans';
    let qCardClasses = 'bg-white dark:bg-[#1a1a1a] flex-1 flex flex-col px-8 md:px-24 py-10';

    if (showReviewScreen) {
      return (
        <div className="fixed inset-0 z-[100] bg-white dark:bg-[#1a1a1a] flex flex-col font-sans overflow-hidden">
          <div className={`${navClasses} px-8 py-4 flex justify-between items-center`}>
            <div className={`text-xl font-bold ${brandTextClass}`}>Exam Review Matrix</div>
            <div className={`text-xl font-mono font-bold ${timeLeft < 300 ? 'text-red-600 animate-pulse' : brandTextClass}`}>
               {formatTime(timeLeft)}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 md:p-24 bg-gray-50 dark:bg-[#111111]">
             <h2 className="text-2xl font-bold mb-8 text-gray-900 dark:text-white border-b pb-4 dark:border-gray-800">Complete Question Review</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {questions.map((q, i) => {
                   const isAnswered = !!answers[q.id]?.answer;
                   const isMarked = !!markedForReview[q.id];
                   return (
                     <button
                       key={q.id}
                       onClick={() => { setShowReviewScreen(false); setCurrentIdx(i); }}
                       className={`p-4 border-2 rounded-xl flex flex-col gap-3 justify-between items-start transition-all hover:scale-105 ${
                         isMarked ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/10' : 
                         isAnswered ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 
                         'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 shadow-sm'
                       }`}
                     >
                       <div className="flex items-center justify-between w-full">
                         <span className={`font-black text-lg ${isMarked ? 'text-yellow-700 dark:text-yellow-500' : isAnswered ? 'text-green-700 dark:text-green-500' : 'text-gray-500'}`}>Q. {i + 1}</span>
                         {isMarked && <Flag className="h-5 w-5 text-yellow-500 fill-yellow-500" />}
                       </div>
                       <span className={`text-xs font-bold uppercase tracking-wider ${isAnswered ? 'text-green-600' : 'text-gray-400'}`}>
                         {isAnswered ? 'Answered' : 'Unseen'}
                       </span>
                     </button>
                   )
                })}
             </div>
          </div>

          <div className="border-t-2 border-gray-300 dark:border-gray-800 px-8 py-6 flex justify-between bg-white dark:bg-[#1a1a1a]">
            <button onClick={() => setShowReviewScreen(false)} className="px-8 py-3 bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold rounded-xl hover:bg-blue-600/20 transition">Return to Exam</button>
            <button onClick={handleAutoSubmit} className="px-8 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition flex items-center gap-2">
              End Review & Submit Exam <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-[100] bg-gray-100 dark:bg-[#111111] flex flex-col font-sans overflow-hidden">
        {/* Pearson VUE style minimal header */}
        <div className={`px-6 md:px-12 py-4 flex justify-between items-center select-none bg-blue-900 dark:bg-black text-white border-b-4 border-orange-500 shadow-lg`}>
          <div className="flex items-center gap-4 md:gap-8">
            <span className={`text-lg md:text-xl font-black tracking-widest uppercase`}>
              {selectedProvider ? `${selectedProvider} CERTIFICATION ENGINE` : 'MOCK EXAMINATION'}
            </span>
            <span className="hidden md:inline-block text-blue-200 dark:text-gray-400 font-medium">Candidate: {user?.username}</span>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
             <button onClick={handleFullscreen} className="hidden md:flex items-center gap-2 text-sm text-blue-200 hover:text-white font-bold transition">
               {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
               {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
             </button>
             <div className={`px-4 py-2 rounded font-mono text-xl md:text-2xl font-bold tracking-widest ${
               timeLeft < 300 ? 'bg-red-600 text-white animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.6)]' : 'bg-black/30'
             }`}>
               {formatTime(timeLeft)}
             </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-[#111111] pb-24">
          <div className="max-w-5xl mx-auto py-8 md:py-12 px-6">
            <div className="flex justify-between items-center mb-8 select-none border-b-2 pb-6 border-gray-200 dark:border-gray-800">
               <div className="text-3xl font-black text-gray-800 dark:text-gray-100">Question {currentIdx + 1} <span className="text-gray-400">of {questions.length}</span></div>
               <button 
                 onClick={() => setMarkedForReview(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                 className={`flex items-center gap-3 px-6 py-3 border-2 rounded-xl font-bold transition ${
                   markedForReview[currentQ.id] 
                     ? 'border-yellow-400 bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' 
                     : 'border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'
                 }`}
               >
                 <Flag className={`h-5 w-5 ${markedForReview[currentQ.id] ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                 Flag for Review
               </button>
            </div>

                 <p className="text-xl md:text-2xl text-gray-900 dark:text-gray-100 mb-12 leading-relaxed select-none font-medium">
                   {currentQ.questionText}
                 </p>

                 <div className="space-y-4">
                   {Object.entries(currentQ.options).map(([key, value]) => (
                     <button
                       key={key}
                       onClick={() => handleSelectAnswer(key)}
                       className={`w-full text-left flex items-start gap-5 p-6 border-2 rounded-xl cursor-pointer transition-all ${
                         currentAnswer === key
                           ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-500 dark:border-blue-500 shadow-md ring-4 ring-blue-500/10'
                           : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a1a1a] hover:border-blue-300 hover:shadow-lg'
                       }`}
                     >
                       <div className={`mt-0.5 w-6 h-6 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all ${
                         currentAnswer === key ? 'border-8 border-blue-600' : 'border-gray-300 dark:border-gray-500'
                       }`}></div>
                       <span className="text-lg text-gray-800 dark:text-gray-200 select-none leading-snug">{value as string}</span>
                     </button>
                   ))}
                 </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 dark:border-gray-800 px-6 md:px-12 py-4 flex justify-between items-center bg-white dark:bg-[#1a1a1a] select-none shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
           <div>
              <button onClick={() => setShowReviewScreen(true)} className="px-6 md:px-8 py-3 md:py-4 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition">Review Screen</button>
           </div>
           <div className="flex gap-3 md:gap-6">
             <button
               onClick={() => { questionStartRef.current = Date.now(); setCurrentIdx(Math.max(0, currentIdx - 1)); }}
               disabled={currentIdx === 0}
               className="px-6 md:px-10 py-3 md:py-4 bg-white dark:bg-[#1a1a1a] border-2 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 font-black rounded-xl disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
             >
               Previous
             </button>
             {currentIdx < questions.length - 1 ? (
               <button
                 onClick={() => { questionStartRef.current = Date.now(); setCurrentIdx(currentIdx + 1); }}
                 className="px-6 md:px-10 py-3 md:py-4 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
               >
                 Next
               </button>
             ) : (
               <button onClick={handleAutoSubmit} disabled={submitting} className="px-6 md:px-10 py-3 md:py-4 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 transition shadow-lg shadow-green-500/30">
                 {submitting ? 'Submitting...' : 'End Exam'}
               </button>
             )}
           </div>
        </div>
      </div>
    );
  }


  const filteredResultQuestions = resultQuestions.filter((rq) => resultTab === 'all' || rq.status === resultTab);

  // Result - split screen layout
  if (testState === 'result' && result) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">Mock Test Results</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Summary */}
          <div className="card">
            <div className="text-center mb-6">
              <div className={`text-6xl font-bold ${
                result.percentage >= 70 ? 'text-green-600' : result.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {result.percentage}%
              </div>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Score: {result.totalScore} / {result.totalQuestions}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <button
                onClick={() => setResultTab('correct')}
                className={`text-center p-3 rounded-lg cursor-pointer transition-all ${resultTab === 'correct' ? 'ring-2 ring-green-500' : ''} bg-green-50 dark:bg-green-900/20`}
              >
                <CheckCircle className="h-5 w-5 text-green-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{result.correct}</p>
                <p className="text-xs text-green-600">Correct</p>
              </button>
              <button
                onClick={() => setResultTab('wrong')}
                className={`text-center p-3 rounded-lg cursor-pointer transition-all ${resultTab === 'wrong' ? 'ring-2 ring-red-500' : ''} bg-red-50 dark:bg-red-900/20`}
              >
                <XCircle className="h-5 w-5 text-red-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{result.wrong}</p>
                <p className="text-xs text-red-600">Wrong</p>
              </button>
              <button
                onClick={() => setResultTab('unattempted')}
                className={`text-center p-3 rounded-lg cursor-pointer transition-all ${resultTab === 'unattempted' ? 'ring-2 ring-gray-500' : ''} bg-gray-50 dark:bg-gray-800`}
              >
                <Minus className="h-5 w-5 text-gray-600 mx-auto mb-1" />
                <p className="text-xl font-bold text-gray-700 dark:text-gray-300">{result.unanswered}</p>
                <p className="text-xs text-gray-600">Unattempted</p>
              </button>
            </div>

            <button onClick={() => setResultTab('all')} className={`w-full text-center text-sm py-2 rounded-lg mb-4 ${resultTab === 'all' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700' : 'text-gray-500 hover:bg-gray-100'}`}>
              Show All
            </button>


            <div className="flex gap-2">
              <button onClick={() => setTestState('select')} className="btn-secondary flex-1 text-sm">Back</button>
              <button onClick={() => { setTestState('config'); setResultQuestions([]); setResultTab('all'); }} className="btn-primary flex-1 text-sm">Retake</button>
            </div>
          </div>

          {/* Right: Question grid */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Questions ({filteredResultQuestions.length})
              </h2>
              <div className="flex gap-1">
                {(['all', 'correct', 'wrong', 'unattempted'] as ResultTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setResultTab(tab)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      resultTab === tab
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredResultQuestions.map((rq, idx) => (
                <div key={rq.question.id} className={`card border-l-4 ${
                  rq.status === 'correct' ? 'border-l-green-500' : rq.status === 'wrong' ? 'border-l-red-500' : 'border-l-gray-400'
                }`}>
                  <div className="flex items-start gap-3">
                    <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                      rq.status === 'correct' ? 'bg-green-500' : rq.status === 'wrong' ? 'bg-red-500' : 'bg-gray-400'
                    }`}>
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-white font-medium line-clamp-2">{rq.question.questionText}</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="badge-info">{rq.question.topic}</span>
                          <span className="badge bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">{rq.question.difficulty}</span>
                        </div>
                        {rq.userAnswer ? (
                          <p className={`text-sm ${rq.isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                            <span className="font-medium">Your Answer:</span> {rq.userAnswerText}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400 dark:text-gray-500 italic">Not attempted</p>
                        )}
                        <p className="text-sm text-green-700 dark:text-green-400">
                          <span className="font-medium">Correct Answer:</span> {rq.correctAnswerText}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {filteredResultQuestions.length === 0 && (
                <div className="text-center py-8 text-gray-400">No questions in this category</div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // History
  if (testState === 'history') {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Test History</h1>
          <button onClick={() => setTestState(propCertId ? 'config' : 'select')} className="btn-secondary">Back</button>
        </div>
        {history.filter(h => {
          if (!selectedCertId) return true;
          // check if this is the active cert
          if ((h as any).certificationId === selectedCertId || (h.certification as any)?.id === selectedCertId) return true;
          const cert = certifications.find(c => c.id === selectedCertId);
          if (cert && h.certification?.name && h.certification.name === cert.name) return true;
          return false;
        }).length === 0 ? (
          <div className="card text-center py-12 text-gray-500 dark:text-gray-400">No mock tests taken yet {selectedCertId && "for this certification"}.</div>
        ) : (
          <div className="space-y-3">
            {history.filter(h => {
              if (!selectedCertId) return true;
              if ((h as any).certificationId === selectedCertId || (h.certification as any)?.id === selectedCertId) return true;
              const cert = certifications.find(c => c.id === selectedCertId);
              if (cert && h.certification?.name && h.certification.name === cert.name) return true;
              return false;
            }).map((test) => (
              <div key={test.id} className="card flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">{test.mockName}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{test.certification?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary-700 dark:text-primary-400">{test.totalScore}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {test.completedAt ? (
                      <>
                        {new Date(test.completedAt).toLocaleDateString()}
                        <span className="mx-1">•</span>
                        Time spent: {getDurationString(test.startedAt, test.completedAt)}
                      </>
                    ) : 'In progress'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
}
