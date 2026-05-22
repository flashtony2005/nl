import * as React from 'react';
import { WorkflowImage as IWorkflowImage } from 'react-infosys';
import { BASE_PATH } from 'app/config/constants';

export const WorkflowImage = ({ workflowId }: { workflowId: string }) => {
  return workflowId ? (
    <div className="pl-5">
      <div id="bpmnModel" data-model-id={workflowId} data-model-type="runtime" className="d-inline-block"></div>
      <IWorkflowImage style={{ display: 'none' }} iframeUrl={`${BASE_PATH}flowable/display/displaymodel.html`} />
    </div>
  ) : null;
};

export default WorkflowImage;
