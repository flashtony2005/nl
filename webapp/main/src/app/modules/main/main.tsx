import React, { useEffect } from 'react';
import { Layout, Row, Col, Input } from 'antd';
import { ErrorBoundary, useProfile, useAuth } from 'react-infosys';
import oauth2Config from 'app/config/oauth2-config';
import { Header as MHeader } from 'app/layout/header';
import { Footer as MFooter } from 'app/layout/footer';
import Tasks from './tasks/tasks';
import MyChart from './charts/my-chart';
import './main.scss';
import { AUTHORITIES } from 'app/config/constants';
const { Header, Content, Sider, Footer } = Layout;

import img20 from '/assets/index/20.png';
import img21 from '/assets/index/21.png';
import img22 from '/assets/index/22.png';
import { useNavigate } from 'app/layout/useNavigate';

const MainPage = () => {
  const { account, isAuthenticated, getSession } = useAuth();
  const { fetchProfile } = useProfile();
  const navigate = useNavigate();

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
      <Header>
        <ErrorBoundary>
          <MHeader />
        </ErrorBoundary>
      </Header>
      <Content className="site-layout-background content-fullscreen">
        <div className="page-main">
          <Row gutter={20}>
            <Col span={14}>
              <div className="main-border div-1">
                <h5 className="title-01">待办事项</h5>
                <div className="mt-3">
                  <Tasks />
                </div>
              </div>
            </Col>
            <Col span={10}>
              <div className="main-border div-3">
                <h5 className="title-16">快捷查询</h5>
                <div>
                  <Input.Search placeholder="请输入查询内容" size="large" enterButton="搜索" className="btn-search" />
                </div>
              </div>
              <div className="main-border div-4"></div>
            </Col>
          </Row>
          <Row gutter={20}>
            <Col span={8}>
              <div className="main-border div-2">
                <h5 className="title-07"></h5>
                <div className="div-repair"></div>
              </div>
            </Col>
            <Col span={8}>
              <div className="main-border div-2">
                <h5 className="title-09"></h5>
                <div className="div-report"></div>
              </div>
            </Col>
            <Col span={8}>
              <div className="main-border div-2">
                <h5 className="title-15">统计分析</h5>
                <div className="mt-3">{/*<MyChart />*/}</div>
              </div>
            </Col>
          </Row>
        </div>
      </Content>
    </Layout>
  );
};

export const Main = ({ match }) => {
  return (
    <>
      <MainPage />
    </>
  );
};

export default Main;
