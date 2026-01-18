import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fairytalesAPI } from '../services/api';
import { Fairytale, FairytaleStatus } from '../types';
import { PlusCircle, BookOpen, LogOut, Edit, Eye, Trash2, FileText } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [fairytales, setFairytales] = useState<Fairytale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFairytales();
  }, []);

  const loadFairytales = async () => {
    try {
      const response = await fairytalesAPI.getAll();
      setFairytales(response.data || []);
    } catch (error) {
      console.error('Error loading fairytales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Czy na pewno chcesz usunąć tę bajkę?')) return;
    
    try {
      await fairytalesAPI.delete(id);
      setFairytales(fairytales.filter(f => f._id !== id));
    } catch (error) {
      console.error('Error deleting fairytale:', error);
    }
  };

  const getStatusBadge = (status: FairytaleStatus) => {
    const statusConfig: Record<FairytaleStatus, { label: string; color: string }> = {
      [FairytaleStatus.DRAFT]: { label: 'Szkic', color: 'bg-gray-100 text-gray-800' },
      [FairytaleStatus.GENERATING_CONTENT]: { label: 'Generowanie treści...', color: 'bg-yellow-100 text-yellow-800' },
      [FairytaleStatus.GENERATING_IMAGES]: { label: 'Generowanie ilustracji...', color: 'bg-yellow-100 text-yellow-800' },
      [FairytaleStatus.READY_FOR_REVIEW]: { label: 'Do przeglądu', color: 'bg-blue-100 text-blue-800' },
      [FairytaleStatus.APPROVED]: { label: 'Zatwierdzona', color: 'bg-green-100 text-green-800' },
      [FairytaleStatus.PDF_GENERATED]: { label: 'PDF gotowy', color: 'bg-purple-100 text-purple-800' },
    };
    
    const config = statusConfig[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="container-custom py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 text-primary-600">
            <BookOpen className="w-6 h-6" />
            <span className="text-xl font-display font-bold">Fairytale Generator</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Witaj, {user?.firstName}!</span>
            <button onClick={logout} className="btn btn-outline flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Wyloguj
            </button>
          </div>
        </div>
      </nav>

      <div className="container-custom py-12">
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-4xl font-display font-bold">Moje Bajki</h1>
          <Link to="/create" className="btn btn-primary flex items-center gap-2">
            <PlusCircle className="w-5 h-5" />
            Stwórz Nową Bajkę
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Ładowanie bajek...</p>
          </div>
        ) : fairytales.length === 0 ? (
          <div className="card text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-4">Nie masz jeszcze żadnych bajek</p>
            <Link to="/create" className="btn btn-primary inline-flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              Stwórz pierwszą bajkę
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fairytales.map((fairytale) => (
              <div key={fairytale._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold">
                      {fairytale.content?.title || `Bajka dla ${fairytale.childInfo.name}`}
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Dla: {fairytale.childInfo.name}, {fairytale.childInfo.age} lat
                    </p>
                  </div>
                  {getStatusBadge(fairytale.status)}
                </div>
                
                <div className="text-sm text-gray-600 mb-4">
                  <p>Utworzono: {new Date(fairytale.createdAt).toLocaleDateString('pl-PL')}</p>
                  {fairytale.content && (
                    <p>Stron: {fairytale.content.totalPages}</p>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => navigate(`/editor/${fairytale._id}`)}
                    className="btn btn-secondary btn-sm flex items-center gap-1"
                  >
                    <Edit className="w-4 h-4" />
                    Edytuj
                  </button>
                  
                  {fairytale.content && (
                    <button
                      onClick={() => navigate(`/preview/${fairytale._id}`)}
                      className="btn btn-secondary btn-sm flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      Podgląd
                    </button>
                  )}
                  
                  {fairytale.pdfUrl && (
                    <button
                      onClick={() => window.open(`/api/fairytales/${fairytale._id}/download`, '_blank')}
                      className="btn btn-success btn-sm flex items-center gap-1"
                    >
                      <FileText className="w-4 h-4" />
                      PDF
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleDelete(fairytale._id)}
                    className="btn btn-danger btn-sm flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
