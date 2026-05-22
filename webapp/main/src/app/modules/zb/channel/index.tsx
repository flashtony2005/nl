import React, { useReducer } from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, tableReducer } from 'react-infosys';
import Channel, { tableConfig, defaultConfig } from './channel';
import ChannelDetailDialog from './channel-detail';
import ChannelUpdateDialog from './channel-update';
import ChannelDeleteDialog from './channel-delete';

const Routes = ({ match }) => {
  const [state, dispatch] = useReducer(tableReducer, defaultConfig);
  return (
    <tableConfig.Provider value={[state, dispatch]}>
      <Switch>
        <ErrorBoundaryRoute path={match.url} component={Channel} />
      </Switch>
      <ErrorBoundaryRoute exact path={`${match.url}/new`} component={ChannelUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/edit`} component={ChannelUpdateDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/detail`} component={ChannelDetailDialog} />
      <ErrorBoundaryRoute exact path={`${match.url}/:id/delete`} component={ChannelDeleteDialog} />
    </tableConfig.Provider>
  );
};

export default Routes;
