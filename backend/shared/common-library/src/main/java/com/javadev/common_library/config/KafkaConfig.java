//package com.javadev.common_library.config;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//
//@Configuration
//public class KafkaConfig {
//
//    // This ObjectMapper bean is crucial for serializing/deserializing Java 8 Date/Time types
//    // within Kafka messages (especially for DomainEvent classes).
//    @Bean
//    public ObjectMapper kafkaObjectMapper() {
//        ObjectMapper mapper = new ObjectMapper();
//        mapper.registerModule(new JavaTimeModule());
//        return mapper;
//    }
//
//    // Define common Kafka topics here as constants, or in Constants.java
//    public static final String TOPIC_USER_EVENTS = "user-events-topic";
//    public static final String TOPIC_ENROLLMENT_EVENTS = "enrollment-events-topic";
//    public static final String TOPIC_PAYMENT_EVENTS = "payment-events-topic";
//    public static final String TOPIC_COURSE_EVENTS = "course-events-topic";
//    public static final String TOPIC_NOTIFICATION_EVENTS = "notification-events-topic";
//    // ... add more topics
//}