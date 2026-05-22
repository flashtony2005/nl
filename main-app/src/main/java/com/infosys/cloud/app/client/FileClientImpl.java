package com.infosys.cloud.app.client;

import com.infosys.app.file.bean.FileBean;
import com.infosys.app.file.web.rest.FileOperationResource;
import com.infosys.app.file.web.rest.FileResource;
import com.infosys.app.file.web.rest.vm.FileOperationVM;
import com.infosys.cloud.common.client.FileClient;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
public class FileClientImpl implements FileClient {

    FileResource fileResource;
    FileOperationResource fileOperationResource;

    public FileClientImpl(FileResource fileResource, FileOperationResource fileOperationResource) {
        this.fileResource = fileResource;
        this.fileOperationResource = fileOperationResource;
    }

    @Override
    public String save(FileOperationVM fileData) {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        HttpServletRequest request = attributes.getRequest();
        return fileOperationResource.save(fileData, request).getBody();
    }

    @Override
    public List<FileBean> list(String tableName, String tableId) {
        return fileResource.list(tableName, tableId).getBody();
    }

    @Override
    public String delete(String id) {
        fileResource.delete(id);
        return "1";
    }

    @Override
    public String update(FileBean file) {
        fileResource.update(file);
        return "1";
    }
}
