import { createContext } from 'react';
import axios from 'axios';

export const Context = createContext(null);

export const ACTION_TYPES = {
  INIT: 'authority-permission/init',
  SELECT: 'authority-permission/select',
  SAVE_MENU: 'authority-permission/SaveMenu',
  SAVE_PERMISSION: 'authority-permission/SavePermission',
  MENU_DIALOG: 'authority-permission/MenuDialog',
  PERMISSION_DIALOG: 'authority-permission/PermissionDialog',
};

export const initialState = {
  authority: [] as any[],
  allMenu: [] as any[],
  allPermission: [] as any[],
  allSubsystem: [] as any[],
  selected: null as any,
  menu: [] as any[],
  permission: [] as any[],
  menuDialogVisible: false,
  permissionDialogVisible: false,
};

export type StateType = Readonly<typeof initialState>;

export const reducer = (state, { type, payload }): StateType => {
  switch (type) {
    case ACTION_TYPES.INIT:
      return {
        ...state,
        authority: payload.authority.data,
        allMenu: payload.allMenu.data,
        allPermission: payload.allPermission.data,
        allSubsystem: payload.allSubsystem.data,
      };
    case ACTION_TYPES.SELECT:
      return {
        ...state,
        selected: payload.name,
        menu: payload.menus,
        permission: payload.permissions,
      };
    case ACTION_TYPES.SAVE_MENU:
      return {
        ...state,
        menu: payload,
        menuDialogVisible: false,
      };
    case ACTION_TYPES.SAVE_PERMISSION:
      return {
        ...state,
        permission: payload,
        permissionDialogVisible: false,
      };
    case ACTION_TYPES.MENU_DIALOG:
      return {
        ...state,
        menuDialogVisible: payload,
      };
    case ACTION_TYPES.PERMISSION_DIALOG:
      return {
        ...state,
        permissionDialogVisible: payload,
      };
    default:
      return state;
  }
};

const baseUrl = 'system/api/authority-permission';

export const init = async dispatch => {
  const authority = await axios.get(`${baseUrl}/authorities`);
  const allMenu = await axios.get(`${baseUrl}/menus`);
  const allPermission = await axios.get(`${baseUrl}/permissions`);
  const allSubsystem = await axios.get(`system/api/subsystem/dictionary`);
  dispatch({
    type: ACTION_TYPES.INIT,
    payload: { authority, allMenu, allPermission, allSubsystem },
  });
};

export const select = (dispatch, payload) =>
  dispatch({
    type: ACTION_TYPES.SELECT,
    payload,
  });

export const saveMenu = async (dispatch, authorityName, list) => {
  const newMenu = await axios.post(`${baseUrl}/menus/${authorityName}`, list);
  dispatch({
    type: ACTION_TYPES.SAVE_MENU,
    payload: newMenu.data,
  });
  init(dispatch);
};

export const savePermission = async (dispatch, authorityName, list) => {
  const newMenu = await axios.post(`${baseUrl}/permissions/${authorityName}`, list);
  dispatch({
    type: ACTION_TYPES.SAVE_PERMISSION,
    payload: newMenu.data,
  });
  init(dispatch);
};

export const showMenuDialog = (dispatch, payload) =>
  dispatch({
    type: ACTION_TYPES.MENU_DIALOG,
    payload,
  });

export const showPermissionDialog = (dispatch, payload) =>
  dispatch({
    type: ACTION_TYPES.PERMISSION_DIALOG,
    payload,
  });
