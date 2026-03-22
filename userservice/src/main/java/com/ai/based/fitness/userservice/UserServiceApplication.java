package com.ai.based.fitness.userservice;

import com.ai.based.fitness.userservice.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@Slf4j
public class UserServiceApplication {

	private final UserRepository userRepository;

	public UserServiceApplication(UserRepository userRepository) {
		this.userRepository = userRepository;
	}

	public static void main(String[] args) {
		SpringApplication.run(UserServiceApplication.class, args);
	}

	@PostConstruct
	public void debugDb() {
		log.info("Users in DB at startup: {}", userRepository.findAll());
	}
}

