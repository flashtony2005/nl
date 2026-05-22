import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Marker, { tableConfig, defaultConfig } from './marker';
import MarkerDetailDialog from './marker-detail';
import MarkerUpdateDialog from './marker-update';
import MarkerDeleteDialog from './marker-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Marker} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={MarkerUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={MarkerUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={MarkerDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={MarkerDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
