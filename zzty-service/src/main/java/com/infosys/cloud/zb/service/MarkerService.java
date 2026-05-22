package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import java.util.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>marker Service</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Service
@Transactional
public class MarkerService {

    private JdbcTemplateP jdbcTemplateP;

    private MarkerRepository repository;

    public MarkerService(JdbcTemplateP jdbcTemplateP, MarkerRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 标示点列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 标示点清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from marker order by id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 搜索标示点
     * @param channelId 频道id
     * @param data 搜索条件
     * @return 搜索标示点
     */
    @Transactional(readOnly = true)
    public List searchMarkers(String channelId, Map data) {
        String condition = "";
        if (channelId != null) {
            condition += " and channel_id='" + channelId + "'";
        }
        if (data.get("keyword") != null && !data.get("keyword").equals("")) {
            condition += " and (name like '%" + data.get("keyword") + "%' or desc_cn like '%" + data.get("keyword") + "%')";
        }
        String sql = "select * from marker where 1=1" + condition;
        return jdbcTemplateP.queryForList(sql);
    }

    /**
     * 获取景点标记点
     * @param ids
     * @return 获取景点标记点
     */
    @Transactional(readOnly = true)
    public List getMarkerList(String ids) {
        String sql = "select * from marker where id in(" + ids + ") order by field(id," + ids + ")";
        return jdbcTemplateP.queryForList(sql);
    }
}
