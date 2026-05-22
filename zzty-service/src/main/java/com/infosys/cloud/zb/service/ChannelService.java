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
 * <p>channel Service</p>
 *
 * @author: ${author}
 * @date: 2023-04-24 17:03:02
 */
@Service
@Transactional
public class ChannelService {

    private JdbcTemplateP jdbcTemplateP;

    private ChannelRepository repository;

    public ChannelService(JdbcTemplateP jdbcTemplateP, ChannelRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 频道列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 频道清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from channel order by id desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
