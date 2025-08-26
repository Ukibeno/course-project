# Use a slim OpenJDK image for a smaller footprint
FROM openjdk:17-jdk-slim

# Set the working directory inside the container
WORKDIR /app

# Copy the JAR file from the Maven build stage
# Assuming your JAR is named target/user-service-0.0.1-SNAPSHOT.jar
COPY target/enrollment-service-0.0.1-SNAPSHOT.jar app.jar

# Expose the port the Spring Boot application runs on
EXPOSE 8083

# Run the application
# Use -Dspring.profiles.active=prod for production deployments
ENTRYPOINT ["java", "-jar", "app.jar"]