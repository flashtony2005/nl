import React from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, PageNotFound } from 'react-infosys';
import docs from './docs/docs';
import fieldDictionary from './field_dictionary';
import gencode from './gencode';
import workflow from './workflow';

const DefaultPage = () => {
  return <h1>系统开发</h1>;
};

const Routes = ({ match }) => (
  <div>
    <Switch>
      <ErrorBoundaryRoute path={`${match.url}/docs`} component={docs} />
      <ErrorBoundaryRoute path={`${match.url}/field-dictionary`} component={fieldDictionary} />
      <ErrorBoundaryRoute path={`${match.url}/gencode`} component={gencode} />
      <ErrorBoundaryRoute path={`${match.url}/workflow`} component={workflow} />
      <ErrorBoundaryRoute path={match.url} exact component={DefaultPage} />
      <ErrorBoundaryRoute component={PageNotFound} />
    </Switch>
  </div>
);

export default Routes;
