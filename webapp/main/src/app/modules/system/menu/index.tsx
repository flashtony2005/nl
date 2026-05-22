import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Menu, { tableConfig, defaultConfig } from './menu';
import MenuDetail from './menu-detail';
import MenuUpdate from './menu-update';
import MenuDeleteDialog from './menu-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Menu} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={MenuUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={MenuUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={MenuDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={MenuDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
