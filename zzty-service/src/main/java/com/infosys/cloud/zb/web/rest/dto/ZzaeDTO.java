package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzae;
import com.infosys.cloud.zb.domain.ZzaeZzah;
import java.io.Serializable;
import java.util.List;
import java.util.Map;

public class ZzaeDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzae zzae;
    private List<ZzaeZzah> zzahList;
    private List<Map> zzahMapList;
    protected FilesVM fileVideo;

    public Zzae getZzae() {
        return zzae;
    }

    public void setZzae(Zzae zzae) {
        this.zzae = zzae;
    }

    public List<ZzaeZzah> getZzahList() {
        return zzahList;
    }

    public void setZzahList(List<ZzaeZzah> zzahList) {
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
