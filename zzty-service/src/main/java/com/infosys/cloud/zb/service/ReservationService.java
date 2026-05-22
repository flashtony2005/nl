package com.infosys.cloud.zb.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.zb.domain.*;
import com.infosys.cloud.zb.repository.*;
import java.util.*;
import java.util.Date;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>reservation Service</p>
 *
 * @author: ${author}
 * @date: 2023-11-04 09:02:28
 */
@Service
@Transactional
public class ReservationService {

    private JdbcTemplateP jdbcTemplateP;

    private ReservationRepository repository;

    public ReservationService(JdbcTemplateP jdbcTemplateP, ReservationRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 预定表列表
     * @param search 搜索条件
     * @param pageable 页信息
     * @return 预定表清单
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from reservation";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
