import axios from "axios";

const useDelete = () => {
    
  const deleteData = async (url, token, extraHeaders = {}) => {
    const controller = new AbortController();
    let result;
    try {
      const response = await axios.delete(url, {
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...extraHeaders,
        },
        withCredentials: true,
      });
      result = response;
    } catch (error) {
      return { success: false, error: error.message || error };
    }
    return result;
  };

  return deleteData;
};

export default useDelete;
