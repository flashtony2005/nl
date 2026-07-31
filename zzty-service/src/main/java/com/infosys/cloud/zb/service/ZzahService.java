package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.Zzah;
import com.infosys.cloud.zb.repository.ZzahRepository;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>zzah Service</p>
 *
 * @author: ${author}
 * @date: 2026-05-11 16:55:44
 */
@Service
@Transactional
public class ZzahService {

    private JdbcTemplateP jdbcTemplateP;

    private ZzahRepository repository;

    public ZzahService(JdbcTemplateP jdbcTemplateP, ZzahRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 场地预约列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 场地预约清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from zzah order by zzah15 asc,zzah01 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    @Transactional(readOnly = true)
    public Zzah findById(Long id) {
        Zzah zzah = repository.findById(id).orElseThrow();
        return zzah;
    }

    @Transactional(readOnly = true)
    public List getList(String code, String zzah02) {
        List list = null;
        /* String sql = "select ah.* from zzah ah  " + "where ah.zzah12=true and ah.zzah02 like ? and ah.zzah14=? order by ah.zzah01 desc";
        list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%", code);*/

        Map<String, Object> map = Map.of("01", "网球课", "02", "匹克球", "03", "体能训练", "04", "团建活动", "05", "农场研学");
        String codeName = map.get(code) != null ? map.get(code).toString() : "";
        if ("01".equals(code) || "02".equals(code) || "03".equals(code)) { //网球场地、匹克球场、体能室
            String sql =
                "select ah.zzah01 as id,ah.zzah14 as tags, '' as tags2," +
                "'' as price,ah.zzah11 as img,ah.zzah02 as title,ah.zzah05 as address,'/pages/site/detail' as url " +
                "from zzah ah  " +
                "where ah.zzah12=true  and ah.zzah02 like ? and ah.zzah14=? order by ah.zzah15 asc,ah.zzah01 desc";
            list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%", code);
        } else if ("04".equals(code)) { //团建活动
            String sql =
                "select ad.zzad01 as id,'04' as tags, ad.zzad07 as tags2," +
                "ad.zzad09 as price,ad.zzad13 as img,ad.zzad03 as title,ad.zzad06 as address,'/pages/train/detail' as url " +
                "from zzad ad  " +
                "where ad.zzad14=true and  ad.zzad03 like ? order by ad.zzad16 asc,ad.zzad01 desc ";
            list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%");
        } else if ("05".equals(code)) { //农场研学
            String sql =
                "select ac.zzac01 as id,'05' as tags, ac.zzac07 as tags2," +
                "ac.zzac08 as price,ac.zzac12 as img,ac.zzac03 as title,ac.zzac06 as address ,'/pages/study/detail' as url " +
                "from zzac ac " +
                "where ac.zzac13=true and ac.zzac03 like ? order by ac.zzac15 asc,ac.zzac01 desc";
            list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%");
        } else if ("00".equals(code)) { //所有
            String sql =
                "select ah.zzah01 as id,ah.zzah14 as tags, '' as tags2," +
                "'' as price,ah.zzah11 as img,ah.zzah02 as title,ah.zzah05 as address,'/pages/site/detail' as url " +
                "from zzah ah  " +
                "where ah.zzah12=true  and ah.zzah02 like ?" +
                " union " +
                "select ad.zzad01 as id,'04' as tags, ad.zzad07 as tags2," +
                "ad.zzad09 as price,ad.zzad13 as img,ad.zzad03 as title,ad.zzad06 as address,'/pages/train/detail' as url " +
                "from zzad ad  " +
                "where ad.zzad14=true and  ad.zzad03 like ? " +
                " union " +
                "select ac.zzac01 as id,'05' as tags, ac.zzac07 as tags2," +
                "ac.zzac08 as price,ac.zzac12 as img,ac.zzac03 as title,ac.zzac06 as address ,'/pages/study/detail' as url " +
                "from zzac ac " +
                "where ac.zzac13=true and ac.zzac03 like ? order by title asc";
            list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%", "%" + zzah02 + "%", "%" + zzah02 + "%");
        } else { //场地
            String sql = "select ah.* from zzah ah  " + "where ah.zzah12=true  and ah.zzah02 like ? order by ah.zzah15 asc,ah.zzah01 desc";
            list = jdbcTemplateP.queryForList(sql, "%" + zzah02 + "%");
        }
        return list;
    }
}
