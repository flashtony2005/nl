package com.infosys.cloud.common.client;

import com.infosys.app.config.feign.FeignReplayTokenConfiguration;
import com.infosys.app.file.bean.FileBean;
import com.infosys.app.file.web.rest.vm.FileOperationVM;
import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "file-service", configuration = FeignReplayTokenConfiguration.class)
public interface FileClient {
    @PostMapping("/file/api/save")
    String save(@RequestBody FileOperationVM fileData);

    @GetMapping("/file/api/file/list/{tableName}/{tableId}")
    List<FileBean> list(@PathVariable("tableName") String tableName, @PathVariable("tableId") String tableId);

    @PutMapping("/file/api/file/update")
    String update(@RequestBody FileBean file);

    @DeleteMapping("/file/api/file/{id}")
    String delete(@PathVariable("id") String id);
}
