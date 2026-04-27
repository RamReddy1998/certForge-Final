import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, ArrowLeft, Building2, ChevronRight, Lock, Brain, BookOpen, Clock, X, TerminalSquare, Info, CheckCircle, ExternalLink } from 'lucide-react';
import { certificationService } from '../../services/certification.service';
import { useCloudEngineStore, EngineTab } from '../../store/slices/cloudEngineStore';
import { useJourneyStore } from '../../store/slices/journeyStore';
import {
  ALL_CERTIFICATIONS,
  AWS_CERTIFICATIONS,
  AZURE_CERTIFICATIONS,
  GCP_CERTIFICATIONS,
  CLOUD_SERVICES,
  UNIFIED_DOMAINS,
  PROVIDER_CONFIG,
  getCertsByProvider,
  type CloudProvider,
  type CertLevel,
} from '../../data/cloudProviders';
import { studyEngineService } from '../../services/studyEngine.service';
import { SmartPracticePage } from './SmartPracticePage';
import { MockTestPage } from './MockTestPage';
import { ReadinessPage } from './ReadinessPage';
import { MistakeAnalysis } from './MistakeAnalysis';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import '../../components/cloudEngine/CloudEngine.css';

// ── Types ────────────────────────────────────────────────────────────────────

const DOMAIN_COLORS: Record<number, string> = {
  0: '#4d9fff',
  1: '#ff9900',
  2: '#34d58a',
  3: '#b06aff',
  4: '#ff5b6b',
  5: '#ffd60a',
};

const LEVEL_META: Record<CertLevel, { color: string; icon: string }> = {
  Beginner:     { color: '#34d58a', icon: '🌱' },
  Intermediate: { color: '#ff9900', icon: '🏗️' },
  Advanced:     { color: '#b06aff', icon: '🎓' },
};

// ── Cross-provider mapping data ───────────────────────────────────────────────
const MAPPING_ROWS = [
  { 
    category: 'Compute',    
    aws: 'EC2 / Lambda',   
    azure: 'VM / Functions',   
    gcp: 'Compute Engine / Cloud Functions',
    awsTip: 'Exams strictly test Lambda for event-driven, serverless architectures vs EC2 for stateful OS control.',
    azureTip: 'AZ-900 expects you to know Azure Functions are serverless (pay-per-execution) compared to standard VMs.',
    gcpTip: 'CDL tests your ability to choose Cloud Functions for code snippets and Compute Engine for full VMs.'
  },
  { 
    category: 'Storage',    
    aws: 'S3 / EBS',      
    azure: 'Blob / Managed Disks', 
    gcp: 'Cloud Storage / Persistent Disk',
    awsTip: 'S3 = Object storage (files, backups). EBS = Block storage (C: drive for EC2). Crucial distinction!',
    azureTip: 'Differentiate Azure Blob (unstructured object data) from Managed Disks (VHDs attached to VMs).',
    gcpTip: 'Cloud Storage is for global object data. Persistent Disk provides block storage attached to instances.'
  },
  { 
    category: 'Database',   
    aws: 'RDS / DynamoDB', 
    azure: 'SQL Database / Cosmos DB', 
    gcp: 'Cloud SQL / Cloud Spanner',
    awsTip: 'DynamoDB is NoSQL (low-latency). RDS is for structured SQL relational data. Aurora is AWS proprietary RDS.',
    azureTip: 'Cosmos DB is a globally distributed NoSQL database. Azure SQL Database is a managed relational PaaS.',
    gcpTip: 'Spanner is globally consistent relational. Cloud SQL is regional relational. Bigtable is NoSQL.'
  },
  { 
    category: 'Networking', 
    aws: 'VPC / CloudFront',
    azure: 'VNet / Front Door', 
    gcp: 'VPC / Cloud CDN',
    awsTip: 'CloudFront (CDN) caches edge data globally. VPC isolates your cloud network logically.',
    azureTip: 'VNet isolates resources. Front Door/CDN provide edge-caching and global load balancing.',
    gcpTip: 'GCP VPCs are global resources by default! Cloud CDN caches content close to users at the edge.'
  },
  { 
    category: 'Containers', 
    aws: 'ECS / EKS / Fargate', 
    azure: 'ACR / AKS', 
    gcp: 'GCR / GKE',
    awsTip: 'Fargate = Serverless containers (no EC2 management). EKS = Kubernetes. ECS = AWS native.',
    azureTip: 'AKS is Azure\'s managed Kubernetes. ACI is serverless equivalent. ACR is the container registry.',
    gcpTip: 'GKE is the gold standard for managed Kubernetes. Cloud Run executes single containers serverlessly.'
  },
  { 
    category: 'Security',   
    aws: 'IAM / KMS',      
    azure: 'Entra ID / Key Vault', 
    gcp: 'Cloud IAM / KMS',
    awsTip: 'IAM strictly manages Identities (Who). KMS manages Encryption Keys (Data Protection).',
    azureTip: 'Entra ID (formerly Azure AD) handles authentication. Key Vault strictly stores secrets/certs.',
    gcpTip: 'Cloud IAM binds members to roles. KMS handles data-at-rest encryption via Google/Customer managed keys.'
  }
];

// ═══════════════════════════════════════════════════════════════════════════════
// CONCEPTS LINKS TAB
// ═══════════════════════════════════════════════════════════════════════════════

// TODO: Replace '#' hrefs below with your actual portal links when ready
const CONCEPT_LINKS = [
  { id: 'digital-transformation', label: 'Digital Transformation' },
  { id: 'cloud-fundamentals',     label: 'Cloud Fundamentals' },
  { id: 'iam-security',           label: 'IAM & Security' },
  { id: 'compute-services',       label: 'Compute Services' },
  { id: 'storage-services',       label: 'Storage Services' },
  { id: 'networking-basics',      label: 'Networking Basics' },
  { id: 'databases',              label: 'Databases & Caching' },
  { id: 'monitoring-logging',     label: 'Monitoring & Logging' },
  { id: 'billing-pricing',        label: 'Billing & Pricing Models' },
  { id: 'migration-strategies',   label: 'Migration Strategies' },
];

function ConceptsLinksTab({ certId, certName }: { certId: string; certName: string }) {
  const { completedLinks, markLinkComplete, markLinkIncomplete } = useJourneyStore();
  const cert = ALL_CERTIFICATIONS.find(c => c.id === certId);
  
  // Use certification domains to generate relevant learning topics if available, else fallback
  const links = cert 
    ? cert.domains.map(d => ({ id: `${cert.id}-${d.id}`, label: d.name }))
    : CONCEPT_LINKS;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-700/60 p-10">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Learning Resources</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Curated portal resources for {certName}. Open a topic and mark it complete once reviewed.</p>
        </div>
        <span className="text-sm text-gray-400 dark:text-gray-500 font-medium">
          {links.filter(l => completedLinks[l.id]).length} / {links.length} done
        </span>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
        {links.map((link) => {
          const isCompleted = completedLinks[link.id];
          return (
            <div
              key={link.id}
              className={`flex items-center justify-between py-3 px-2 rounded-lg transition-colors ${isCompleted ? 'opacity-50' : 'hover:bg-gray-50 dark:hover:bg-gray-700/40'}`}
            >
              <div className="flex flex-col">
                {cert?.domains.find(d => link.id.includes(d.id))?.sectionId && (
                  <span className="text-[10px] font-bold text-primary-500 uppercase tracking-wider mb-0.5">
                    {cert?.domains.find(d => link.id.includes(d.id))?.sectionId}
                  </span>
                )}
                <a
                  href={`https://www.google.com/search?q=${cert?.provider || ''}+${link.label}+official+documentation`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    isCompleted
                      ? 'line-through text-gray-400 dark:text-gray-500'
                      : 'text-primary-600 dark:text-primary-400 hover:underline'
                  }`}
                >
                  <ExternalLink size={13} className="shrink-0 opacity-60" />
                  {link.label}
                </a>
              </div>

              <button
                onClick={() => isCompleted ? markLinkIncomplete(link.id) : markLinkComplete(link.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-all ${
                  isCompleted
                    ? 'bg-green-100 border-green-200 text-green-700 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300'
                    : 'border-gray-200 text-gray-500 hover:border-primary-300 hover:text-primary-600 dark:border-gray-600 dark:text-gray-400'
                }`}
              >
                <CheckCircle size={13} />
                {isCompleted ? 'Done' : 'Mark Done'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROVIDER SELECTION SCREEN
// ═══════════════════════════════════════════════════════════════════════════════
function ProviderScreen() {
  const { setProvider } = useCloudEngineStore();
  const { setSelectedProvider } = useJourneyStore();
  const [dbCerts, setDbCerts] = useState<any[]>([]);

  useEffect(() => {
    certificationService.getAll()
      .then(data => setDbCerts(data))
      .catch(err => console.error('Failed to fetch DB certs', err));
  }, []);

  const providers: CloudProvider[] = ['AWS', 'Azure', 'GCP'];

  const handlePick = (p: CloudProvider) => {
    setProvider(p);
    setSelectedProvider(p.toLowerCase() as 'aws' | 'azure' | 'gcp');
  };

  const getCertsForProv = (p: CloudProvider) => {
    const staticCerts = p === 'AWS' ? AWS_CERTIFICATIONS : p === 'Azure' ? AZURE_CERTIFICATIONS : GCP_CERTIFICATIONS;
    const dynamicCerts = dbCerts.filter(c => c.provider?.toLowerCase() === p.toLowerCase());
    return [...staticCerts, ...dynamicCerts];
  };

  const svcsByProv = { 
    AWS: CLOUD_SERVICES.filter(s => s.provider === 'AWS'), 
    Azure: CLOUD_SERVICES.filter(s => s.provider === 'Azure'), 
    GCP: CLOUD_SERVICES.filter(s => s.provider === 'GCP') 
  };

  return (
    <>
      <div className="ce-hero">
        <div className="ce-hero-badge">☁️ Multi-Cloud Study Engine</div>
        <h1 className="ce-hero-title">Choose Your Cloud Provider</h1>
        <p className="ce-hero-sub">
          Select a provider to explore certifications, domain trees, services catalog, and AI-powered study materials.
        </p>
      </div>

      <div className="ce-provider-grid">
        {providers.map(p => {
          const cfg = PROVIDER_CONFIG[p];
          return (
            <button
              key={p}
              className="ce-provider-card"
              style={{ '--prov-color': cfg.color } as React.CSSProperties}
              onClick={() => handlePick(p)}
            >
              <div className="ce-pcard-glow" />
              <div className="ce-pcard-icon">{cfg.icon}</div>
              <div className="ce-pcard-name">{cfg.label}</div>
              <div className="ce-pcard-desc">{cfg.description}</div>
              <div className="ce-pcard-stats">
                <div>
                  <div className="ce-stat-num">{getCertsForProv(p).length}</div>
                  <div className="ce-pcard-stat">certifications</div>
                </div>
                <div>
                  <div className="ce-stat-num">{svcsByProv[p].length}</div>
                  <div className="ce-pcard-stat">services</div>
                </div>
              </div>
              <div className="ce-pcard-pills">
                {getCertsForProv(p).map(c => (
                  <span key={c.id} className="ce-cert-chip">{c.shortName || c.name.split(' ').pop()}</span>
                ))}
              </div>
              <div className="ce-pcard-cta">Explore {cfg.shortLabel} →</div>
            </button>
          );
        })}
      </div>

      {/* Unified domains */}
      <div className="ce-domains-row">
        <div className="ce-section-title">🌐 Unified Domain Coverage</div>
        <div className="ce-section-sub">All providers are mapped to these unified domains for cross-cloud learning</div>
        <div className="ce-udomain-grid">
          {UNIFIED_DOMAINS.map(d => (
            <div key={d.id} className="ce-udomain-chip">
              <span>{d.icon}</span>
              <span className="ce-ud-label">{d.label}</span>
              <span className="ce-ud-count" style={{ '--ud-color': d.color } as React.CSSProperties}>
                {CLOUD_SERVICES.filter(s => s.unifiedDomain === d.id).length}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CERT SELECTION SCREEN
// ═══════════════════════════════════════════════════════════════════════════════
function CertScreen({ provider }: { provider: CloudProvider }) {
  const { setCertification, goBackToProviders } = useCloudEngineStore();
  const { setCertification: setJourneyCert } = useJourneyStore();
  const cfg = PROVIDER_CONFIG[provider];
  const [dbCerts, setDbCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    certificationService.getAll()
      .then(data => setDbCerts(data.filter((c: any) => c.provider?.toLowerCase() === provider.toLowerCase())))
      .catch(err => console.error('Failed to fetch DB certs', err))
      .finally(() => setLoading(false));
  }, [provider]);

  const certs = getCertsByProvider(provider);
  const dbCertsFiltered = dbCerts.filter((c: any) => c.provider?.toLowerCase() === provider.toLowerCase());
  const allCerts = [...certs, ...dbCertsFiltered];
  const levels: CertLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
  const availableLevels = levels.filter(level => allCerts.some(c => c.level === level));

  const [activeLevel, setActiveLevel] = useState<CertLevel>(availableLevels[0] || 'Beginner');
  const [selectedForModal, setSelectedForModal] = useState<{cert: any, level: CertLevel, lmeta: any} | null>(null);

  const handlePick = (cert: any, level: CertLevel, color: string) => {
    setSelectedForModal({ cert, level, lmeta: { color } });
  };

  const startJourney = () => {
    if (!selectedForModal) return;
    const { cert, level, lmeta } = selectedForModal;
    setCertification(cert.id, cert.name, level, lmeta.color, 'concepts');
    setJourneyCert(cert.id, cert.name);
    setSelectedForModal(null);
  };

  if (loading) return <LoadingSpinner message="Loading certifications..." />;

  return (
    <>
      <div className="ce-breadcrumb">
        <button className="ce-bc-btn" onClick={goBackToProviders}>☁️ Providers</button>
        <span className="ce-bc-sep">›</span>
        <span className="ce-bc-current" style={{ color: cfg.color }}>{cfg.label}</span>
      </div>

      <div className="ce-cert-hero">
        <div className="ce-cert-hero-icon">{cfg.icon}</div>
        <h2 className="ce-cert-hero-title">{cfg.label} Certifications</h2>
        <p className="ce-cert-hero-sub">Choose a certification to explore its domain tree, services, and AI study content</p>
      </div>

      <div className="flex gap-4 mb-10 overflow-x-auto pb-2 custom-scrollbar">
        {availableLevels.map((level: CertLevel) => {
          const lmeta = LEVEL_META[level];
          const isActive = activeLevel === level;
          const levelCount = allCerts.filter(c => c.level === level).length;
          return (
            <button
              key={level}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all whitespace-nowrap border ${
                isActive 
                  ? 'bg-white dark:bg-gray-800 shadow-sm' 
                  : 'bg-transparent border-transparent text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50'
              }`}
              style={isActive ? { color: lmeta.color, borderColor: lmeta.color + '40' } : {}}
              onClick={() => setActiveLevel(level)}
            >
              <span>{lmeta.icon}</span>
              <span>{level}</span>
              <span 
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ml-1 ${
                  isActive ? '' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                }`}
                style={isActive ? { backgroundColor: lmeta.color + '22', color: lmeta.color } : {}}
              >
                {levelCount}
              </span>
            </button>
          );
        })}
      </div>

      {availableLevels.includes(activeLevel) && (() => {
        const level = activeLevel;
        const levelCerts = allCerts.filter(c => c.level === level);
        const lmeta = LEVEL_META[level];
        return (
          <div key={level} className="ce-level-group animate-in fade-in duration-300 mt-2">
            <div className="ce-cert-cards">
              {levelCerts.map(cert => (
                <button
                  key={cert.id}
                  className="ce-cert-card"
                  style={{
                    '--cert-color': lmeta.color,
                    '--prov-color': cfg.color,
                  } as React.CSSProperties}
                  onClick={() => handlePick(cert, level, lmeta.color)}
                >
                  <span
                    className="ce-cc-badge"
                    style={{ background: lmeta.color + '22', color: lmeta.color }}
                  >
                    {level}
                  </span>
                  <div className="ce-cc-icon">{cert.icon || '🎓'}</div>
                  <div className="ce-cc-short">{cert.shortName || cert.id.slice(0, 8).toUpperCase()}</div>
                  <div className="ce-cc-name">{cert.name}</div>
                  <div className="ce-cc-desc">{cert.description}</div>
                  <div className="ce-cc-stats">
                    <span>{cert.domains?.length || 0} domains</span>
                    <span>{cert.domains?.reduce((a: any, d: any) => a + (d.topics?.length || 0), 0) || 0} topics</span>
                  </div>
                  <div className="ce-cc-domain-pills">
                    {cert.domains?.slice(0, 3).map((d: any) => (
                      <span key={d.id || d.name} className="ce-cc-dpill">
                        {d.name.split(' ').slice(0, 3).join(' ')}{' '}
                        <strong>{d.percentage}%</strong>
                      </span>
                    )) || <span className="ce-cc-dpill">Curriculum Pending</span>}
                  </div>
                  <div className="ce-cc-cta">View Details →</div>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {selectedForModal && (
        <CertificationDetailsModal
          cert={selectedForModal.cert}
          onClose={() => setSelectedForModal(null)}
          onStart={startJourney}
        />
      )}
    </>
  );
}

function CertificationDetailsModal({ cert, onClose, onStart }: { cert: any; onClose: () => void; onStart: () => void }) {
  const details = cert.examDetails;
  if (!details) return null; // Fallback if no details

  return (
    <div className="ce-modal-overlay animate-in fade-in duration-300">
      <div className="ce-modal-container animate-in zoom-in-95 duration-300">
        <button className="ce-modal-close" onClick={onClose}><X size={24} /></button>
        
        <div className="ce-modal-header">
          <div className="ce-cc-icon text-4xl mb-2">{cert.icon}</div>
          <span className="ce-cc-badge mb-2 ml-0" style={{ background: cert.color + '22', color: cert.color }}>{cert.level}</span>
          <h2 className="ce-modal-title">{cert.name}</h2>
          <p className="ce-modal-subtitle">{cert.shortName}</p>
        </div>

        <div className="ce-modal-body custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Standard Exam */}
            <div className="ce-exam-section">
              <h3 className="ce-exam-sec-title">Standard exam information</h3>
              <div className="ce-exam-fields">
                <ExamField label="Length" value={details.standard.length} />
                <ExamField label="Registration fee" value={details.standard.fee} />
                <ExamField label="Language" value={details.standard.language} />
                <ExamField label="Exam format" value={details.standard.format} />
                <ExamField label="Exam Delivery Method" value={details.standard.deliveryMethod} />
                <ExamField label="Validity period" value={details.standard.validity} />
                <ExamField label="Prerequisites" value={details.standard.prerequisites || 'None'} />
                <ExamField label="Recommended experience" value={details.standard.recommendedExperience} />
              </div>
            </div>

            {/* Renewal Exam */}
            <div className="ce-exam-section">
              <h3 className="ce-exam-sec-title">Renewal exam information</h3>
              <div className="ce-exam-fields">
                <ExamField label="Length" value={details.renewal.length} />
                <ExamField label="Registration fee" value={details.renewal.fee} />
                <ExamField label="Languages" value={details.renewal.language} />
                <ExamField label="Exam format" value={details.renewal.format} />
                <ExamField label="Exam Delivery Method" value={details.renewal.deliveryMethod} />
                <ExamField label="Validity period" value={details.renewal.validity} />
                <ExamField label="Eligibility" value={details.renewal.eligibility} />
              </div>
            </div>
          </div>
        </div>

        <div className="ce-modal-footer">
          <button className="ce-modal-btn-secondary" onClick={onClose}>Back to Certs</button>
          <button className="ce-modal-btn-primary" onClick={onStart}>Start Journey →</button>
        </div>
      </div>
    </div>
  );
}

function ExamField({ label, value, isLink }: { label: string; value?: string; isLink?: boolean }) {
  if (!value) return null;
  return (
    <div className="ce-exam-field">
      <span className="ce-ef-label">{label}:</span>
      {isLink ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="ce-ef-link">
          Standard exam guide <ExternalLink size={12} className="inline ml-1" />
        </a>
      ) : (
        <span className="ce-ef-value">{value}</span>
      )}
    </div>
  );
}

// ── Helper to render strings as bullet points ──────────────────────────────
function RenderBullets({ text }: { text: string }) {
  if (!text) return null;
  // Split by common bullet delimiters or newlines
  const lines = text
    .split(/\n|(?<=\.)\s+(?=[A-Z])|(?<=;)\s+|•|‣|- /)
    .map(t => t.trim())
    .filter(t => t.length > 0 && t !== '•' && t !== '‣');

  if (lines.length <= 1) return <p>{text}</p>;

  return (
    <ul className="ce-bullet-list">
      {lines.map((line, i) => (
        <li key={i}>{line.startsWith('•') || line.startsWith('‣') ? line.substring(1).trim() : line}</li>
      ))}
    </ul>
  );
}

// ── AI Insight Renderer — parses structured JSON or plain text beautifully ──
function AiInsightCard({ data, domColor, viewMode = 'catalog' }: { data: any; domColor: string; viewMode?: 'domain' | 'catalog' }) {
  // If it's already a string (not JSON), try to parse it into sections or show as bullets
  if (typeof data === 'string') {
    const lines = data.split('\n').filter(l => l.trim());
    return (
      <div className="ce-ai-rendered">
        <div className="ce-air-section ce-air-desc">
          <RenderBullets text={data} />
        </div>
      </div>
    );
  }

  const { label, desc, features, useCases, when, not, tips, quotas, scope } = data;

  return (
    <div className="ce-ai-rendered">
      {desc && (
        <div className="ce-air-section ce-air-desc">
          <RenderBullets text={desc} />
        </div>
      )}
      {scope && (
        <div className="ce-air-scope-badge" style={{ borderColor: domColor, color: domColor }}>
          🌍 Scope: {scope}
        </div>
      )}
      {(features?.length > 0 || data.keyPoints?.length > 0) && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: '#4d9fff' }}>🔑 Key Features</div>
          <ul className="ce-air-list">
            {(features || data.keyPoints).map((f: string, i: number) => <li key={i}>{f}</li>)}
          </ul>
        </div>
      )}
      {useCases?.length > 0 && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: '#34d58a' }}>💡 Use Cases</div>
          <ul className="ce-air-list ce-air-list--green">
            {useCases.map((u: string, i: number) => <li key={i}>{u}</li>)}
          </ul>
        </div>
      )}
      {when?.length > 0 && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: '#34d58a' }}>✅ When to Use</div>
          <ul className="ce-air-list ce-air-list--green">
            {when.map((w: string, i: number) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}
      {(not?.length > 0 || data.notWhen?.length > 0) && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: '#ff5b6b' }}>❌ When NOT to Use</div>
          <ul className="ce-air-list ce-air-list--red">
            {(not || data.notWhen).map((n: string, i: number) => <li key={i}>{n}</li>)}
          </ul>
        </div>
      )}
      {tips?.length > 0 && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: 'var(--ce-yellow)' }}>🎯 Exam Tips</div>
          <ul className="ce-air-list ce-air-list--yellow">
            {tips.map((t: string, i: number) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      )}
      {quotas?.length > 0 && (
        <div className="ce-air-section">
          <div className="ce-air-sec-title" style={{ color: '#b06aff' }}>📏 Quotas & Limits</div>
          <ul className="ce-air-list ce-air-list--purple">
            {quotas.map((q: string, i: number) => <li key={i}>{q}</li>)}
          </ul>
        </div>
      )}

      {/* 🧩 Specialized Exam Focus (Only for Domain Tree) */}
      {viewMode === 'domain' && (
        <div className="ce-air-exam-focus" style={{ borderLeftColor: domColor }}>
          <div className="text-[10px] uppercase font-bold text-gray-400 mb-2 flex items-center gap-1">
            <span className="text-sm">🎯</span> Exam Strategies
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="ce-air-focus-box">
              <div className="ce-air-focus-title">🔗 Strategic Pairings</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {data.pairings || `This is frequently tested alongside security and monitoring components in the ${data.provider || 'Cloud'} ecosystem.`}
              </div>
            </div>
            <div className="ce-air-focus-box">
              <div className="ce-air-focus-title">⚠️ The "Gotcha"</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {data.gotcha || "Don't confuse this with regional equivalents; keep an eye out for 'global' vs 'zonal' scopes in question distractors."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Safely parse AI response — never show raw JSON ──────────────────────────
function parseAiResponse(raw: any): any {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'string') {
    // Try to parse if it looks like JSON
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return raw; // plain string, fine
      }
    }
    return raw;
  }
  if (typeof raw === 'object') return raw;
  return String(raw);
}

// ═══════════════════════════════════════════════════════════════════════════════
// DOMAIN TREE TAB
// ═══════════════════════════════════════════════════════════════════════════════
function DomainTreeTab({
  certId,
  certName,
  provider,
}: {
  certId: string;
  certName: string;
  provider: CloudProvider;
}) {
  const [cert, setCert] = useState<any>(ALL_CERTIFICATIONS.find(c => c.id === certId));
  const [loading, setLoading] = useState(!cert);
  const [expandedDomains, setExpandedDomains] = useState<Set<string>>(new Set());
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [aiCache, setAiCache] = useState<Record<string, any>>({}); // Component session cache, backed by DB globally
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [activeSubtopic, setActiveSubtopic] = useState<string | null>(null);
  const { markTopicComplete, completedTopics } = useJourneyStore();

  useEffect(() => {
    if (!cert && certId) {
      setLoading(true);
      studyEngineService.getDomainTree(certId)
        .then((data: any) => {
          setCert(data);
        })
        .catch((err: any) => console.error('Failed to fetch domain tree', err))
        .finally(() => setLoading(false));
    }
  }, [certId, cert]);

  const toggleDomain = (id: string) => {
    setExpandedDomains(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleTopic = (key: string) => {
    setExpandedTopics(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
    // Close active subtopic when collapsing topic
    setActiveSubtopic(null);
  };

  const handleSubtopicClick = useCallback(
    async (subtopicKey: string, certId: string, subtopicName: string, domainName: string, topicName: string) => {
      // Toggle off if already open
      if (activeSubtopic === subtopicKey) {
        setActiveSubtopic(null);
        return;
      }
      setActiveSubtopic(subtopicKey);
      
      // Mark as complete as soon as the user opens it (optimistic progress)
      markTopicComplete(subtopicKey);

      if (!aiCache[subtopicKey]) {
        // 1. Try to find immediate match in CLOUD_SERVICES hardcoded data
        const localMatch = CLOUD_SERVICES.find(s => 
          s.name.toLowerCase() === subtopicName.toLowerCase() || 
          s.id.toLowerCase() === subtopicName.toLowerCase().replace(/\s+/g, '-')
        );

        if (localMatch) {
          setAiCache(c => ({
            ...c,
            [subtopicKey]: {
              desc: localMatch.description,
              features: localMatch.keyFeatures,
              useCases: localMatch.useCases,
              when: localMatch.when,
              not: localMatch.notWhen,
              tips: [`Standard ${localMatch.provider} Architecture Pattern`, 'Highly testable in this certification scope'],
            }
          }));
          return;
        }

        // 2. Fetch from AI if no local match
        setLoadingKey(subtopicKey);
        try {
          const raw = await studyEngineService.generateAiServiceDetails(
            certId,
            `${subtopicName} (in ${domainName} > ${topicName})`
          );
          const parsed = parseAiResponse(raw);
          setAiCache(c => ({ ...c, [subtopicKey]: parsed }));
        } catch {
          setAiCache(c => ({
            ...c,
            [subtopicKey]: {
              desc: `${subtopicName} is a key concept in ${domainName}. It forms part of the ${topicName} topic and is essential for this certification exam.`,
              useCases: [`Implementing ${subtopicName} for cloud agility`, `Scaling ${topicName} resources`],
              when: [`When building solutions within the ${domainName} pillar`],
              not: [`When alternative ${domainName} components provide better cost/performance`],
              tips: [`Understand how ${subtopicName} integrates with other ${domainName} components`, 'Review official documentation and whitepapers', 'Practice hands-on labs'],
            },
          }));
        } finally {
          setLoadingKey(null);
        }
      }
    },
    [aiCache, activeSubtopic]
  );

  if (!cert) return <div className="ce-empty"><div className="ce-empty-icon">🔍</div>Certification data not found.</div>;

  return (
    <div>
      <div className="ce-dt-tree">
        {cert.domains.map((domain: any, di: number) => {
          const domColor = DOMAIN_COLORS[di % Object.keys(DOMAIN_COLORS).length];
          const isExpanded = expandedDomains.has(domain.id);
          return (
            <div key={domain.id} className="ce-dt-domain">
              <div
                className="ce-dt-domain-header"
                style={{ '--dom-color': domColor } as React.CSSProperties}
                onClick={() => toggleDomain(domain.id)}
              >
                <div className="ce-dt-domain-num">{domain.sectionId || `D${di + 1}`}</div>
                <div className="ce-dt-domain-name">{domain.name}</div>
                <div
                  className="ce-dt-domain-pct"
                  style={{ background: domColor + '22', color: domColor }}
                >
                  {domain.percentage}%
                </div>
                <div className="ce-dt-chevron">{isExpanded ? '▾' : '▸'}</div>
              </div>

              {isExpanded && (
                <div className="ce-dt-topics">
                  {domain.topics.map((topic: any) => {
                    const topicKey = `${domain.id}-${topic.name}`;
                    const isTopicExpanded = expandedTopics.has(topicKey);
                    return (
                      <div key={topicKey} className="ce-dt-topic" style={{ '--dom-color': domColor } as React.CSSProperties}>
                        <div
                          className="ce-dt-topic-header"
                          onClick={() => toggleTopic(topicKey)}
                        >
                          <span>📌</span>
                          <div className="ce-dt-topic-name">{topic.name}</div>
                          <div className="ce-dt-topic-count">{topic.subtopics.length} subtopics</div>
                          <span style={{ fontSize: 12, color: 'var(--ce-muted)' }}>{isTopicExpanded ? '▾' : '▸'}</span>
                        </div>
                        {isTopicExpanded && (
                          <div className="ce-dt-subtopics">
                            <p className="ce-dt-subtopics-hint">👆 Click a service/subtopic chip to load its AI insight</p>
                            <div className="ce-dt-sub-chips">
                               {topic.subtopics.map((s: string) => {
                                  const subKey = `${topicKey}-${s}`;
                                  const isActive = activeSubtopic === subKey;
                                  const isLoading = loadingKey === subKey;
                                  const isDone = completedTopics[subKey];
                                  return (
                                    <button
                                      key={s}
                                      className={`ce-dt-sub-chip${isActive ? ' ce-dt-sub-chip--active' : ''}${isDone && !isActive ? ' ce-dt-sub-chip--done' : ''}`}
                                      style={{ '--dom-color': domColor } as React.CSSProperties}
                                      onClick={() => handleSubtopicClick(subKey, certId, s, domain.name, topic.name)}
                                    >
                                      {isLoading ? <span className="ce-ai-spinner">✦</span> : null}
                                      {isDone && !isLoading && <CheckCircle size={10} className="mr-1 inline-block" />}
                                      {s}
                                      {isActive ? ' ▾' : ' ▸'}
                                    </button>
                                  );
                              })}
                            </div>

                            {/* Active subtopic AI panel */}
                            {activeSubtopic && activeSubtopic.startsWith(topicKey) && (
                              <div className="ce-dt-ai-box">
                                {loadingKey === activeSubtopic ? (
                                  <div className="ce-ai-spinner-row">
                                    <span className="ce-ai-spinner">✦</span>
                                    <span>Generating AI insight for <strong>{activeSubtopic.split('-').pop()}</strong>…</span>
                                  </div>
                                ) : aiCache[activeSubtopic] ? (
                                  <>
                                    <div className="ce-ai-label">
                                      ✦ AI EXAM FOCUS — {activeSubtopic.split(`${topicKey}-`)[1]}
                                    </div>
                                    <AiInsightCard data={aiCache[activeSubtopic]} domColor={domColor} viewMode="domain" />
                                  </>
                                ) : null}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════════════════════════════════
// SERVICES CATALOG TAB
// ═══════════════════════════════════════════════════════════════════════════════
function ServicesCatalogTab({ provider, certId }: { provider: CloudProvider; certId: string }) {
  const cfg = PROVIDER_CONFIG[provider];
  const allSvcs = CLOUD_SERVICES.filter(s => s.provider === provider);
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [expandedSvc, setExpandedSvc] = useState<string | null>(null);
  const [aiCache, setAiCache] = useState<Record<string, any>>({}); // Component session cache, backed by DB globally
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const { markServiceComplete } = useJourneyStore();

  const filtered = domainFilter === 'all' ? allSvcs : allSvcs.filter(s => s.unifiedDomain === domainFilter);
  const domainsPresent = Array.from(new Set(allSvcs.map(s => s.unifiedDomain)));

  const toggleSvc = async (id: string, svcName: string) => {
    if (expandedSvc === id) {
      setExpandedSvc(null);
      return;
    }
    setExpandedSvc(id);
    markServiceComplete(id);
    if (!aiCache[id]) {
      setLoadingKey(id);
      try {
        const raw = await studyEngineService.generateAiServiceDetails(certId, svcName);
        const parsed = parseAiResponse(raw);
        setAiCache(c => ({ ...c, [id]: parsed }));
      } catch {
        setAiCache(c => ({
          ...c,
          [id]: {
            desc: `${svcName} is a core ${provider} service. Understanding its use cases and trade-offs is critical for exam success.`,
            tips: [`Know when to use ${svcName} vs alternatives`, 'Review official FAQs and whitepapers', 'Practice real-world scenarios'],
          },
        }));
      } finally {
        setLoadingKey(null);
      }
    }
  };

  return (
    <div>
      <div className="ce-svc-header-row">
        <div className="ce-svc-title">{cfg.label} Services Catalog</div>
        <div className="ce-svc-sub">{allSvcs.length} services — click a service for details + AI exam tips</div>
      </div>

      <div className="ce-domain-filters">
        <button
          className={`ce-df-chip${domainFilter === 'all' ? ' ce-df-chip--active' : ''}`}
          onClick={() => setDomainFilter('all')}
        >
          All Domains <span className="ce-df-count">{allSvcs.length}</span>
        </button>
        {UNIFIED_DOMAINS.filter(d => domainsPresent.includes(d.id)).map(d => {
          const count = allSvcs.filter(s => s.unifiedDomain === d.id).length;
          return (
            <button
              key={d.id}
              className={`ce-df-chip${domainFilter === d.id ? ' ce-df-chip--active' : ''}`}
              onClick={() => setDomainFilter(d.id)}
            >
              {d.icon} {d.label} <span className="ce-df-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="ce-svc-list">
        {filtered.map(svc => {
          const isExpanded = expandedSvc === svc.id;
          const domain = UNIFIED_DOMAINS.find(d => d.id === svc.unifiedDomain);
          return (
            <div
              key={svc.id}
              className={`ce-svc-card${isExpanded ? ' ce-svc-card--expanded' : ''}`}
              style={{ '--prov-color': cfg.color } as React.CSSProperties}
            >
              <div className="ce-svc-card-header" onClick={() => toggleSvc(svc.id, svc.name)}>
                <div className="ce-svc-icon">{svc.icon}</div>
                <div className="ce-svc-info">
                  <div className="ce-svc-name">{svc.name}</div>
                  <div className="ce-svc-cat">{svc.category}</div>
                </div>
                {domain && (
                  <div className="ce-svc-domain-tag" style={{ color: domain.color }}>
                    {domain.icon} {domain.label}
                  </div>
                )}
                <div className="ce-svc-toggle">{isExpanded ? '▾' : '▸'}</div>
              </div>

              {isExpanded && (
                <div className="ce-svc-expanded">
                  {/* Only AI insight — no static duplicate data */}
                  {loadingKey === svc.id ? (
                    <div className="ce-svc-ai-loading">
                      <span className="ce-ai-spinner">✦</span>
                      <span>Generating AI insight for <strong>{svc.name}</strong>…</span>
                    </div>
                  ) : aiCache[svc.id] ? (
                    <div className="ce-svc-ai-wrap">
                      <div className="ce-ai-label">✦ AI Insight — {svc.name}</div>
                      <AiInsightCard data={aiCache[svc.id]} domColor={cfg.color} />
                    </div>
                  ) : (
                    <div className="ce-svc-ai-loading">
                      <span className="ce-ai-spinner">✦</span>
                      <span>Loading…</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CROSS-PROVIDER MAPPING TAB
// ═══════════════════════════════════════════════════════════════════════════════
const MAPPING_ROWS_REF = MAPPING_ROWS; // Use top level constant

function MappingsTab({ provider, certId }: { provider?: CloudProvider; certId: string }) {
  const provKey = provider ? provider.toLowerCase() : 'aws';
  const [activeCompare, setActiveCompare] = useState<any | null>(null);
  const [comparing, setComparing] = useState(false);
  const [compareData, setCompareData] = useState<any | null>(null);

  const handleCompare = async (row: any) => {
    setActiveCompare(row);
    setComparing(true);
    setCompareData(null);
    try {
      const result = await studyEngineService.generateServiceComparison(
        certId, 
        row.category, 
        row.aws, 
        row.azure, 
        row.gcp
      );
      setCompareData(result);
    } catch (err) {
      console.error("AI Comparison failed", err);
      setCompareData({
        comparison: `Failed to load deep comparison for ${row.category}. Please try again later.`,
        examPerspective: "The exam will test your baseline knowledge of these architectural services.",
        mentalModel: "Think of these as the fundamental building blocks of your cloud infrastructure.",
        commonTrap: "Confusing pricing models for serverless vs provisioned resources."
      });
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="ce-mapping-view">
      <div className="ce-mapping-title">🔄 Cross-Provider Service Architecture</div>
      <div className="ce-mapping-sub">Essential architectural equivalents across multiple clouds — click 'Compare' for AI Exam Insights</div>
      
      <div className="ce-mapping-table">
        <div className="ce-mt-header">
          <div>Category</div>
          <div className={provKey === 'aws' ? 'Active' : ''}>AWS</div>
          <div className={provKey === 'azure' ? 'Active' : ''}>Azure</div>
          <div className={provKey === 'gcp' ? 'Active' : ''}>GCP</div>
          <div style={{ textAlign: 'center' }}>Action</div>
        </div>

        {MAPPING_ROWS_REF.map(row => {
          const tip = row[(provKey + 'Tip') as keyof typeof row] as string;
          return (
            <div key={row.category} className="ce-mapping-card">
              <div className="ce-mt-row">
                <div className="ce-mt-cat">{row.category}</div>
                <div className="ce-mt-cell ce-mt-aws" style={{ opacity: provKey === 'aws' ? 1 : 0.4 }}>{row.aws}</div>
                <div className="ce-mt-cell ce-mt-azure" style={{ opacity: provKey === 'azure' ? 1 : 0.4 }}>{row.azure}</div>
                <div className="ce-mt-cell ce-mt-gcp" style={{ opacity: provKey === 'gcp' ? 1 : 0.4 }}>{row.gcp}</div>
                <div>
                  <button className="ce-mt-compare-btn" onClick={() => handleCompare(row)}>
                    ✨ Compare
                  </button>
                </div>
              </div>
              <div className="ce-mt-insight-bar">
                <div style={{ fontSize: '1.25rem' }}>💡</div>
                <div className="ce-mt-insight-content">
                  <div className="ce-mt-insight-label">{provider} Exam Highlight</div>
                  <div className="ce-mt-insight-text">{tip}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Modal */}
      {activeCompare && (
        <div className="ce-compare-modal-overlay" onClick={() => setActiveCompare(null)}>
          <div className="ce-compare-modal anim-slide-up" onClick={e => e.stopPropagation()}>
            <div className="ce-modal-header">
              <div className="ce-modal-title-wrap">
                <h3>{activeCompare.category} Deep Comparison</h3>
                <p>Architectural reasoning for the {provider} Certification</p>
              </div>
              <button className="ce-modal-close" onClick={() => setActiveCompare(null)}>×</button>
            </div>

            <div className="ce-modal-body">
              <div className="ce-compare-grid">
                <div className="ce-compare-box" style={{ borderTop: '3px solid var(--ce-orange)' }}>
                  <div className="label">AWS</div>
                  <div className="value ce-mt-aws">{activeCompare.aws}</div>
                </div>
                <div className="ce-compare-box" style={{ borderTop: '3px solid #3b82f6' }}>
                  <div className="label">Azure</div>
                  <div className="value ce-mt-azure">{activeCompare.azure}</div>
                </div>
                <div className="ce-compare-box" style={{ borderTop: '3px solid #ef4444' }}>
                  <div className="label">GCP</div>
                  <div className="value ce-mt-gcp">{activeCompare.gcp}</div>
                </div>
              </div>

              {comparing ? (
                <div className="ce-ai-loading-state" style={{ textAlign: 'center', padding: '40px' }}>
                   <div className="ce-ai-spinner" style={{ fontSize: '32px', marginBottom: '16px' }}>✦</div>
                   <div style={{ color: 'var(--ce-muted)', fontWeight: 600 }}>Analyzing cross-cloud architectural nuances...</div>
                </div>
              ) : compareData && (
                <div className="ce-ai-results anim-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="ce-ai-section-card">
                    <div className="ce-ai-section-title">⚖️ Architectural Comparison</div>
                    <div className="ce-ai-section-body">
                      <RenderBullets text={compareData.comparison} />
                    </div>
                  </div>

                  <div className="ce-ai-section-card" style={{ borderColor: 'var(--ce-accent)', background: 'rgba(77, 159, 255, 0.05)' }}>
                    <div className="ce-ai-section-title" style={{ color: 'var(--ce-accent)' }}>🎯 Exam Perspective ({provider})</div>
                    <div className="ce-ai-section-body">
                      <RenderBullets text={compareData.examPerspective} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                    <div className="ce-ai-section-card">
                      <div className="ce-ai-section-title">🧠 Mental Model</div>
                      <div className="ce-ai-section-body">
                        <RenderBullets text={compareData.mentalModel} />
                      </div>
                    </div>
                    <div className="ce-trap-badge">
                      <div style={{ fontSize: '1.5rem' }}>⚠️</div>
                      <div>
                        <div style={{ fontWeight: 800, marginBottom: '4px', textTransform: 'uppercase', fontSize: '11px' }}>Common Exam Trap</div>
                        <div style={{ lineHeight: 1.5 }}>
                          <RenderBullets text={compareData.commonTrap} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AI CASE STUDY TAB
// ═══════════════════════════════════════════════════════════════════════════════
function CaseStudyTab({ certId, certName }: { certId: string; certName: string }) {
  const [cs, setCs] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Selection state
  const cert = ALL_CERTIFICATIONS.find(c => c.id === certId);
  const [selDomain, setSelDomain] = useState<string>('');
  const [complexity, setComplexity] = useState<'Intermediate' | 'Advanced' | 'Beginner'>('Intermediate');
  const [serviceFocus, setServiceFocus] = useState<string>('');
  const [scenarioCount, setScenarioCount] = useState<number>(3);
  
  // Quiz state
  const [scIndex, setScIndex] = useState(0);
  const [ansIdx, setAnsIdx] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  // History state
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const data = await studyEngineService.getLabHistory(certId);
      const formatted = data.map((h: any) => ({
        id: h.id,
        name: h.caseStudyTitle,
        domain: h.domainId || 'General',
        complexity: h.complexity,
        score: h.score,
        total: h.totalScenarios,
        params: h.params
      }));
      setHistory(formatted);
    } catch (err) {
      console.error('Failed to fetch lab history', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [certId]);

  const groupedHistory = Object.values(history.reduce((acc, curr) => {
    if (!acc[curr.name]) {
      acc[curr.name] = { ...curr, count: 1, bestScore: curr.score };
    } else {
      acc[curr.name].count += 1;
      acc[curr.name].bestScore = Math.max(acc[curr.name].bestScore, curr.score);
      // Ensures we keep the most complete payload if they quit a replay midway
      if (curr.params?.payload) {
        acc[curr.name].params = curr.params;
      }
    }
    return acc;
  }, {} as Record<string, any>)).reverse() as any[];

  const generate = async (paramsOverride?: any) => {
    setLoading(true);
    setCs(null);
    setScIndex(0);
    setAnsIdx(null);
    setShowResult(false);
    setScore(0);
    setCompleted(false);
    
    const activeParams = paramsOverride || {
      domainId: selDomain,
      complexity,
      serviceName: serviceFocus,
      scenarioCount
    };

    try {
      const data = await studyEngineService.generateAiCaseStudy(certId, activeParams);
      setCs(data);
      
      // Auto-save generation into history so the user can easily re-access it!
      if (!activeParams.payload) {
        try {
          await studyEngineService.saveLabAttempt(certId, {
            title: data.name,
            domainId: activeParams.domainId || '',
            complexity: activeParams.complexity || complexity,
            score: 0,
            totalScenarios: data.scenarios?.length || 0,
            params: { ...activeParams, payload: data }
          });
          fetchHistory();
        } catch (e) {
          console.error('Failed to auto-archive lab attempt:', e);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (idx: number) => {
    if (showResult) return;
    setAnsIdx(idx);
    setShowResult(true);
    if (cs.scenarios[scIndex].options[idx].correct) {
      setScore(s => s + 1);
    }
  };

  const nextScenario = async () => {
    if (scIndex < (cs?.scenarios?.length || 0) - 1) {
      setScIndex(scIndex + 1);
      setAnsIdx(null);
      setShowResult(false);
    } else {
      // Save score to database on completion
      try {
        await studyEngineService.saveLabAttempt(certId, {
          title: cs.name,
          domainId: selDomain,
          complexity,
          score: score, 
          totalScenarios: cs.scenarios.length,
          params: { serviceName: serviceFocus, scenarioCount, payload: cs } // Store the huge object directly!
        });
        fetchHistory();
      } catch (err) {
        console.error('Failed to save lab attempt', err);
      }
      setCompleted(true);
    }
  };

  if (loading) {
    return (
      <div className="ce-ai-lab-loading">
        <div className="ce-ai-spinner Large">✦</div>
        <div className="ce-loading-text">Designing your architectural challenge…</div>
        <div className="ce-loading-sub">Crafting scenarios for {certName}</div>
      </div>
    );
  }

  if (completed) {
    const pct = Math.round((score / cs.scenarios.length) * 100);
    return (
      <div className="ce-cs-summary-screen anim-fade-in">
        <div className="ce-summary-card">
          <div className="ce-summary-emoji">{pct >= 80 ? '🏆' : '📊'}</div>
          <div className="ce-summary-title">Lab Summary</div>
          <div className="ce-summary-name">{cs.name}</div>
          
          <div className="ce-summary-stats">
            <div className="ce-s-stat">
              <div className="ce-s-val">{score}/{cs.scenarios.length}</div>
              <div className="ce-s-lbl">Correct Answers</div>
            </div>
            <div className="ce-s-stat">
              <div className="ce-s-val" style={{ color: pct >= 80 ? '#10b981' : '#f59e0b' }}>{pct}%</div>
              <div className="ce-s-lbl">Knowledge Proficiency</div>
            </div>
          </div>

          <p className="ce-summary-desc">
            Archiving results to your profile... You can re-attempt this lab anytime from your dashboard history.
          </p>

          <div className="ce-summary-actions">
            <button className="ce-btn-primary" onClick={() => { setScIndex(0); setAnsIdx(null); setShowResult(false); setScore(0); setCompleted(false); }}>Play Again</button>
            <button className="ce-btn-outline" onClick={() => { setCs(null); setCompleted(false); setScore(0); }}>Close Result</button>
          </div>
        </div>
      </div>
    );
  }

  if (cs) {
    const curSc = cs.scenarios[scIndex];
    
    return (
      <div className="ce-cs-lab">
        <div className="ce-cs-lab-header">
          <div className="ce-cs-lab-meta">
            <span className="ce-cs-emoji">{cs.emoji || '🏢'}</span>
            <div className="ce-cs-lab-info">
              <div className="ce-cs-lab-name">{cs.name}</div>
              <div className="ce-cs-lab-tagline">{cs.tagline}</div>
            </div>
            <div className="ce-cs-current-score">
              Score: <strong>{score}</strong>
            </div>
            <button className="ce-cs-reset" onClick={() => setCs(null)}>✕ Close Lab</button>
          </div>
          <div className="ce-cs-tags">
            {cs.tags?.map((t: string) => <span key={t} className="ce-cs-tag">#{t}</span>)}
            <span className="ce-cs-complexity-badge">{complexity}</span>
          </div>
        </div>

        <div className="ce-cs-lab-body">
          <div className="ce-cs-lab-main">
            <div className="ce-cs-scenario-card">
              <div className="ce-cs-step-indicator">CHALLENGE {scIndex + 1} OF {cs.scenarios.length}</div>
            <div className="ce-cs-scenario-context">
              <RenderBullets text={curSc.context} />
            </div>
              
              <div className="ce-cs-quiz-section">
                <div className="ce-cs-question">🚀 {curSc.question}</div>
                <div className="ce-cs-options">
                  {curSc.options.map((opt: any, idx: number) => {
                    let cn = "ce-cs-option";
                    if (showResult) {
                      if (opt.correct) cn += " Correct";
                      else if (ansIdx === idx) cn += " Wrong";
                    } else if (ansIdx === idx) {
                      cn += " Selected";
                    }

                    return (
                      <button 
                        key={idx} 
                        className={cn}
                        onClick={() => handleSelectAnswer(idx)}
                      >
                        <div className="ce-cs-opt-label">{String.fromCharCode(65 + idx)}</div>
                        <div className="ce-cs-opt-text">{opt.label}</div>
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className={"ce-cs-feedback anim-fade-in " + (curSc.options[ansIdx!].correct ? "Success" : "Error")}>
                    <div className="ce-cs-feedback-header">
                      {curSc.options[ansIdx!].correct ? "✅ Solution Validated!" : "❌ Suboptimal Trade-off"}
                    </div>
                    <div className="ce-cs-explanation">{curSc.options[ansIdx!].explanation}</div>
                    
                    <div className="ce-cs-takeaways">
                      <div className="ce-cs-tk-title">💡 Why this matters:</div>
                      <ul>
                        {curSc.why?.map((w: string, i: number) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                    
                    <div className="ce-cs-exam-tip">
                      <strong>🔑 Exam Tip:</strong> {curSc.tip}
                    </div>

                    <button className="ce-cs-next-btn" onClick={nextScenario}>
                      {scIndex < cs.scenarios.length - 1 ? "Next Scenario →" : "Finish Lab 🏁"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="ce-cs-lab-sidebar">
            <div className="ce-cs-side-card">
              <div className="ce-cs-side-title">📐 Proposed Architecture</div>
              <pre className="ce-cs-diagram">{cs.architecture?.diagram || 'No diagram provided'}</pre>
              <div className="ce-cs-side-summary">{cs.architecture?.summary}</div>
            </div>

            <div className="ce-cs-side-card">
              <div className="ce-cs-side-title">📦 Key Services Involved</div>
              <div className="ce-cs-service-list">
                {cs.architecture?.services?.map((s: string, i: number) => (
                  <div key={i} className="ce-cs-service-item">{s}</div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="ce-cs-lab-setup">
      <div className="ce-cs-lab-hero">
        <div className="ce-cs-hero-icon">🎯</div>
        <div className="ce-cs-hero-title">AI Architecture Lab</div>
        <div className="ce-cs-hero-sub">Design a custom challenge based on {certName}</div>
      </div>

      <div className="ce-cs-setup-card">
        <div className="ce-cs-setup-grid">
          <div className="ce-setup-item">
            <label>Exam Domain</label>
            <select value={selDomain} onChange={e => setSelDomain(e.target.value)}>
              <option value="">Any Domain (Randomizer)</option>
              {cert?.domains.map(d => (
                <option key={d.name} value={d.name}>{d.name}</option>
              ))}
            </select>
            <p>Focus the lab on a specific area of the syllabus</p>
          </div>

          <div className="ce-setup-item">
            <label>Lab Complexity</label>
            <div className="ce-complexity-toggle">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map(lev => (
                <button 
                  key={lev}
                  className={complexity === lev ? 'Active' : ''}
                  onClick={() => setComplexity(lev)}
                >
                  {lev}
                </button>
              ))}
            </div>
            <p>From fundamental patterns to production disasters</p>
          </div>

          <div className="ce-setup-item">
            <label>Question Count</label>
            <div className="ce-count-selector">
              {[1, 3, 5].map(c => (
                <button 
                  key={c}
                  className={scenarioCount === c ? 'Active' : ''}
                  onClick={() => setScenarioCount(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <p>Number of scenarios in this project</p>
          </div>

          <div className="ce-setup-item full-width">
            <label>Focused Service (Optional)</label>
            <input 
              type="text" 
              placeholder="e.g. S3, Lambda, EventBridge..." 
              value={serviceFocus}
              onChange={e => setServiceFocus(e.target.value)}
            />
            <p>AI will try to center the challenge around this service</p>
          </div>
        </div>

        <button className="ce-cs-generate-btn" onClick={() => generate()} disabled={loading}>
          ✦ Construct Architecture Lab
        </button>
      </div>

      <div className="ce-cs-history-section">
        {groupedHistory.length > 0 ? (
          <>
            <div className="ce-history-title">🕒 Recent Activities ({groupedHistory.length})</div>
            <div className="ce-history-list">
              {groupedHistory.map(h => (
                <button key={h.id} className="ce-history-item" onClick={() => {
                  setSelDomain(h.params?.domainId || '');
                  setComplexity(h.complexity);
                  setScenarioCount(h.params?.scenarioCount || 3);
                  setServiceFocus(h.params?.serviceName || '');
                  
                  if (h.params?.payload) {
                     // Instant load full AI JSON mapping from backend memory without re-calling the provider
                     setCs(h.params.payload);
                     setScIndex(0);
                     setAnsIdx(null);
                     setShowResult(false);
                     setScore(0);
                     setCompleted(false);
                  } else {
                     generate(h.params);
                  }
                }}>
                  <div className="ce-history-info">
                    <strong>
                      {h.name} 
                      {h.count > 1 && <span style={{ fontSize: '0.75rem', padding: '2px 6px', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa', marginLeft: '8px', fontWeight: 500 }}>{h.count} attempts</span>}
                    </strong>
                    <span>{h.domain} • {h.complexity} • Best Score: <b>{h.bestScore}/{h.total}</b></span>
                  </div>
                  <div className="ce-history-cta">Re-play →</div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="ce-history-empty" style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
            <div>No previous Case Studies found.</div>
            <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Generate your first Architecture Lab to start exploring!</div>
          </div>
        )}
      </div>

      <div className="ce-cs-lab-features">
        <div className="ce-lab-feat">
          <span>🧠</span>
          <strong>Deep Scenarios</strong>
          <p>Real-world trade-offs between speed, cost, and security.</p>
        </div>
        <div className="ce-lab-feat">
          <span>📐</span>
          <strong>ASCII Diagrams</strong>
          <p>Visual mental models of the proposed solution.</p>
        </div>
        <div className="ce-lab-feat">
          <span>📝</span>
          <strong>Integrated Quiz</strong>
          <p>Test your intuition with scenario-based MCQs.</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CERT DASHBOARD (after cert is selected)
// ═══════════════════════════════════════════════════════════════════════════════
function CertDashboard({
  certId,
  provider,
}: {
  certId: string;
  provider: CloudProvider;
}) {
  const { activeTab, setActiveTab, goBackToCerts, goBackToProviders, selectedCertName, selectedCertLevel, selectedCertColor } = useCloudEngineStore();
  const cert = ALL_CERTIFICATIONS.find(c => c.id === certId);
  const cfg = PROVIDER_CONFIG[provider];

  const TABS = [
    { id: 'concepts',  label: '📚 Learning Resources' },
    { id: 'domains',   label: '🌳 Domain Tree' },
    { id: 'services',  label: '☁️ Services' },
    { id: 'mappings',  label: '🔄 Mappings' },
    { id: 'casestudy', label: '🎯 Case Study' },
    { id: 'practice',  label: '🧠 Smart Practice' },
    { id: 'mocktest',  label: '📝 Mock Tests' },
    { id: 'readiness', label: '📊 Readiness' },
    { id: 'mistakes',  label: '❌ Mistakes' },
  ] as const;

  const [dynamicCert, setDynamicCert] = useState<any>(null);
  const [loadingCert, setLoadingCert] = useState(false);

  useEffect(() => {
    // If cert is not in static catalog, fetch it from DB
    if (!cert && certId) {
      setLoadingCert(true);
      certificationService.getById(certId)
        .then(data => {
          setDynamicCert(data);
        })
        .catch(err => console.error('Failed to fetch dynamic cert', err))
        .finally(() => setLoadingCert(false));
    }
  }, [certId, cert]);

  const displayCert = cert || dynamicCert;

  if (loadingCert) return <LoadingSpinner message="Loading certification details..." />;

  return (
    <>
      {/* Breadcrumb */}
      <div className="ce-breadcrumb">
        <button className="ce-bc-btn" onClick={goBackToProviders}>☁️ Providers</button>
        <span className="ce-bc-sep">›</span>
        <button className="ce-bc-btn" onClick={goBackToCerts} style={{ color: cfg.color }}>{cfg.label}</button>
        <span className="ce-bc-sep">›</span>
        <span className="ce-bc-current">{displayCert?.shortName || selectedCertName}</span>
      </div>

      {/* Cert Header */}
      {displayCert && (
        <div
          className="ce-cert-header"
          style={{ '--cert-color': selectedCertColor || cfg.color } as React.CSSProperties}
        >
          <div className="ce-cert-header-glow" />
          <div className="ce-ch-icon">{displayCert.icon || '🎓'}</div>
          <div className="ce-ch-info">
            {(selectedCertLevel || displayCert.level) && (
              <div className="ce-ch-level" style={{ background: LEVEL_META[(selectedCertLevel || displayCert.level) as CertLevel]?.color || '#b06aff' }}>
                {selectedCertLevel || displayCert.level}
              </div>
            )}
            <div className="ce-ch-name">{displayCert.name}</div>
            <div className="ce-ch-short" style={{ color: cfg.color }}>{displayCert.shortName || displayCert.id.slice(0, 8).toUpperCase()}</div>
            <div className="ce-ch-desc">{displayCert.description}</div>
          </div>
          <div className="ce-ch-stats">
            <div className="ce-ch-stat">
              <div className="ce-ch-stat-num" style={{ color: cfg.color }}>{displayCert.domains?.length || 0}</div>
              <div className="ce-ch-stat-label">Domains</div>
            </div>
            <div className="ce-ch-stat">
              <div className="ce-ch-stat-num" style={{ color: cfg.color }}>
                {displayCert.domains?.reduce((a: any, d: any) => a + (d.topics?.length || 0), 0) || 0}
              </div>
              <div className="ce-ch-stat-label">Topics</div>
            </div>
            <div className="ce-ch-stat">
              <div className="ce-ch-stat-num" style={{ color: cfg.color }}>
                {displayCert._count?.questions || 0}
              </div>
              <div className="ce-ch-stat-label">Questions</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Bar */}
      <div className="ce-tab-bar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`ce-tab-btn${activeTab === tab.id ? ' ce-tab-btn--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'concepts' && (
        <ConceptsLinksTab certId={certId} certName={cert?.shortName || selectedCertName || ''} />
      )}
      {activeTab === 'domains' && (
        <DomainTreeTab certId={certId} certName={cert?.name || ''} provider={provider} />
      )}
      {activeTab === 'services' && (
        <ServicesCatalogTab provider={provider} certId={certId} />
      )}
      {activeTab === 'mappings' && <MappingsTab provider={provider} certId={certId} />}
      {activeTab === 'casestudy' && (
        <CaseStudyTab certId={certId} certName={cert?.name || selectedCertName || ''} />
      )}
      {activeTab === 'practice' && (
        <SmartPracticePage certId={certId} certName={cert?.name || selectedCertName || ''} />
      )}
      {activeTab === 'mocktest' && (
        <div className="bg-white dark:bg-gray-800 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-700 p-10">
          <MockTestPage certId={certId} />
        </div>
      )}
      {activeTab === 'readiness' && (
        <div className="bg-white dark:bg-gray-800 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-700 p-10">
          <ReadinessPage certId={certId} />
        </div>
      )}
      {activeTab === 'mistakes' && (
        <div className="bg-white dark:bg-gray-800 rounded-[40px] shadow-sm border border-gray-100 dark:border-gray-700 p-10">
          <MistakeAnalysis certId={certId} certName={cert?.name || selectedCertName || ''} />
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT: CLOUD ENGINE DASHBOARD PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export function CloudEngineDashboard() {
  const { selectedProvider, selectedCertId } = useCloudEngineStore();

  return (
    <div className="ce-root">
      <div className="ce-page">
        {!selectedProvider && <ProviderScreen />}
        {selectedProvider && !selectedCertId && <CertScreen provider={selectedProvider} />}
        {selectedProvider && selectedCertId && (
          <CertDashboard certId={selectedCertId} provider={selectedProvider} />
        )}
      </div>
    </div>
  );
}
