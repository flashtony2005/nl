import { createContext } from 'react';
import axios from 'axios';

export const Context = createContext(null);

export const ACTION_TYPES = {
  INIT: 'definitions/init',
  SELECT: 'definitions/select',
  SAVE_PERMISSION: 'definitions/savePermission',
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

export const savePermission = async (dispatch, permissions) => {
  const res = await axios.put(`${baseUrl}/workflow_permission/batch-save`, permissions);
  dispatch({
    type: ACTION_TYPES.SAVE_PERMISSION,
    payload: res.data,
  });
};
