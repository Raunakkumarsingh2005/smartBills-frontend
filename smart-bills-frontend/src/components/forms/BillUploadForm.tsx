import React, { useState, useEffect } from 'react';
import { XMarkIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import FileUpload from './FileUpload';
import BillMetadataForm from './BillMetadataForm';
import type { Category, BillUploadDto } from '../../types';
import { billService } from '../../services/billService';
import { categoryService } from '../../services/categoryService';

interface BillUploadFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  isModal?: boolean;
  categories?: Category[];
  isLoadingCategories?: boolean;
}

type UploadStep = 'file' | 'metadata' | 'uploading' | 'success' | 'error';

const BillUploadForm: React.FC<BillUploadFormProps> = ({
  onSuccess,
  onCancel,
  isModal = false,
  categories: propCategories,
  isLoadingCategories: propIsLoadingCategories
}) => {
  const [currentStep, setCurrentStep] = useState<UploadStep>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localCategories, setLocalCategories] = useState<Category[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [localIsLoadingCategories, setLocalIsLoadingCategories] = useState(false);
  const [uploadedBillTitle, setUploadedBillTitle] = useState<string>('');

  // Use prop categories if provided, otherwise use local state
  const categories = propCategories || localCategories;
  const isLoadingCategories = propIsLoadingCategories !== undefined ? propIsLoadingCategories : localIsLoadingCategories;

  // Load categories on component mount only if not provided as props
  useEffect(() => {
    if (!propCategories) {
      loadCategories();
    }
  }, [propCategories]);

  const loadCategories = async () => {
    setLocalIsLoadingCategories(true);
    try {
      const response = await categoryService.getAllCategories();
      if (response.success && response.data) {
        setLocalCategories(response.data);
      } else {
        setError('Failed to load categories');
      }
    } catch (err) {
      setError('Failed to load categories');
    } finally {
      setLocalIsLoadingCategories(false);
    }
  };

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    setFileError(null);
    setError(null);
    
    if (file) {
      setCurrentStep('metadata');
    } else {
      setCurrentStep('file');
    }
  };

  const handleMetadataSubmit = async (metadata: BillUploadDto) => {
    if (!selectedFile) {
      setError('No file selected');
      return;
    }

    setCurrentStep('uploading');
    setUploadProgress(0);
    setError(null);
    setUploadedBillTitle(metadata.title);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await billService.uploadBill(selectedFile, metadata);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success) {
        setTimeout(() => {
          setCurrentStep('success');
          if (onSuccess) {
            onSuccess();
          }
        }, 500);
      } else {
        setCurrentStep('error');
        setError(response.error || 'Upload failed');
      }
    } catch (err) {
      setCurrentStep('error');
      setError('Upload failed. Please try again.');
    }
  };

  const handleBackToFile = () => {
    setCurrentStep('file');
    setError(null);
  };

  const handleBackToMetadata = () => {
    setCurrentStep('metadata');
    setError(null);
    setUploadProgress(0);
  };

  const handleStartOver = () => {
    setCurrentStep('file');
    setSelectedFile(null);
    setError(null);
    setFileError(null);
    setUploadProgress(0);
    setUploadedBillTitle('');
  };

  const handleClose = () => {
    if (onCancel) {
      onCancel();
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'file', label: 'Select File', completed: selectedFile !== null },
      { key: 'metadata', label: 'Add Details', completed: currentStep === 'success' },
      { key: 'upload', label: 'Upload', completed: currentStep === 'success' }
    ];

    return (
      <div className="flex items-center justify-center space-x-4 mb-8">
        {steps.map((step, index) => (
          <React.Fragment key={step.key}>
            <div className="flex items-center">
              <div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${step.completed
                    ? 'bg-green-500 text-white'
                    : currentStep === step.key || (step.key === 'upload' && currentStep === 'uploading')
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                  }
                `}
              >
                {step.completed ? (
                  <CheckCircleIcon className="w-5 h-5" />
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`
                  ml-2 text-sm font-medium
                  ${step.completed || currentStep === step.key
                    ? 'text-gray-900'
                    : 'text-gray-500'
                  }
                `}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`
                  w-8 h-0.5
                  ${steps[index + 1].completed ? 'bg-green-500' : 'bg-gray-200'}
                `}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (currentStep) {
      case 'file':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload Your Bill
              </h3>
              <p className="text-sm text-gray-600">
                Select a file from your computer to get started
              </p>
            </div>
            
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              error={fileError || undefined}
            />
          </div>
        );

      case 'metadata':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Add Bill Details
              </h3>
              <p className="text-sm text-gray-600">
                Provide information about your bill
              </p>
            </div>

            {selectedFile && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <div className="flex items-center">
                  <div className="text-blue-500 mr-2">📄</div>
                  <div>
                    <p className="text-sm font-medium text-blue-900">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-blue-700">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={handleBackToFile}
                    className="ml-auto text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Change file
                  </button>
                </div>
              </div>
            )}

            <BillMetadataForm
              categories={categories}
              onSubmit={handleMetadataSubmit}
              isLoading={isLoadingCategories}
              disabled={isLoadingCategories}
            />
          </div>
        );

      case 'uploading':
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Uploading Your Bill
              </h3>
              <p className="text-sm text-gray-600">
                Please wait while we process your file...
              </p>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            
            <p className="text-sm text-gray-600">
              {uploadProgress}% complete
            </p>

            {selectedFile && (
              <div className="text-xs text-gray-500">
                Uploading: {selectedFile.name}
              </div>
            )}
          </div>
        );

      case 'success':
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-10 h-10 text-green-500" />
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload Successful!
              </h3>
              <p className="text-sm text-gray-600">
                Your bill "{uploadedBillTitle}" has been uploaded successfully.
              </p>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={handleStartOver}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Upload Another
              </button>
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
              <ExclamationTriangleIcon className="w-10 h-10 text-red-500" />
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload Failed
              </h3>
              <p className="text-sm text-red-600">
                {error || 'Something went wrong during the upload.'}
              </p>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={handleBackToMetadata}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Try Again
              </button>
              <button
                onClick={handleStartOver}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Start Over
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`${isModal ? 'max-w-2xl mx-auto' : 'w-full max-w-4xl mx-auto'} bg-white ${isModal ? 'rounded-lg shadow-lg' : ''} p-6`}>
      {isModal && (
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Upload Bill
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
      )}

      {renderStepIndicator()}
      
      {error && currentStep !== 'error' && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-400 mr-2 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {renderContent()}
    </div>
  );
};

export default BillUploadForm;