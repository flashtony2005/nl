package com.infosys.cloud.system.web.rest;

import com.infosys.app.annotation.SearchList;
import com.infosys.app.bean.SearchBean;
import com.infosys.app.jdbc.Criteria;
import com.infosys.app.service.dto.DictionaryDto;
import com.infosys.cloud.system.domain.*;
import com.infosys.cloud.system.repository.*;
import com.infosys.cloud.system.service.*;
import com.infosys.cloud.system.web.dto.UserDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

/**
 * <p>用户信息 resource controller</p>
 *
 * @author: ${author}
 * @date: 2021-05-19 11:33:44
 */
@Tag(name = "用户信息 resource controller")
@RestController
@RequestMapping(path = "/api/user")
public class UserResource {

    private UserRepository repository;

    private UserService service;

    private PasswordEncoder passwordEncoder;

    public UserResource(UserRepository repository, UserService service, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.service = service;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * 用户信息列表
     * @param pageable
     * @param search
     * @return
     */
    @Operation(summary = "用户信息列表")
    @RequestMapping(value = "/list", method = { RequestMethod.GET, RequestMethod.POST })
    public ResponseEntity<Page> list(@PageableDefault Pageable pageable, @SearchList List<SearchBean> search) {
        Page<User> p = service.findAll(search, pageable);
        return new ResponseEntity(p, HttpStatus.OK);
    }

    /**
     * 用户信息查询
     * @param id
     * @return
     */
    @Operation(summary = "用户信息查询")
    @GetMapping("/{id}")
    public ResponseEntity<User> get(@PathVariable Long id) {
        Optional<User> op = repository.findOneWithAuthoritiesById(id);
        return new ResponseEntity(op.orElseThrow(), HttpStatus.OK);
    }

    /**
     * 用户信息保存
     * @param entity
     * @return
     */
    @Operation(summary = "用户信息保存")
    @PutMapping("/{id}")
    public ResponseEntity<User> save(@RequestBody User entity) {
        User user;
        if (entity.getId() != null) {
            user = repository.findById(entity.getId()).orElseThrow();
            user.setLogin(entity.getLogin());
            user.setLastName(entity.getLastName());
            user.setEmail(entity.getEmail());
            user.setActivated(entity.getActivated());
            user.setLangKey(entity.getLangKey());
            user.setAuthorities(entity.getAuthorities());
            user.setEnterprise(entity.getEnterprise());
            user.setDepartment(entity.getDepartment());
        } else {
            if (repository.findOneByLogin(entity.getLogin()).isPresent()) {
                throw new RuntimeException("已存在该用户名");
            }
            user = entity;
            user.setPassword(passwordEncoder.encode(entity.getPassword()));
        }
        User newEntity = repository.save(user);
        service.clearUserCaches(new UserDto(user));
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 用户信息删除
     * @param id
     * @return
     */
    @Operation(summary = "用户信息删除")
    @DeleteMapping("/{id}")
    public ResponseEntity delete(@PathVariable Long id) {
        repository.deleteById(id);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 重置用户密码
     * @param id
     * @return
     */
    @Operation(summary = "重置用户密码")
    @PostMapping("/reset/{id}/{password}")
    public ResponseEntity<User> reset(@PathVariable Long id, @PathVariable String password) {
        User user = repository.findById(id).orElseThrow();
        user.setPassword(passwordEncoder.encode(password));
        user.setResetDate(Instant.now());
        User newEntity = repository.save(user);
        return new ResponseEntity(newEntity, HttpStatus.OK);
    }

    /**
     * 预登记通过
     * @param id
     * @return
     */
    @Operation(summary = "预登记通过")
    @PostMapping("/pass/{id}")
    public ResponseEntity<Integer> pass(@PathVariable Long id) {
        return new ResponseEntity(service.pass(id), HttpStatus.OK);
    }

    /**
     * 人员信息数据字典
     * @return
     */
    @Operation(summary = "人员信息数据字典")
    @GetMapping("/dictionary")
    public ResponseEntity<List<DictionaryDto>> getAsDictionary() {
        List<User> l = repository.findAllByActivatedIsTrue();
        List<DictionaryDto> result = l.stream().map(u -> new DictionaryDto(u.getId(), u.getLastName())).collect(Collectors.toList());
        return new ResponseEntity(result, HttpStatus.OK);
    }
}
