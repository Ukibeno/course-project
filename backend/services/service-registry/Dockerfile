# Use a lightweight OpenJDK JRE base image
# This image contains just the Java Runtime Environment, which is all you need to run your application
FROM eclipse-temurin:17-jre-focal

# Set the working directory inside the container
WORKDIR /app

# Copy your pre-built JAR file from your local target/ directory into the container
# The `ls -la target` command in your terminal will show the exact JAR name to use
COPY target/service-registry-0.0.1-SNAPSHOT.jar app.jar

# Expose the port your Spring Boot application runs on
EXPOSE 8761

# Define the command to run the application when the container starts
ENTRYPOINT ["java", "-jar", "app.jar"]