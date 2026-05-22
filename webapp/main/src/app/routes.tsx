import React from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute } from 'react-infosys';
import Home from 'app/modules/home/home';
import Main from 'app/modules/main/main';
import Module from 'app/modules/main/module';
import Report from 'app/modules/report';

const Routes = () => {
  return (
    <div className="view-routes">
      <Switch>
        <ErrorBoundaryRoute path="/main" component={Main} />
        <ErrorBoundaryRoute path="/modules/report" component={Report} />
        <ErrorBoundaryRoute path="/modules/login" component={Home} />
        <ErrorBoundaryRoute path="/modules" component={Module} />
        <ErrorBoundaryRoute path="/" component={Home} />
      </Switch>
    </div>
  );
};

export default Routes;
