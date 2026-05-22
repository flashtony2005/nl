package com.infosys.cloud.file.service;

import com.infosys.app.file.bean.FileBean;
import com.infosys.app.file.bean.FileType;
import com.infosys.app.file.service.FileService;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.file.domain.File;
import com.infosys.cloud.file.repository.FileRepository;
import com.infosys.cloud.file.web.rest.dto.FileDTO;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service("fileService")
public class FileServiceImpl implements FileService {

    @Autowired
    JdbcTemplateP templateP;

    @Autowired
    protected FileRepository repository;

    @Override
    public List<FileBean> getFiles(String tableName, String tableId) {
        List<File> l = repository.findAllByTableNameAndTableIdOrderBySortAscIdAsc(tableName, tableId);
        return l.stream().map(FileDTO::new).collect(Collectors.toList());
    }

    @Override
    public List<FileType> getTypes(String typeName) {
        return new ArrayList<>();
    }

    @Override
    public FileBean update(FileBean file) {
        if (StringUtils.isNotEmpty(file.getId())) {
            File f = repository.findById(Long.valueOf(file.getId())).orElseThrow();
            f.setName(file.getName());
            f.setType(file.getType());
            f.setMemo(file.getMemo());
            repository.save(f);
        }
        return file;
    }

    @Override
    public int delete(String id) {
        if (StringUtils.isNotEmpty(id)) {
            repository.deleteById(Long.valueOf(id));
            return 1;
        }
        return 0;
    }
}
