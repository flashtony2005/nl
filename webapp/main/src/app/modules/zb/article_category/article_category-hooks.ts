import { useCallback } from 'react';
import axios from 'axios';
import { useHistory, useParams } from 'react-router-dom';
import { useApp, useQuery } from 'react-infosys';

export const baseUrl = 'zb/api/article_category';

export const get = id => {
  return axios.get(`${baseUrl}/${id}`);
};

export const update = data => {
  return axios.put(`${baseUrl}`, data);
};

export const remove = id => {
  return axios.delete(`${baseUrl}/${id}`);
};

export const getOrderNumber = () => {
  return axios.get(`${baseUrl}/getOrderNumber`);
};

export default function useArticleCategory() {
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
      history.push(from ? from : '/modules/zb/article_category');
    },
    isNew: useCallback(() => !params.id, [params.id]),
    getOrderNumber,
  };
}
