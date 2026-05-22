import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzag, {tableConfig, defaultConfig} from './zzag';
import ZzagDetailDialog from './zzag-detail';
import ZzagUpdateDialog from './zzag-update';
import ZzagDeleteDialog from './zzag-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzag} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzagUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzagUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzagDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzagDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
