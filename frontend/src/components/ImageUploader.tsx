import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
  onImagesSelected: (files: File[]) => void;
  currentImages?: string[];
  onRemoveImage?: (index: number) => void;
  maxFiles?: number;
  accept?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImagesSelected,
  currentImages = [],
  onRemoveImage,
  maxFiles = 5,
  accept = 'image/*'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const remainingSlots = maxFiles - currentImages.length;
      const filesToAdd = filesArray.slice(0, remainingSlots);
      
      if (filesToAdd.length > 0) {
        onImagesSelected(filesToAdd);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      const imageFiles = filesArray.filter(file => file.type.startsWith('image/'));
      const remainingSlots = maxFiles - currentImages.length;
      const filesToAdd = imageFiles.slice(0, remainingSlots);
      
      if (filesToAdd.length > 0) {
        onImagesSelected(filesToAdd);
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const canAddMore = currentImages.length < maxFiles;

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {canAddMore && (
        <div
          onClick={handleClick}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400 bg-gray-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-col items-center">
            <svg
              className="w-12 h-12 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <p className="text-lg font-medium text-gray-700 mb-2">
              Kliknij lub przeciągnij zdjęcia tutaj
            </p>
            <p className="text-sm text-gray-500">
              Możesz dodać jeszcze {maxFiles - currentImages.length} zdjęć
            </p>
            <p className="text-xs text-gray-400 mt-2">
              PNG, JPG, JPEG do 10MB
            </p>
          </div>
        </div>
      )}

      {/* Image Preview Grid */}
      {currentImages.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {currentImages.map((imageUrl, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={imageUrl}
                  alt={`Zdjęcie ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              {onRemoveImage && (
                <button
                  onClick={() => onRemoveImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  aria-label="Usuń zdjęcie"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                {index + 1}/{currentImages.length}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info */}
      {currentImages.length >= maxFiles && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            ℹ️ Osiągnięto maksymalną liczbę zdjęć ({maxFiles}). Usuń zdjęcie, aby dodać nowe.
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
