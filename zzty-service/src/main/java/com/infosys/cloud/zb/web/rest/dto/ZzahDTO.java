package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzah;
import java.io.Serializable;

public class ZzahDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzah zzah;
    protected FilesVM fileVideo;

    public Zzah getZzah() {
        return zzah;
    }

    public void setZzah(Zzah zzah) {
        this.zzah = zzah;
    }

    public FilesVM getFileVideo() {
        return fileVideo;
    }

    public void setFileVideo(FilesVM fileVideo) {
        this.fileVideo = fileVideo;
    }
}
