package com.infosys.cloud.auth.config;

import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.oidc.OidcScopes;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient;
import org.springframework.security.oauth2.server.authorization.client.RegisteredClientRepository;
import org.springframework.security.oauth2.server.authorization.settings.ClientSettings;
import org.springframework.security.oauth2.server.authorization.settings.TokenSettings;

@Configuration
public class RegisteredClientConfiguration {

    static final String SYSTEM_CLIENT_KEY_PREFIX = "SYS_";

    static final String MICROSERVICE_CLIENT_KEY_PREFIX = "MS_";

    private final RegisteredClientRepository registeredClientRepository;

    private final AuthApplicationProperties properties;

    private final String ssoPage;

    private static final String defaultClientId = SYSTEM_CLIENT_KEY_PREFIX + "browser";

    public final RegisteredClient DEFAULT_REGISTERED_CLIENT;

    public RegisteredClientConfiguration(
        RegisteredClientRepository registeredClientRepository,
        AuthApplicationProperties properties,
        @Value("${page.sso}") String ssoPage
    ) {
        this.registeredClientRepository = registeredClientRepository;
        this.properties = properties;
        this.ssoPage = ssoPage;
        this.DEFAULT_REGISTERED_CLIENT =
            RegisteredClient
                .withId(defaultClientId)
                .clientId("browser")
                .clientSecret("browser")
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_BASIC)
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
                .authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS)
                .authorizationGrantType(AuthorizationGrantType.PASSWORD)
                .redirectUri(ssoPage)
                .scope(OidcScopes.OPENID)
                .scope(OidcScopes.PROFILE)
                .scope("ui")
                .clientSettings(ClientSettings.builder().requireAuthorizationConsent(false).build())
                .tokenSettings(
                    TokenSettings
                        .builder()
                        .accessTokenTimeToLive(Duration.ofMinutes(30))
                        .refreshTokenTimeToLive(Duration.ofMinutes(120))
                        .build()
                )
                .build();
        createClients();
    }

    public void createClients() {
        // @formatter:off
        RegisteredClient defaultClient = registeredClientRepository.findById(DEFAULT_REGISTERED_CLIENT.getId());
        if(defaultClient == null) {
            registeredClientRepository.save(DEFAULT_REGISTERED_CLIENT);
        }

        properties.getServices().forEach(service-> {
            RegisteredClient serviceRegisteredClient = RegisteredClient.withId(MICROSERVICE_CLIENT_KEY_PREFIX + service)
                .clientId(service)
                .clientSecret(service + "_" + properties.getPassword())
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_BASIC)
                .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
                .authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS)
                //.redirectUri("http://127.0.0.1:8080/authorized")
                .scope(OidcScopes.OPENID)
                .scope(OidcScopes.PROFILE)
                .scope("server")
                .clientSettings(ClientSettings.builder().requireAuthorizationConsent(false).build())
                .tokenSettings(TokenSettings.builder().accessTokenTimeToLive(Duration.ofDays(1)).refreshTokenTimeToLive(Duration.ofDays(7)).build())
                .build();
            registeredClientRepository.save(serviceRegisteredClient);
        });
        // @formatter:on
    }
}
