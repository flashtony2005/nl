import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzaf, {tableConfig, defaultConfig} from './zzaf';
import ZzafDetailDialog from './zzaf-detail';
import ZzafUpdateDialog from './zzaf-update';
import ZzafDeleteDialog from './zzaf-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzaf} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzafUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzafUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzafDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzafDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
