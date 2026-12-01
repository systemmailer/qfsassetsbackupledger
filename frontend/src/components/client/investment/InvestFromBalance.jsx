import React, { useState, useEffect } from "react";
import usePost from "../../../hooks/usePost";
import useAuth from "../../../hooks/useAuth";
import baseURL from "../../../shared/baseURL";
import Modal from "@mui/material/Modal";
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import { useMutation } from "react-query";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import useFetch from "../../../hooks/useFetch";


const InvestFromBalance = ({ open, handleClose, planId }) => {
  const post = usePost();
  const { auth } = useAuth();
  const url = `${baseURL}investment/invest-from-balance`; // API Endpoint for invest from balance
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [planDetails, setPlanDetails] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes in seconds
  const [canSubmit, setCanSubmit] = useState(false);
  const fetch = useFetch();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: "all" });

  // Fetch investment plan details with caching
  useEffect(() => {
    if (!planId || !open) return;
    const fetchPlanDetails = async () => {
      try {
        const response = await fetch(`${baseURL}investmentplan/${planId}`);
        setPlanDetails(response.data);
      } catch (error) {
        toast.error('Failed to load investment plan details');
      }
    };
    fetchPlanDetails();
  }, [planId, open]);

  // Timer effect
  useEffect(() => {
    if (!open) {
      setTimeRemaining(300);
      setCanSubmit(false);
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Close modal when timer reaches 0 (5 minutes elapsed)
          handleClose();
          toast.error('Investment session expired. Please start again.');
          clearInterval(timer);
          return 0;
        }
        if (prev <= 180 && !canSubmit) {
          // Allow submission when 2 minutes remaining (180 seconds)
          setCanSubmit(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, canSubmit, handleClose]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Ensure validation only applies when minAmount and maxAmount exist
  const makeInvestmentFromBalance = async (data) => {
    setIsLoading(true);
    if (!auth?.accessToken) {
      navigate("/login");
      return;
    }

    const formData = {
      amount: data.amount,
      user: auth?.user?._id,
      investmentPlan: planId,
    };

    try {
      await post(url, formData, auth?.accessToken);
      toast.success("Investment successfully made from balance!");
      setTimeout(() => {
        handleClose();
        navigate("/user");
      }, 3000);
    } catch (err) {
      setIsLoading(false);
      toast.error(err.response?.data?.error || err.message);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} aria-labelledby="modal-title" className="flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md overflow-hidden">
        <ToastContainer />
        
        {/* Header */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full">
              <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Invest from Balance</h3>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Timer Notice */}
          <div className={`p-4 border rounded-xl ${
            !canSubmit 
              ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800'
              : 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
          }`}>
            <div className='flex items-center gap-3'>
              <div className={`p-2 rounded-full ${
                !canSubmit 
                  ? 'bg-amber-100 dark:bg-amber-800'
                  : 'bg-green-100 dark:bg-green-800'
              }`}>
                <svg className={`w-5 h-5 ${
                  !canSubmit 
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-green-600 dark:text-green-400'
                }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={!canSubmit ? "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" : "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"} />
                </svg>
              </div>
              <div>
                <h4 className={`font-semibold ${
                  !canSubmit 
                    ? 'text-amber-900 dark:text-amber-100'
                    : 'text-green-900 dark:text-green-100'
                }`}>
                  {!canSubmit ? 'Please Wait' : 'Ready to Invest'}
                </h4>
                <p className={`text-sm ${
                  !canSubmit 
                    ? 'text-amber-800 dark:text-amber-200'
                    : 'text-green-800 dark:text-green-200'
                }`}>
                  {!canSubmit 
                    ? `You can complete your investment in ${formatTime(timeRemaining)}. This ensures secure transaction processing.`
                    : `You can now complete your investment. Session expires in ${formatTime(timeRemaining)}.`
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Available investment balance */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl text-sm">
            <span className="text-violet-700 dark:text-violet-300 font-medium">Investment Account Balance</span>
            <span className="font-bold text-violet-900 dark:text-violet-100">${(auth?.user?.investmentBalance || 0).toFixed(2)}</span>
          </div>

          {/* Plan Details */}
          {planDetails && (
            <div className='p-4 border border-gray-200 bg-gray-50 dark:bg-gray-700/50 rounded-xl dark:border-gray-600'>
              <h4 className='mb-3 font-semibold text-gray-800 dark:text-white'>Investment Plan Details</h4>
              <div className='space-y-2 text-sm'>
                <div className='flex justify-between'>
                  <span className='text-gray-600 dark:text-gray-400'>Plan:</span>
                  <span className='font-medium text-gray-800 dark:text-white'>{planDetails.name}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-600 dark:text-gray-400'>ROI:</span>
                  <span className='font-medium text-green-600 dark:text-green-400'>{planDetails.interest}%</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-600 dark:text-gray-400'>Duration:</span>
                  <span className='font-medium text-gray-800 dark:text-white'>{planDetails.duration} days</span>
                </div>
                {planDetails.minAmount && planDetails.maxAmount && (
                  <div className='flex justify-between'>
                    <span className='text-gray-600 dark:text-gray-400'>Limits:</span>
                    <span className='font-medium text-gray-800 dark:text-white'>
                      ${planDetails.minAmount.toLocaleString()} - ${planDetails.maxAmount.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(makeInvestmentFromBalance)} method="post" className="space-y-6">
            <div>
              <label htmlFor="amount" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                Investment Amount
              </label>
              <input
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                id="amount"
                type="number"
                step="0.01"
                placeholder="Enter investment amount"
                {...register("amount", {
                  required: "Amount is required",
                  min: planDetails?.minAmount
                    ? { value: planDetails.minAmount, message: `Minimum amount is ${planDetails.minAmount}` }
                    : undefined,
                  max: planDetails?.maxAmount
                    ? { value: planDetails.maxAmount, message: `Maximum amount is ${planDetails.maxAmount}` }
                    : undefined,
                })}
              />
              {errors.amount && (
                <p className="text-red-500 text-sm mt-1">{errors.amount.message}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-medium transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !canSubmit}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <CircularProgress size={16} style={{ color: "white" }} />
                    Processing...
                  </>
                ) : !canSubmit ? (
                  `Wait ${formatTime(timeRemaining)}`
                ) : (
                  'Confirm Investment'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default InvestFromBalance;
