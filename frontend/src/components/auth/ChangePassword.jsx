import React, {useState} from "react";
import { useForm } from "react-hook-form";
import { useSearchParams, useNavigate } from "react-router-dom";
import useUpdate from "../../hooks/useUpdate";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import baseURL from "../../shared/baseURL";
import useAuth from "../../hooks/useAuth";
import { KeyboardBackspace, Visibility, VisibilityOff } from "@mui/icons-material";

const ChangePassword = () => {
  const update = useUpdate();
  const url = `${baseURL}user/changepswd`;
  const navigate = useNavigate(); // Hook for navigation
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();
  const id = auth?.user?._id
  // console.log(id)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    const formData = new FormData();
     formData.append("password", data.password);
    try {
      await update(`${url}/${id}`, formData, auth?.accessToken); // Send token with the request
      toast.success("Password changed successful! Redirecting...");
      reset();
      setTimeout(() => {
        switch (auth?.user?.type) {
          case "Admin":
            navigate("/auth/admin/login");
            break;
          case "Client":
            navigate("/auth/user/login");
            break;
          default:
            navigate("/");
            break;
        }
      }, 2000);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to changed password");
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  return (
    <div className="bg-gray-100 dark:bg-gray-950 pt-20 px-4 md:px-8">
      <div>
        <button onClick={() => navigate(-1)}>
          <KeyboardBackspace className="text-gray-900 dark:text-white" />
        </button>
      </div>
      <div className="flex min-h-screen items-center justify-center">
      <ToastContainer />
      <div className="w-full max-w-md bg-white dark:bg-gray-900 shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-center text-gray-800 dark:text-gray-300">Change Password</h2>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-4">Enter your new password below.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-300 dark:bg-gray-800 text-gray-800 dark:text-white relative"
              {...register("password", {
                required: "Password is required",
                // minLength: {
                //   value: 8,
                //   message: "Password must be at least 8 characters long",
                // },
                // pattern: {
                //   value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                //   message:
                //     "Must include at least one uppercase, one lowercase, one number, and one special character",
                // },
              })}
            />
            <button onClick={togglePasswordVisibility} type="button" className="absolute right-2 top-3">
              {
                showPassword ? 
                <span className="text-gray-800 dark:text-white"><Visibility /></span> :
                <span className="text-gray-800 dark:text-white"><VisibilityOff /></span>
              }
            </button>
            {errors.password && (
              <span className="text-red-500 text-sm">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-500 text-white py-3 rounded-md hover:bg-blue-600 transition disabled:bg-gray-400"
          >
            {isSubmitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
    </div>
  );
};

export default ChangePassword;
