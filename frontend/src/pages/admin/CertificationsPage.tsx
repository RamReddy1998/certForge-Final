import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/admin.service';
import { certificationService } from '../../services/certification.service';
import { Certification } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Calendar, 
  BookOpen, 
  Award, 
  ChevronRight, 
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';

export function CertificationsPage() {
  const navigate = useNavigate();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCert, setCurrentCert] = useState<Partial<Certification>>({
    name: '',
    description: '',
    examDate: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      const data = await certificationService.getAll();
      setCertifications(data);
    } catch (err) {
      console.error('Failed to fetch certifications', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cert?: Certification) => {
    if (cert) {
      setIsEditing(true);
      setCurrentCert({
        id: cert.id,
        name: cert.name,
        description: cert.description || '',
        examDate: cert.examDate ? new Date(cert.examDate).toISOString().split('T')[0] : ''
      });
    } else {
      setIsEditing(false);
      setCurrentCert({
        name: '',
        description: '',
        examDate: ''
      });
    }
    setShowModal(true);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCert.name?.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      if (isEditing && currentCert.id) {
        await adminService.updateCertification(currentCert.id, {
          name: currentCert.name,
          description: currentCert.description,
          examDate: currentCert.examDate || undefined
        });
      } else {
        await adminService.createCertification({
          name: currentCert.name!,
          description: currentCert.description,
          examDate: currentCert.examDate || undefined
        });
      }
      await fetchCertifications();
      setShowModal(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save certification');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? All associated questions and mock tests will also be deleted.`)) {
      return;
    }

    try {
      await adminService.deleteCertification(id);
      setCertifications(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete certification');
    }
  };

  const filteredCerts = certifications.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) return <LoadingSpinner message="Loading certifications..." />;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certification Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Configure and manage available cloud certifications</p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center gap-2 shadow-lg shadow-primary-500/20"
        >
          <Plus className="h-4 w-4" />
          Add Certification
        </button>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search certifications..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-10 w-full max-w-md"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCerts.map((cert) => (
          <div 
            key={cert.id}
            className="group card hover:shadow-xl hover:border-primary-500/30 transition-all duration-300 overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button 
                onClick={() => handleOpenModal(cert)}
                className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 hover:text-primary-600 transition-colors"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button 
                onClick={() => handleDelete(cert.id, cert.name)}
                className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 hover:text-red-600 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-start gap-4 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 group-hover:scale-110 transition-transform duration-300">
                <Award className="h-6 w-6" />
              </div>
              <div className="flex-1 pr-12">
                <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{cert.name}</h3>
                <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mt-1">
                  ID: {cert.id.slice(0, 8)}...
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-6 min-h-[40px]">
              {cert.description || 'No description provided.'}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 dark:border-gray-700/50">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-gray-400" />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {cert._count?.questions || 0} Questions
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {cert.examDate ? new Date(cert.examDate).toLocaleDateString() : 'No date set'}
                </span>
              </div>
            </div>

            <button 
              onClick={() => navigate(`/admin/upload?certId=${cert.id}&mode=edit`)}
              className="w-full mt-6 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 text-xs font-bold hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 transition-colors flex items-center justify-center gap-2"
            >
              Manage Questions
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        ))}

        {filteredCerts.length === 0 && (
          <div className="col-span-full py-20 text-center bg-gray-50 dark:bg-gray-800/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700">
            <Award className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No certifications found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try a different search or create a new one.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {isEditing ? 'Edit Certification' : 'New Certification'}
              </h2>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl flex items-start gap-3 text-red-700 dark:text-red-400">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Certification Name *
                </label>
                <input
                  type="text"
                  required
                  value={currentCert.name || ''}
                  onChange={(e) => setCurrentCert({ ...currentCert, name: e.target.value })}
                  placeholder="e.g. AWS Certified Solutions Architect"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={currentCert.description || ''}
                  onChange={(e) => setCurrentCert({ ...currentCert, description: e.target.value })}
                  placeholder="Brief overview of the certification..."
                  className="input-field resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Target Exam Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="date"
                    value={currentCert.examDate || ''}
                    onChange={(e) => setCurrentCert({ ...currentCert, examDate: e.target.value })}
                    className="input-field pl-10 w-full"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-primary-600 text-white font-bold rounded-2xl hover:bg-primary-700 shadow-lg shadow-primary-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      {isEditing ? 'Save Changes' : 'Create Certification'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
