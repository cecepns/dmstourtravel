import { api } from "@/utils/api";

export const requestGet = async (url, params = {}) => {
  const response = await api.get(url, { params });
  return response.data;
};

export const requestPost = async (url, data, config = {}) => {
  const response = await api.post(url, data, config);
  return response.data;
};

export const requestPut = async (url, data, config = {}) => {
  const response = await api.put(url, data, config);
  return response.data;
};

export const requestDelete = async (url) => {
  const response = await api.delete(url);
  return response.data;
};
