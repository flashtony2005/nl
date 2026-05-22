import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzai, {tableConfig, defaultConfig} from './zzai';
import ZzaiDetailDialog from './zzai-detail';
import ZzaiUpdateDialog from './zzai-update';
import ZzaiDeleteDialog from './zzai-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzai} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzaiUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzaiUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzaiDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzaiDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
