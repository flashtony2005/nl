import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Authority, { tableConfig, defaultConfig } from './authority';
import AuthorityDetail from './authority-detail';
import AuthorityUpdate from './authority-update';
import AuthorityDeleteDialog from './authority-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Authority} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={AuthorityUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={AuthorityUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={AuthorityDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={AuthorityDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
