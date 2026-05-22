package com.infosys.cloud.zb.config;

import org.springframework.stereotype.Component;

@Component
public class WxxcxProperties {

    /*private String appid = "wxb0697333f9553ba9"; //开发者的appid
    private String secret = "3242e4a9373a05ef96c4a6678b617bdb"; //应用密匙微信公众平台可找到*/
    private String appid = "wx536de4cefb43039c"; //开发者的appid
    private String secret = "f52ae72f005a425d6ec578406f43bf94"; //应用密匙微信公众平台可找到

    public String getAppid() {
        return appid;
    }

    public void setAppid(String appid) {
        this.appid = appid;
    }

    public String getSecret() {
        return secret;
    }

    public void setSecret(String secret) {
        this.secret = secret;
    }
}
