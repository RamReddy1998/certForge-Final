import { useEffect, useState } from 'react';
import { SmartPracticePage } from './SmartPracticePage';
import { BookOpen, Layers } from 'lucide-react';
import { certificationService } from '../../services/certification.service';
import { Certification } from '../../types';

export function SmartPracticeScreen() {
  // Own local state — completely independent of cloudEngineStore
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [selectedCertName, setSelectedCertName] = useState<string | null>(null);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Helper to robustly normalize certification names for accurate deduplication
    const normalizeCertName = (name: string) => {
      return name
        .toLowerCase()
        .replace(/\bcertified\b/g, '') // Remove the word 'certified'
        .replace(/[^a-z0-9]/g, '')     // Strip all punctuation, dashes, spaces
        .trim();
    };

    certificationService.getAll().then(data => {
      // 1) Dont show cloud engine certifications (no questions).
      // 2) Deduplicate by normalized name.
      const uniqueCerts = new Map<string, Certification>();
      for (const cert of data) {
        const qCount = cert._count?.questions || 0;
        if (qCount > 0) { // Only show certs with available questions!
          const normalizedKey = normalizeCertName(cert.name);
          const existing = uniqueCerts.get(normalizedKey);
          const existingCount = existing?._count?.questions || 0;
          if (!existing || qCount > existingCount) {
            uniqueCerts.set(normalizedKey, cert);
          }
        }
      }
      setCertifications(Array.from(uniqueCerts.values()));
      setLoading(false);
    }).catch(e => {
      console.error(e);
      setLoading(false);
    });
  }, []);

  const handleSelectCert = (cert: Certification) => {
    setSelectedCertId(cert.id);
    setSelectedCertName(cert.name);
  };

  const handleBackToCerts = () => {
    setSelectedCertId(null);
    setSelectedCertName(null);
  };

  if (!selectedCertId) {
    return (
      <div className="flex flex-col items-center justify-start pt-16 pb-8 px-6 w-full max-w-7xl mx-auto animate-in fade-in duration-300 min-h-[80vh]">
        <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-50 rounded-3xl flex items-center justify-center mb-8 shadow-sm border border-orange-100/50 rotate-3 hover:rotate-0 transition-transform">
          <Layers className="w-12 h-12 text-orange-500" />
        </div>
        <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 tracking-tight text-center">
          Choose Your Path <span className="text-orange-500">.</span>
        </h2>
        <p className="text-gray-500 max-w-2xl text-center text-lg mb-16 font-medium leading-relaxed">
          Select a certification track to begin Smart Practice. Our curated database dynamically matches
          questions to your active certification journey.
        </p>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="w-10 h-10 rounded-full border-4 border-orange-200 border-t-orange-600 animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
            {certifications.map(cert => (
              <button
                key={cert.id}
                onClick={() => handleSelectCert(cert)}
                className="flex flex-col items-start p-8 bg-white border border-gray-200 rounded-3xl shadow-sm hover:border-orange-500 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-500 opacity-50"></div>
                <div className="bg-gray-50/80 p-4 rounded-2xl mb-6 group-hover:bg-orange-100 transition-colors duration-300 relative z-10">
                  <BookOpen className="w-8 h-8 text-gray-400 group-hover:text-orange-600 transition-colors" />
                </div>
                <h3 className="font-black text-lg text-gray-800 group-hover:text-orange-600 mb-3 leading-tight transition-colors relative z-10">{cert.name}</h3>
                {cert.description && (
                  <p className="text-gray-500 text-sm font-medium line-clamp-3 leading-relaxed relative z-10">
                    {cert.description}
                  </p>
                )}
                <div className="mt-8 flex items-center text-orange-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-all relative z-10 translate-y-2 group-hover:translate-y-0">
                  Start Practicing <span className="ml-2">&rarr;</span>
                </div>
              </button>
            ))}

            {certifications.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500 font-medium">
                No certifications found in the database. Please ensure the seed script has been run successfully.
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full h-full p-4 md:p-8 overflow-y-auto">
      <button
        onClick={handleBackToCerts}
        className="mb-8 inline-flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 hover:text-orange-600 hover:bg-orange-50 hover:border-orange-200 transition-all shadow-sm group"
      >
        <span className="transition-transform group-hover:-translate-x-1">&larr;</span> Change Certification
      </button>
      <SmartPracticePage certId={selectedCertId} certName={selectedCertName || 'Selected Certification'} />
    </div>
  );
}
