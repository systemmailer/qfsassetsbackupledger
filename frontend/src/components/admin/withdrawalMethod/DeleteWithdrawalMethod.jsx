
import useDelete from "../../../hooks/useDelete";
import useAuth from "../../../hooks/useAuth";
import { useQueryClient } from "react-query";
import { toast } from "react-toastify";
import { Modal } from "@mui/material";
import { CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import VaultKeyPrompt from '../subcomponents/VaultKeyPrompt';

const DeleteWithdrawalMethod = ({ open, handleClose, methodId, url }) => {
  const { auth } = useAuth();
  const deleteData = useDelete();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);

  const deleteWithdrawalMethod = async (vaultKey) => {
    setIsLoading(true);
    if (!auth || !auth.accessToken) {
      toast.error("You are not authorized to perform this action");
      navigate("/login");
      return;
    }
    try {
      const response = await deleteData(`${url}/${methodId}`, auth.accessToken, { 'x-vault-key': vaultKey });
      if (response.status === 200) {
        toast.success("Withdrawal Method deleted successfully");
        queryClient.invalidateQueries("withdrawalMethods");
        setTimeout(() => { handleClose(); navigate("/admin/withdrawalmethods"); }, 1000);
      } else {
        toast.error("Failed to delete withdrawal method");
      }
    } catch {
      toast.error("Failed to delete withdrawal method");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Modal open={open} onClose={handleClose}>
        <div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-4 w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete Withdrawal Method</h3>
              <p className="text-gray-700 mb-6">Are you sure you want to delete this withdrawal method? This action cannot be undone.</p>
              <div className="flex justify-center gap-4">
                <button className="bg-red-600 px-4 py-2 rounded-lg text-white" onClick={() => setVaultOpen(true)}>
                  {isLoading ? <CircularProgress size={20} style={{ color: 'white' }} /> : 'Delete'}
                </button>
                <button className="bg-gray-300 px-4 py-2 rounded-lg text-gray-800" onClick={handleClose}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <VaultKeyPrompt
        open={vaultOpen}
        onConfirm={(key) => { setVaultOpen(false); deleteWithdrawalMethod(key); }}
        onCancel={() => setVaultOpen(false)}
      />
    </>
  );
};

export default DeleteWithdrawalMethod;
