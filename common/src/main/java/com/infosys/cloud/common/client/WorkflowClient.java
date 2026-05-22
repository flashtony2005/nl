package com.infosys.cloud.common.client;

import com.infosys.app.config.feign.FeignReplayTokenConfiguration;
import com.infosys.app.workflow.bean.*;
import com.infosys.app.workflow.bean.Process;
import com.infosys.app.workflow.web.rest.vm.PerformVM;
import java.util.List;
import java.util.Map;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "workflow-service", configuration = FeignReplayTokenConfiguration.class)
public interface WorkflowClient {
    /**
     * 创建工作流
     * @param workflowtemplate
     * @param title
     * @param id
     * @param variables
     * @return
     */
    @PostMapping("/workflow/api/create/{workflowtemplate}")
    WorkflowResult create(
        @PathVariable("workflowtemplate") String workflowtemplate,
        @RequestParam("title") String title,
        @RequestParam(name = "id", required = false) String id,
        @RequestBody(required = false) Map variables
    );

    /**
     * 更新工作流
     * @param workflowid
     * @param title
     * @param variables
     * @return
     */
    @PostMapping("/workflow/api/update/{workflowid}")
    WorkflowResult update(
        @PathVariable("workflowid") String workflowid,
        @RequestParam("title") String title,
        @RequestBody(required = false) Map variables
    );

    /**
     * 删除工作流
     * @param workflowid
     * @return
     */
    @DeleteMapping("/workflow/api/delete/{workflowid}")
    WorkflowResult delete(@PathVariable("workflowid") String workflowid);

    /**
     * 获取流程处理过程
     * @param workflowid
     * @return
     */
    @GetMapping("/workflow/api/process-list/{workflowid}")
    List<Process> processList(@PathVariable("workflowid") String workflowid);

    /**
     * 获取处理方式
     * @param processid
     * @return
     */
    @GetMapping("/workflow/api/action/{processid}")
    List<Action> action(@PathVariable("processid") String processid);

    /**
     * 获取选择人员
     * @param actionid
     * @param processid
     * @return
     */
    @GetMapping("/workflow/api/selector/{processid}/{actionid}")
    List<DepartmentPeoples> selector(@PathVariable("processid") String processid, @PathVariable("actionid") String actionid);

    /**
     * 获取常用词列表
     * @return
     */
    @GetMapping("/workflow/api/private-words")
    List<PrivateWord> privateWords();

    /**
     * 工作流开始流程编码
     * @param workflowtemplate
     * @return
     */
    @GetMapping("/workflow/api/start-process")
    String startProcess(@RequestParam("workflowtemplate") String workflowtemplate);

    /**
     * 流程流转
     * @param processid
     * @param actionid
     * @param performVM
     * @return
     */
    @PostMapping("/workflow/api/perform/{processid}/{actionid}")
    WorkflowResult perform(
        @PathVariable("processid") String processid,
        @PathVariable("actionid") String actionid,
        @RequestBody PerformVM performVM
    );

    /**
     * 工作流任务
     * @param workflowtemplate
     * @param variables
     * @return
     */
    @PostMapping("/workflow/api/tasks/{workflowtemplate}")
    List<Task> tasks(@PathVariable("workflowtemplate") String workflowtemplate, @RequestBody(required = false) Map variables);

    /**
     * 通过业务id获取工作流编码
     * @param workflowtemplate
     * @param bussinessId
     * @return
     */
    @GetMapping("/workflow/api/workflow-id/{workflowtemplate}/{bussinessId}")
    String getProcessIdByBussinessId(
        @PathVariable("workflowtemplate") String workflowtemplate,
        @PathVariable("bussinessId") String bussinessId
    );

    /**
     * 通过工作流编码获取当前流程id
     * @param workflowid
     * @return
     */
    @GetMapping("/workflow/api/process-id/{workflowid}")
    String getProcessIdByWorkflowId(@PathVariable("workflowid") String workflowid);

    /**
     * 工作流编码取当前工作流任务
     * @param workflowid
     * @return
     */
    @GetMapping("/workflow/api/task/{workflowid}")
    List<Task> task(@PathVariable("workflowid") String workflowid);
}
