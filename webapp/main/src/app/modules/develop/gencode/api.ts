import axios from 'axios';

export const getTemplate = template => {
  return axios.get(`dev/api/code/template?t=${template}`);
};

export const getTables = () => {
  return axios.get('dev/api/code/table');
};

export const getFields = table => {
  return axios.get(`dev/api/code/${table}/fields`);
};

export const genCode = data => {
  return axios.post('dev/api/code', data);
};
