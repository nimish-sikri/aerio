package com.ai.based.fitness.activityservice.service;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserValidationService {

  private final WebClient userServiceWebClient;

  public boolean validateUser(String userId) {
    log.info("Calling USER-SERVICE to validate userId={}", userId);

    try {
      Boolean response = userServiceWebClient
              .get()
              .uri("/api/users/{userId}/validate", userId)
              .retrieve()
              .bodyToMono(Boolean.class)
              .block();

      log.info("USER-SERVICE returned: {}", response);
      return Boolean.TRUE.equals(response);

    } catch (Exception e) {
      log.error("User validation failed (this is the REAL error)", e);
      throw new RuntimeException("User service validation failed", e);
    }
  }

}
