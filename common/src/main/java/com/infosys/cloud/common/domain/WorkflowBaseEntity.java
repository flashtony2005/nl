package com.infosys.cloud.common.domain;

import com.infosys.app.file.web.rest.vm.FileUploadSupport;
import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import java.io.Serializable;

@MappedSuperclass
public abstract class WorkflowBaseEntity extends FileUploadSupport implements Serializable {

    private static final long serialVersionUID = 1L;

    @Column(name = "workflow_id")
    private String workflowId;

    @Column(name = "workflow_state")
    private Integer workflowState;

    public String getWorkflowId() {
        return workflowId;
    }

    public void setWorkflowId(String workflowId) {
        this.workflowId = workflowId;
    }

    public Integer getWorkflowState() {
        return workflowState;
    }

    public void setWorkflowState(Integer workflowState) {
        this.workflowState = workflowState;
    }
}
