import { useCallback } from 'react';
import axios from 'axios';
import { useHistory, useParams } from 'react-router-dom';
import { useApp, useQuery } from 'react-infosys';

const baseUrl = 'system/api/department';

export const get = id => {
  return axios.get(`${baseUrl}/${id}`);
};

export const update = data => {
  return axios.put(`${baseUrl}/save`, data);
};

export const remove = id => {
  return axios.delete(`${baseUrl}/${id}`);
};

export const department_type = [
  { id: 1, text: '常规' },
  { id: 9, text: '虚拟' },
];

export default function useDepartment() {
  const { loading } = useApp();
  const history = useHistory();
  const params = useParams<any>();
  const query = useQuery();

  return {
    get: useCallback((id = params.id) => get(id), [params.id]),
    update(data) {
      loading.start();
      return update(data).finally(loading.stop);
    },
    remove: (id = params.id) => remove(id),
    onDialogClose() {
      const from = query.get('from');
      history.push(from ? from : '/modules/system/department');
    },
    isNew: useCallback(() => !params.id, [params.id]),
  };
}
