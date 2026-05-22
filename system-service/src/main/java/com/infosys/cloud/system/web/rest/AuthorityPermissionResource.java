package com.infosys.cloud.system.web.rest;

import com.infosys.cloud.system.service.AuthorityPermissionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "角色权限 resource controller")
@RestController
@RequestMapping(path = "/api/authority-permission")
public class AuthorityPermissionResource {

    @Autowired
    AuthorityPermissionService service;

    /**
     * 获取所有角色
     * @return
     */
    @GetMapping("/authorities")
    public ResponseEntity authorities() {
        return new ResponseEntity(service.authorities(), HttpStatus.OK);
    }

    /**
     * 获取所有菜单
     * @return
     */
    @GetMapping("/menus")
    public ResponseEntity menus() {
        return new ResponseEntity(service.menus(), HttpStatus.OK);
    }

    /**
     * 获取所有权限
     * @return
     */
    @GetMapping("/permissions")
    public ResponseEntity permissions() {
        return new ResponseEntity(service.permissions(), HttpStatus.OK);
    }

    /**
     * 保存菜单
     * @return
     */
    @PostMapping("/menus/{authorityName}")
    public ResponseEntity saveMenu(@PathVariable String authorityName, @RequestBody Set<Integer> menus) {
        return new ResponseEntity(service.saveMenu(authorityName, menus), HttpStatus.OK);
    }

    /**
     * 保存权限
     * @return
     */
    @PostMapping("/permissions/{authorityName}")
    public ResponseEntity savePermission(@PathVariable String authorityName, @RequestBody Set<Long> permissions) {
        return new ResponseEntity(service.savePermission(authorityName, permissions), HttpStatus.OK);
    }
}
