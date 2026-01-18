import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Fairytale } from '../types';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const Preview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [fairytale, setFairytale] = useState<Fairytale | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'approve' | 'regenerate' | 'order'>('approve');
  const { success, error } = useToast();

  useEffect(() => {
    if (id) {
      loadFairytale();
    }
  }, [id]);

  const loadFairytale = async () => {
    try {
      const response = await api.get(`/fairytales/${id}`);
      setFairytale(response.data.data);
    } catch (err) {
      error('Błąd', 'Nie udało się załadować bajki');
    }
  };

  const handlePageChange = (direction: 'prev' | 'next') => {
    if (!fairytale?.content?.pages) return;

    if (direction === 'prev' && currentPage > 0) {
      setCurrentPage(currentPage - 1);
    } else if (direction === 'next' && currentPage < fairytale.content.pages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleEditText = () => {
    if (!fairytale?.content?.pages?.[currentPage]) return;

    setEditedText(fairytale.content.pages[currentPage].text);
    setIsEditing(true);
  };

  const handleSaveText = async () => {
    if (!fairytale || !editedText.trim()) return;

    try {
      // In a real implementation, this would update the text on the backend
      const updatedFairytale = { ...fairytale };
      if (updatedFairytale.content?.pages?.[currentPage]) {
        updatedFairytale.content.pages[currentPage].text = editedText;
        setFairytale(updatedFairytale);
      }

      setIsEditing(false);
      success('Zapisano', 'Tekst został zapisany');
    } catch (err) {
      error('Błąd', 'Nie udało się zapisać tekstu');
    }
  };

  const handleApprovePage = () => {
    success('Zatwierdzone', `Strona ${currentPage + 1} została zatwierdzona`);
    // In a real implementation, this would mark the page as approved
  };

  const handleRegeneratePage = async () => {
    try {
      await api.put(`/fairytales/${id}/images/${currentPage + 1}`, {
        newPrompt: fairytale?.content?.pages?.[currentPage]?.imagePrompt
      });

      success('Sukces', 'Ilustracja została wygenerowana ponownie');
      await loadFairytale();
    } catch (err) {
      error('Błąd', 'Nie udało się wygenerować ilustracji');
    }
    setShowModal(false);
  };

  const handleOrderBook = () => {
    navigate(`/checkout/${id}`);
  };

  const currentPageData = fairytale?.content?.pages?.[currentPage];
  const totalPages = fairytale?.content?.totalPages || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8">
      <div className="container-custom">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold text-gray-900">
              {fairytale?.content?.title || 'Podgląd Bajki'}
            </h1>
            <p className="text-gray-600 mt-2">
              Bajka dla {fairytale?.childInfo?.name} • {totalPages} stron
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(`/editor/${id}`)}
              className="btn-secondary"
            >
              Edytuj ilustracje
            </button>
            <button
              onClick={() => {
                setModalType('order');
                setShowModal(true);
              }}
              className="btn-primary"
            >
              Zamów książkę
            </button>
          </div>
        </div>

        {fairytale && currentPageData && (
          <div className="max-w-4xl mx-auto">
            {/* Book Layout */}
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Book Cover/Spine Effect */}
              <div className="h-4 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600"></div>

              {/* Page Content */}
              <div className="p-8 min-h-[600px] flex">
                {/* Left side - Image */}
                <div className="w-1/2 pr-6">
                  <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden shadow-lg">
                    {currentPageData.imageUrl ? (
                      <img
                        src={currentPageData.imageUrl}
                        alt={`Ilustracja strony ${currentPageData.pageNumber}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <div className="text-center">
                          <svg className="w-20 h-20 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                          </svg>
                          <p className="text-lg">Brak ilustracji</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Image Actions */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={handleApprovePage}
                      className="btn-success text-sm flex-1"
                    >
                      ✓ Zatwierdź
                    </button>
                    <button
                      onClick={() => {
                        setModalType('regenerate');
                        setShowModal(true);
                      }}
                      className="btn-secondary text-sm flex-1"
                    >
                      🔄 Regeneruj
                    </button>
                  </div>
                </div>

                {/* Right side - Text */}
                <div className="w-1/2 pl-6 flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Strona {currentPageData.pageNumber}
                    </h2>
                    <button
                      onClick={handleEditText}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      ✏️ Edytuj tekst
                    </button>
                  </div>

                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-4">
                        <textarea
                          value={editedText}
                          onChange={(e) => setEditedText(e.target.value)}
                          className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                          placeholder="Wprowadź tekst strony..."
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveText}
                            className="btn-primary text-sm"
                          >
                            Zapisz
                          </button>
                          <button
                            onClick={() => setIsEditing(false)}
                            className="btn-secondary text-sm"
                          >
                            Anuluj
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-lg h-64 overflow-y-auto">
                        <p className="text-gray-800 leading-relaxed text-lg">
                          {currentPageData.text}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Page number indicator */}
                  <div className="text-center text-gray-500 text-sm mt-4">
                    {currentPageData.pageNumber} / {totalPages}
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="bg-gray-50 px-8 py-4 flex justify-between items-center">
                <button
                  onClick={() => handlePageChange('prev')}
                  disabled={currentPage === 0}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Poprzednia strona
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i)}
                      className={`w-3 h-3 rounded-full transition-all ${
                        i === currentPage
                          ? 'bg-blue-600'
                          : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange('next')}
                  disabled={currentPage === totalPages - 1}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Następna strona →
                </button>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-4 bg-white px-6 py-3 rounded-full shadow-lg">
                <span className="text-sm text-gray-600">Postęp:</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-48">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentPage + 1) / totalPages) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {currentPage + 1} z {totalPages}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Modals */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={
            modalType === 'approve' ? 'Zatwierdź stronę' :
            modalType === 'regenerate' ? 'Regeneruj ilustrację' :
            'Zamów książkę'
          }
        >
          {modalType === 'regenerate' && (
            <div>
              <p className="mb-4">
                Czy na pewno chcesz wygenerować nową ilustrację dla strony {currentPage + 1}?
                Obecna ilustracja zostanie zastąpiona.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleRegeneratePage}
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

          {modalType === 'order' && (
            <div>
              <p className="mb-4">
                Czy chcesz przejść do zamówienia książki? Twoja bajka zostanie przygotowana do druku.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleOrderBook}
                  className="btn-primary"
                >
                  Przejdź do zamówienia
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
        </Modal>

      </div>
    </div>
  );
};

export default Preview;
