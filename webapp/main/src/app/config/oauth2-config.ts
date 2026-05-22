import { AxiosRequestConfig } from 'axios';

const tokenUrl = '/oauth2/token';
const authorizeUrl = '/oauth2/authorize';
const sessionUrl = 'system/api/account';
const clientId = 'browser';
const scope = 'ui';
const redirectUri = process.env.SSO_PAGE;

const axiosConfig: AxiosRequestConfig = {
  headers: {
    Authorization: 'Basic YnJvd3Nlcjpicm93c2Vy',
  },
};

export default {
  tokenUrl,
  authorizeUrl,
  sessionUrl,
  clientId,
  scope,
  redirectUri,
  axiosConfig,
};
