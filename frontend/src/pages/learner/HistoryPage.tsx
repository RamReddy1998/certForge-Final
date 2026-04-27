import React from 'react';
import { useJourneyStore } from '../../store/slices/journeyStore';
import { ALL_CERTIFICATIONS, CLOUD_SERVICES, CloudProvider } from '../../data/cloudProviders';
import { useNavigate } from 'react-router-dom';
import { useCloudEngineStore } from '../../store/slices/cloudEngineStore';
import { 
  Award, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  ArrowRight,
  ExternalLink,
  BookOpen,
  Layers,
  TerminalSquare,
} from 'lucide-react';

export function HistoryPage() {
  const { allProgress, allLinksProgress, startedCertIds, completedServices } = useJourneyStore();
  const { setCertification, setProvider } = useCloudEngineStore();
  const navigate = useNavigate();

  // Get certifications that have been explicitly started (even at 0%)
  // Fallback to legacy check if startedCertIds isn't populated yet
  const startedCerts = ALL_CERTIFICATIONS.filter(cert => {
    const isStartedByList = startedCertIds?.includes(cert.id);
    if (isStartedByList) return true;

    const progress = allProgress[cert.id] || {};
    const linkProgress = allLinksProgress[cert.id] || {};
    return Object.keys(progress).length > 0 || Object.keys(linkProgress).length > 0;
  });

  const getPercentage = (certId: string) => {
    const cert = ALL_CERTIFICATIONS.find(c => c.id === certId);
    if (!cert) return 0;

    let totalSubtopics = 0;
    cert.domains.forEach(domain => {
      domain.topics.forEach(topic => {
        totalSubtopics += topic.subtopics.length;
      });
    });

    if (totalSubtopics === 0) return 0;
    
    const completedCount = Object.keys(allProgress[certId] || {}).length;
    return Math.round((completedCount / totalSubtopics) * 100);
  };

  const handleContinue = (cert: any) => {
    setProvider(cert.provider);
    setCertification(cert.id, cert.name, cert.level, cert.color);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <Clock className="text-primary-600" />
          Learning History
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Deep-dive into your mastered domains and resource tracking.</p>
      </div>

      {startedCerts.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
          <div className="bg-gray-50 dark:bg-gray-700/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen className="h-10 w-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No history found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-xs mx-auto">
            You haven't started any certifications yet. Head over to the dashboard to begin your journey.
          </p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            Explore Certifications
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {startedCerts.map(cert => {
            const percentage = getPercentage(cert.id);
            const progress = allProgress[cert.id] || {};
            const linkProgress = allLinksProgress[cert.id] || {};

            return (
              <div 
                key={cert.id}
                className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden"
              >
                {/* Header Section */}
                <div className="p-6 md:p-8 bg-gray-50/50 dark:bg-gray-900/20 border-b border-gray-100 dark:border-gray-700">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shadow-sm bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600">
                        {cert.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400">
                            {cert.provider}
                          </span>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded text-white" style={{ background: cert.color }}>
                            {cert.level}
                          </span>
                        </div>
                        <h3 className="font-bold text-2xl text-gray-900 dark:text-white leading-tight">
                          {cert.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{cert.shortName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-4xl font-black text-primary-600">{percentage}%</div>
                        <div className="text-xs uppercase font-bold text-gray-400 tracking-wider">Overall Mastery</div>
                      </div>
                      <button 
                        onClick={() => handleContinue(cert)}
                        className="btn-primary px-8 py-3 flex items-center gap-2"
                      >
                        Resume Journey <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Detailed Breakdown */}
                <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Domains Tracked */}
                  <div className="lg:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                      <Layers className="h-4 w-4 text-primary-500" />
                      <h4 className="font-bold text-gray-900 dark:text-white">Domain-Specific Progress</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {cert.domains.map((domain, idx) => {
                        const totalSubtopics = domain.topics.reduce((acc, t) => acc + t.subtopics.length, 0);
                        const completedSubtopics = domain.topics.reduce((acc, topic) => {
                          const topicKey = `${domain.id}-${topic.name}`;
                          const count = topic.subtopics.filter(s => progress[`${topicKey}-${s}`]).length;
                          return acc + count;
                        }, 0);
                        const domainPct = totalSubtopics > 0 ? Math.round((completedSubtopics / totalSubtopics) * 100) : 0;

                        return (
                          <div key={domain.id} className="p-4 rounded-2xl bg-white dark:bg-gray-900/40 border border-gray-100 dark:border-gray-700 shadow-sm">
                            <div className="flex justify-between items-start mb-3">
                              <div className="max-w-[70%]">
                                <div className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Section {domain.sectionId || idx + 1}</div>
                                <div className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{domain.name}</div>
                              </div>
                              <div className="text-lg font-black text-gray-900 dark:text-white">{domainPct}%</div>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary-500 transition-all duration-700"
                                style={{ width: `${domainPct}%` }}
                              />
                            </div>
                            <div className="flex justify-between mt-2 text-[10px] font-bold text-gray-400">
                              <span>Importance: {domain.percentage}%</span>
                              <span>{completedSubtopics} / {totalSubtopics} Topics</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* NEW: Services Mastery Section */}
                    <div className="mt-8 p-6 rounded-[32px] bg-gradient-to-br from-gray-900 to-gray-800 text-white shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TerminalSquare size={80} />
                      </div>
                      <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                          <TerminalSquare className="h-4 w-4 text-primary-400" />
                          <h4 className="font-bold">Provider Services catalog</h4>
                        </div>
                        <div className="flex items-end justify-between mb-4">
                          <div>
                            <div className="text-3xl font-black">
                              {(() => {
                                const provSvcs = CLOUD_SERVICES.filter((s: any) => s.provider === cert.provider);
                                const doneCount = provSvcs.filter((s: any) => completedServices?.includes(s.id)).length;
                                return Math.round((doneCount / provSvcs.length) * 100);
                              })()}%
                            </div>
                            <div className="text-[10px] uppercase font-bold text-gray-400">Technical Depth score</div>
                          </div>
                          <div className="text-right text-xs font-bold text-gray-300">
                             {(() => {
                                const provSvcs = CLOUD_SERVICES.filter((s: any) => s.provider === cert.provider).length;
                                const doneCount = CLOUD_SERVICES.filter((s: any) => s.provider === cert.provider && completedServices?.includes(s.id)).length;
                                return `${doneCount} / ${provSvcs} Services Visited`;
                              })()}
                          </div>
                        </div>
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary-400 shadow-[0_0_15px_rgba(77,159,255,0.8)]"
                            style={{ 
                              width: `${(() => {
                                const provSvcs = CLOUD_SERVICES.filter((s: any) => s.provider === cert.provider);
                                const doneCount = provSvcs.filter((s: any) => completedServices?.includes(s.id)).length;
                                return Math.round((doneCount / provSvcs.length) * 100);
                              })()}%` 
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Learning Portals visited */}
                  <div className="bg-gray-50/50 dark:bg-gray-900/40 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-4">
                      <ExternalLink className="h-4 w-4 text-green-500" />
                      <h4 className="font-bold text-gray-900 dark:text-white">Resources Mastered</h4>
                    </div>
                    <div className="space-y-3">
                      {cert.domains.map(d => {
                        const linkId = `${cert.id}-${d.id}`;
                        const isDone = linkProgress[linkId];
                        return (
                          <div 
                            key={linkId} 
                            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                              isDone 
                              ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-800' 
                              : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 opacity-60'
                            }`}
                          >
                            <div className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                              isDone ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                            }`}>
                              <CheckCircle2 size={14} />
                            </div>
                            <div className="min-w-0">
                              <div className={`text-xs font-bold truncate ${isDone ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                                {d.name}
                              </div>
                              <div className="text-[10px] text-gray-400 font-medium">Official Portal Link</div>
                            </div>
                          </div>
                        );
                      })}
                      {Object.keys(linkProgress).length === 0 && (
                        <div className="text-center py-6">
                          <p className="text-xs text-gray-400 italic">No resources marked as complete yet.</p>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats Summary Footnote */}
      <div className="mt-12 p-8 rounded-[40px] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row items-center justify-around gap-8">
        <div className="text-center">
          <div className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Engaged Pathways</div>
          <div className="text-4xl font-black text-gray-900 dark:text-white">{startedCerts.length}</div>
        </div>
        <div className="h-12 w-px bg-gray-100 dark:bg-gray-700 hidden md:block" />
        <div className="text-center">
          <div className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Avg. Domain Mastery</div>
          <div className="text-4xl font-black text-primary-500">
            {startedCerts.length > 0 ? Math.round(startedCerts.reduce((acc, c) => acc + getPercentage(c.id), 0) / startedCerts.length) : 0}%
          </div>
        </div>
        <div className="h-12 w-px bg-gray-100 dark:bg-gray-700 hidden md:block" />
        <div className="text-center">
          <div className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1">Total Resources</div>
          <div className="text-4xl font-black text-gray-900 dark:text-white">
            {startedCerts.reduce((acc, c) => acc + Object.keys(allLinksProgress[c.id] || {}).length, 0)}
          </div>
        </div>
      </div>
    </div>
  );
}
