import React from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute } from 'react-infosys';
import FieldDictionary from './field_dictionary';
import TableFieldsDialog from 'app/modules/develop/field_dictionary/table-fields';

const Routes = ({ match }) => {
  return (
    <>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={FieldDictionary} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/:table`} component={TableFieldsDialog} />
    </>
  );
};

export default Routes;
