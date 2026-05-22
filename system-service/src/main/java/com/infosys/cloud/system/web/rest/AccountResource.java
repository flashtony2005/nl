package com.infosys.cloud.system.web.rest;

import com.infosys.app.web.rest.vm.ResponseResult;
import com.infosys.cloud.system.domain.User;
import com.infosys.cloud.system.repository.UserRepository;
import com.infosys.cloud.system.service.UserService;
import com.infosys.cloud.system.web.dto.UserDto;
import com.infosys.cloud.system.web.sto.ChangePasswordSto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@Tag(name = "用户登录信息 resource controller")
@RestController
@RequestMapping(path = "/api/account")
public class AccountResource {

    private UserRepository repository;

    private UserService userService;

    private PasswordEncoder passwordEncoder;

    public AccountResource(UserRepository repository, UserService userService, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * 获取当前登录用户信息
     * @param p
     * @return
     */
    @Operation(summary = "获取当前登录用户信息")
    @GetMapping
    public UserDto getAccount(Principal p) {
        return userService.getUserWithAuthorities(p).orElseThrow(() -> new RuntimeException("找不到用户"));
    }

    /**
     * 清除当前用户缓存
     * @param p
     * @return
     */
    @Operation(summary = "清除当前用户缓存")
    @GetMapping("/logout")
    public ResponseEntity logout(Principal p) {
        userService.getUserWithAuthorities(p).ifPresent(userService::clearUserCaches);
        return new ResponseEntity(HttpStatus.OK);
    }

    /**
     * 修改用户密码
     * @return
     */
    @Operation(summary = "修改用户密码")
    @PostMapping("/change-password")
    public ResponseEntity changePassword(@RequestBody ChangePasswordSto changePassword, Principal p) {
        User user = repository.findOneByLogin(p.getName()).orElseThrow();
        if (passwordEncoder.matches(changePassword.getOldPassword(), user.getPassword())) {
            user.setPassword(passwordEncoder.encode(changePassword.getNewPassword()));
            repository.save(user);
            return new ResponseEntity(ResponseResult.success(), HttpStatus.OK);
        } else {
            return new ResponseEntity(ResponseResult.error("输入的原密码错误"), HttpStatus.OK);
        }
    }
}
