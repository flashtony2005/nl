package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzak;
import java.io.Serializable;

public class ZzakDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzak zzak;
    protected FilesVM fileVideo;

    public Zzak getZzak() {
        return zzak;
    }

    public void setZzak(Zzak zzak) {
        this.zzak = zzak;
    }

    public FilesVM getFileVideo() {
        return fileVideo;
    }

    public void setFileVideo(FilesVM fileVideo) {
        this.fileVideo = fileVideo;
    }
}
