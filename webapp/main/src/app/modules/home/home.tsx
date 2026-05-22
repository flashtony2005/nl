import React, { useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { notification, message } from 'antd';
import { useApp, useAuth, useQuery } from 'react-infosys';
import { v4 as uuidv4 } from 'uuid';

import './home.scss';
import oauth2Config from 'app/config/oauth2-config';

export const Home = () => {
  const { authentication, oauth2AuthorizationCodeLogin, getSession, logout } = useAuth();
  const { account, isAuthenticated } = authentication;
  const history = useHistory();
  const { loading } = useApp();
  const query = useQuery();

  const { tokenUrl, authorizeUrl, clientId, sessionUrl, redirectUri, scope, axiosConfig } = oauth2Config;

  useEffect(() => {
    loading.start();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      getSession(sessionUrl)
        .then(() => {
          loading.stop();
          notification['success']({ message: `欢迎您, ${account.username}` });
          history.push('/main');
        })
        .catch(() => logout());
    } else {
      const code = query.get('code');
      if (code) {
        handleLogin({ code });
      } else {
        document.location.replace(loginUrl());
      }
    }
  }, [isAuthenticated, history, account.username]);

  const handleLogin = async ({ code, remember = false }) => {
    // loading.start();
    try {
      await oauth2AuthorizationCodeLogin(tokenUrl, code, redirectUri, remember, axiosConfig);
      await getSession(sessionUrl);
    } catch (e) {
      if (e.response && e.response.data.error_description) message.error(e.response.data.error_description);
      // else message.error('登录错误');
    } finally {
      // loading.stop();
    }
  };

  const loginUrl = () => {
    return `${authorizeUrl}?response_type=code&client_id=${clientId}&state=${uuidv4()}&scope=${scope}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}`;
  };

  return <div className="page-home">{/*<a href={loginUrl()}>系统登录</a>*/}</div>;
};

export default Home;
