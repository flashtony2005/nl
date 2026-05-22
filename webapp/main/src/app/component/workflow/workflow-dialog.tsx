import React from 'react';
import { WorkflowDialog as IWorkflowDialog, WorkflowDialogProps } from 'react-infosys';
import { WorkflowImage } from './workflow-image';

export const WorkflowDialog = ({ children, ...rest }: WorkflowDialogProps) => {
  return (
    <>
      <IWorkflowDialog workflowImage={<WorkflowImage workflowId={rest.workflowId} />} {...rest}>
        {children}
      </IWorkflowDialog>
    </>
  );
};

export default WorkflowDialog;
