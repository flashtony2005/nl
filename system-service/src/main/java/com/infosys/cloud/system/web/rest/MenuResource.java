package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.base.BaseResource;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.app.web.rest.dto.MenuDto;
import com.infosys.cloud.common.bean.User;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import com.infosys.cloud.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.security.Principal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * <p>系统菜单 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-17 11:07:33
 */
@Tag(name = "系统菜单 resource controller")
@RestController
@RequestMapping(path = "/api/menu")
public class MenuResource extends BaseResource<User> {

    private MenuRepository repository;

    private MenuService service;

    public MenuResource(MenuRepository repository, MenuService service) {
        this.repository = repository;
        this.service = service;
    }

    /**
     * 系统菜单列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "系统菜单列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<Menu> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 系统菜单查询
     * @param id
     * @return
     */
    @Operation(summary = "系统菜单查询")
    @GetMapping("/{id}")
    public ResponseEntity<Menu> get(@PathVariable Integer id) {
        Optional<Menu> op = repository.findById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 系统菜单保存
     * @param entity
     * @return
     */
    @Operation(summary = "系统菜单保存")
    @PutMapping("/{id}")
    public ResponseEntity<Menu> save(@RequestBody Menu entity) {
        Menu newEntity = repository.save(entity);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 系统菜单删除
     * @param id
     * @return
     */
    @Operation(summary = "系统菜单删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Integer id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 父菜单数据字典
     * @return
     */
    @Operation(summary = "父菜单数据字典")
    @GetMapping("/{subsystem}/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary(@PathVariable Integer subsystem) {
        List<DictionaryDto> result = repository
            .findAllByParentIdIsNullAndSystemIdOrderBySort(subsystem)
            .stream()
            .map(category -> new DictionaryDto(category.getId(), category.getText()))
            .collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }

    /**
     * 页头菜单
     * @return
     */
    @Operation(summary = "页头菜单")
    @GetMapping("/header")
    public ResponseEntity<List<MenuDto>> getHeader() {
        List<MenuDto> l = service.getHeader(getUser());
        return new ResponseEntity(l, HttpStatus.OK);
    }

    /**
     * 侧边栏菜单
     * @param systemId
     * @return
     */
    @Operation(summary = "侧边栏菜单")
    @GetMapping("/sider/{systemId}")
    public ResponseEntity<List> getSider(@PathVariable Integer systemId) {
        List<MenuDto> l = service.getSider(getUser(), systemId);
        return new ResponseEntity(l, HttpStatus.OK);
    }
}
