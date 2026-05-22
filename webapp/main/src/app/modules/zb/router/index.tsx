import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Router, { tableConfig, defaultConfig } from './router';
import RouterDetailDialog from './router-detail';
import RouterUpdateDialog from './router-update';
import RouterDeleteDialog from './router-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Router} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={RouterUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={RouterUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={RouterDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={RouterDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
