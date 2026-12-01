import React from 'react';
import { useMutation, useQueryClient } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { Badge, CameraAlt, Upload } from '@mui/icons-material';
import { useForm } from 'react-hook-form';

const KYCLevel2 = ({ onNext }) => {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const watchedValues = watch();

  const submitMutation = useMutation(
    async (data) => {
      const response = await axiosPrivate.post('/kyc/submit/2', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Level 2 KYC submitted successfully! Your identity documents are now under review.');
        queryClient.invalidateQueries(['kyc-status']);
        setTimeout(() => {
          onNext();
        }, 2000);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error || 'Submission failed. Please check your documents and try again.';
        toast.error(errorMessage);
      }
    }
  );

  const onSubmit = (data) => {
    submitMutation.mutate(data);
  };

  const handleFileUpload = async (field) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const formData = new FormData();
          formData.append('file', file);
          
          const response = await axiosPrivate.post('/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
          
          if (response.data.url) {
            setValue(field, response.data.url);
            toast.success(`${field.replace(/([A-Z])/g, ' $1').toLowerCase()} uploaded successfully`);
          } else {
            toast.error('Upload failed - no URL returned');
          }
        } catch (error) {
          const errorMessage = error.response?.data?.error || error.message || 'Failed to upload file';
          toast.error(errorMessage);
        }
      }
    };
    input.click();
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
          <Badge className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">Level 2 - Identity Verification</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Upload your government-issued ID and selfie</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Document Type *
            </label>
            <select
              {...register('documentType', { required: 'Document type is required' })}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white"
            >
              <option value="">Select document type</option>
              <option value="passport">Passport</option>
              <option value="nationalId">National ID</option>
              <option value="drivingLicense">Driving License</option>
            </select>
            {errors.documentType && <p className="text-red-500 text-sm mt-1">{errors.documentType.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Document Number *
            </label>
            <input
              type="text"
              {...register('documentNumber', { required: 'Document number is required' })}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Enter your document number"
            />
            {errors.documentNumber && <p className="text-red-500 text-sm mt-1">{errors.documentNumber.message}</p>}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Document Images</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Front Side *
              </label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
                {watchedValues.frontImage ? (
                  <div className="text-green-600 dark:text-green-400">
                    <img src={watchedValues.frontImage} alt="Front ID" className="w-32 h-20 object-cover mx-auto mb-3 rounded-lg border" />
                    <p className="font-medium">Front image uploaded</p>
                    <button
                      type="button"
                      onClick={() => handleFileUpload('frontImage')}
                      className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm mt-2 transition-colors"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => handleFileUpload('frontImage')}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Upload Front Side
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Back Side *
              </label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
                {watchedValues.backImage ? (
                  <div className="text-green-600 dark:text-green-400">
                    <img src={watchedValues.backImage} alt="Back ID" className="w-32 h-20 object-cover mx-auto mb-3 rounded-lg border" />
                    <p className="font-medium">Back image uploaded</p>
                    <button
                      type="button"
                      onClick={() => handleFileUpload('backImage')}
                      className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm mt-2 transition-colors"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => handleFileUpload('backImage')}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Upload Back Side
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Selfie with Document *
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
              {watchedValues.selfieImage ? (
                <div className="text-green-600 dark:text-green-400">
                  <img src={watchedValues.selfieImage} alt="Selfie" className="w-32 h-32 object-cover mx-auto mb-3 rounded-lg border" />
                  <p className="font-medium">Selfie uploaded</p>
                  <button
                    type="button"
                    onClick={() => handleFileUpload('selfieImage')}
                    className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm mt-2 transition-colors"
                  >
                    Change Image
                  </button>
                </div>
              ) : (
                <div>
                  <CameraAlt className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => handleFileUpload('selfieImage')}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors mb-3"
                  >
                    Upload Selfie
                  </button>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Hold your document next to your face</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="submit"
            disabled={submitMutation.isLoading || !watchedValues.frontImage || !watchedValues.backImage || !watchedValues.selfieImage}
            className="w-full px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitMutation.isLoading ? 'Submitting...' : 'Submit Level 2 KYC'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default KYCLevel2;