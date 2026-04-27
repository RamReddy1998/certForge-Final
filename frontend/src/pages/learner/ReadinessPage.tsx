import { useEffect, useState } from 'react';
import { readinessService } from '../../services/readiness.service';
import { certificationService } from '../../services/certification.service';
import { mockTestService } from '../../services/mocktest.service';
import { ReadinessScore, ReadinessHistory, Certification } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Target, TrendingUp, Brain, Clock, RefreshCw, CheckCircle, Award, Lock, AlertTriangle } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { useJourneyStore } from '../../store/slices/journeyStore';
import { useAuthStore } from '../../store/slices/authStore';

const normalizeCertName = (name: string) => {
  return name
    .toLowerCase()
    .replace(/\bcertified\b/g, '') // Remove the word 'certified'
    .replace(/[^a-z0-9]/g, '')     // Strip all punctuation, dashes, spaces
    .trim();
};

export function ReadinessPage({ certId: propCertId }: { certId?: string }) {
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const { selectedCertificationId, completedTopics, externalPlatformPercentage, setExternalPlatformPercentage } = useJourneyStore();
  const { user } = useAuthStore();
  const [activeCertId, setActiveCertId] = useState(propCertId || selectedCertificationId || '');

  useEffect(() => {
    if (propCertId) setActiveCertId(propCertId);
  }, [propCertId]);

  const [score, setScore] = useState<ReadinessScore | null>(null);
  const [history, setHistory] = useState<ReadinessHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    certificationService.getAll().then((certs) => {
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
    });
    loadData();
  }, []);

  useEffect(() => {
    if (!loading) loadData();
  }, [activeCertId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const hist = await readinessService.getHistory(activeCertId || undefined);
      
      const sortedHist = [...hist].sort(
        (a, b) => new Date(b.calculatedAt).getTime() - new Date(a.calculatedAt).getTime()
      );
      setHistory(sortedHist);
      
      if (sortedHist.length > 0) {
        const recent = await readinessService.calculate(activeCertId || undefined);
        setScore(recent);
      } else {
        setScore(null);
      }
    } catch (err) {
      console.error('Failed to load readiness data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const currentScore = await readinessService.calculate(activeCertId || undefined);
      setScore(currentScore);
      loadData(); // Refreshes history 
    } catch (err) {
      console.error('Failed to calculate readiness:', err);
    } finally {
      setCalculating(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading readiness data..." />;

  if (!score) {
    return (
      <div className="max-w-7xl mx-auto space-y-10 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Readiness Calculator</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Predictive scoring and practice analytics</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl text-primary-700 dark:text-primary-400 font-bold text-sm shadow-sm">
              {certifications.find(c => c.id === activeCertId)?.name || 'Loading Path...'}
            </div>
          </div>
        </div>
        
        <div className="card p-12 flex flex-col items-center justify-center text-center bg-white dark:bg-gray-900 shadow-xl border-1 border-gray-100 dark:border-gray-800">
          <Brain className="w-20 h-20 text-primary-500 mb-6" />
          <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-4">Are you ready for the exam?</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-lg mb-8">
            Our advanced readiness algorithm analyzes your mock test performances, topic mastery, and time efficiency to give you an accurate prediction of your exam readiness.
          </p>
          <button 
            onClick={handleCalculate} 
            disabled={calculating}
            className="btn-primary py-4 px-8 text-lg w-full max-w-md shadow-lg flex items-center justify-center gap-3"
          >
            {calculating ? (
               <><RefreshCw className="w-5 h-5 animate-spin" /> Analyzing your data...</>
            ) : (
               <><Target className="w-5 h-5" /> Calculate Readiness Score</>
            )}
          </button>
        </div>
      </div>
    );
  }

  const statusInfo = score.status === 'exam_ready' 
    ? { bg: '#10b981', text: 'text-green-700', label: 'Exam Ready' }
    : score.status === 'almost_ready'
    ? { bg: '#3b82f6', text: 'text-blue-700', label: 'Nearly Ready' }
    : score.status === 'needs_improvement'
    ? { bg: '#f59e0b', text: 'text-yellow-700', label: 'Needs Improvement' }
    : { bg: '#ef4444', text: 'text-red-700', label: 'Not Ready' };

  const gaugeData = [{ name: 'score', value: score.finalScore, fill: statusInfo.bg }];

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Readiness Calculator</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Predictive scoring and practice analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl text-primary-700 dark:text-primary-400 font-bold text-sm shadow-sm">
            {certifications.find(c => c.id === activeCertId)?.name || 'Loading Path...'}
          </div>
          <button onClick={handleCalculate} disabled={calculating} className="btn-secondary h-full text-sm flex gap-2">
            {calculating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Refresh
          </button>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 card p-8 flex flex-col items-center justify-center bg-white dark:bg-gray-900 shadow-xl border-0 overflow-hidden relative group">
           <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition duration-1000" />
           <ResponsiveContainer width="100%" height={240}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="75%" outerRadius="105%" barSize={28} data={gaugeData} startAngle={180} endAngle={0}>
                 <RadialBar background={{ fill: '#f3f4f6' }} dataKey="value" cornerRadius={14} />
              </RadialBarChart>
           </ResponsiveContainer>
           <div className="-mt-24 text-center relative z-10">
              <div className="text-6xl font-black text-gray-900 dark:text-white">{score.finalScore}<span className="text-xl text-gray-400 font-bold ml-1">/100</span></div>
              <div className={`mt-4 inline-flex items-center gap-2 px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest ${statusInfo.text} bg-opacity-10`} style={{ backgroundColor: `${statusInfo.bg}20` }}>
                 <CheckCircle className="w-4 h-4" /> {statusInfo.label}
              </div>
           </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card p-6 bg-emerald-50/20 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30">
                 <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="text-emerald-600 w-5 h-5" />
                    <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-widest">Mock Average</span>
                 </div>
                 <div className="text-3xl font-black text-emerald-900 dark:text-emerald-100">{score.avgScore}%</div>
                 <p className="text-[10px] text-emerald-600 mt-2 font-bold opacity-70">Average across tests</p>
              </div>
              <div className="card p-6 bg-blue-50/20 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30 font-bold">
                 <div className="flex items-center gap-3 mb-4">
                    <Brain className="text-blue-600 w-5 h-5" />
                    <span className="text-xs font-black text-blue-800 dark:text-blue-300 uppercase tracking-widest">Mastery</span>
                 </div>
                 <div className="text-3xl font-black text-blue-900 dark:text-blue-100">{score.topicMastery}%</div>
                 <p className="text-[10px] text-blue-600 mt-2 font-bold opacity-70">Topic accuracy weighting</p>
              </div>
              <div className="card p-6 bg-purple-50/20 dark:bg-purple-900/10 border-purple-100 dark:border-purple-900/30 font-bold">
                 <div className="flex items-center gap-3 mb-4">
                    <Clock className="text-purple-600 w-5 h-5" />
                    <span className="text-xs font-black text-purple-800 dark:text-purple-300 uppercase tracking-widest">Time Efficiency</span>
                 </div>
                 <div className="text-3xl font-black text-purple-900 dark:text-purple-100">{score.timeEfficiency}%</div>
                 <p className="text-[10px] text-purple-600 mt-2 font-bold opacity-70">Speed vs optimal time</p>
              </div>
               <div className="card p-6 bg-orange-50/20 dark:bg-orange-900/10 border-orange-100 dark:border-orange-900/30 font-bold">
                 <div className="flex items-center gap-3 mb-4">
                    <Target className="text-orange-600 w-5 h-5" />
                    <span className="text-xs font-black text-orange-800 dark:text-orange-300 uppercase tracking-widest">Growth Trend</span>
                 </div>
                 <div className="text-3xl font-black text-orange-900 dark:text-orange-100">{score.trendGrowth}%</div>
                 <p className="text-[10px] text-orange-600 mt-2 font-bold opacity-70">Improvement over time</p>
              </div>
           </div>

           <div className="card p-8 bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700/50">
              <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                 <RefreshCw className="w-4 h-4" /> AI Growth Recommendations
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed font-medium">
                 {score.recommendations || "Keep practicing and taking mock tests to generate personalized AI recommendations based on your performance."}
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
