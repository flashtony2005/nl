package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.bean.User;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.domain.Authority;
import com.infosys.cloud.system.repository.AuthorityRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>permission Service</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 10:08:31
 */
@Service
public class AuthorityService {

    private JdbcTemplateP jdbcTemplateP;

    private AuthorityRepository repository;

    public AuthorityService(JdbcTemplateP jdbcTemplateP, AuthorityRepository repository) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.repository = repository;
    }

    /**
     * 列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql = "select * from authority";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 列表
     *
     * @return
     */
    @Transactional(readOnly = true)
    public List<Authority> getUserAuthoritys(User user) {
        return repository.findAllByNameIn(user.getAuthorities());
    }
}
