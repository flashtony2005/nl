import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';

import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Dictionary, { tableConfig, defaultConfig } from './dictionary';
import DictionaryDetail from './dictionary-detail';
import DictionaryUpdate from './dictionary-update';
import DictionaryDeleteDialog from './dictionary-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Dictionary} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={DictionaryUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={DictionaryUpdate} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={DictionaryDetail} />
      <ErrorBoundaryRoute path={`${match.url}/:id/delete`} component={DictionaryDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
