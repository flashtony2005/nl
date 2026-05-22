package com.infosys.cloud.system.domain;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.io.Serializable;

/**
 * <p>应用管理</p>
 *
 * @author: ${author}
 * @date: 2022-02-09 16:19:47
 */
@Schema(name = "应用管理")
@Entity
@Table(name = "application")
public class Application implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 编码
     */
    @Schema(name = "编码")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    /**
     * 名称
     */
    @Schema(name = "名称")
    @Size(max = 50)
    @NotNull
    @Column(name = "name", length = 50)
    private String name;

    /**
     * client id
     */
    @Schema(name = "client id")
    @Size(max = 50)
    @NotNull
    @Column(name = "client_id", length = 50)
    private String clientId;

    /**
     * client secret
     */
    @Schema(name = "client secret")
    @Size(max = 100)
    @Column(name = "client_secret", length = 100)
    private String clientSecret;

    /**
     * authorized grant types
     */
    @Schema(name = "authorized grant types")
    @Size(max = 500)
    @NotNull
    @Column(name = "grant_types", length = 500)
    private String grantTypes;

    /**
     * scope
     */
    @Schema(name = "scope")
    @Size(max = 50)
    @Column(name = "scope", length = 50)
    private String scope;

    /**
     * access token validity seconds
     */
    @Schema(name = "access token validity seconds")
    @Column(name = "access_token_validity_seconds")
    private Integer accessTokenValiditySeconds;

    /**
     * refresh token validity seconds
     */
    @Schema(name = "refresh token validity seconds")
    @Column(name = "refresh_token_validity_seconds")
    private Integer refreshTokenValiditySeconds;

    /**
     * redirect uri
     */
    @Schema(name = "redirect uri")
    @Size(max = 500)
    @Column(name = "redirect_uri", length = 500)
    private String redirectUri;

    /**
     * authorities
     */
    @Schema(name = "authorities")
    @Size(max = 100)
    @Column(name = "authorities", length = 100)
    private String authorities;

    /**
     * auto approve
     */
    @Schema(name = "auto approve")
    @Column(name = "auto_approve")
    private Boolean autoApprove;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getGrantTypes() {
        return grantTypes;
    }

    public void setGrantTypes(String grantTypes) {
        this.grantTypes = grantTypes;
    }

    public String getScope() {
        return scope;
    }

    public void setScope(String scope) {
        this.scope = scope;
    }

    public Integer getAccessTokenValiditySeconds() {
        return accessTokenValiditySeconds;
    }

    public void setAccessTokenValiditySeconds(Integer accessTokenValiditySeconds) {
        this.accessTokenValiditySeconds = accessTokenValiditySeconds;
    }

    public Integer getRefreshTokenValiditySeconds() {
        return refreshTokenValiditySeconds;
    }

    public void setRefreshTokenValiditySeconds(Integer refreshTokenValiditySeconds) {
        this.refreshTokenValiditySeconds = refreshTokenValiditySeconds;
    }

    public String getRedirectUri() {
        return redirectUri;
    }

    public void setRedirectUri(String redirectUri) {
        this.redirectUri = redirectUri;
    }

    public String getAuthorities() {
        return authorities;
    }

    public void setAuthorities(String authorities) {
        this.authorities = authorities;
    }

    public Boolean getAutoApprove() {
        return autoApprove;
    }

    public void setAutoApprove(Boolean autoApprove) {
        this.autoApprove = autoApprove;
    }
}
