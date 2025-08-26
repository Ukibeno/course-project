package com.javadev.course_service;

import com.javadev.common_library.config.OpenApiConfig;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Import;

@SpringBootApplication
@EnableDiscoveryClient
@ComponentScan(basePackages = {
		"com.javadev.course_service",
		"com.javadev.security_library",
		"com.javadev.common_library"
})
@Import(OpenApiConfig.class) // <-- ADD THIS LINE
public class CourseServiceApplication {
	public static void main(String[] args) {
		SpringApplication.run(CourseServiceApplication.class, args);
	}

}
