package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzag;
import com.infosys.cloud.zb.domain.ZzagZzah;
import java.io.Serializable;
import java.util.List;
import java.util.Map;

public class ZzagDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzag zzag;
    private List<ZzagZzah> zzahList;
    private List<Map> zzahMapList;
    protected FilesVM fileVideo;

    public Zzag getZzag() {
        return zzag;
    }

    public void setZzag(Zzag zzag) {
        this.zzag = zzag;
    }

    public List<ZzagZzah> getZzahList() {
        return zzahList;
    }

    public void setZzahList(List<ZzagZzah> zzahList) {
        this.zzahList = zzahList;
    }

    public List<Map> getZzahMapList() {
        return zzahMapList;
    }

    public void setZzahMapList(List<Map> zzahMapList) {
        this.zzahMapList = zzahMapList;
    }

    public FilesVM getFileVideo() {
        return fileVideo;
    }

    public void setFileVideo(FilesVM fileVideo) {
        this.fileVideo = fileVideo;
    }
}
