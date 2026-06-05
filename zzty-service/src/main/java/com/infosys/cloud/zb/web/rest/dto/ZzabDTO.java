package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.app.file.web.rest.vm.FilesVM;
import com.infosys.cloud.zb.domain.Zzab;
import com.infosys.cloud.zb.domain.ZzabSpec;
import com.infosys.cloud.zb.domain.ZzabZzah;
import java.io.Serializable;
import java.util.List;
import java.util.Map;

public class ZzabDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzab zzab;
    private List<ZzabSpec> specList;
    private List<ZzabZzah> zzahList;
    private List<Map> zzahMapList;
    private List<ZzabSpec> deleted;
    protected FilesVM fileVideo;

    public Zzab getZzab() {
        return zzab;
    }

    public void setZzab(Zzab zzab) {
        this.zzab = zzab;
    }

    public List<ZzabSpec> getSpecList() {
        return specList;
    }

    public void setSpecList(List<ZzabSpec> specList) {
        this.specList = specList;
    }

    public List<ZzabSpec> getDeleted() {
        return deleted;
    }

    public void setDeleted(List<ZzabSpec> deleted) {
        this.deleted = deleted;
    }

    public List<ZzabZzah> getZzahList() {
        return zzahList;
    }

    public void setZzahList(List<ZzabZzah> zzahList) {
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
