import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzah, {tableConfig, defaultConfig} from './zzah';
import ZzahDetailDialog from './zzah-detail';
import ZzahUpdateDialog from './zzah-update';
import ZzahDeleteDialog from './zzah-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzah} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzahUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzahUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzahDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzahDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
