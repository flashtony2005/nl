import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Reservation, { tableConfig, defaultConfig } from './reservation';
import ReservationDetailDialog from './reservation-detail';
import ReservationUpdateDialog from './reservation-update';
import ReservationDeleteDialog from './reservation-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Reservation} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ReservationUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ReservationUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ReservationDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ReservationDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
