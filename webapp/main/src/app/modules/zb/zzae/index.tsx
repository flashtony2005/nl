import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzae, {tableConfig, defaultConfig} from './zzae';
import ZzaeDetailDialog from './zzae-detail';
import ZzaeUpdateDialog from './zzae-update';
import ZzaeDeleteDialog from './zzae-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzae} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzaeUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzaeUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzaeDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzaeDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
