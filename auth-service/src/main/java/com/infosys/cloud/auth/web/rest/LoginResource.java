package com.infosys.cloud.auth.web.rest;

import com.infosys.cloud.auth.service.CaptchaService;
import com.infosys.cloud.auth.service.security.IPasswordEncoder;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "登录相关 resource controller")
@RestController
public class LoginResource {

    @Autowired
    private CaptchaService captchaService;

    /**
     * RSA公钥
     * @return 公钥
     */
    @Operation(summary = "RSA公钥")
    @GetMapping("/public-key")
    public String getPublicKey() {
        return IPasswordEncoder.keyPair[1];
    }

    /**
     * 验证码
     * @param request
     * @return 验证码
     */
    @Operation(summary = "验证码")
    @GetMapping("/captcha")
    public byte[] getCaptcha(HttpServletRequest request) {
        return captchaService.createImage(request);
    }
}
