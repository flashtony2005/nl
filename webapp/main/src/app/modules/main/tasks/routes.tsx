import { ErrorBoundaryRoute } from 'react-infosys';
/*import GzraDetail from 'app/modules/rental/repair/gzra-detail';
import GzraWorkflow from 'app/modules/rental/repair/gzra-workflow';
import GzrbDetail from 'app/modules/rental/repair-confirm/gzrb-detail';
import GzrbWorkflow from 'app/modules/rental/repair-confirm/gzrb-workflow';
import KhaaDetail from 'app/modules/check/check/khaa-detail';
import KhaaWorkflow from 'app/modules/check/check/khaa-workflow';*/
import React from 'react';

const Routes = ({ match }) => {
  return (
    <>
      {/*<ErrorBoundaryRoute exact path={`${match.url}/repair/:id/detail`} component={GzraDetail} />
      <ErrorBoundaryRoute exact path={`${match.url}/repair/:id/:workflowid/workflow`} component={GzraWorkflow} />
      <ErrorBoundaryRoute exact path={`${match.url}/repair_confirm/:id/detail`} component={GzrbDetail} />
      <ErrorBoundaryRoute exact path={`${match.url}/repair_confirm/:id/:workflowid/workflow`} component={GzrbWorkflow} />
      <ErrorBoundaryRoute exact path={`${match.url}/check/:id/detail`} component={KhaaDetail} />
      <ErrorBoundaryRoute exact path={`${match.url}/check/:id/:workflowid/workflow`} component={KhaaWorkflow} />*/}
    </>
  );
};

export default Routes;
