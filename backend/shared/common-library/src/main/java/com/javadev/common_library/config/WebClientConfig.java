//package com.javadev.common_library.config;
//
//import org.springframework.cloud.client.loadbalancer.LoadBalanced;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.web.reactive.function.client.WebClient;
//
//import java.time.Duration;
//
//@Configuration
//public class WebClientConfig {
//
//    // @LoadBalanced annotation enables client-side load balancing using Eureka (or similar)
//    // This allows calling services by their Eureka registered names (e.g., "http://user-service/...")
//    @Bean
//    @LoadBalanced
//    public WebClient.Builder loadBalancedWebClientBuilder() {
//        return WebClient.builder()
//                .baseUrl("http://localhost:8080") // Default base URL, overridden by Eureka for service names
//                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(16 * 1024 * 1024)) // Increase buffer size if needed
//                .clientConnector(new org.springframework.http.client.reactive.ReactorClientHttpConnector(
//                        reactor.netty.http.client.HttpClient.create()
//                                .responseTimeout(Duration.ofSeconds(10)) // Global response timeout
//                                .doOnConnected(conn -> conn
//                                        .addHandlerLast(new io.netty.handler.timeout.ReadTimeoutHandler(5)) // Read timeout
//                                        .addHandlerLast(new io.netty.handler.timeout.WriteTimeoutHandler(5))) // Write timeout
//                ));
//    }
//
//    // You might also want a non-load-balanced WebClient for external calls
//    @Bean
//    public WebClient.Builder webClientBuilder() {
//        return WebClient.builder()
//                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(16 * 1024 * 1024))
//                .clientConnector(new org.springframework.http.client.reactive.ReactorClientHttpConnector(
//                        reactor.netty.http.client.HttpClient.create()
//                                .responseTimeout(Duration.ofSeconds(10))
//                                .doOnConnected(conn -> conn
//                                        .addHandlerLast(new io.netty.handler.timeout.ReadTimeoutHandler(5))
//                                        .addHandlerLast(new io.netty.handler.timeout.WriteTimeoutHandler(5)))
//                ));
//    }
//}