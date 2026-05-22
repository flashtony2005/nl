package com.infosys.cloud.system.web.sto;

import com.infosys.cloud.system.domain.Dictionary;
import java.util.List;

public class DistionarySto {

    List<Dictionary> data;
    List<Dictionary> deleted;

    public List<Dictionary> getData() {
        return data;
    }

    public void setData(List<Dictionary> data) {
        this.data = data;
    }

    public List<Dictionary> getDeleted() {
        return deleted;
    }

    public void setDeleted(List<Dictionary> deleted) {
        this.deleted = deleted;
    }
}
