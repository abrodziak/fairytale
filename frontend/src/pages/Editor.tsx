import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Fairytale, FairytaleStatus } from '../types';
import { useToast } from '../context/ToastContext';
import ProgressBar from '../components/ProgressBar';
import Modal from '../components/Modal';

const Editor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [fairytale, setFairytale] = useState<Fairytale | null>(null);
  const [selectedPage, setSelectedPage] = useState<number>(0);
  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<'idle' | 'content' | 'images'>('idle');
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'regenerate' | 'approve' | 'history'>('regenerate');
  const { success, error, info } = useToast();

  const loadFairytale = useCallback(async () => {
    try {
      const response = await api.get(`/fairytales/${id}`);
      const data = response.data.data;
      setFairytale(data);
      if (data.content?.pages?.length > 0) {
        setSelectedPage(0);
        setCurrentPrompt(data.content.pages[0].imagePrompt || '');
      }
      return data;
    } catch (err) {
      error('Błąd', 'Nie udało się załadować bajki');
      return null;
    }
  }, [id, error]);

  const generateContent = async () => {
    setIsGenerating(true);
    setGenerationStep('content');
    setGenerationProgress(10);
    
    try {
      info('Generowanie', 'Tworzenie treści bajki...');
      setGenerationProgress(30);
      
      await api.post(`/fairytales/${id}/generate-content`);
      setGenerationProgress(50);
      
      success('Sukces', 'Treść bajki została wygenerowana!');
      
      // Now generate images
      setGenerationStep('images');
      info('Generowanie', 'Tworzenie ilustracji... To może potrwać kilka minut.');
      setGenerationProgress(60);
      
      await api.post(`/fairytales/${id}/generate-images`);
      setGenerationProgress(100);
      
      success('Sukces', 'Ilustracje zostały wygenerowane!');
      
      // Reload fairytale with generated content
      await loadFairytale();
    } catch (err: any) {
      error('Błąd', err.response?.data?.error || 'Nie udało się wygenerować treści');
    } finally {
      setIsGenerating(false);
      setGenerationStep('idle');
      setGenerationProgress(0);
    }
  };

  useEffect(() => {
    if (id) {
      loadFairytale().then((data) => {
        // Auto-generate content if fairytale is in DRAFT status
        if (data && data.status === FairytaleStatus.DRAFT && !data.content) {
          generateContent();
        }
      });
    }
  }, [id]);

  const handlePageSelect = (pageIndex: number) => {
    setSelectedPage(pageIndex);
    if (fairytale?.content?.pages?.[pageIndex]) {
      setCurrentPrompt(fairytale.content.pages[pageIndex].imagePrompt || '');
    }
  };

  const handleRegenerateImage = async () => {
    if (!fairytale || !currentPrompt.trim()) {
      error('Błąd', 'Wprowadź prompt dla ilustracji');
      return;
    }

    setIsLoading(true);
    try {
      await api.put(`/fairytales/${id}/images/${selectedPage + 1}`, {
        newPrompt: currentPrompt
      });

      success('Sukces', 'Ilustracja została wygenerowana ponownie');
      await loadFairytale(); // Reload to get updated image
    } catch (err) {
      error('Błąd', 'Nie udało się wygenerować ilustracji');
    } finally {
      setIsLoading(false);
      setShowModal(false);
    }
  };

  const handleApproveImage = () => {
    success('Zatwierdzone', 'Ilustracja została zatwierdzona');
    // In a real implementation, this would mark the image as approved
  };

  const handleUndo = () => {
    if (!fairytale?.content?.pages?.[selectedPage]?.imageHistory?.length) {
      info('Informacja', 'Brak wcześniejszych wersji do cofnięcia');
      return;
    }

    // In a real implementation, this would revert to the previous version
    success('Przywrócono', 'Przywrócono poprzednią wersję ilustracji');
  };

  const showHistory = () => {
    setModalType('history');
    setShowModal(true);
  };

  const currentPage = fairytale?.content?.pages?.[selectedPage];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-display font-bold">Edytor Ilustracji</h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-secondary"
          >
            Powrót do panelu
          </button>
        </div>

        {/* Generation Progress */}
        {isGenerating && (
          <div className="card mb-8">
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
              <h2 className="text-2xl font-semibold mb-4">
                {generationStep === 'content' ? 'Generowanie treści bajki...' : 'Generowanie ilustracji...'}
              </h2>
              <p className="text-gray-600 mb-6">
                {generationStep === 'content' 
                  ? 'AI tworzy spersonalizowaną historię dla Twojego dziecka. To zajmie około 15-30 sekund.'
                  : 'AI tworzy unikalne ilustracje. To może potrwać 2-3 minuty.'}
              </p>
              <div className="max-w-md mx-auto">
                <ProgressBar progress={generationProgress} showLabel={true} />
              </div>
              <div className="mt-6 text-sm text-gray-500">
                <p>🎨 Krok {generationStep === 'content' ? '1' : '2'} z 2</p>
              </div>
            </div>
          </div>
        )}

        {/* No content yet - manual trigger */}
        {fairytale && !fairytale.content && !isGenerating && (
          <div className="card mb-8">
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h2 className="text-2xl font-semibold mb-4">Bajka gotowa do wygenerowania</h2>
              <p className="text-gray-600 mb-6">
                Kliknij przycisk poniżej, aby AI wygenerowało treść i ilustracje dla bajki.
              </p>
              <button
                onClick={generateContent}
                className="btn-primary text-lg px-8 py-3"
              >
                🚀 Generuj bajkę
              </button>
            </div>
          </div>
        )}

        {fairytale && fairytale.content && !isGenerating && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Thumbnail Gallery */}
            <div className="lg:col-span-1">
              <h2 className="text-xl font-semibold mb-4">Strony bajki</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {fairytale.content?.pages?.map((page: any, index: number) => (
                  <div
                    key={index}
                    onClick={() => handlePageSelect(index)}
                    className={`cursor-pointer p-3 rounded-lg border-2 transition-all ${
                      selectedPage === index
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="aspect-square bg-gray-100 rounded mb-2 overflow-hidden">
                      {page.imageUrl ? (
                        <img
                          src={page.imageUrl}
                          alt={`Strona ${page.pageNumber}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium">Strona {page.pageNumber}</p>
                    <p className="text-xs text-gray-500 truncate">{page.text.substring(0, 30)}...</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Main Editor */}
            <div className="lg:col-span-3">
              <div className="card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold">
                    Strona {currentPage?.pageNumber} z {fairytale.content?.totalPages}
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={showHistory}
                      className="btn-secondary text-sm"
                      disabled={!currentPage?.imageHistory?.length}
                    >
                      Historia ({currentPage?.imageHistory?.length || 0})
                    </button>
                  </div>
                </div>

                {/* Image Preview */}
                <div className="mb-6">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden max-w-md mx-auto">
                    {currentPage?.imageUrl ? (
                      <img
                        src={currentPage.imageUrl}
                        alt={`Ilustracja strony ${currentPage.pageNumber}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <div className="text-center">
                          <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                          <p>Brak ilustracji</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Page Text */}
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Tekst strony:</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 leading-relaxed">{currentPage?.text}</p>
                  </div>
                </div>

                {/* Prompt Editor */}
                <div className="mb-6">
                  <label className="block text-lg font-medium mb-2">
                    Prompt dla ilustracji:
                  </label>
                  <textarea
                    value={currentPrompt}
                    onChange={(e) => setCurrentPrompt(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={4}
                    placeholder="Opisz jak powinna wyglądać ilustracja..."
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Prompt zostanie użyty do wygenerowania nowej ilustracji
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      setModalType('regenerate');
                      setShowModal(true);
                    }}
                    disabled={isLoading || !currentPrompt.trim()}
                    className="btn-primary flex items-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <ProgressBar progress={75} className="w-4 h-4" />
                        Generowanie...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Regeneruj ilustrację
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleApproveImage}
                    className="btn-success flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Zatwierdź
                  </button>

                  <button
                    onClick={handleUndo}
                    disabled={!currentPage?.imageHistory?.length}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    Cofnij
                  </button>
                </div>

                {/* Progress */}
                {isLoading && (
                  <div className="mt-6">
                    <ProgressBar progress={75} />
                    <p className="text-sm text-gray-600 mt-2 text-center">
                      Generowanie nowej ilustracji...
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={
            modalType === 'regenerate' ? 'Potwierdź regenerację' :
            modalType === 'history' ? 'Historia zmian' : 'Potwierdzenie'
          }
        >
          {modalType === 'regenerate' && (
            <div>
              <p className="mb-4">
                Czy na pewno chcesz wygenerować nową ilustrację dla strony {currentPage?.pageNumber}?
                Obecna ilustracja zostanie zastąpiona.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRegenerateImage}
                  className="btn-primary"
                >
                  Tak, regeneruj
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Anuluj
                </button>
              </div>
            </div>
          )}

          {modalType === 'history' && (
            <div>
              <p className="mb-4">Poprzednie wersje ilustracji:</p>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {currentPage?.imageHistory?.map((version: any, index: number) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                    <img
                      src={version.url}
                      alt={`Wersja ${index + 1}`}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Wersja {index + 1}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(version.timestamp).toLocaleDateString('pl-PL')}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {version.prompt.substring(0, 50)}...
                      </p>
                    </div>
                  </div>
                )) || <p className="text-gray-500">Brak historii zmian</p>}
              </div>
            </div>
          )}
        </Modal>

      </div>
    </div>
  );
};

export default Editor;
