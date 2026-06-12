package com.infosys.cloud.auth.service;

import cn.hutool.captcha.CaptchaUtil;
import cn.hutool.captcha.ShearCaptcha;
import jakarta.servlet.http.HttpServletRequest;
import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import org.apache.commons.lang3.StringUtils;
import org.springframework.stereotype.Service;

@Service
public class CaptchaService {

    private static final String SESSION_KEY = "captchaCode";
    private static final int height = 44;
    private static final int width = 120;
    private static final int codeCount = 4;
    private static final Font codeFont = new Font(Font.SANS_SERIF, Font.BOLD, (int) ((double) height * 0.7));
    private static final Color backgroudColor = new Color(245, 245, 245);

    /**
     * 生成验证码
     *
     * @param token
     * @param request
     * @return
     * @throws IOException
     */
    public byte[] createImage(HttpServletRequest request) {
        ByteArrayOutputStream jpegOutputStream = new ByteArrayOutputStream();
        ShearCaptcha captcha = CaptchaUtil.createShearCaptcha(width, height, codeCount, 0);
        captcha.setFont(codeFont);
        captcha.setBackground(backgroudColor);
        captcha.write(jpegOutputStream);
        request.getSession().setAttribute(SESSION_KEY, captcha.getCode());
        return jpegOutputStream.toByteArray();
    }

    public static boolean match(String captcha, HttpServletRequest request) {
        return StringUtils.isNotEmpty(captcha) && captcha.equalsIgnoreCase((String) request.getSession().getAttribute(SESSION_KEY));
    }
}
