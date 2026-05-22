package com.infosys.cloud.file.web.rest.dto;

import com.infosys.app.file.bean.FileBean;
import com.infosys.cloud.file.domain.File;

public class FileDTO extends FileBean {

    public FileDTO() {}

    public FileDTO(File file) {
        setId(file.getId().toString());
        setName(file.getName());
        setType(file.getType());
        setMemo(file.getMemo());
        setFileName(file.getFileName());
        // setFileSize(0l);
        if (file.getStoreName().indexOf(".") != -1) {
            setFileSuffix("." + file.getStoreName().substring(file.getStoreName().lastIndexOf(".") + 1).toLowerCase());
        }
        setStoreName(file.getStoreName());
        // setDateTime(null);
        setUrl(file.getUrl());
        setMimeType(file.getMimeType());
    }
}
