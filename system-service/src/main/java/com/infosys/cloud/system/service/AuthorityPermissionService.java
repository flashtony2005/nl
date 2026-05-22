package com.infosys.cloud.system.service;

import com.infosys.cloud.system.domain.Authority;
import com.infosys.cloud.system.domain.Menu;
import com.infosys.cloud.system.domain.Permission;
import com.infosys.cloud.system.repository.AuthorityRepository;
import com.infosys.cloud.system.repository.MenuRepository;
import com.infosys.cloud.system.repository.PermissionRepository;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * <p>角色权限 Service</p>
 *
 * @author: ${author}
 * @date: 2021-05-14 10:08:31
 */
@Service
public class AuthorityPermissionService {

    @Autowired
    private AuthorityRepository authorityRepository;

    @Autowired
    private MenuRepository menuRepository;

    @Autowired
    private PermissionRepository permissionRepository;

    @Transactional(readOnly = true)
    public List<Authority> authorities() {
        List<Authority> l = authorityRepository.findAllByOrderByName();
        return l
            .stream()
            .map(authority -> {
                authority.setMenus(MenuService.sort(authority.getMenus()));
                return authority;
            })
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Set<Menu> menus() {
        List<Menu> l = menuRepository.findAllByOrderBySystemIdAscSortAsc();
        return MenuService.sort(l);
    }

    @Transactional(readOnly = true)
    public List<Permission> permissions() {
        return permissionRepository.findAllByOrderByConfigDesc();
    }

    @Transactional
    public Set<Menu> saveMenu(String authorityName, Set<Integer> menus) {
        Authority authority = authorityRepository.findById(authorityName).orElseThrow();
        Set<Menu> toSave = new HashSet<>();
        List<Menu> cMenus = menuRepository.findAllByIdIn(menus);
        //补充父节点
        List<Integer> pids = cMenus.stream().map(m -> m.getParentId()).distinct().collect(Collectors.toList());
        List<Menu> pMenus = menuRepository.findAllByIdIn(pids);
        toSave.addAll(cMenus);
        toSave.addAll(pMenus);
        authority.setMenus(toSave);
        return MenuService.sort(authorityRepository.save(authority).getMenus());
    }

    @Transactional
    public Set<Permission> savePermission(String authorityName, Set<Long> permissions) {
        Authority authority = authorityRepository.findById(authorityName).orElseThrow();
        Set<Permission> toSave = permissionRepository.findAllByIdIn(permissions);
        authority.setPermissions(toSave);
        return authorityRepository.save(authority).getPermissions();
    }
}
