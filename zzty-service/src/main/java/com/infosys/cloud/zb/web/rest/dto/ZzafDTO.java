package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzaf;
import java.io.Serializable;

public class ZzafDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzaf zzaf;
    protected FilesVM fileVideo;

    public Zzaf getZzaf() {
        return zzaf;
    }

    public void setZzaf(Zzaf zzaf) {
        this.zzaf = zzaf;
    }

    public FilesVM getFileVideo() {
        return fileVideo;
    }

    public void setFileVideo(FilesVM fileVideo) {
        this.fileVideo = fileVideo;
    }
}
