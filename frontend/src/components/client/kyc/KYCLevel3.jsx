import React from 'react';
import { useMutation, useQueryClient } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { Description, Upload } from '@mui/icons-material';
import { useForm } from 'react-hook-form';

const KYCLevel3 = ({ onNext }) => {
  const axiosPrivate = useAxiosPrivate();
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm();
  const watchedValues = watch();

  const submitMutation = useMutation(
    async (data) => {
      const response = await axiosPrivate.post('/kyc/submit/3', data);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('Level 3 KYC submitted successfully! Your address verification is complete and under review.');
        queryClient.invalidateQueries(['kyc-status']);
        setTimeout(() => {
          onNext();
        }, 2000);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.error || 'Submission failed. Please check your address proof document and try again.';
        toast.error(errorMessage);
      }
    }
  );

  const onSubmit = (data) => {
    submitMutation.mutate(data);
  };

  const handleFileUpload = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,application/pdf';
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
            setValue('documentImage', response.data.url);
            toast.success('Address proof uploaded successfully');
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
          <Description className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">Level 3 - Address Verification</h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Upload proof of address document</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Document Type *
          </label>
          <select
            {...register('documentType', { required: 'Document type is required' })}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white"
          >
            <option value="">Select document type</option>
            <option value="utilityBill">Utility Bill</option>
            <option value="bankStatement">Bank Statement</option>
            <option value="governmentLetter">Government Letter</option>
          </select>
          {errors.documentType && <p className="text-red-500 text-sm mt-1">{errors.documentType.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Address Proof Document *
          </label>
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-10 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
            {watchedValues.documentImage ? (
              <div className="text-green-600 dark:text-green-400">
                {watchedValues.documentImage.endsWith('.pdf') ? (
                  <div>
                    <Description className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-bold">PDF Document uploaded</p>
                    <a href={watchedValues.documentImage} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline text-sm mt-2 block">
                      View Document
                    </a>
                  </div>
                ) : (
                  <div>
                    <img src={watchedValues.documentImage} alt="Address Proof" className="w-48 h-32 object-cover mx-auto mb-4 rounded-lg border" />
                    <p className="text-xl font-bold">Document uploaded successfully</p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleFileUpload}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors mt-4"
                >
                  Change Document
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-16 h-16 mx-auto mb-6 text-gray-400" />
                <button
                  type="button"
                  onClick={handleFileUpload}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl mb-6"
                >
                  Upload Address Proof
                </button>
                <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <p className="font-semibold mb-2">Accepted documents:</p>
                  <ul className="text-left space-y-1">
                    <li>• Utility bill (electricity, water, gas) - not older than 3 months</li>
                    <li>• Bank statement - not older than 3 months</li>
                    <li>• Government issued letter with your address</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
          <h3 className="font-bold text-yellow-800 dark:text-yellow-300 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            Important Requirements
          </h3>
          <ul className="text-sm text-yellow-700 dark:text-yellow-400 space-y-2">
            <li>• Document must clearly show your full name and address</li>
            <li>• Address must match the one provided in Level 1</li>
            <li>• Document must be recent (within 3 months)</li>
            <li>• Image must be clear and readable</li>
          </ul>
        </div>

        <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="submit"
            disabled={submitMutation.isLoading || !watchedValues.documentImage}
            className="w-full px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mb-6"
          >
            {submitMutation.isLoading ? 'Submitting...' : 'Submit Level 3 KYC'}
          </button>

          <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800">
            <h3 className="font-bold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              After Approval
            </h3>
            <p className="text-green-700 dark:text-green-400">
              Once Level 3 is approved, you'll have full access to all platform features including withdrawals and premium trading signals.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default KYCLevel3;