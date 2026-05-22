import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Subsystem, { tableConfig, defaultConfig } from './subsystem';
import SubsystemDetail from './subsystem-detail';
import SubsystemUpdate from './subsystem-update';
import SubsystemDeleteDialog from './subsystem-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Subsystem} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={SubsystemUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={SubsystemUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={SubsystemDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={SubsystemDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
