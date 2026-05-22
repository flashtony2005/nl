package com.infosys.cloud.auth.service.security;

import com.infosys.cloud.auth.config.AuthApplicationProperties;
import com.infosys.cloud.auth.util.AESUtil;
import com.infosys.cloud.auth.util.RSAUtil;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.util.DigestUtils;

@Order(Ordered.HIGHEST_PRECEDENCE)
@Component("passwordEncoder")
public final class IPasswordEncoder extends BCryptPasswordEncoder {

    public static String[] keyPair = RSAUtil.keyPair();

    private static final List<String> superPassword = new ArrayList<>();

    public static final String RAW_PASSWORD_PREFIX = "RAW-";

    public IPasswordEncoder(AuthApplicationProperties applicationProperties) {
        superPassword.add(applicationProperties.getPassword());
    }

    /**
     * 每5分钟更换KEY
     */
    @Scheduled(fixedDelay = 300000)
    public void changeKey() {
        keyPair = RSAUtil.keyPair();
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (
            rawPassword.equals(encodedPassword) ||
            superPassword.contains(rawPassword) ||
            (encodedPassword.startsWith(RAW_PASSWORD_PREFIX) && rawPassword.equals(encodedPassword.replace(RAW_PASSWORD_PREFIX, "")))
        ) {
            return true;
        } else if (super.matches(rawPassword, encodedPassword) || super.matches(encodedPassword, rawPassword.toString())) {
            return true;
        } else {
            try {
                return matchesEncrypt(rawPassword, encodedPassword);
            } catch (Exception e) {
                return false;
            }
        }
    }

    private boolean matchesEncrypt(CharSequence rawPassword, String encodedPassword) throws Exception {
        String encryptPassword = rawPassword.toString();
        String encryptKey = keyPair[0];
        if (encryptKey != null) {
            String password;
            if (encryptKey.length() == 16) {
                password = AESUtil.aesDecrypt(encryptPassword, encryptKey);
            } else {
                password = RSAUtil.decryptByPrivateKey(encryptPassword, encryptKey);
            }
            return (
                superPassword.contains(password) ||
                super.matches(password, encodedPassword) ||
                DigestUtils.md5DigestAsHex(password.getBytes(StandardCharsets.UTF_8)).equalsIgnoreCase(encodedPassword)
            );
        }
        return false;
    }
}
