import React from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, PageNotFound } from 'react-infosys';
import user from './user';
import subsystem from './subsystem';
import menu from './menu';
import permission from './permission';
import authority from './authority';
import authority_permission from './authority-permission';
import dictionary from './dictionary';
import department from './department';
import enterprise from './enterprise';
import metrics from './management/metrics';
import health from './management/health';
import logs from './management/logs';
import configuration from './management/configuration';
import workflow from './workflow';
import application from './application';
import errorLog from './error_log';
import operationLog from './operation_log';

const DefaultPage = () => {
  return <h1>系统管理</h1>;
};
const Routes = ({ match }) => (
  <div>
    <Switch>
      <ErrorBoundaryRoute path={`${match.url}/user`} component={user} />
      <ErrorBoundaryRoute path={`${match.url}/subsystem`} component={subsystem} />
      <ErrorBoundaryRoute path={`${match.url}/menu`} component={menu} />
      <ErrorBoundaryRoute path={`${match.url}/permission`} component={permission} />
      <ErrorBoundaryRoute path={`${match.url}/authority`} component={authority} />
      <ErrorBoundaryRoute path={`${match.url}/authority-permission`} component={authority_permission} />
      <ErrorBoundaryRoute path={`${match.url}/dictionary`} component={dictionary} />
      <ErrorBoundaryRoute path={`${match.url}/metrics`} component={metrics} />
      <ErrorBoundaryRoute path={`${match.url}/health`} component={health} />
      <ErrorBoundaryRoute path={`${match.url}/logs`} component={logs} />
      <ErrorBoundaryRoute path={`${match.url}/configuration`} component={configuration} />
      <ErrorBoundaryRoute path={`${match.url}/department`} component={department} />
      <ErrorBoundaryRoute path={`${match.url}/enterprise`} component={enterprise} />
      <ErrorBoundaryRoute path={`${match.url}/workflow`} component={workflow} />
      <ErrorBoundaryRoute path={`${match.url}/application`} component={application} />
      <ErrorBoundaryRoute path={`${match.url}/error_log`} component={errorLog} />
      <ErrorBoundaryRoute path={`${match.url}/api/log`} component={operationLog} />
      <ErrorBoundaryRoute path={match.url} exact component={DefaultPage} />
      <ErrorBoundaryRoute component={PageNotFound} />
    </Switch>
  </div>
);

export default Routes;
