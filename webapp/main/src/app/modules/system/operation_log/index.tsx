import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import OperationLog, { tableConfig, defaultConfig } from './operation_log';
import OperationLogDetailDialog from './operation_log-detail';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={OperationLog} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={OperationLogDetailDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
