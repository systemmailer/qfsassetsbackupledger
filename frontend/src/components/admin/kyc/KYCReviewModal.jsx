import React, { useState } from 'react';
import { useMutation } from 'react-query';
import useAxiosPrivate from '../../../hooks/useAxiosPrivate';
import { toast } from 'react-toastify';
import { Close, CheckCircle, Cancel, Person, Badge, Description } from '@mui/icons-material';

const KYCReviewModal = ({ kyc, onClose, onUpdate }) => {
  const axiosPrivate = useAxiosPrivate();
  const [notes, setNotes] = useState('');

  const reviewMutation = useMutation(
    async ({ status, notes }) => {
      const response = await axiosPrivate.put(`/kyc/review/${kyc._id}`, { status, notes });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('KYC reviewed successfully');
        onUpdate();
        onClose();
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Review failed');
      }
    }
  );

  const handleReview = (status) => {
    reviewMutation.mutate({ status, notes });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            KYC Review - Level {kyc.level}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Close className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* User Info */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">User Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Name:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                  {kyc.user?.firstname} {kyc.user?.lastname}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Email:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                  {kyc.user?.email}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Submitted:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-white">
                  {new Date(kyc.submittedAt).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Current Status:</span>
                <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${
                  kyc.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                  kyc.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                  'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                }`}>
                  {kyc.status.charAt(0).toUpperCase() + kyc.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Level 1 - Personal Info */}
          {kyc.personalInfo && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Person className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{kyc.personalInfo.firstName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{kyc.personalInfo.lastName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date of Birth</label>
                  <p className="mt-1 text-gray-900 dark:text-white">
                    {new Date(kyc.personalInfo.dateOfBirth).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{kyc.personalInfo.phoneNumber}</p>
                </div>
              </div>

              {kyc.personalInfo.address && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-gray-900 dark:text-white">
                      {kyc.personalInfo.address.street}<br/>
                      {kyc.personalInfo.address.city}, {kyc.personalInfo.address.state} {kyc.personalInfo.address.zipCode}<br/>
                      {kyc.personalInfo.address.country}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Level 2 - Identity Verification */}
          {kyc.identityVerification && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Identity Verification</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Document Type</label>
                  <p className="mt-1 text-gray-900 dark:text-white capitalize">{kyc.identityVerification.documentType}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Document Number</label>
                  <p className="mt-1 text-gray-900 dark:text-white">{kyc.identityVerification.documentNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {kyc.identityVerification.frontImage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Front Image</label>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img 
                        src={kyc.identityVerification.frontImage} 
                        alt="Front ID" 
                        className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => window.open(kyc.identityVerification.frontImage, '_blank')}
                      />
                    </div>
                  </div>
                )}
                {kyc.identityVerification.backImage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Back Image</label>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img 
                        src={kyc.identityVerification.backImage} 
                        alt="Back ID" 
                        className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => window.open(kyc.identityVerification.backImage, '_blank')}
                      />
                    </div>
                  </div>
                )}
                {kyc.identityVerification.selfieImage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Selfie</label>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img 
                        src={kyc.identityVerification.selfieImage} 
                        alt="Selfie" 
                        className="w-full h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => window.open(kyc.identityVerification.selfieImage, '_blank')}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Level 3 - Address Verification */}
          {kyc.addressVerification && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Description className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Address Verification</h3>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Document Type</label>
                <p className="mt-1 text-gray-900 dark:text-white capitalize">{kyc.addressVerification.documentType}</p>
              </div>

              {kyc.addressVerification.documentImage && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address Proof</label>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden max-w-md">
                    {kyc.addressVerification.documentImage.endsWith('.pdf') ? (
                      <div className="p-8 text-center">
                        <Description className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">PDF Document</p>
                        <a 
                          href={kyc.addressVerification.documentImage} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
                        >
                          View PDF
                        </a>
                      </div>
                    ) : (
                      <img 
                        src={kyc.addressVerification.documentImage} 
                        alt="Address Proof" 
                        className="w-full h-64 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => window.open(kyc.addressVerification.documentImage, '_blank')}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Admin Notes */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Admin Review Notes
            </label>
            <div className="relative">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                placeholder="Add detailed notes about your review decision. This will be visible to the user and help them understand any issues or requirements."
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-400 dark:text-gray-500">
                {notes.length}/500
              </div>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-400">
                <strong>Tip:</strong> Provide clear, constructive feedback. For rejections, explain what needs to be corrected. For approvals, you can leave this blank or add congratulatory notes.
              </p>
            </div>
          </div>

          {/* Previous Notes */}
          {kyc.adminNotes && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <h4 className="font-medium text-yellow-800 dark:text-yellow-300 mb-2">Previous Admin Notes:</h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-400">{kyc.adminNotes}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          
          {kyc.status === 'pending' && (
            <>
              <button
                onClick={() => handleReview('rejected')}
                disabled={reviewMutation.isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <Cancel className="w-4 h-4" />
                Reject
              </button>
              
              <button
                onClick={() => handleReview('approved')}
                disabled={reviewMutation.isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default KYCReviewModal;