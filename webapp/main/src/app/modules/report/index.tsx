import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Layout } from 'antd';
import { ErrorBoundary } from 'react-infosys';
import { Header as MHeader } from 'app/layout/header';
import Report from './manage';
const { Header, Content } = Layout;

const Module = (props: RouteComponentProps<any>) => {
  return (
    <Layout>
      <Header className="header">
        <ErrorBoundary>
          <MHeader />
        </ErrorBoundary>
      </Header>
      <Content className="content-fullscreen">
        <ErrorBoundary>
          <Report />
        </ErrorBoundary>
      </Content>
    </Layout>
  );
};

export default Module;
