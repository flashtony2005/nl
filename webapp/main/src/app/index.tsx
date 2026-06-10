import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import {
  ErrorBoundary,
  DevTools,
  initStore,
  registerLocale,
  DictionaryConfig,
  WorkflowContext,
  ContextProvider,
  AuthConfig,
} from 'react-infosys';
import { ConfigProvider } from 'antd';
import dayjs from 'dayjs';
import numeral from 'numeral';
import enUS from 'antd/lib/locale/en_US';
import zhCN from 'antd/lib/locale/zh_CN';
import AppComponent from './app';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import 'numeral/locales';
import { loadIcons } from 'app/config/icon-loader';
import { BASE_PATH } from 'app/config/constants';
import 'moment/locale/zh-cn';

const devTools = process.env.NODE_ENV === 'development' ? <DevTools /> : null;

initStore();

loadIcons();

const local = 'zh-cn';

const App = () => {
  const [locale, setLocale] = useState<any>();

  const initLocale = async () => {
    await registerLocale(local, { baseURL: '' });
    dayjs.extend(localizedFormat);
    dayjs.locale(local);
    if (local === 'zh-cn') {
      setLocale(zhCN);
      numeral.locale('chs');
    } else {
      setLocale(enUS);
    }
  };

  useEffect(() => {
    initLocale();
    AuthConfig.setUrl(`${BASE_PATH}modules/login`);
    DictionaryConfig.setUrl('system/api/dictionary/get');
    WorkflowContext.setEndKeys(['flow_end', 'flow_terminate', 'flow_back', 'flow_auto']); //不需要选人的工作流
  }, []);

  return (
    <div>
      <ErrorBoundary>
        <ConfigProvider locale={locale}>
          {/* If this slows down the app in dev disable it and enable when required  */}
          {devTools}
          <AppComponent />
        </ConfigProvider>
      </ErrorBoundary>
    </div>
  );
};

const rootEl = document.getElementById('root');
ReactDOM.render(
  <ContextProvider>
    <App />
  </ContextProvider>,
  rootEl
);
