import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Application, { tableConfig, defaultConfig } from './application';
import ApplicationDetail from './application-detail';
import ApplicationUpdate from './application-update';
import ApplicationDeleteDialog from './application-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Application} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ApplicationUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ApplicationUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ApplicationDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={ApplicationDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
