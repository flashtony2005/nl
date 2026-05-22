package com.infosys.cloud.file.service;

import com.infosys.app.file.service.FileOperationService;
import com.infosys.app.file.web.rest.vm.FileOperationVM;
import com.infosys.cloud.file.domain.File;
import com.infosys.cloud.file.repository.FileRepository;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service("fileOperationService")
public class FileOperationServiceImpl extends FileOperationService {

    @Value("${file.save-path}")
    public String savePath;

    @Autowired
    protected FileRepository fileRepository;

    /**
     * 保存文件记录
     * @param fileData
     */
    @Override
    public void save(FileOperationVM fileData) {
        com.infosys.cloud.file.domain.File f = new com.infosys.cloud.file.domain.File();
        f.setTableName(fileData.getTableName());
        f.setTableId(fileData.getTableId());
        f.setName(fileData.getName());
        f.setStoreName(fileData.getStoreName().replaceAll("\\\\", "\\/"));
        f.setFileName(fileData.getFileName());
        f.setMimeType(fileData.getMimeType());
        f.setType(fileData.getType1());
        f.setMemo(fileData.getMemo());
        fileRepository.save(f);
    }

    @Override
    public String getSavePath() {
        return savePath;
    }

    @Override
    public String getRealName(String fileName) {
        return fileRepository.findTopByStoreNameLike("%" + fileName).map(File::getFileName).orElseGet(() -> super.getRealName(fileName));
    }

    @Override
    protected List<String> getAcceptType() {
        return Arrays.asList(".zip", ".rar", ".pdf", ".rtf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".mp3");
    }
}
