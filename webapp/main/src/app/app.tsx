import 'react-toastify/dist/ReactToastify.css';
import 'antd/dist/antd.less';
import './app.scss';

import React, { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { Spin } from 'antd';
import { ErrorBoundary, useAuth, AxioLoadingBar, useApp, AxiosAuthInterceptor, oauth2RefreshToken, getRefreshToken } from 'react-infosys';
import AppRoutes from 'app/routes';
import oauth2Config from 'app/config/oauth2-config';

const baseHref = document.querySelector('base').getAttribute('href').replace(/\/$/, '');

const refreshToken = async (config: any = {}) => {
  if (config && config.url === oauth2Config.tokenUrl) {
    return false;
  }
  const token = getRefreshToken();
  if (token) {
    return await oauth2RefreshToken(oauth2Config.tokenUrl, oauth2Config.clientId, oauth2Config.axiosConfig);
  }
  return false;
};

const refreshTokenConfig = {
  refresh: refreshToken,
  intervalSecond: 1200,
};

export const App = () => {
  const { isAuthenticated, getSession } = useAuth();
  const { app } = useApp();

  useEffect(() => {
    refreshToken().then(success => {
      if (success) {
        getSession(oauth2Config.sessionUrl);
      }
    });
  }, [getSession]);

  useEffect(() => {}, [isAuthenticated]);

  return (
    <Router basename={baseHref}>
      <AxiosAuthInterceptor refreshToken={refreshTokenConfig} />
      <AxioLoadingBar />
      <ToastContainer position={toast.POSITION.TOP_RIGHT} className="toastify-container" toastClassName="toastify-toast" />
      <ErrorBoundary>
        <Spin spinning={app.loading} style={{ zIndex: 9999 }}>
          <AppRoutes />
        </Spin>
      </ErrorBoundary>
    </Router>
  );
};

export default App;
