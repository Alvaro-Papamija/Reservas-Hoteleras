# ==============================================================================
# Dockerfile Multi-Stage para Backend Spring Boot 3.3.5 (Java 21)
# Optimizado para despliegue en Render, Railway o VPS Docker
# ==============================================================================

# Etapa 1: Compilación con Maven y JDK 21
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B

# Etapa 2: Imagen ligera de ejecución (JRE 21)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Usuario no-root por seguridad
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# Convierte automáticamente postgresql:// (Render) a jdbc:postgresql:// si es necesario
ENTRYPOINT ["sh", "-c", "case \"$DB_URL\" in postgres://*|postgresql://*) export DB_URL=\"jdbc:postgresql://${DB_URL#*@}\" ;; esac; exec java -XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -jar app.jar"]
