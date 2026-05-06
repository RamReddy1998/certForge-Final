import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminService } from '../../services/admin.service';
import { LearnerAnalytics, User, Question, Batch, Certification } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { BarChart3, Clock, Target, BookOpen, AlertTriangle, ChevronDown, ChevronUp, Layers, CheckCircle, TrendingUp, Zap, Award, Users, ChevronRight, Filter } from 'lucide-react';
import { certificationService } from '../../services/certification.service';
import { SearchableSelect } from '../../components/common/SearchableSelect';

export function AnalyticsPage() {
  const [searchParams] = useSearchParams();
  const userIdParam = searchParams.get('userId');

  const [learners, setLearners] = useState<User[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [learningType, setLearningType] = useState<'SELF' | 'BATCH'>('BATCH');
  const [selectedCertId, setSelectedCertId] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(userIdParam || '');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [batchParticipants, setBatchParticipants] = useState<any[]>([]);
  const [loadingBatchData, setLoadingBatchData] = useState(false);
  const [analytics, setAnalytics] = useState<LearnerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [topicQuestions, setTopicQuestions] = useState<Record<string, Question[]>>({});
  const [loadingTopicQs, setLoadingTopicQs] = useState<string | null>(null);
  const [learnerSearch, setLearnerSearch] = useState('');

  useEffect(() => {
    Promise.all([
      adminService.getBatches(1, 100),
      certificationService.getAll()
    ]).then(([batchData, certData]) => {
      setBatches(batchData.data);
      setCertifications(certData);
      setLoading(false);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const fetchLearners = async () => {
      try {
        const filters: any = { learningType };
        if (learningType === 'SELF' && selectedCertId) {
          filters.certificationId = selectedCertId;
        }
        const data = await adminService.getLearners(1, 100, filters);
        setLearners(data.data);
      } catch (err) {
        console.error('Failed to fetch learners:', err);
      }
    };
    fetchLearners();
  }, [learningType, selectedCertId]);

  useEffect(() => {
    if (selectedUserId) {
      loadAnalytics(selectedUserId, selectedCertId);
    } else {
      setAnalytics(null);
    }
  }, [selectedUserId, selectedCertId]);

  useEffect(() => {
    if (selectedBatchId) {
      loadBatchParticipants(selectedBatchId);
      setSelectedUserId(''); // Reset individual learner when batch is selected
    } else {
      setBatchParticipants([]);
    }
  }, [selectedBatchId]);

  const loadBatchParticipants = async (batchId: string) => {
    setLoadingBatchData(true);
    try {
      const data = await adminService.getBatchParticipantsAnalytics(batchId, 1, 100);
      setBatchParticipants(data.data);
    } catch (err) {
      console.error('Failed to load batch participants:', err);
    } finally {
      setLoadingBatchData(false);
    }
  };

  const loadAnalytics = async (userId: string, certId?: string) => {
    setLoadingAnalytics(true);
    try {
      const data = await adminService.getLearnerAnalytics(userId, certId);
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleToggleTopic = async (topic: string) => {
    if (expandedTopic === topic) {
      setExpandedTopic(null);
      return;
    }
    setExpandedTopic(topic);
    if (!topicQuestions[topic]) {
      setLoadingTopicQs(topic);
      try {
        const qs = await adminService.getWeaknessQuestions(topic);
        setTopicQuestions((prev) => ({ ...prev, [topic]: qs }));
      } catch (err) {
        console.error('Failed to load topic questions:', err);
      } finally {
        setLoadingTopicQs(null);
      }
    }
  };

  if (loading) return <LoadingSpinner message="Loading..." />;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Learner Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Detailed performance analytics per learner</p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Learning Provider</label>
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => {
                setLearningType('BATCH');
                setSelectedUserId('');
                setSelectedCertId('');
                setLearnerSearch('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                learningType === 'BATCH' 
                  ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Layers className="h-4 w-4" /> BATCHES
            </button>
            <button
              onClick={() => {
                setLearningType('SELF');
                setSelectedBatchId('');
                setSelectedUserId('');
                setLearnerSearch('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition-all ${
                learningType === 'SELF' 
                  ? 'bg-white dark:bg-gray-700 text-primary-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Users className="h-4 w-4" /> SELF
            </button>
          </div>
        </div>

        {learningType === 'BATCH' ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Batch</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="input-field"
              >
                <option value="">All active batches...</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.batchName} ({b.certification.name})</option>
                ))}
              </select>
            </div>
            <SearchableSelect
              label="Search & Select Participant"
              placeholder="Jump to specific learner..."
              options={learners.map(l => ({ id: l.id, label: l.username }))}
              value={selectedUserId}
              onChange={(val) => {
                setSelectedUserId(val);
                setSelectedBatchId('');
              }}
            />
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Filter by Certification</label>
              <select
                value={selectedCertId}
                onChange={(e) => {
                  setSelectedCertId(e.target.value);
                  setSelectedUserId('');
                }}
                className="input-field"
              >
                <option value="">All self learners...</option>
                {certifications.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <SearchableSelect
              label="Search & Select Learner"
              placeholder="Choose a learner..."
              options={learners.map(l => ({ id: l.id, label: l.username }))}
              value={selectedUserId}
              onChange={(val) => setSelectedUserId(val)}
            />
          </>
        )}
      </div>

      {loadingAnalytics ? (
        <LoadingSpinner message="Loading analytics..." />
      ) : analytics ? (
        <div>
          {/* Learner context: batch + certification */}
          <div className="card mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#ff5f2d20' }}>
                  <span className="text-sm font-bold" style={{ color: '#ff5f2d' }}>
                    {analytics.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{analytics.username}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {analytics.learningType === 'BATCH' ? 'Batch Learner' : 'Self Learner'}
                  </p>
                </div>
              </div>
              {analytics.batches && analytics.batches.length > 0 && (
                <div className="flex flex-wrap gap-2 ml-4">
                  {analytics.batches.map((b) => (
                    <div key={b.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border" style={{ borderColor: '#ff5f2d40', backgroundColor: '#ff5f2d08' }}>
                      <Layers className="h-3.5 w-3.5" style={{ color: '#ff5f2d' }} />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{b.batchName}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">({b.certificationName})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Premium Hero Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="card group hover:scale-[1.02] transition-all border-l-4 border-blue-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl group-hover:bg-blue-100 transition-colors">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total Focus Time</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white">{formatTime(analytics.totalTimeSec)}</p>
                </div>
              </div>
            </div>
            <div className="card group hover:scale-[1.02] transition-all border-l-4 border-purple-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-2xl group-hover:bg-purple-100 transition-colors">
                  <BookOpen className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Questions Solved</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white">{analytics.totalAttempts}</p>
                </div>
              </div>
            </div>
            <div className="card group hover:scale-[1.02] transition-all border-l-4 border-green-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-2xl group-hover:bg-green-100 transition-colors">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Mock Average</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white">{analytics.mockTestAvg || 0}%</p>
                </div>
              </div>
            </div>
            <div className="card group hover:scale-[1.02] transition-all border-l-4 border-orange-500">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-2xl group-hover:bg-orange-100 transition-colors">
                  <Award className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Readiness Score</p>
                  <p className="text-2xl font-black text-gray-900 dark:text-white">{analytics.readinessScore}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Progression Tracker */}
          <div className="mb-8">
            <h2 className="text-xl font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary-500" />
              Module Progression Tracker
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Learning Resources */}
              <div className="card border-t-4 border-indigo-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <BookOpen className="h-5 w-5 text-indigo-600" />
                  </div>
                  <span className="text-xl font-black text-indigo-600">
                    {analytics.metrics?.learningResources.completed || 0}/{analytics.metrics?.learningResources.total || 10}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Learning Resources</h3>
                <p className="text-xs text-gray-500 mb-4">Total subtopics and lessons completed</p>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(100, ((analytics.metrics?.learningResources.completed || 0) / (analytics.metrics?.learningResources.total || 10)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Domains touched */}
              <div className="card border-t-4 border-emerald-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                    <Layers className="h-5 w-5 text-emerald-600" />
                  </div>
                  <span className="text-xl font-black text-emerald-600">
                    {analytics.metrics?.domains.touched || 0}/{analytics.metrics?.domains.total || 12}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Domain Coverage</h3>
                <p className="text-xs text-gray-500 mb-4">Core certification domains attempted</p>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(100, ((analytics.metrics?.domains.touched || 0) / (analytics.metrics?.domains.total || 12)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Services touched */}
              <div className="card border-t-4 border-sky-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-sky-50 dark:bg-sky-900/20 rounded-lg">
                    <Users className="h-5 w-5 text-sky-600" />
                  </div>
                  <span className="text-xl font-black text-sky-600">
                    {analytics.metrics?.services.touched || 0}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Services Deep-Dive</h3>
                <p className="text-xs text-gray-500 mb-4">Individual cloud services explored</p>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-sky-500 rounded-full transition-all duration-1000" 
                    style={{ width: `${Math.min(100, ((analytics.metrics?.services.touched || 0) / 60) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Case Studies / Labs */}
              <div className="card border-t-4 border-amber-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <Zap className="h-5 w-5 text-amber-600" />
                  </div>
                  <span className="text-xl font-black text-amber-600">
                    {analytics.metrics?.labs.created || 0}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">AI Case Studies</h3>
                <p className="text-xs text-gray-500 mb-4">Hands-on lab scenarios generated</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    AVG SCORE: {analytics.metrics?.labs.avgScore || 0}%
                  </span>
                </div>
              </div>

              {/* Mock Tests */}
              <div className="card border-t-4 border-rose-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-rose-600" />
                  </div>
                  <span className="text-xl font-black text-rose-600">
                    {analytics.mockTestCount}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Mock Exams</h3>
                <p className="text-xs text-gray-500 mb-4">Full-length practice exams completed</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                    SUCCESS RATE: {analytics.mockTestAvg || 0}%
                  </span>
                </div>
              </div>

              {/* Smart Practice */}
              <div className="card border-t-4 border-violet-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-violet-600" />
                  </div>
                  <span className="text-xl font-black text-violet-600">
                    {analytics.metrics?.smartPractice.accuracy || 0}%
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white">Smart Practice</h3>
                <p className="text-xs text-gray-500 mb-4">Accuracy in targeted concept drills</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                    TIME: {formatTime(analytics.metrics?.smartPractice.timeSpentSec || 0)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Readiness Algorithm Breakdown */}
          <div className="card bg-gradient-to-br from-gray-900 to-gray-800 text-white border-0 shadow-2xl mb-8 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Target className="h-32 w-32" />
            </div>
            <h2 className="text-xl font-black mb-6 flex items-center gap-2 relative z-10">
              <Award className="h-6 w-6 text-primary-400" />
              Readiness Score Algorithm
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                  <span>MOCK EXAMS (50%)</span>
                  <span>{analytics.readinessBreakdown?.mockExams || 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-400" style={{ width: `${(analytics.readinessBreakdown?.mockExams || 0) * 2}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                  <span>LABS/CASE STUDIES (20%)</span>
                  <span>{analytics.readinessBreakdown?.labs || 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: `${(analytics.readinessBreakdown?.labs || 0) * 5}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                  <span>SMART PRACTICE (20%)</span>
                  <span>{analytics.readinessBreakdown?.practice || 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-400" style={{ width: `${(analytics.readinessBreakdown?.practice || 0) * 5}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-2">
                  <span>CURRICULUM (10%)</span>
                  <span>{analytics.readinessBreakdown?.curriculum || 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${(analytics.readinessBreakdown?.curriculum || 0) * 10}%` }} />
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-gray-700 flex items-center justify-between">
              <span className="text-gray-400 text-sm font-medium">Aggregated Readiness Probability</span>
              <span className="text-3xl font-black text-primary-400 tracking-tighter">
                {analytics.readinessScore}%
              </span>
            </div>
          </div>

          {/* Topic Engagement & Accuracy */}
          <div className="card shadow-sm border-blue-100/50 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                Topic Engagement & Accuracy
              </h2>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topicAccuracy.slice(0, 10)} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="topic" angle={-45} textAnchor="end" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="accuracy" fill="#3b82f6" name="Accuracy %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Weak Topics - Clickable with question display */}
          {analytics.weakTopics.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Weakness Detection
              </h2>
              <div className="space-y-3">
                {analytics.weakTopics.map((topic, i) => (
                  <div key={i}>
                    <button
                      onClick={() => handleToggleTopic(topic.topic)}
                      className={`w-full flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors ${expandedTopic === topic.topic ? 'rounded-b-none' : ''
                        }`}
                    >
                      <div className="text-left">
                        <p className="font-medium text-gray-900 dark:text-white">{topic.topic}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{topic.count} questions affected</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-lg font-bold text-red-600">{topic.totalMistakes}</p>
                          <p className="text-xs text-red-500">total mistakes</p>
                        </div>
                        {expandedTopic === topic.topic ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </button>
                    {expandedTopic === topic.topic && (
                      <div className="border border-t-0 border-red-200 dark:border-red-800 rounded-b-lg p-3 space-y-2">
                        {loadingTopicQs === topic.topic ? (
                          <LoadingSpinner message="Loading questions..." />
                        ) : topicQuestions[topic.topic]?.length ? (
                          topicQuestions[topic.topic].map((q, qi) => (
                            <div key={q.id} className="p-3 bg-white dark:bg-gray-800/80 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-all hover:shadow-md">
                              <p className="text-gray-900 dark:text-white font-medium leading-relaxed">{qi + 1}. {q.questionText}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded text-[10px] uppercase font-bold tracking-tight">Focus Question</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-400 text-center py-2">No questions found for this topic</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : selectedBatchId ? (
        loadingBatchData ? (
          <LoadingSpinner message="Loading batch data..." />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Batch Participants Progression
              </h2>
              <div className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                {batchParticipants.length} Participants
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {batchParticipants
                .sort((a, b) => {
                  const scoreA = a.scoreRange === 'N/A' ? -1 : parseInt(a.scoreRange.split('-')[1]);
                  const scoreB = b.scoreRange === 'N/A' ? -1 : parseInt(b.scoreRange.split('-')[1]);
                  return scoreB - scoreA;
                })
                .map((p, rank) => (
                  <div key={p.id} className="card hover:shadow-xl transition-all border-l-4 border-l-primary-500 group relative">
                    <div className="absolute -left-3 top-1/2 -translate-y-1/2 h-8 w-8 bg-white dark:bg-gray-800 border-2 border-primary-500 rounded-full flex items-center justify-center text-primary-600 font-bold text-xs shadow-md">
                      #{rank + 1}
                    </div>
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pl-6">
                      <div className="flex items-center gap-4 min-w-[200px]">
                        <div className="h-12 w-12 bg-gradient-to-br from-primary-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:scale-110 transition-transform">
                          {p.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            {p.username}
                            {rank === 0 && <Award className="h-4 w-4 text-yellow-500" />}
                          </p>
                          <p className={`text-xs font-semibold uppercase tracking-wider ${p.activityStatus === 'Active' ? 'text-green-500' : 'text-gray-400'
                            }`}>
                            {p.activityStatus}
                          </p>
                        </div>
                      </div>

                      <div className="flex-1 max-w-md">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-500">Readiness Score</span>
                          <span className="text-sm font-black text-primary-600 tracking-tighter transition-all group-hover:text-primary-500">{p.scoreRange}</span>
                        </div>
                        <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border dark:border-gray-600">
                          <div 
                            className="h-full bg-gradient-to-r from-primary-600 to-orange-400 rounded-full group-hover:brightness-110 transition-all shadow-[0_0_8px_rgba(255,95,45,0.4)]" 
                            style={{ width: p.scoreRange !== 'N/A' ? `${p.scoreRange.split('-')[1].replace('%', '')}%` : '0%' }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <button
                          onClick={() => setSelectedUserId(p.userId)}
                          className="btn-primary py-2 px-6 flex items-center gap-2 w-full md:w-auto justify-center hover:shadow-lg hover:-translate-y-0.5 transition-all"
                        >
                          <Zap className="h-4 w-4" /> Full Audit
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )
      ) : (
        <div className="text-center py-20 bg-gray-50/20 dark:bg-gray-800/20 border-dashed border-2 rounded-2xl">
          <p className="text-gray-500 dark:text-gray-400">
            Select a learner or batch from the options above to view analytics.
          </p>
        </div>
      )
}
    </div>
  );
}
