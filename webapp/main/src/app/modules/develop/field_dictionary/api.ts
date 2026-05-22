import axios from 'axios';

const baseUrl = 'dev/api/field_dictionary';

export const get = id => {
  return axios.get(`${baseUrl}/${id}`);
};

export const update = data => {
  return axios.put(`${baseUrl}`, data);
};

export const remove = id => {
  return axios.delete(`${baseUrl}/${id}`);
};

export const getFieldsByTable = table => {
  return axios.get(`${baseUrl}/${table}/fields`);
};

export const saveAll = data => {
  return axios.put(`${baseUrl}/save/batch`, data);
};
