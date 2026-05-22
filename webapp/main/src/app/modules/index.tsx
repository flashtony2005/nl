import React from 'react';
import { Switch } from 'react-router-dom';
import { PageNotFound, ErrorBoundaryRoute, PrivateRoute } from 'react-infosys';
import { AUTHORITIES } from 'app/config/constants';
import System from 'app/modules/system';
import Develop from 'app/modules/develop';
import zb from 'app/modules/zb';

const Routes = ({ match }) => {
  return (
    <div className="view-module-routes">
      <Switch>
        <PrivateRoute path={`${match.url}/zb`} component={zb} hasAnyAuthorities={Object.values(AUTHORITIES)} />
        <PrivateRoute path={`${match.url}/system`} component={System} hasAnyAuthorities={[AUTHORITIES.ADMIN, AUTHORITIES.SYSTEM]} />
        <PrivateRoute path={`${match.url}/develop`} component={Develop} hasAnyAuthorities={[AUTHORITIES.ADMIN]} />
        <ErrorBoundaryRoute component={PageNotFound} />
      </Switch>
    </div>
  );
};

export default Routes;
