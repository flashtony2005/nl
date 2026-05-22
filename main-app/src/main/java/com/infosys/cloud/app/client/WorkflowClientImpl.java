package com.infosys.cloud.app.client;

import com.infosys.app.workflow.bean.*;
import com.infosys.app.workflow.bean.Process;
import com.infosys.app.workflow.web.rest.WorkflowRestController;
import com.infosys.app.workflow.web.rest.vm.PerformVM;
import com.infosys.cloud.common.client.WorkflowClient;
import java.util.List;
import java.util.Map;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnBean(WorkflowRestController.class)
public class WorkflowClientImpl implements WorkflowClient {

    WorkflowRestController workflowRestController;

    public WorkflowClientImpl(WorkflowRestController workflowRestController) {
        this.workflowRestController = workflowRestController;
    }

    @Override
    public WorkflowResult create(String workflowtemplate, String title, String id, Map variables) {
        return workflowRestController.create(workflowtemplate, title, id, variables).getBody();
    }

    @Override
    public WorkflowResult update(String workflowid, String title, Map variables) {
        return workflowRestController.update(workflowid, title, variables).getBody();
    }

    @Override
    public WorkflowResult delete(String workflowid) {
        return workflowRestController.delete(workflowid).getBody();
    }

    @Override
    public List<Process> processList(String workflowid) {
        return workflowRestController.processList(workflowid).getBody();
    }

    @Override
    public List<Action> action(String processid) {
        return workflowRestController.action(processid).getBody();
    }

    @Override
    public List<DepartmentPeoples> selector(String processid, String actionid) {
        return workflowRestController.selector(processid, actionid).getBody();
    }

    @Override
    public List<PrivateWord> privateWords() {
        return workflowRestController.privateWords().getBody();
    }

    @Override
    public String startProcess(String workflowtemplate) {
        return workflowRestController.startProcess(workflowtemplate).getBody();
    }

    @Override
    public WorkflowResult perform(String processid, String actionid, PerformVM performVM) {
        return workflowRestController.perform(processid, actionid, performVM).getBody();
    }

    @Override
    public List<Task> tasks(String workflowtemplate, Map variables) {
        return workflowRestController.tasks(workflowtemplate, variables).getBody();
    }

    @Override
    public String getProcessIdByBussinessId(String workflowtemplate, String bussinessId) {
        return workflowRestController.getProcessIdByBussinessId(workflowtemplate, bussinessId).getBody();
    }

    @Override
    public String getProcessIdByWorkflowId(String workflowid) {
        return workflowRestController.getProcessIdByWorkflowId(workflowid).getBody();
    }

    @Override
    public List<Task> task(String workflowid) {
        return workflowRestController.task(workflowid).getBody();
    }
}
