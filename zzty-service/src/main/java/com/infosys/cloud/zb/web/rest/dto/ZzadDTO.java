package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzad;
import com.infosys.cloud.zb.domain.ZzadZzah;
import java.io.Serializable;
import java.util.List;
import java.util.Map;

public class ZzadDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzad zzad;
    private List<ZzadZzah> zzahList;
    private List<Map> zzahMapList;
    protected FilesVM fileVideo;

    public Zzad getZzad() {
        return zzad;
    }

    public void setZzad(Zzad zzad) {
        this.zzad = zzad;
    }

    public List<ZzadZzah> getZzahList() {
        return zzahList;
    }

    public void setZzahList(List<ZzadZzah> zzahList) {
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
