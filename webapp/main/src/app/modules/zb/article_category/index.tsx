import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import ArticleCategory, { tableConfig, defaultConfig } from './article_category';
import ArticleCategoryDetailDialog from './article_category-detail';
import ArticleCategoryUpdateDialog from './article_category-update';
import ArticleCategoryDeleteDialog from './article_category-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={ArticleCategory} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ArticleCategoryUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ArticleCategoryUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ArticleCategoryDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ArticleCategoryDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
