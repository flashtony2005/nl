package com.infosys.cloud.common.service;

import com.infosys.app.file.bean.FileBean;
import com.infosys.app.file.web.rest.vm.FileOperationVM;
import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.common.client.FileClient;
import java.util.ArrayList;
import java.util.List;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;

@Service("FileClientService")
public class FileService {

    @Autowired(required = false)
    FileClient fileClient;

    /**
     * 文件保存
     * @param files
     */
    public void batchSave(FilesVM files) {
        if (files != null) {
            List<FileBean> toSave = files.getFile();
            List<String> toDelete = files.getDeleted();
            if (toSave != null && toSave.size() > 0) {
                toSave.forEach(fileBean -> {
                    if (StringUtils.isNotEmpty(fileBean.getId())) {
                        fileClient.update(fileBean);
                    } else {
                        FileOperationVM vm = new FileOperationVM();
                        vm.setTableName(files.getTableName());
                        vm.setTableId(files.getTableId());
                        vm.setName(fileBean.getName());
                        vm.setStoreName(fileBean.getStoreName());
                        vm.setMimeType(fileBean.getMimeType());
                        if (fileBean.getStoreName().indexOf(".") != -1) {
                            fileBean.setFileSuffix(
                                "." + fileBean.getStoreName().substring(fileBean.getStoreName().lastIndexOf(".") + 1).toLowerCase()
                            );
                        } else {
                            fileBean.setFileSuffix("");
                        }
                        vm.setFileName(fileBean.getName() + fileBean.getFileSuffix());
                        vm.setType1(fileBean.getType());
                        vm.setMemo(fileBean.getMemo());
                        fileClient.save(vm);
                    }
                });
            }
            if (toDelete != null && toDelete.size() > 0) {
                toDelete.forEach(fileClient::delete);
            }
        }
    }

    /**
     * 删附件
     * @param tableName
     * @param tableId
     */
    public void deleteFiles(String tableName, String tableId) {
        List<FileBean> l = fileClient.list(tableName, tableId);
        if (l != null) {
            l.forEach(fileBean -> fileClient.delete(fileBean.getId()));
        }
    }
}
