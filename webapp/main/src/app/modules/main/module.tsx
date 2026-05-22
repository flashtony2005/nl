import React, { useState, useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { Layout } from 'antd';
import { ErrorBoundary, useProfile, useAuth } from 'react-infosys';
import oauth2Config from 'app/config/oauth2-config';
import { Header as MHeader } from 'app/layout/header';
import { Footer as MFooter } from 'app/layout/footer';
import { Sider as MSider } from 'app/layout/sider';
import Breadcrumb from 'app/layout/breadcrumb';
import ModuleRoutes from 'app/modules';
const { Header, Content, Sider, Footer } = Layout;

const Module = (props: RouteComponentProps<any>) => {
  const { isAuthenticated, getSession } = useAuth();
  const { fetchProfile } = useProfile();

  useEffect(() => {
    getSession(oauth2Config.sessionUrl);
    fetchProfile('management/info');
  }, [getSession, fetchProfile]);

  useEffect(() => {
    if (isAuthenticated) {
      // console.log('')
    }
  }, [isAuthenticated]);

  return (
    <Layout>
      <Header className="header">
        <ErrorBoundary>
          <MHeader />
        </ErrorBoundary>
      </Header>
      <Layout>
        <Sider>
          <MSider />
        </Sider>
        <Layout style={{ padding: '0 24px 0 24px' }}>
          <Breadcrumb style={{ margin: '14px 0 5px 0' }} />
          <Content className="site-layout-background content-fullscreen">
            <ErrorBoundary>
              <ModuleRoutes match={props.match} />
            </ErrorBoundary>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default Module;
