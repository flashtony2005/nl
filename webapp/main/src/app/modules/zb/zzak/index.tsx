import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Zzak, { tableConfig, defaultConfig } from './zzak';
import ZzakDetailDialog from './zzak-detail';
import ZzakUpdateDialog from './zzak-update';
import ZzakDeleteDialog from './zzak-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzak} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzakUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzakUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzakDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzakDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
