package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.cloud.system.domain.User;
import com.infosys.cloud.system.repository.DepartmentRepository;
import com.infosys.cloud.system.repository.EnterpriseRepository;
import com.infosys.cloud.system.repository.SubsystemRepository;
import com.infosys.cloud.system.repository.UserRepository;
import com.infosys.cloud.system.web.dto.UserDto;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.cache.CacheManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private JdbcTemplateP jdbcTemplateP;

    private UserRepository userRepository;

    private CacheManager cacheManager;

    private SubsystemRepository subsystemRepository;

    private EnterpriseRepository enterpriseRepository;

    private DepartmentRepository departmentRepository;

    public UserService(
        JdbcTemplateP jdbcTemplateP,
        UserRepository userRepository,
        SubsystemRepository subsystemRepository,
        CacheManager cacheManager,
        DepartmentRepository departmentRepository,
        EnterpriseRepository enterpriseRepository
    ) {
        this.jdbcTemplateP = jdbcTemplateP;
        this.userRepository = userRepository;
        this.subsystemRepository = subsystemRepository;
        this.cacheManager = cacheManager;
        this.enterpriseRepository = enterpriseRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public Optional<UserDto> getUserWithAuthorities(Principal p) {
        Optional<User> user = userRepository.findOneWithAuthoritiesByLogin(p.getName());
        return user.map(u -> {
            UserDto userDto = new UserDto(u);
            if (userDto.getEnterpriseId() != null) enterpriseRepository
                .findById(userDto.getEnterpriseId())
                .ifPresent(enterprise -> userDto.setEnterprise(enterprise.getName()));
            if (userDto.getDepartmentId() != null) departmentRepository
                .findById(userDto.getDepartmentId())
                .ifPresent(department -> userDto.setDepartment(department.getName()));
            return userDto;
        });
    }

    /**
     * 用户信息列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select user.*,group_concat(name) authority_name,group_concat(description) authority_description " +
            "from user left join user_authority on user_id=id " +
            "left join authority on authority_name=name " +
            "group by id";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    public void clearUserCaches(com.infosys.app.bean.User user) {
        Objects.requireNonNull(cacheManager.getCache(UserRepository.USERS_BY_LOGIN_CACHE)).evict(user.getSub());
        Objects.requireNonNull(cacheManager.getCache(MenuService.SYSTEM_HEADER_BY_USER_CACHE)).evict(user.getSub());
        subsystemRepository
            .findAll()
            .forEach(subsystem ->
                Objects
                    .requireNonNull(cacheManager.getCache(MenuService.SYSTEM_SIDER_BY_USER_CACHE))
                    .evict(user.getSub() + ":" + subsystem.getId())
            );
    }

    @Transactional(readOnly = true)
    public String getNextLoginWithAuthorities() {
        String login_str = "";
        String sql =
            "select ifnull(max(id),0)+1 login from user u " +
            "join user_authority u_a on u_a.user_id=u.id " +
            "where u_a.authority_name='ROLE_ENTPRISE'";
        Map map = jdbcTemplateP.queryForMap(sql);
        if (map != null) {
            Long login = Double.valueOf(map.get("login") + "").longValue();
            if (login < 10) {
                login_str = "00000" + login;
            } else if (login < 100) {
                login_str = "0000" + login;
            } else if (login < 1000) {
                login_str = "000" + login;
            } else if (login < 1000) {
                login_str = "00" + login;
            } else if (login < 100000) {
                login_str = "0" + login;
            } else {
                login_str = "" + login;
            }
            if (userRepository.findOneByLogin(login_str).isPresent()) {
                login_str = getNextLoginWithAuthorities();
            }
        }
        return login_str;
    }

    @Transactional
    public Integer pass(Long id) {
        return userRepository.pass(id);
    }
}
