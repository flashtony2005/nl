import { useCallback } from 'react';
import axios from 'axios';
import { useHistory, useParams } from 'react-router-dom';
import { useApp, useQuery } from 'react-infosys';
import { Modal, message } from 'antd';

const baseUrl = 'system/api/user';

export const get = id => {
  return axios.get(`${baseUrl}/${id}`);
};

export const update = data => {
  return axios.put(`${baseUrl}/save`, data);
};

export const remove = id => {
  return axios.delete(`${baseUrl}/${id}`);
};

export const randomPassword = () => {
  const a = [
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'J',
    'K',
    'L',
    'M',
    'N',
    'O',
    'P',
    'Q',
    'R',
    'S',
    'T',
    'U',
    'V',
    'W',
    'X',
    'Y',
    'Z',
  ];
  const b = [
    'a',
    'b',
    'c',
    'd',
    'e',
    'f',
    'g',
    'h',
    'i',
    'j',
    'k',
    'l',
    'm',
    'n',
    'o',
    'p',
    'q',
    'r',
    's',
    't',
    'u',
    'v',
    'w',
    'x',
    'y',
    'z',
  ];
  const c = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  const d = ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'];
  return randomCoding(a).slice(0, 2) + randomCoding(b).slice(0, 2) + randomCoding(c).slice(0, 2) + randomCoding(d).slice(0, 2);
};

export const randomCoding = o => {
  for (let j, x, i = o.length; i; j = (Math.random() * i).toFixed(0), x = o[--i], o[i] = o[j], o[j] = x);
  return o.join('');
};

export default function useUser() {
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
      history.push(from ? from : '/modules/system/user');
    },
    isNew: useCallback(() => !params.id, [params.id]),
  };
}
