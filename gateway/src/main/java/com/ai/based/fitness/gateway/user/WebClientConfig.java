package com.ai.based.fitness.gateway.user;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

  @Bean
  @LoadBalanced
  // even when service name of user service changes, i can still access it as service name doesn't change. it allows web client to resolve service name via eureka.
  public WebClient.Builder webClientBuilder() {
    return WebClient.builder();
  }

  @Bean
  public WebClient userServiceWebClient(WebClient.Builder webClientBuilder) {
    return webClientBuilder.build();
//            .baseUrl("http://USER-SERVICE")
//            .build()

  }

}
