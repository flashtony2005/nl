import { createContext } from 'react';
import axios from 'axios';

export const Context = createContext(null);

export const ACTION_TYPES = {
  INIT: 'definitions/init',
  SELECT: 'definitions/select',
  SAVE: 'definitions/save',
  REMOVE: 'definitions/remove',
};

export const initialState = {
  definitions: [] as any[],
  selected: null as any,
};

export type StateType = Readonly<typeof initialState>;

export interface componenProps {
  state: StateType;
}

export const reducer = (state, { type, payload }): StateType => {
  switch (type) {
    case ACTION_TYPES.INIT:
      return {
        ...state,
        definitions: payload,
        selected: undefined,
      };
    case ACTION_TYPES.SELECT:
      return {
        ...state,
        selected: payload,
      };
    default:
      return state;
  }
};

const baseUrl = 'workflow/api';

export const init = async dispatch => {
  const definitions = await axios.get(`${baseUrl}/management/definitions`);
  dispatch({
    type: ACTION_TYPES.INIT,
    payload: definitions.data,
  });
};

export const select = (dispatch, payload) =>
  dispatch({
    type: ACTION_TYPES.SELECT,
    payload,
  });

export const save = async (dispatch, data) => {
  const res = await axios.put(`${baseUrl}/deployment/deploy`, data);
  dispatch({
    type: ACTION_TYPES.SAVE,
    payload: res.data,
  });
};

export const remove = async (dispatch, id) => {
  const res = await axios.delete(`${baseUrl}/deployment/${id}`);
  dispatch({
    type: ACTION_TYPES.REMOVE,
    payload: res.data,
  });
};
