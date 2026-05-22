import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzab, {tableConfig, defaultConfig} from './zzab';
import ZzabDetailDialog from './zzab-detail';
import ZzabUpdateDialog from './zzab-update';
import ZzabDeleteDialog from './zzab-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzab} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzabUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzabUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzabDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzabDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
