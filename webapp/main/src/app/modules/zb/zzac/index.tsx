import React, {useReducer} from 'react';
import { Switch } from 'react-router-dom';
import {ErrorBoundaryRoute, tableReducer} from 'react-infosys';
import Zzac, {tableConfig, defaultConfig} from './zzac';
import ZzacDetailDialog from './zzac-detail';
import ZzacUpdateDialog from './zzac-update';
import ZzacDeleteDialog from './zzac-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Zzac} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ZzacUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ZzacUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ZzacDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ZzacDeleteDialog} />
    </tableConfig.Provider>
  )
};

export default Routes;
