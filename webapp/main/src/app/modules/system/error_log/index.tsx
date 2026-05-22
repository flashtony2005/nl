import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import ErrorLog, { tableConfig, defaultConfig } from './error_log';
import ErrorLogDetailDialog from './error_log-detail';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={ErrorLog} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ErrorLogDetailDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
