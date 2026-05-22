package com.infosys.cloud.auth.web;

import com.infosys.app.security.oauth2.authentication.OAuth2EndpointUtils;
import com.infosys.app.security.oauth2.authentication.OAuth2ResourceOwnerPasswordAuthenticationProvider;
import com.infosys.app.security.oauth2.authentication.OAuth2ResourceOwnerPasswordAuthenticationToken;
import com.infosys.app.security.oauth2.config.OAuth2ConfigurerUtils;
import com.infosys.cloud.auth.config.AuthApplicationProperties;
import com.infosys.cloud.auth.config.RegisteredClientConfiguration;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import java.util.Set;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.endpoint.DefaultAuthorizationCodeTokenResponseClient;
import org.springframework.security.oauth2.client.endpoint.OAuth2AuthorizationCodeGrantRequest;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.core.endpoint.OAuth2AccessTokenResponse;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationExchange;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationResponse;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.oauth2.server.authorization.OAuth2AuthorizationService;
import org.springframework.security.oauth2.server.authorization.authentication.OAuth2ClientAuthenticationToken;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient;
import org.springframework.security.oauth2.server.authorization.context.AuthorizationServerContext;
import org.springframework.security.oauth2.server.authorization.context.AuthorizationServerContextHolder;
import org.springframework.security.oauth2.server.authorization.settings.AuthorizationServerSettings;
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenGenerator;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/sso")
public class SsoController {

    private final AuthenticationManager authenticationManager;

    private final OAuth2ResourceOwnerPasswordAuthenticationProvider passwordAuthenticationProvider;

    private final RegisteredClient registeredClient;

    private final ClientRegistrationRepository clientRegistrationRepository;

    private final AuthApplicationProperties authApplicationProperties;

    private static final AuthorizationServerContext DefaultAuthorizationServerContext = new AuthorizationServerContext() {
        @Override
        public String getIssuer() {
            return null;
        }

        @Override
        public AuthorizationServerSettings getAuthorizationServerSettings() {
            return AuthorizationServerSettings.builder().build();
        }
    };

    public SsoController(
        HttpSecurity http,
        AuthenticationManagerBuilder authenticationManagerBuilder,
        RegisteredClientConfiguration registeredClientConfiguration,
        ClientRegistrationRepository clientRegistrationRepository,
        AuthApplicationProperties authApplicationProperties
    ) {
        this.clientRegistrationRepository = clientRegistrationRepository;
        this.authApplicationProperties = authApplicationProperties;
        this.authenticationManager = authenticationManagerBuilder.getObject();
        OAuth2AuthorizationService authorizationService = OAuth2ConfigurerUtils.getAuthorizationService(http);
        OAuth2TokenGenerator<? extends OAuth2Token> tokenGenerator = OAuth2ConfigurerUtils.getTokenGenerator(http);
        this.passwordAuthenticationProvider =
            new OAuth2ResourceOwnerPasswordAuthenticationProvider(authenticationManager, authorizationService, tokenGenerator);
        this.registeredClient = registeredClientConfiguration.DEFAULT_REGISTERED_CLIENT;
    }

    /**
     * 单点登录
     * @param code
     * @param client
     * @param response
     * @throws IOException
     */
    @PostMapping("/token")
    public void tokenByCode(@RequestParam String code, @RequestParam String client, HttpServletResponse response) throws IOException {
        ClientRegistration clientRegistration = clientRegistrationRepository.findByRegistrationId(client);
        OAuth2AuthorizationRequest authorizationRequest = OAuth2AuthorizationRequest
            .authorizationCode()
            .clientId(clientRegistration.getClientId())
            .authorizationUri(clientRegistration.getProviderDetails().getAuthorizationUri())
            .redirectUri(clientRegistration.getRedirectUri())
            .build();
        OAuth2AuthorizationResponse authorizationResponse = OAuth2AuthorizationResponse
            .success(code)
            .redirectUri(clientRegistration.getRedirectUri())
            .build();
        OAuth2AuthorizationExchange oAuth2AuthorizationExchange = new OAuth2AuthorizationExchange(
            authorizationRequest,
            authorizationResponse
        );
        OAuth2AuthorizationCodeGrantRequest oAuth2AuthorizationCodeGrantRequest = new OAuth2AuthorizationCodeGrantRequest(
            clientRegistration,
            oAuth2AuthorizationExchange
        );
        DefaultAuthorizationCodeTokenResponseClient defaultAuthorizationCodeTokenResponseClient =
            new DefaultAuthorizationCodeTokenResponseClient();
        OAuth2AccessTokenResponse tokenResponse = defaultAuthorizationCodeTokenResponseClient.getTokenResponse(
            oAuth2AuthorizationCodeGrantRequest
        );

        String username = null;
        String userNameAttributeName = clientRegistration.getProviderDetails().getUserInfoEndpoint().getUserNameAttributeName();
        if (StringUtils.hasText(userNameAttributeName)) {
            if (tokenResponse.getAdditionalParameters().containsKey(userNameAttributeName)) {
                username = tokenResponse.getAdditionalParameters().get(userNameAttributeName).toString();
            } else if (StringUtils.hasText(clientRegistration.getProviderDetails().getUserInfoEndpoint().getUri())) {
                OAuth2UserRequest oAuth2UserRequest = new OAuth2UserRequest(clientRegistration, tokenResponse.getAccessToken());
                DefaultOAuth2UserService oAuth2UserService = new DefaultOAuth2UserService();
                OAuth2User oAuth2User = oAuth2UserService.loadUser(oAuth2UserRequest);
                username = oAuth2User.getName();
            }
        }
        if (StringUtils.hasText(username)) {
            Authentication token = authorize(username, authApplicationProperties.getPassword());
            OAuth2EndpointUtils.sendAccessTokenResponse(response, token);
        } else {
            throw new RuntimeException("找不到用户");
        }
    }

    /**
     * 退出登录
     * @param request
     * @param response
     */
    @GetMapping("/logout")
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null) {
            new SecurityContextLogoutHandler().logout(request, response, auth);
        }
    }

    /**
     * 测试用户密码登录, 正式连接请用oauth2:/oauth2/token
     *
     * @param username
     * @param password
     * @param response
     * @throws IOException
     */
    @PostMapping("/authorize")
    public void login(@RequestParam String username, @RequestParam String password, HttpServletResponse response) throws IOException {
        Authentication token = authorize(username, password);
        OAuth2EndpointUtils.sendAccessTokenResponse(response, token);
    }

    /**
     * 身份认证
     *
     * @param username 用户名
     * @param password 密码
     * @return
     */
    private Authentication authorize(String username, String password) {
        UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(username, password);
        Authentication usernamePasswordAuthentication = authenticationManager.authenticate(authenticationToken);
        OAuth2ClientAuthenticationToken clientPrincipal = new OAuth2ClientAuthenticationToken(
            registeredClient,
            ClientAuthenticationMethod.CLIENT_SECRET_POST,
            usernamePasswordAuthentication
        );
        clientPrincipal.setAuthenticated(usernamePasswordAuthentication.isAuthenticated());
        SecurityContextHolder.getContext().setAuthentication(clientPrincipal);
        Set<String> requestedScopes = Collections.singleton("ui");
        if (AuthorizationServerContextHolder.getContext() == null) {
            AuthorizationServerContextHolder.setContext(DefaultAuthorizationServerContext);
        }
        OAuth2ResourceOwnerPasswordAuthenticationToken resourceOwnerPasswordAuthentication =
            new OAuth2ResourceOwnerPasswordAuthenticationToken(
                AuthorizationGrantType.PASSWORD,
                clientPrincipal,
                requestedScopes,
                Collections.emptyMap()
            );
        return passwordAuthenticationProvider.authenticate(resourceOwnerPasswordAuthentication, usernamePasswordAuthentication);
    }
}
