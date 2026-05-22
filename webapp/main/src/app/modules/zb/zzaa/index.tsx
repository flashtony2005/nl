import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzaa, {tableConfig, defaultConfig} from './zzaa';
import ZzaaDetailDialog from './zzaa-detail';
import ZzaaUpdateDialog from './zzaa-update';
import ZzaaDeleteDialog from './zzaa-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzaa} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzaaUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzaaUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzaaDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzaaDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
