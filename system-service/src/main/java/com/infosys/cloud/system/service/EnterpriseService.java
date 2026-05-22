package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>enterprise Service</p>
 *
 * @author: ${author}
 * @date: 2021-06-17 10:46:04
 */
@Service
@Transactional
public class EnterpriseService {

    private JdbcTemplateP jdbcTemplateP;

    private EnterpriseRepository repository;

    public EnterpriseService(JdbcTemplateP jdbcTemplateP, EnterpriseRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 企业信息列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from enterprise order by id ";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 企业注册列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAllRegster(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select pa.*,pb.*,u.created_date,u2.first_name  from user u " +
            " join etpa pa on pa.etpa01=u.enterprise " +
            " join etpb pb on pb.etpb02=pa.etpa01 " +
            " left join user u2 on u2.id=pb.etpb13 " +
            " where pb.etpb11=1 " +
            " order by pb.etpb15 desc,pa.etpa01 asc,pb.etpb11 asc,pb.etpb12 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 企业预登记列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAllPreRegster(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select pa.*,pb.*,u.created_date,u2.first_name,group_concat(pb.etpb03) qyfl   from user u " +
            " join etpa pa on pa.etpa01=u.enterprise " +
            " join etpb pb on pb.etpb02=pa.etpa01 " +
            " left join user u2 on u2.id=pb.etpb13 " +
            " where u.status = 1" +
            " GROUP BY pa.etpa01 " +
            " order by pb.etpb15 desc,pa.etpa01 asc,pb.etpb11 asc,pb.etpb12 desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 企业信息查询列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAllQuery(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select pa.*,pb.*,u.created_date,u2.first_name from user u " +
            " join etpa pa on pa.etpa01=u.enterprise " +
            " join etpb pb on pb.etpb02=pa.etpa01 " +
            " left join user u2 on u2.id=pb.etpb13 " +
            " where pb.etpb11<>0 " +
            " order by pb.etpb11 asc,pb.etpb12 desc,u.created_date desc";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }
}
