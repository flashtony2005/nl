import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Permission, { tableConfig, defaultConfig } from './permission';
import PermissionDetail from './permission-detail';
import PermissionUpdate from './permission-update';
import PermissionDeleteDialog from './permission-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Permission} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={PermissionUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={PermissionUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={PermissionDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={PermissionDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
