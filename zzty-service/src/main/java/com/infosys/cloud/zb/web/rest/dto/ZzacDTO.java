package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.*;
import java.io.Serializable;
import java.util.List;
import java.util.Map;

public class ZzacDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzac zzac;
    private List<ZzacZzah> zzahList;
    private List<Map> zzahMapList;
    protected FilesVM fileVideo;

    public Zzac getZzac() {
        return zzac;
    }

    public void setZzac(Zzac zzac) {
        this.zzac = zzac;
    }

    public List<ZzacZzah> getZzahList() {
        return zzahList;
    }

    public void setZzahList(List<ZzacZzah> zzahList) {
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
