import React from 'react';
import { Switch } from 'react-router-dom';
import { ErrorBoundaryRoute, PageNotFound } from 'react-infosys';
import channel from './channel';
import marker from './marker';
import router from './router';
import article from './article';
import article_category from './article_category';
import reservation from './reservation';
import zzaa from './zzaa';
import zzab from './zzab';
import zzac from './zzac';
import zzad from './zzad';
import zzae from './zzae';
import zzaf from './zzaf';
import zzag from './zzag';
import zzah from './zzah';
import zzai from './zzai';

const DefaultPage = () => {
  return <h1>真珠体育</h1>;
};
const Routes = ({ match }) => (
  <div>
    <Switch>
      <ErrorBoundaryRoute path={`${match.url}/channel`} component={channel} />
      <ErrorBoundaryRoute path={`${match.url}/marker`} component={marker} />
      <ErrorBoundaryRoute path={`${match.url}/router`} component={router} />
      <ErrorBoundaryRoute path={`${match.url}/article`} component={article} />
      <ErrorBoundaryRoute path={`${match.url}/article_category`} component={article_category} />
      <ErrorBoundaryRoute path={`${match.url}/reservation`} component={reservation} />
      <ErrorBoundaryRoute path={`${match.url}/zzaa`} component={zzaa} />
      <ErrorBoundaryRoute path={`${match.url}/zzab`} component={zzab} />
      <ErrorBoundaryRoute path={`${match.url}/zzac`} component={zzac} />
      <ErrorBoundaryRoute path={`${match.url}/zzad`} component={zzad} />
      <ErrorBoundaryRoute path={`${match.url}/zzae`} component={zzae} />
      <ErrorBoundaryRoute path={`${match.url}/zzaf`} component={zzaf} />
      <ErrorBoundaryRoute path={`${match.url}/zzag`} component={zzag} />
      <ErrorBoundaryRoute path={`${match.url}/zzah`} component={zzah} />
      <ErrorBoundaryRoute path={`${match.url}/zzai`} component={zzai} />
      <ErrorBoundaryRoute path={match.url} exact component={DefaultPage} />
      <ErrorBoundaryRoute component={PageNotFound} />
    </Switch>
  </div>
);

export default Routes;
