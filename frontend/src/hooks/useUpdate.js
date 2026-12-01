import axios from "axios";

const useUpdate = () => {
  const updateData = async (url, data, token, extraHeaders = {}) => {
    const controller = new AbortController();
    try {
      const response = await axios.put(url, data, {
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...extraHeaders,
        },
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      const message = error?.response?.data?.error || error?.message || "Unknown error";
      throw new Error(message);
    }
  };

  return updateData;
};

export default useUpdate;
