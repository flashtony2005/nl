package com.infosys.cloud.zb.web.rest.dto;

import com.infosys.cloud.zb.domain.Zzab;
import com.infosys.cloud.zb.domain.ZzabSpec;
import java.io.Serializable;
import java.util.List;

public class ZzabDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Zzab zzab;
    private List<ZzabSpec> specList;
    private List<ZzabSpec> deleted;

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
}
