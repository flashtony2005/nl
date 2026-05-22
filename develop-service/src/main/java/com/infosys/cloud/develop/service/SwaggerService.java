package com.infosys.cloud.develop.service;

import com.infosys.framework.web.client.OAuth2RestTemplate;
import java.util.*;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingClass;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.cloud.client.serviceregistry.Registration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class SwaggerService {

    public interface SwaggerResources {
        Map<String, List<?>> getResources(Predicate<String> filter);
    }

    @Configuration
    @ConditionalOnClass(name = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
    static class SwaggerCloudServiceConfig {

        @Bean
        @ConditionalOnClass(name = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
        @ConditionalOnBean({ DiscoveryClient.class, OAuth2RestTemplate.class })
        public SwaggerResources swaggerCloudService(
            DiscoveryClient discoveryClient,
            @Autowired(required = false) Registration registration,
            OAuth2RestTemplate oAuth2RestTemplate
        ) {
            return new SwaggerCloudService(discoveryClient, registration, oAuth2RestTemplate);
        }
    }

    @Configuration
    @ConditionalOnMissingClass(value = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
    static class SwaggerSingleServiceConfig {

        @Bean
        @ConditionalOnMissingClass(value = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
        @ConditionalOnMissingBean(type = { "org.springframework.cloud.client.discovery.DiscoveryClient" })
        public SwaggerResources swaggerSingleService() {
            return filter -> Map.of("urls", List.of(Map.of("name", "local - api", "url", "/v3/api-docs/api")));
        }
    }
}

class SwaggerCloudService implements SwaggerService.SwaggerResources {

    DiscoveryClient discoveryClient;

    private Registration registration;

    OAuth2RestTemplate oAuth2RestTemplate;

    private static final String contextPathKey = "management.context-path";

    private static final List<String> ignoreService = Arrays.asList("gateway");

    private static final boolean internal = false;

    public SwaggerCloudService(
        DiscoveryClient discoveryClient,
        @Autowired(required = false) Registration registration,
        OAuth2RestTemplate oAuth2RestTemplate
    ) {
        this.discoveryClient = discoveryClient;
        this.registration = registration;
        this.oAuth2RestTemplate = oAuth2RestTemplate;
    }

    /**
     * 获取服务的swagger resources
     * @param filter 过滤条件
     * @return
     */
    @Override
    public Map<String, List<?>> getResources(Predicate<String> filter) {
        List<Map> resources = new ArrayList<>();
        if (this.registration != null) {
            discoveryClient
                .getServices()
                .stream()
                .filter(s -> !ignoreService.contains(s))
                .filter(filter)
                .forEach(serviceId -> {
                    Optional<ServiceInstance> firstInstance = discoveryClient.getInstances(serviceId).stream().findFirst();
                    if (firstInstance.isPresent()) {
                        ServiceInstance instance = firstInstance.get();
                        Map<String, String> metadata = instance.getMetadata();
                        String contextPath = metadata.get(contextPathKey);
                        String path = StringUtils.isEmpty(contextPath) || contextPath.equals("/") ? "" : contextPath;
                        String url = instance.getUri().toString() + path + "/v3/api-docs/swagger-config";
                        Map response = oAuth2RestTemplate.getForObject(url, Map.class);
                        List<Map> urls = (List<Map>) response.get("urls");
                        resources.addAll(
                            urls
                                .stream()
                                .filter(map -> !map.get("name").equals("management"))
                                .map(resource -> {
                                    resource.put("name", serviceId + " - " + resource.get("name"));
                                    if (internal) {
                                        resource.put("service-id", serviceId);
                                        resource.put("internal-url", instance.getUri().toString() + resource.get("url"));
                                    }
                                    return resource;
                                })
                                .collect(Collectors.toList())
                        );
                    }
                });
        }
        Map<String, List<?>> result = new HashMap<>();
        result.put("urls", resources);
        return result;
    }
}
