package com.infosys.cloud.system.service;

import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.JdbcTemplateP;
import com.infosys.app.web.rest.dto.MenuDto;
import com.infosys.cloud.common.bean.User;
import com.infosys.cloud.system.domain.Authority;
import com.infosys.cloud.system.domain.Menu;
import com.infosys.cloud.system.repository.MenuRepository;
import com.infosys.cloud.system.repository.SubsystemRepository;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MenuService {

    public static final String SYSTEM_SIDER_BY_USER_CACHE = "systemSiderByUser";
    public static final String SYSTEM_HEADER_BY_USER_CACHE = "systemHeaderByUser";

    @Autowired
    private JdbcTemplateP jdbcTemplateP;

    @Autowired
    private MenuRepository repository;

    @Autowired
    private SubsystemRepository subsystemRepository;

    @Autowired
    private AuthorityService authorityService;

    /**
     * 系统菜单列表
     * @param search
     * @param pageable
     * @return
     */
    @Transactional(readOnly = true)
    public Page findAll(List<SearchBean> search, Pageable pageable) {
        String sql =
            "select menu.*,subsystem.text system_text, pmenu.text pmenu_text " +
            "from menu menu " +
            "join subsystem on subsystem.id=menu.system_id " +
            "left join menu pmenu on pmenu.id=menu.parent_id " +
            "order by subsystem.sort,menu.sort";
        return jdbcTemplateP.searchForPage(sql, pageable, search);
    }

    /**
     * 读取页头菜单
     * @return
     */
    @Cacheable(cacheNames = SYSTEM_HEADER_BY_USER_CACHE, key = "#user.sub")
    public List<MenuDto> getHeader(User user) {
        List<Integer> userSystemIds = getCurrentUserMenus(user).stream().map(Menu::getSystemId).distinct().collect(Collectors.toList());
        return subsystemRepository
            .findAllByIdInAndStateTrueOrderBySort(userSystemIds)
            .stream()
            .map(subsystem ->
                new MenuDto(
                    subsystem.getId().toString(),
                    subsystem.getText(),
                    subsystem.getUrl(),
                    subsystem.getIcon(),
                    subsystem.getSort().toString(),
                    subsystem.getId().longValue()
                )
            )
            .collect(Collectors.toList());
    }

    /**
     * 读取侧边栏菜单
     * @param systemId
     * @return
     */
    @Cacheable(cacheNames = SYSTEM_SIDER_BY_USER_CACHE, key = "#user.sub+':'+#systemId")
    public List<MenuDto> getSider(User user, Integer systemId) {
        List<Menu> menus = getCurrentUserMenus(user)
            .stream()
            .filter(menu -> Objects.equals(menu.getSystemId(), systemId) && menu.getState() == true)
            .collect(Collectors.toList());
        return GenerateTreeMenuDto(menus, null);
    }

    private List<MenuDto> GenerateTreeMenuDto(List<Menu> menus, Integer parent) {
        return menus
            .stream()
            .filter(menu -> Objects.equals(menu.getParentId(), parent))
            .map(menu -> {
                MenuDto m = createMenuDto(menu);
                List<MenuDto> children = GenerateTreeMenuDto(menus, menu.getId());
                m.setChildren(children);
                return m;
            })
            .collect(Collectors.toList());
    }

    private List<Menu> getCurrentUserMenus(User user) {
        List<Authority> l = authorityService.getUserAuthoritys(user);
        return l.stream().flatMap(authority -> authority.getMenus().stream()).distinct().sorted().collect(Collectors.toList());
    }

    private static MenuDto createMenuDto(Menu menu) {
        return new MenuDto(
            menu.getId().toString(),
            menu.getText(),
            menu.getUrl(),
            menu.getIcon(),
            menu.getSort().toString(),
            menu.getId().longValue()
        );
    }

    public static Set<Menu> sort(Collection<Menu> menus) {
        return sortTree(menus, null);
    }

    private static Set<Menu> sortTree(Collection<Menu> menus, Integer parent) {
        Set s = menus
            .stream()
            .filter(menu -> Objects.equals(menu.getParentId(), parent))
            .flatMap(menu -> {
                List<Menu> l = new ArrayList<>();
                l.add(menu);
                l.addAll(sortTree(menus, menu.getId()));
                return l.stream();
            })
            .collect(Collectors.toCollection(LinkedHashSet::new));
        return s;
    }
}
