import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Enterprise, { tableConfig, defaultConfig } from './enterprise';
import EnterpriseDetail from './enterprise-detail';
import EnterpriseUpdate from './enterprise-update';
import EnterpriseDeleteDialog from './enterprise-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Enterprise} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={EnterpriseUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={EnterpriseUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={EnterpriseDetail} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={EnterpriseDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
