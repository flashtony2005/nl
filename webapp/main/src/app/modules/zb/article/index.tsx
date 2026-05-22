import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Article, { tableConfig, defaultConfig } from './article';
import ArticleDetailDialog from './article-detail';
import ArticleUpdateDialog from './article-update';
import ArticleDeleteDialog from './article-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Article} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ArticleUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ArticleUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ArticleDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ArticleDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
