import axios from 'axios';

const usePost = () => {
  const postData = async (url, data, token, extraHeaders = {}) => {
    const controller = new AbortController();
    try {
      const response = await axios.post(url, data, {
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...extraHeaders,
        },
      });
      return response;
    } catch (error) {
      throw error;
    }
  };

  return postData; // Return the function, not the result of calling the function
};

export default usePost;


{/*  */}