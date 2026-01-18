import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StepWizard from '../components/StepWizard';
import ImageUploader from '../components/ImageUploader';
import { useToast } from '../context/ToastContext';
import { fairytalesAPI } from '../services/api';
import { AgeGroup } from '../types';

// Step 1: Child Information
const ChildInfoStep: React.FC<{
  data: any;
  onChange: (data: any) => void;
}> = ({ data, onChange }) => {
  const handleChange = (field: string, value: any) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Imię dziecka *
        </label>
        <input
          type="text"
          id="name"
          value={data.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="np. Zosia"
          required
        />
      </div>

      <div>
        <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
          Wiek dziecka *
        </label>
        <select
          id="age"
          value={data.age || ''}
          onChange={(e) => handleChange('age', parseInt(e.target.value))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        >
          <option value="">Wybierz wiek</option>
          {Array.from({ length: 12 }, (_, i) => i + 1).map(age => (
            <option key={age} value={age}>{age} lat</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ageGroup" className="block text-sm font-medium text-gray-700 mb-2">
          Grupa wiekowa (automatycznie ustawiona na podstawie wieku)
        </label>
        <input
          type="text"
          id="ageGroup"
          value={data.ageGroup ? `${data.ageGroup} (${data.age} lat)` : ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
          readOnly
        />
      </div>

      <div>
        <label htmlFor="interests" className="block text-sm font-medium text-gray-700 mb-2">
          Zainteresowania (opcjonalne)
        </label>
        <input
          type="text"
          id="interests"
          value={data.interests?.join(', ') || ''}
          onChange={(e) => handleChange('interests', e.target.value.split(', ').filter(i => i.trim()))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="np. jednorożce, przygody, muzyka"
        />
        <p className="text-xs text-gray-500 mt-1">Rozdziel przecinkami</p>
      </div>

      <div>
        <label htmlFor="favoriteAnimals" className="block text-sm font-medium text-gray-700 mb-2">
          Ulubione zwierzęta (opcjonalne)
        </label>
        <input
          type="text"
          id="favoriteAnimals"
          value={data.favoriteAnimals?.join(', ') || ''}
          onChange={(e) => handleChange('favoriteAnimals', e.target.value.split(', ').filter(a => a.trim()))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="np. kotek, królik, pies"
        />
        <p className="text-xs text-gray-500 mt-1">Rozdziel przecinkami</p>
      </div>

      <div>
        <label htmlFor="favoriteColors" className="block text-sm font-medium text-gray-700 mb-2">
          Ulubione kolory (opcjonalne)
        </label>
        <input
          type="text"
          id="favoriteColors"
          value={data.favoriteColors?.join(', ') || ''}
          onChange={(e) => handleChange('favoriteColors', e.target.value.split(', ').filter(c => c.trim()))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="np. różowy, niebieski, zielony"
        />
        <p className="text-xs text-gray-500 mt-1">Rozdziel przecinkami</p>
      </div>

      <div>
        <label htmlFor="favoriteCharacters" className="block text-sm font-medium text-gray-700 mb-2">
          Ulubione postacie (opcjonalne)
        </label>
        <input
          type="text"
          id="favoriteCharacters"
          value={data.favoriteCharacters?.join(', ') || ''}
          onChange={(e) => handleChange('favoriteCharacters', e.target.value.split(', ').filter(c => c.trim()))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="np. Elsa, Spider-Man, Peppa Pig"
        />
        <p className="text-xs text-gray-500 mt-1">Rozdziel przecinkami</p>
      </div>
    </div>
  );
};

// Step 2: Photo Upload
const PhotoUploadStep: React.FC<{
  data: any;
  onChange: (data: any) => void;
}> = ({ data, onChange }) => {
  const handleImagesSelected = (files: File[]) => {
    const newImages = [...(data.photos || []), ...files];
    onChange({ ...data, photos: newImages });
  };

  const handleRemoveImage = (index: number) => {
    const newImages = data.photos.filter((_: any, i: number) => i !== index);
    onChange({ ...data, photos: newImages });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Dodaj zdjęcia dziecka
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Dodaj od 2 do 5 zdjęć dziecka. Im więcej szczegółów na zdjęciach, tym lepsza będzie bajka!
        </p>

        <ImageUploader
          onImagesSelected={handleImagesSelected}
          currentImages={data.photos?.map((file: File) => URL.createObjectURL(file)) || []}
          onRemoveImage={handleRemoveImage}
          maxFiles={5}
        />

        {data.photos && data.photos.length > 0 && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-blue-800">
              ✅ Dodano {data.photos.length} zdjęcie{data.photos.length !== 1 ? 'ć' : ''}.
              {data.photos.length < 2 && ' Dodaj przynajmniej jeszcze jedno zdjęcie.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Step 3: Summary
const SummaryStep: React.FC<{
  data: any;
}> = ({ data }) => {
  const getAgeGroupDisplay = (age: number) => {
    if (age >= 1 && age <= 3) return '1-3 lata (Toddler)';
    if (age >= 4 && age <= 6) return '4-6 lat (Przedszkolak)';
    if (age >= 7 && age <= 9) return '7-9 lat (Wczesna szkoła)';
    if (age >= 10 && age <= 12) return '10-12 lat (Przednastolatek)';
    return 'Nieznany';
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Podsumowanie danych
        </h3>

        <div className="bg-gray-50 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Imię dziecka</label>
              <p className="text-sm text-gray-900">{data.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Wiek</label>
              <p className="text-sm text-gray-900">{data.age} lat ({getAgeGroupDisplay(data.age)})</p>
            </div>
          </div>

          {data.interests && data.interests.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Zainteresowania</label>
              <p className="text-sm text-gray-900">{data.interests.join(', ')}</p>
            </div>
          )}

          {data.favoriteAnimals && data.favoriteAnimals.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Ulubione zwierzęta</label>
              <p className="text-sm text-gray-900">{data.favoriteAnimals.join(', ')}</p>
            </div>
          )}

          {data.favoriteColors && data.favoriteColors.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Ulubione kolory</label>
              <p className="text-sm text-gray-900">{data.favoriteColors.join(', ')}</p>
            </div>
          )}

          {data.favoriteCharacters && data.favoriteCharacters.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Ulubione postacie</label>
              <p className="text-sm text-gray-900">{data.favoriteCharacters.join(', ')}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Liczba zdjęć</label>
            <p className="text-sm text-gray-900">{data.photos?.length || 0} zdjęcie{(data.photos?.length || 0) !== 1 ? 'ć' : ''}</p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Co się stanie dalej?</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• AI przeanalizuje zdjęcia i dane dziecka</li>
          <li>• Wygeneruje spersonalizowaną treść bajki (15-30 sekund)</li>
          <li>• Utworzy ilustracje dla każdej strony (2-3 minuty)</li>
          <li>• Przejdziesz do edycji i zatwierdzenia bajki</li>
        </ul>
      </div>
    </div>
  );
};

const CreateFairytale: React.FC = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  // Auto-set age group based on age
  React.useEffect(() => {
    if (formData.age) {
      let ageGroup: AgeGroup;
      if (formData.age >= 1 && formData.age <= 3) ageGroup = AgeGroup.TODDLER;
      else if (formData.age >= 4 && formData.age <= 6) ageGroup = AgeGroup.PRESCHOOL;
      else if (formData.age >= 7 && formData.age <= 9) ageGroup = AgeGroup.EARLY_SCHOOL;
      else ageGroup = AgeGroup.PRETEEN;

      setFormData((prev: any) => ({ ...prev, ageGroup }));
    }
  }, [formData.age]);

  const steps = [
    {
      id: 'child-info',
      title: 'Dane Dziecka',
      description: 'Podaj informacje o dziecku, aby bajka była spersonalizowana',
    },
    {
      id: 'photos',
      title: 'Zdjęcia',
      description: 'Dodaj zdjęcia dziecka (2-5 sztuk)',
    },
    {
      id: 'summary',
      title: 'Podsumowanie',
      description: 'Sprawdź dane i utwórz bajkę',
    }
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <ChildInfoStep data={formData} onChange={setFormData} />;
      case 1:
        return <PhotoUploadStep data={formData} onChange={setFormData} />;
      case 2:
        return <SummaryStep data={formData} />;
      default:
        return null;
    }
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0: // Child info
        return !!(formData.name && formData.age && formData.ageGroup);
      case 1: // Photos
        return !!(formData.photos && formData.photos.length >= 2);
      case 2: // Summary
        return true;
      default:
        return false;
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Create FormData for multipart upload
      const submitData = new FormData();
      
      // Backend expects childInfo as JSON object
      const childInfo = {
        name: formData.name,
        age: formData.age,
        ageGroup: formData.ageGroup,
        interests: formData.interests || [],
        favoriteAnimals: formData.favoriteAnimals || [],
        favoriteColors: formData.favoriteColors || [],
        favoriteCharacters: formData.favoriteCharacters || []
      };
      
      submitData.append('childInfo', JSON.stringify(childInfo));
      
      // Add photos
      if (formData.photos) {
        formData.photos.forEach((photo: File) => {
          submitData.append('photos', photo);
        });
      }

      const response = await fairytalesAPI.create(submitData);
      const fairytaleId = response.data._id || response.data.id;

      success('Bajka została utworzona!', 'Przechodzimy do generowania treści...');
      navigate(`/editor/${fairytaleId}`);
    } catch (err: any) {
      error('Błąd podczas tworzenia bajki', err.response?.data?.error || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display font-bold mb-4">Stwórz Nową Bajkę</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Wypełnij formularz, dodaj zdjęcia dziecka i pozwól AI stworzyć magiczną,
            spersonalizowaną bajkę, która zachwyci Twoje dziecko.
          </p>
        </div>

        <StepWizard
          steps={steps}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          onComplete={handleComplete}
          onCancel={handleCancel}
          canProceed={validateStep(currentStep)}
          isLoading={isLoading}
        >
          {renderStepContent()}
        </StepWizard>
      </div>
    </div>
  );
};

export default CreateFairytale;
