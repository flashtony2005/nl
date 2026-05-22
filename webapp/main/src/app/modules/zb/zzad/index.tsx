import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzad, {tableConfig, defaultConfig} from './zzad';
import ZzadDetailDialog from './zzad-detail';
import ZzadUpdateDialog from './zzad-update';
import ZzadDeleteDialog from './zzad-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzad} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzadUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzadUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzadDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzadDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
