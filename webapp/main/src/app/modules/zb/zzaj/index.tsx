import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Zzaj, { tableConfig, defaultConfig } from './zzaj';
import ZzajDetailDialog from './zzaj-detail';
import ZzajUpdateDialog from './zzaj-update';
import ZzajDeleteDialog from './zzaj-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzaj} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzajUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzajUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzajDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzajDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
