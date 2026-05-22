import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Department, { defaultConfig, tableConfig } from './department';
import DepartmentDetail from './department-detail';
import DepartmentUpdate from './department-update';
import DepartmentDeleteDialog from './department-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Department} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={DepartmentUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={DepartmentUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={DepartmentDetail} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={DepartmentDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
