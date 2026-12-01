import axios from "axios";
import useAxiosPrivate from "./useAxiosPrivate"

const useFetch = () => {
  const axiosPrivate = useAxiosPrivate();

  const fetchData = async (url, token, extraHeaders = {}) => {
    const controller = new AbortController();
    let data;
    try {
      const response = await axiosPrivate.get(url, {
        signal: controller.signal,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...extraHeaders,
        },
        withCredentials: true,
      });
      data = response.data;
    } catch (error) {
      return error;
    }
    controller.abort();
    return { data };
  };

  return fetchData;
};

export default useFetch;
