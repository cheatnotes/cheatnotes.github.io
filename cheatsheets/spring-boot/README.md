# Spring Boot Cheat Sheet

**Spring Boot 3.5 · Java 17+ · 8080**

Create a Java REST service with Spring MVC, dependency injection, validation, persistence and MockMvc. The worked example is a task tracker. Start with the complete starter below, then try the optional extensions independently.

## Spring Boot commands

Use Bash in a development workspace. Start a new application only in a fresh folder. For an existing project, skip scaffolding and work from its root. For HTTP checks, start your local server in another terminal. Adjust the port and path to your application. The final command group belongs to the separate examples in Starter ZIP.

Choose commands by task. Check covers inspection. Change includes package installation, generated files, builds and tests. Review the target folder and database before changing anything. Stop foreground servers with Ctrl+C.

[Official reference](https://docs.spring.io/spring-boot/maven-plugin/run.html) · 33 commands

### Start a project

**Change** · Download a Maven web starter into a new file. Inspect its Boot version because Initializr chooses the default release. Use a Boot 3.5 project for the included tests.

```bash
curl -fL 'https://start.spring.io/starter.zip?type=maven-project&language=java&dependencies=web&javaVersion=21&baseDir=lab' -o spring-lab.zip
```

### Maven wrapper

**Change** · Extract without replacing existing files. Enter lab before invoking the wrapper.

```bash
unzip -n spring-lab.zip
```

**Check** · Check the JVM selected for local commands against the Java target in pom.xml.

```bash
java -version
```

**Check** · Confirm a full JDK is installed. A runtime-only installation cannot compile application sources.

```bash
javac -version
```

**Check** · Check the wrapper Maven release and Java home. The wrapper may download its distribution on first use.

```bash
./mvnw -v
```

**Change** · Validate the project model before compiling sources. Review parent POM resolution failures here.

```bash
./mvnw validate
```

**Change** · Compile application classes. Diagnose annotation processing failures separately from tests.

```bash
./mvnw compile
```

**Change** · Compile test sources without running test cases. This catches incorrect assertion or mock imports.

```bash
./mvnw test-compile
```

**Change** · Run unit tests with the configured test provider. Check target/surefire-reports for failure details.

```bash
./mvnw test
```

**Change** · Run only the supplied controller test after copying its source into src/test/java.

```bash
./mvnw -Dtest=StatusTest test
```

**Change** · Build the application archive after tests pass. Confirm the executable JAR appears in target.

```bash
./mvnw package
```

**Change** · Run additional verification phases including any configured integration tests or quality gates.

```bash
./mvnw verify
```

**Change** · Trace transitive dependency versions selected by dependency management.

```bash
./mvnw dependency:tree
```

**Change** · Limit the tree to Spring artifacts when investigating mixed framework releases.

```bash
./mvnw dependency:tree '-Dincludes=org.springframework:*'
```

**Change** · Inspect inherited plugin configuration. Keep output private if local build properties contain sensitive values.

```bash
./mvnw help:effective-pom
```

**Change** · Start the application from the workspace. Look for the selected server port in startup logs.

```bash
./mvnw spring-boot:run
```

**Change** · Activate local profile overrides. Verify the database URL points to a development instance.

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

**Change** · Run on a different port without editing the checked-in configuration.

```bash
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8090
```

**Change** · Generate build metadata for diagnostics if the Boot plugin is configured.

```bash
./mvnw spring-boot:build-info
```

**Change** · Build an OCI image using a running Docker daemon. This can pull buildpacks and consume significant disk space.

```bash
./mvnw spring-boot:build-image
```

**Change** · Prefetch dependencies and plugins for a later offline build. Some profile-specific artifacts may still need a connection.

```bash
./mvnw dependency:go-offline
```

**Change** · Run tests with network resolution disabled after warming the Maven cache.

```bash
./mvnw -o test
```

**Change** · Use quiet logging to isolate the supplied configuration binding test during diagnosis.

```bash
./mvnw -Dtest=ConfigTest test -q
```

**Change** · Include exception details when the conditional context test fails at startup.

```bash
./mvnw -Dtest=BeanTest test -e
```

### Local HTTP checks

**Check** · Check response status and headers on a running local app. A 404 still confirms that the listener is responding.

```bash
curl -i http://127.0.0.1:8080/
```

**Check** · Print only the status for a lightweight smoke check. Add an explicit comparison before making it a release gate.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/
```

**Check** · Request the task collection as JSON. Adjust the path if a global prefix or blueprint mounts it elsewhere.

```bash
curl -i -H 'Accept: application/json' http://127.0.0.1:8080/tasks
```

**Check** · Check how the handler processes pagination. Quoting the URL keeps the shell from treating the ampersand as a background operator.

```bash
curl -i 'http://127.0.0.1:8080/tasks?page=2&limit=5'
```

**Check** · Inspect the fallback response. An API should return a useful status without exposing a development stack trace.

```bash
curl -i http://127.0.0.1:8080/no-such-route
```

**Check** · Send HEAD to inspect caching and content headers without downloading a body. A 405 indicates the method is unavailable.

```bash
curl -I http://127.0.0.1:8080/
```

### Run the three examples

**Change** · Exercise a controller with MockMvc. The request returns 200 with ready equal to true. See Working examples for file placement and prerequisites.

```bash
./mvnw -q -Dtest=StatusTest test
```

**Change** · Bind typed configuration. The bound duration equals two seconds. See Working examples for file placement and prerequisites.

```bash
./mvnw -q -Dtest=ConfigTest test
```

**Change** · Check a conditional bean. Both the absent and enabled bean assertions pass. See Working examples for file placement and prerequisites.

```bash
./mvnw -q -Dtest=BeanTest test
```

## Working examples

Use Java 17+ and a Spring Boot 3.5 Maven project with spring-boot-starter-web and spring-boot-starter-test. Copy examples/src into the project root. Run the Maven wrapper beside pom.xml.

### 1. Exercise a controller with MockMvc

Standalone setup mounts only the supplied controller. Check the HTTP status and JSON field together. This focused test does not load application filters or a database.

Save as src/test/java/StatusTest.java and run ./mvnw -q -Dtest=StatusTest test.

```java
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class StatusTest {
  @RestController
  static class Api {
    @GetMapping("/status")
    public java.util.Map<String, Boolean> status() {
      return java.util.Map.of("ready", true);
    }
  }

  @Test void statusIsReady() throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new Api()).build();
    mvc.perform(get("/status")).andExpect(status().isOk())
       .andExpect(jsonPath("$.ready").value(true));
  }
}
```

> **Expected result** · The request returns 200 with ready equal to true.

### 2. Bind typed configuration

Supply an isolated property source and let Spring Boot convert a duration string. This catches unit mistakes before a real client starts waiting on a network timeout.

Save as src/test/java/ConfigTest.java and run ./mvnw -q -Dtest=ConfigTest test.

```java
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.mock.env.MockEnvironment;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ConfigTest {
  @Test void readsDuration() {
    var env = new MockEnvironment().withProperty("client.timeout", "2s");
    var timeout = Binder.get(env).bind("client.timeout", Duration.class).get();
    assertEquals(Duration.ofSeconds(2), timeout);
  }
}
```

> **Expected result** · The bound duration equals two seconds.

### 3. Check a conditional bean

Start a tiny application context with one configuration class. ConditionalOnProperty enables a bean only when its feature flag matches. Test both states to protect the default.

Save as src/test/java/BeanTest.java and run ./mvnw -q -Dtest=BeanTest test.

```java
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.*;
import static org.assertj.core.api.Assertions.assertThat;

class BeanTest {
  @Configuration(proxyBeanMethods = false)
  static class Config {
    @Bean
    @ConditionalOnProperty(name = "feature.active", havingValue = "true")
    String label() { return "active"; }
  }

  @Test void toggle() {
    var runner = new ApplicationContextRunner().withUserConfiguration(Config.class);
    runner.run(ctx -> assertThat(ctx).doesNotHaveBean("label"));
    runner.withPropertyValues("feature.active=true")
          .run(ctx -> assertThat(ctx).hasBean("label"));
  }
}
```

> **Expected result** · Both the absent and enabled bean assertions pass.

## Quick reference

| API or file | When to use it |
| --- | --- |
| `@SpringBootApplication` | Configure component scanning and startup |
| `@RestController` | Serialize method results |
| `@RequestMapping` | Set a shared path |
| `@RequestBody` | Bind a JSON document |
| `@Valid` | Check declared constraints |
| `@Service` | Register business logic |

## Create the project

Create a new project in an empty working directory. Run the final command after saving the starter files. Use the matching Spring Boot 3.5 dependencies for the test imports.

```bash
# Create a Maven Java project at https://start.spring.io/
# Select Spring Web and Validation. Use package com.example.tasks.
cd tasks
./mvnw spring-boot:run
```

### Starter file

Save the following in `src/main/java/com/example/tasks/TasksApplication.java`. The starter ZIP in the page header includes the source, the setup commands and this guide.

Replace the generated application class. The package declaration must agree with the directory. The concurrent map supports independent requests and the atomic sequence gives each new row a unique ID within this process.

```java
package com.example.tasks;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class TasksApplication {
  public static void main(String[] args) {
    SpringApplication.run(TasksApplication.class, args);
  }
}
record Draft(@NotBlank @Size(max=120) String title) {}
record Task(long id, String title, boolean done) {}

@Service
class TaskService {
  private final AtomicLong ids = new AtomicLong();
  private final Map<Long, Task> rows = new ConcurrentHashMap<>();
  Task add(String title) {
    Task row = new Task(ids.incrementAndGet(), title.strip(), false);
    rows.put(row.id(), row);
    return row;
  }
  List<Task> list() {
    return rows.values().stream()
      .sorted(Comparator.comparingLong(Task::id)).toList();
  }
  Optional<Task> find(long id) { return Optional.ofNullable(rows.get(id)); }
}

@RestController
@RequestMapping("/tasks")
class TaskController {
  private final TaskService service;
  TaskController(TaskService service) { this.service = service; }

  @GetMapping
  List<Task> all() { return service.list(); }

  @GetMapping("/{id}")
  ResponseEntity<Task> one(@PathVariable long id) {
    return ResponseEntity.of(service.find(id));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  Task create(@Valid @RequestBody Draft draft) {
    return service.add(draft.title());
  }
}
```

## Configure the port
Put this in src/main/resources/application.properties. The environment variable overrides the default when the process starts.
```properties
server.port=${PORT:8080}
spring.application.name=tasks
```

## Repository alternative
Add Spring Data JPA and an appropriate database driver before using this pattern. Use a separate entity so the JSON contract stays independent of the persistence model.
```java
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

@Entity
class TaskEntity {
  @Id @GeneratedValue Long id;
  String title;
  boolean done;
}
interface TaskRepository extends JpaRepository<TaskEntity, Long> {
  List<TaskEntity> findByDoneFalseOrderByIdAsc();
}
```

## Verify the request pipeline
Create a test in the same package. With Spring Boot 3.5 use the MockMvc auto-configuration import below. Run ./mvnw test.
```java
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class TaskWebTest {
  @Autowired MockMvc mvc;
  @Test void blankTitleFails() throws Exception {
    mvc.perform(post("/tasks").contentType("application/json")
        .content("{\"title\":\" \"}"))
      .andExpect(status().isBadRequest());
  }
}
```

## Exercise the HTTP contract

Start the server, then use a second POSIX shell. These requests target the starter before the extensions. The controller returns a JSON array ordered by the atomic sequence.

### Create and read

```bash
url=http://localhost:8080/tasks
curl -i "$url"
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"Read"}'
curl -i "$url"
```

Expect status 201 for creation and 200 for the list. With empty storage the created object contains these fields. Compare the returned ID before using it in another request.

```json
{"id":1,"title":"Read","done":false}
```

### Reject invalid input

In the same shell, send a title made entirely of spaces.

```bash
curl -i "$url" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"   "}'
```

Expect HTTP 400. Fetch the list again and verify that the number of records is unchanged.

### State and persistence

The starter stores data in process memory. Restarting the application clears the list and multiple workers can return different results. For a shared deployment, use a database-generated key and enforce validation on every write.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| The controller is missing | Keep application classes in the same package or below the application root. |
| Blank input passes validation | Check the Validation starter and the @Valid annotation on the request parameter. |

## Further reading

- [Spring Boot documentation](https://spring.io/guides/gs/rest-service)
- [Compare with ASP.NET Core](../aspnet-core/)
- [Compare with NestJS](../nestjs/)


## Practice lab

### A test uses the wrong configuration

Give a harmless setting distinct values in base and test profiles. Assert its bound value in a focused context test. Compare environment overrides, active profiles and property names before investigating the component that consumes the value.

## Spring Boot reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## SQL

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/data/sql.adoc)

### Configure a DataSource

Java's javadoc:javax.sql.DataSource[] interface provides a standard method of working with database connections. Traditionally, a javadoc:javax.sql.DataSource[] uses a `URL` along with some credentials to establish a database connection.

See the xref:how-to:data-access.adoc#howto.data-access.configure-custom-datasource[] section of the "`How-to Guides`" for more advanced examples, typically to take full control over the configuration of the DataSource.

### Embedded Database Support

It is often convenient to develop applications by using an in-memory embedded database. Obviously, in-memory databases do not provide persistent storage. You need to populate your database when your application starts and be prepared to throw away data when your application ends.

The "`How-to Guides`" section includes a section on how to initialize a database.

Spring Boot can auto-configure embedded H2, HSQL, and Derby (deprecated) databases. You need not provide any connection URLs. You need only include a build dependency to the embedded database that you want to use. If there are multiple embedded databases on the classpath, set the configprop:spring.datasource.embedded-database-connection[] configuration property to control which one is used. Setting the property to `none` disables auto-configuration of an embedded database.

If you are using this feature in your tests, you may notice that the same database is reused by your whole test suite regardless of the number of application contexts that you use. If you want to make sure that each context has a separate embedded database, you should set `spring.datasource.generate-unique-name` to `true`.

For example, the typical POM dependencies would be as follows:

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
	<groupId>org.hsqldb</groupId>
	<artifactId>hsqldb</artifactId>
	<scope>runtime</scope>
</dependency>
```

You need a dependency on `spring-jdbc` for an embedded database to be auto-configured. In this example, it is pulled in transitively through `spring-boot-starter-data-jpa`.

If, for whatever reason, you do configure the connection URL for an embedded database, take care to ensure that the database's automatic shutdown is disabled. If you use H2, you should use `DB_CLOSE_ON_EXIT=FALSE` to do so. If you use HSQLDB, you should ensure that `shutdown=true` is not used. Disabling the database's automatic shutdown lets Spring Boot control when the database is closed, thereby ensuring that it happens once access to the database is no longer needed.

### Connection to a Production Database

Production database connections can also be auto-configured by using a pooling javadoc:javax.sql.DataSource[].

### DataSource Configuration

You should at least specify the URL by setting the configprop:spring.datasource.url[] property. Otherwise, Spring Boot tries to auto-configure an embedded database.

Spring Boot can deduce the JDBC driver class for most databases from the URL. If you need to specify a specific class, you can use the configprop:spring.datasource.driver-class-name[] property.

For a pooling javadoc:javax.sql.DataSource[] to be created, we need to be able to verify that a valid javadoc:java.sql.Driver[] class is available, so we check for that before doing anything. In other words, if you set `spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver`, then that class has to be loadable.

This will set the pool to wait 10000ms before throwing an exception if no connection is available, limit the maximum number of connections to 50 and validate the connection before borrowing it from the pool.

### Supported Connection Pools

If you use the `spring-boot-starter-jdbc` or `spring-boot-starter-data-jpa` starters, you automatically get a dependency to HikariCP.

Tomcat pooling javadoc:javax.sql.DataSource[]

Spring Framework's javadoc:org.springframework.jdbc.datasource.SimpleDriverDataSource[]

H2 javadoc:org.h2.jdbcx.JdbcDataSource[]

PostgreSQL javadoc:org.postgresql.ds.PGSimpleDataSource[]

### Connection to a JNDI DataSource

If you deploy your Spring Boot application to an Application Server, you might want to configure and manage your DataSource by using your Application Server's built-in features and access it by using JNDI.

### Lazy Connection Proxy

With this feature enabled, JDBC Connections are only fetched from the pool when actually necessary. JDBC transaction control can happen without fetching a Connection from the pool or communicating with the database; this will be done lazily on the first creation of a JDBC Statement. To get access to the target auto-configured `DataSource`, use `DataSource.unwrap`.

If you are wrapping the target `DataSource` in a `TransactionAwareDataSourceProxy`, make sure to do so with a `BeanPostProcessor` that has a positive order.

### Using JdbcTemplate

If tuning of SQL exceptions is required, you can define your own `SQLExceptionTranslator` bean so that it is associated with the auto-configured `JdbcTemplate`.

### Using JdbcClient

If you rely on auto-configuration to create the underlying javadoc:org.springframework.jdbc.core.JdbcTemplate[], any customization using `spring.jdbc.template.*` properties is taken into account in the client as well.

### JPA and Spring Data JPA

Hibernate: One of the most popular JPA implementations.

Spring Data JPA: Helps you to implement JPA-based repositories.

Spring ORM: Core ORM support from the Spring Framework.

### Entity Classes

Traditionally, JPA "`Entity`" classes are specified in a `persistence.xml` file. With Spring Boot, this file is not necessary and "`Entity Scanning`" is used instead. By default the auto-configuration packages are scanned.

You can customize entity scanning locations by using the javadoc:org.springframework.boot.persistence.autoconfigure.EntityScan[format=annotation] annotation. See the xref:how-to:data-access.adoc#howto.data-access.separate-entity-definitions-from-spring-configuration[] section of the "`How-to Guides`".

### Spring Data JPA Repositories

For more complex queries, you can annotate your method with Spring Data's javadoc:org.springframework.data.jpa.repository.Query[] annotation.

Spring Data repositories usually extend from the javadoc:org.springframework.data.repository.Repository[] or javadoc:org.springframework.data.repository.CrudRepository[] interfaces. If you use auto-configuration, the auto-configuration packages are searched for repositories.

You can customize the locations to look for repositories using javadoc:org.springframework.data.jpa.repository.config.EnableJpaRepositories[format=annotation].

Spring Data JPA repositories support three different modes of bootstrapping: default, deferred, and lazy. To enable deferred or lazy bootstrapping, set the configprop:spring.data.jpa.repositories.bootstrap-mode[] property to `deferred` or `lazy` respectively. When using deferred bootstrapping, the auto-configured javadoc:org.springframework.boot.jpa.EntityManagerFactoryBuilder[] requires a bootstrap executor and will use the context's javadoc:org.springframework.core.task.AsyncTaskExecutor[], if one can be determined. If more than one exists, the one named `applicationTaskExecutor` will be used.

## Servlet

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/web/servlet.adoc)

If you want to build servlet-based web applications, you can take advantage of Spring Boot's auto-configuration for Spring MVC or Jersey.

You can define as many javadoc:org.springframework.web.servlet.function.RouterFunction[] beans as you like to modularize the definition of the router. Beans can be ordered if you need to apply a precedence.

### Spring MVC Auto-configuration

Inclusion of javadoc:org.springframework.web.servlet.view.ContentNegotiatingViewResolver[] and javadoc:org.springframework.web.servlet.view.BeanNameViewResolver[] beans.

Support for serving static resources, including support for WebJars (covered later in this document).

Automatic registration of javadoc:org.springframework.core.convert.converter.Converter[], javadoc:org.springframework.core.convert.converter.GenericConverter[], and javadoc:org.springframework.format.Formatter[] beans.

Support for javadoc:org.springframework.http.converter.HttpMessageConverters[] (covered later in this document).

Automatic registration of javadoc:org.springframework.validation.MessageCodesResolver[] (covered later in this document).

Automatic use of a javadoc:org.springframework.web.bind.support.ConfigurableWebBindingInitializer[] bean (covered later in this document).

### Spring MVC Conversion Service

If you want to customize the javadoc:org.springframework.core.convert.ConversionService[] used by Spring MVC, you can provide a javadoc:org.springframework.web.servlet.config.annotation.WebMvcConfigurer[] bean with an `addFormatters` method. From this method you can register any converter that you like, or you can delegate to the static methods available on javadoc:org.springframework.boot.convert.ApplicationConversionService[].

### HttpMessageConverters

Spring MVC uses the javadoc:org.springframework.http.converter.HttpMessageConverter[] interface to convert HTTP requests and responses. Sensible defaults are included out of the box. For example, objects can be automatically converted to JSON (by using the Jackson library) or XML (by using the Jackson XML extension, if available, or by using JAXB if the Jackson XML extension is not available). By default, strings are encoded in `UTF-8`.

Any javadoc:org.springframework.http.converter.HttpMessageConverter[] bean that is present in the context is added to the list of converters. You can also override default converters in the same way.

If you need to add or customize converters, you can declare one or more javadoc:org.springframework.boot.http.converter.autoconfigure.ClientHttpMessageConvertersCustomizer[] or javadoc:org.springframework.boot.http.converter.autoconfigure.ServerHttpMessageConvertersCustomizer[] as beans. There, you can choose whether converter instances should be added before default ones (`addCustomConverter`) or if they should override a specific default converter (like `withJsonConverter`).

### MessageCodesResolver

Spring MVC has a strategy for generating error codes for rendering error messages from binding errors: javadoc:org.springframework.validation.MessageCodesResolver[]. If you set the configprop:spring.mvc.message-codes-resolver-format[] property `PREFIX_ERROR_CODE` or `POSTFIX_ERROR_CODE`, Spring Boot creates one for you (see the enumeration in javadoc:org.springframework.validation.DefaultMessageCodesResolver$Format[]).

### Static Content

By default, Spring Boot serves static content from a directory called `/static` (or `/public` or `/resources` or `/META-INF/resources`) in the classpath or from the root of the javadoc:jakarta.servlet.ServletContext[]. It uses the javadoc:org.springframework.web.servlet.resource.ResourceHttpRequestHandler[] from Spring MVC so that you can modify that behavior by adding your own javadoc:org.springframework.web.servlet.config.annotation.WebMvcConfigurer[] and overriding the `addResourceHandlers` method.

In a stand-alone web application, the default servlet from the container is not enabled. It can be enabled using the configprop:server.servlet.register-default-servlet[] property.

The default servlet acts as a fallback, serving content from the root of the javadoc:jakarta.servlet.ServletContext[] if Spring decides not to handle it. Most of the time, this does not happen (unless you modify the default MVC configuration), because Spring can always handle requests through the javadoc:org.springframework.web.servlet.DispatcherServlet[].

You can also customize the static resource locations by using the configprop:spring.web.resources.static-locations[] property (replacing the default values with a list of directory locations). The root servlet context path, `"/"`, is automatically added as a location as well.

In addition to the "`standard`" static resource locations mentioned earlier, a special case is made for Webjars content. By default, any resources with a path in `+/webjars/+` are served from jar files if they are packaged in the Webjars format. The path can be customized with the configprop:spring.mvc.webjars-path-pattern[] property.

Do not use the `src/main/webapp` directory if your application is packaged as a jar. Although this directory is a common standard, it works *only* with war packaging, and it is silently ignored by most build tools if you generate a jar.

Spring Boot also supports the advanced resource handling features provided by Spring MVC, allowing use cases such as cache-busting static resources or using version agnostic URLs for Webjars.

To use version agnostic URLs for Webjars, add the `org.webjars:webjars-locator-lite` dependency. Then declare your Webjar. Using jQuery as an example, adding `"/webjars/jquery/jquery.min.js"` results in `"/webjars/jquery/x.y.z/jquery.min.js"` where `x.y.z` is the Webjar version.

Links to resources are rewritten in templates at runtime, thanks to a javadoc:org.springframework.web.servlet.resource.ResourceUrlEncodingFilter[] that is auto-configured for Thymeleaf and FreeMarker. You should manually declare this filter when using JSPs. Other template engines are currently not automatically supported but can be with custom template macros/helpers and the use of the javadoc:org.springframework.web.servlet.resource.ResourceUrlProvider[].

With this configuration, JavaScript modules located under "/js/lib/" use a fixed versioning strategy ("/v12/js/lib/mymodule.js"), while other resources still use the content one ().

This feature has been thoroughly described in a dedicated blog post and in Spring Framework's {url-spring-framework-docs}/web/webmvc/mvc-config/static-resources.html[reference documentation].

### Welcome Page

Spring Boot supports both static and templated welcome pages. It first looks for an `index.html` file in the configured static content locations. If one is not found, it then looks for an `index` template. If either is found, it is automatically used as the welcome page of the application.

## Metrics

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/actuator/metrics.adoc)

xref:actuator/metrics.adoc#actuator.metrics.export.atlas[]

xref:actuator/metrics.adoc#actuator.metrics.export.datadog[]

xref:actuator/metrics.adoc#actuator.metrics.export.dynatrace[]

xref:actuator/metrics.adoc#actuator.metrics.export.elastic[]

xref:actuator/metrics.adoc#actuator.metrics.export.ganglia[]

xref:actuator/metrics.adoc#actuator.metrics.export.graphite[]

xref:actuator/metrics.adoc#actuator.metrics.export.humio[]

xref:actuator/metrics.adoc#actuator.metrics.export.influx[]

xref:actuator/metrics.adoc#actuator.metrics.export.jmx[]

xref:actuator/metrics.adoc#actuator.metrics.export.kairos[]

xref:actuator/metrics.adoc#actuator.metrics.export.newrelic[]

xref:actuator/metrics.adoc#actuator.metrics.export.otlp[]

xref:actuator/metrics.adoc#actuator.metrics.export.prometheus[]

xref:actuator/metrics.adoc#actuator.metrics.export.simple[] (in-memory)

xref:actuator/metrics.adoc#actuator.metrics.export.stackdriver[]

xref:actuator/metrics.adoc#actuator.metrics.export.statsd[]

### Getting Started

Spring Boot auto-configures a composite javadoc:io.micrometer.core.instrument.MeterRegistry[] and adds a registry to the composite for each of the supported implementations that it finds on the classpath. Having a dependency on `micrometer-registry-\{system}` in your runtime classpath is enough for Spring Boot to configure the registry.

In tests that use `spring-boot-micrometer-metrics-test`, the global registry is disabled by default. If you want to use the global registry in such a test, annotate it with javadoc:org.springframework.boot.micrometer.metrics.test.autoconfigure.AutoConfigureMetrics[format=annotation] using `useGlobalRegistry = true`, or set the configprop:management.metrics.use-global-registry[] property explicitly to `true`.

Spring Boot also configures built-in instrumentation that you can control through configuration or dedicated annotation markers.

### Supported Monitoring Systems

This section briefly describes each of the supported monitoring systems.

### Dynatrace

Configuration properties in the `v1` namespace apply only when exporting to the {url-dynatrace-docs-shortlink}/api-metrics[Timeseries v1 API]. Support for the V1 API is deprecated.

Configuration properties in the `v2` namespace apply only when exporting to the {url-dynatrace-docs-shortlink}/api-metrics-v2-post-datapoints[Metrics v2 API].

Note that this integration can export only to either the `v1` or `v2` version of the API at a time, with `v2` being strongly recommended due to the deprecation of the v1 API. If the `device-id` (required for v1 but not used in v2) is set in the `v1` namespace, metrics are exported to the `v1` endpoint. Otherwise, `v2` is assumed.

### v2 API

You can use the v2 API in two ways.

### Auto-configuration

Dynatrace auto-configuration is available for hosts that are monitored by the OneAgent or by the Dynatrace Operator for Kubernetes.

Local OneAgent: If a OneAgent is running on the host, metrics are automatically exported to the {url-dynatrace-docs-shortlink}/local-api[local OneAgent ingest endpoint]. The ingest endpoint forwards the metrics to the Dynatrace backend.

Dynatrace Kubernetes Operator: When running in Kubernetes with the Dynatrace Operator installed, the registry will automatically pick up your endpoint URI and API token from the operator instead.

This is the default behavior and requires no special setup beyond a dependency on `io.micrometer:micrometer-registry-dynatrace`.

### Manual Configuration

Metric key prefix: Sets a prefix that is prepended to all exported metric keys.

Enrich with Dynatrace metadata: If a OneAgent or Dynatrace operator is running, enrich metrics with additional metadata (for example, about the host, process, or pod).

Default dimensions: Specify key-value pairs that are added to all exported metrics. If tags with the same key are specified with Micrometer, they overwrite the default dimensions.

Use Dynatrace Summary instruments: In some cases the Micrometer Dynatrace registry created metrics that were rejected. In Micrometer 1.9.x, this was fixed by introducing Dynatrace-specific summary instruments. Setting this toggle to `false` forces Micrometer to fall back to the behavior that was the default before 1.9.x. It should only be used when encountering problems while migrating from Micrometer 1.8.x to 1.9.x.

Export meter metadata: Starting from Micrometer 1.12.0, the Dynatrace exporter will also export meter metadata, such as unit and description by default. Use the `export-meter-metadata` toggle to turn this feature off.

### v1 API (Deprecated)

For the v1 API, you must specify the base environment URI without a path, as the v1 endpoint path is added automatically.

## Logging

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/features/logging.adoc)

Spring Boot uses Commons Logging for all internal logging but leaves the underlying log implementation open. Default configurations are provided for {apiref-openjdk}/java.logging/java/util/logging/package-summary.html[Java Util Logging], Log4j2, and Logback. In each case, loggers are pre-configured to use console output with optional file output also available.

By default, if you use the starters, Logback is used for logging. Appropriate Logback routing is also included to ensure that dependent libraries that use Java Util Logging, Commons Logging, Log4J, or SLF4J all work correctly.

There are a lot of logging frameworks available for Java. Do not worry if the above list seems confusing. Generally, you do not need to change your logging dependencies and the Spring Boot defaults work just fine.

When you deploy your application to a servlet container or application server, logging performed with the Java Util Logging API is not routed into your application's logs. This prevents logging performed by the container or other applications that have been deployed to it from appearing in your application's logs.

### Log Format

Date and Time: Millisecond precision and easily sortable.

A `---` separator to distinguish the start of actual log messages.

Application name: Enclosed in square brackets (logged by default only if configprop:spring.application.name[] is set)

Application group: Enclosed in square brackets (logged by default only if configprop:spring.application.group[] is set)

Thread name: Enclosed in square brackets (may be truncated for console output).

Correlation ID: If tracing is enabled (not shown in the sample above)

Logger name: This is usually the source class name (often abbreviated).

Logback does not have a `FATAL` level. It is mapped to `ERROR`.

If you have a configprop:spring.application.name[] property but don't want it logged you can set configprop:logging.include-application-name[] to `false`.

If you have a configprop:spring.application.group[] property but don't want it logged you can set configprop:logging.include-application-group[] to `false`.

### Console Output

The default log configuration echoes messages to the console as they are written. By default, `ERROR`-level, `WARN`-level, and `INFO`-level messages are logged. You can also enable a "`debug`" mode by starting your application with a `--debug` flag.

```shell
$ java -jar myapp.jar --debug
```

You can also specify `debug=true` in your `application.properties`.

When the debug mode is enabled, a selection of core loggers (embedded container, Hibernate, and Spring Boot) are configured to output more information. Enabling the debug mode does _not_ configure your application to log all messages with `DEBUG` level.

Alternatively, you can enable a "`trace`" mode by starting your application with a `--trace` flag (or `trace=true` in your `application.properties`). Doing so enables trace logging for a selection of core loggers (embedded container, Hibernate schema generation, and the whole Spring portfolio).

If you want to disable console-based logging, you can set the configprop:logging.console.enabled[] property to `false`.

### Color-coded Output

If your terminal supports ANSI, color output is used to aid readability. You can set `spring.output.ansi.enabled` to a javadoc:org.springframework.boot.ansi.AnsiOutput$Enabled[supported value] to override the auto-detection.

### File Output

By default, Spring Boot logs only to the console and does not write log files. If you want to write log files in addition to the console output, you need to set a configprop:logging.file.name[] or configprop:logging.file.path[] property (for example, in your `application.properties`). If both properties are set, `logging.file.path` is ignored and only `logging.file.name` is used.

The location can be absolute or relative to the current directory.

The directory can be absolute or relative to the current directory.

Log files rotate when they reach 10 MB and, as with console output, `ERROR`-level, `WARN`-level, and `INFO`-level messages are logged by default. Note that Log4J2 requires `logging.file.path` to be set with such configuration.

Logging properties are independent of the actual logging infrastructure. As a result, specific configuration keys (such as `logback.configurationFile` for Logback) are not managed by spring Boot.

### File Rotation

If you are using Logback or Log4j2, it is possible to fine-tune log rotation settings using your `application.properties` or `application.yaml` file. For all other logging system, you will need to configure rotation settings directly yourself.

### Log Levels

All the supported logging systems can have the logger levels set in the Spring javadoc:org.springframework.core.env.Environment[] (for example, in `application.properties`) by using `+logging.level.=+` where `level` is one of TRACE, DEBUG, INFO, WARN, ERROR, FATAL, or OFF. The `root` logger can be configured by using `logging.level.root`.

It is also possible to set logging levels using environment variables. For example, `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=DEBUG` will set `org.springframework.web` to `DEBUG`.

The above approach will only work for package level logging. Since relaxed binding always converts environment variables to lowercase, it is not possible to configure logging for an individual class in this way. If you need to configure logging for a class, you can use the `SPRING_APPLICATION_JSON` variable.

### Log Groups

It is often useful to be able to group related loggers together so that they can all be configured at the same time. For example, you might commonly change the logging levels for _all_ Tomcat related loggers, but you can not easily remember top level packages.

## Profiles

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/features/profiles.adoc)

You could also specify it on the command line by using the following switch: `--spring.profiles.active=dev,hsqldb`.

`spring.profiles.active` and `spring.profiles.default` can only be used in non-profile-specific documents. This means they cannot be included in profile specific files or documents activated by `spring.config.activate.on-profile`.

The configprop:spring.profiles.active[] property follows the same ordering rules as other properties. The highest javadoc:org.springframework.core.env.PropertySource[] wins. This means that you can specify active profiles in `application.properties` and then *replace* them by using the command line switch.

See the "`Externalized Configuration`"

By default, profile names in Spring Boot may contain letters, numbers, or permitted characters (`-`, `_`, `.`, `+`, `@`). In addition, they can only start and end with a letter or number.

### Adding Active Profiles

Included profiles are added before any configprop:spring.profiles.active[] profiles.

The configprop:spring.profiles.include[] property is processed for each property source, as such the usual complex type merging rules for lists do not apply.

Similar to `spring.profiles.active`, `spring.profiles.include` can only be used in non-profile-specific documents. This means it cannot be included in profile specific files or documents activated by `spring.config.activate.on-profile`.

Profile groups, which are described in the next section can also be used to add active profiles if a given profile is active.

### Profile Groups

Occasionally the profiles that you define and use in your application are too fine-grained and become cumbersome to use. For example, you might have `proddb` and `prodmq` profiles that you use to enable database and messaging features independently.

To help with this, Spring Boot lets you define profile groups. A profile group allows you to define a logical name for a related group of profiles.

For example, we can create a `production` group that consists of our `proddb` and `prodmq` profiles.

Our application can now be started using `--spring.profiles.active=production` to activate the `production`, `proddb` and `prodmq` profiles in one hit.

Similar to `spring.profiles.active` and `spring.profiles.include`, `spring.profiles.group` can only be used in non-profile-specific documents. This means it cannot be included in profile specific files or documents activated by `spring.config.activate.on-profile`.

### Programmatically Setting Profiles

You can programmatically set active profiles by calling `SpringApplication.setAdditionalProfiles(...)` before your application runs. It is also possible to activate profiles by using Spring's javadoc:org.springframework.core.env.ConfigurableEnvironment[] interface.

### Profile-specific Configuration Files

Profile-specific variants of both `application.properties` (or `application.yaml`) and files referenced through javadoc:org.springframework.boot.context.properties.ConfigurationProperties[format=annotation] are considered as files and loaded. See xref:features/external-config.adoc#features.external-config.files.profile-specific[] for details.

## Endpoints

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/actuator/endpoints.adoc)

Actuator endpoints let you monitor and interact with your application. Spring Boot includes a number of built-in endpoints and lets you add your own. For example, the `health` endpoint provides basic application health information.

You can control access to each individual endpoint and expose them (make them remotely accessible) over HTTP or JMX. An endpoint is considered to be available when access to it is permitted and it is exposed. The built-in endpoints are auto-configured only when they are available. Most applications choose exposure over HTTP, where the ID of the endpoint and a prefix of `/actuator` is mapped to a URL. For example, by default, the `health` endpoint is mapped to `/actuator/health`.

Requires an javadoc:org.springframework.boot.actuate.audit.AuditEventRepository[] bean.

Requires one or more javadoc:org.flywaydb.core.Flyway[] beans.

Requires an javadoc:org.springframework.boot.actuate.web.exchanges.HttpExchangeRepository[] bean.

Requires a dependency on `spring-integration-core`.

Requires one or more javadoc:{url-liquibase-javadoc}/liquibase.Liquibase[] beans.

Requires a servlet-based web application that uses Spring Session.

Only works when using jar packaging. Disabled by default.

Requires the javadoc:org.springframework.boot.SpringApplication[] to be configured with a javadoc:org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup[].

On a HotSpot JVM, an `HPROF`-format file is returned. On an OpenJ9 JVM, a `PHD`-format file is returned.

Supports the use of the HTTP `Range` header to retrieve part of the log file's content.

Requires a dependency on `micrometer-registry-prometheus`.

### Controlling Access to Endpoints

Inaccessible endpoints are removed entirely from the application context. If you want to change only the technologies over which an endpoint is exposed, use the `include` and `exclude` properties instead.

### Limiting Access

Application-wide endpoint access can be limited using the configprop:management.endpoints.access.max-permitted[] property. This property takes precedence over the default access or an individual endpoint's access level. Set it to `none` to make all endpoints inaccessible. Set it to `read-only` to only allow read access to endpoints.

### Exposing Endpoints

By default, only the health endpoint is exposed over HTTP and JMX. Since Endpoints may contain sensitive information, you should carefully consider when to expose them.

The `include` property lists the IDs of the endpoints that are exposed. The `exclude` property lists the IDs of the endpoints that should not be exposed. The `exclude` property takes precedence over the `include` property. You can configure both the `include` and the `exclude` properties with a list of endpoint IDs.

`*` has a special meaning in YAML, so be sure to add quotation marks if you want to include (or exclude) all endpoints.

If your application is exposed publicly, we strongly recommend that you also secure your endpoints.

If you want to implement your own strategy for when endpoints are exposed, you can register an javadoc:org.springframework.boot.actuate.endpoint.EndpointFilter[] bean.

### Security

For security purposes, only the `/health` endpoint is exposed over HTTP by default. You can use the configprop:management.endpoints.web.exposure.include[] property to configure the endpoints that are exposed.

Before setting the `management.endpoints.web.exposure.include`, ensure that the exposed actuators do not contain sensitive information, are secured by placing them behind a firewall, or are secured by something like Spring Security.

If Spring Security is on the classpath and no other javadoc:org.springframework.security.web.SecurityFilterChain[] bean is present, all actuators other than `/health` are secured by Spring Boot auto-configuration. If you define a custom javadoc:org.springframework.security.web.SecurityFilterChain[] bean, Spring Boot auto-configuration backs off and lets you fully control the actuator access rules.

If you wish to configure custom security for HTTP endpoints (for example, to allow only users with a certain role to access them), Spring Boot provides some convenient javadoc:org.springframework.security.web.util.matcher.RequestMatcher[] objects that you can use in combination with Spring Security.

The preceding example uses `EndpointRequest.toAnyEndpoint()` to match a request to any endpoint and then ensures that all have the `ENDPOINT_ADMIN` role. Several other matcher methods are also available on javadoc:org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest[]. See the API documentation for details.

When matching for Actuator endpoints, `EndpointRequest.to("endpoint")` will consider the endpoint root and all its subpaths, effectively matching `"/actuator/endpoint/"` even if the endpoint does not declare nested routes.

In both of the preceding examples, the configuration applies only to the actuator endpoints. Since Spring Boot's security configuration backs off completely in the presence of any javadoc:org.springframework.security.web.SecurityFilterChain[] bean, you need to configure an additional javadoc:org.springframework.security.web.SecurityFilterChain[] bean with rules that apply to the rest of the application.

### Cross Site Request Forgery Protection

Since Spring Boot relies on Spring Security's defaults, CSRF protection is turned on by default. This means that the actuator endpoints that require a `POST` (shutdown and loggers endpoints), a `PUT`, or a `DELETE` get a 403 (forbidden) error when the default security configuration is in use.

We recommend disabling CSRF protection completely only if you are creating a service that is used by non-browser clients.

You can find additional information about CSRF protection in the {url-spring-security-docs}/features/exploits/csrf.html[Spring Security Reference Guide].

## External config

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/features/external-config.adoc)

Spring Boot lets you externalize your configuration so that you can work with the same application code in different environments. You can use a variety of external configuration sources including Java properties files, YAML files, environment variables, and command-line arguments.

Property values can be injected directly into your beans by using the javadoc:org.springframework.beans.factory.annotation.Value[format=annotation] annotation, accessed through Spring's javadoc:org.springframework.core.env.Environment[] abstraction, or be bound to structured objects through javadoc:org.springframework.boot.context.properties.ConfigurationProperties[format=annotation].

Spring Boot uses a very particular javadoc:org.springframework.core.env.PropertySource[] order that is designed to allow sensible overriding of values. Later property sources can override the values defined in earlier ones.

It is recommended to stick with one format for your entire application. If you have configuration files with both `.properties` and YAML format in the same location, `.properties` takes precedence.

If you use environment variables rather than system properties, most operating systems disallow period-separated key names, but you can use underscores instead (for example, configprop:spring.config.name[format=envvar] instead of configprop:spring.config.name[]). See xref:features/external-config.adoc#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables[] for details.

If your application runs in a servlet container or application server, then JNDI properties (in `java:comp/env`) or servlet context initialization parameters can be used instead of, or as well as, environment variables or system properties.

On your application classpath (for example, inside your jar) you can have an `application.properties` file that provides a sensible default property value for `name`. When running in a new environment, an `application.properties` file can be provided outside of your jar that overrides the `name`. For one-off testing, you can launch with a specific command line switch (for example, `java -jar app.jar --name="Spring"`).

The `env` and `configprops` endpoints can be useful in determining why a property has a particular value. You can use these two endpoints to diagnose unexpected property values. See the Production ready features section for details.

### Accessing Command Line Properties

By default, javadoc:org.springframework.boot.SpringApplication[] converts any command line option arguments (that is, arguments starting with `--`, such as `--server.port=9000`) to a `property` and adds them to the Spring javadoc:org.springframework.core.env.Environment[]. As mentioned previously, command line properties always take precedence over file-based property sources.

If you do not want command line properties to be added to the javadoc:org.springframework.core.env.Environment[], you can disable them by using `SpringApplication.setAddCommandLineProperties(false)`.

### JSON Application Properties

Environment variables and system properties often have restrictions that mean some property names cannot be used. To help with this, Spring Boot allows you to encode a block of properties into a single JSON structure.

When your application starts, any `spring.application.json` or `SPRING_APPLICATION_JSON` properties will be parsed and added to the javadoc:org.springframework.core.env.Environment[].

For example, the `SPRING_APPLICATION_JSON` property can be supplied on the command line in a UN{asterisk}X shell as an environment variable:

```shell
$ SPRING_APPLICATION_JSON='{"my":{"name":"test"}}' java -jar myapp.jar
```

In the preceding example, you end up with `my.name=test` in the Spring javadoc:org.springframework.core.env.Environment[].

The same JSON can also be provided as a system property:

```shell
$ java -Dspring.application.json='{"my":{"name":"test"}}' -jar myapp.jar
```

Or you could supply the JSON by using a command line argument:

```shell
$ java -jar myapp.jar --spring.application.json='{"my":{"name":"test"}}'
```

If you are deploying to a classic Application Server, you could also use a JNDI variable named `java:comp/env/spring.application.json`.

Although `null` values from the JSON will be added to the resulting property source, the javadoc:org.springframework.core.env.PropertySourcesPropertyResolver[] treats `null` properties as missing values. This means that the JSON cannot override properties from lower order property sources with a `null` value.

### External Application Properties

The list is ordered by precedence (with values from lower items overriding earlier ones). Documents from the loaded files are added as javadoc:org.springframework.core.env.PropertySource[] instances to the Spring javadoc:org.springframework.core.env.Environment[].

If you do not like `application` as the configuration file name, you can switch to another file name by specifying a configprop:spring.config.name[] environment property. For example, to look for `myproject.properties` and `myproject.yaml` files you can run your application as follows:

```shell
$ java -jar myproject.jar --spring.config.name=myproject
```

You can also refer to an explicit location by using the configprop:spring.config.location[] environment property. This property accepts a comma-separated list of one or more locations to check.

Use the prefix `optional:` if the locations are optional and you do not mind if they do not exist.

`spring.config.name`, `spring.config.location`, and `spring.config.additional-location` are used very early to determine which files have to be loaded. They must be defined as an environment property (typically an OS environment variable, a system property, or a command-line argument).

If `spring.config.location` contains directories (as opposed to files), they should end in `/`. At runtime they will be appended with the names generated from `spring.config.name` before being loaded. Files specified in `spring.config.location` are imported directly.

Both directory and file location values are also expanded to check for profile-specific files. For example, if you have a `spring.config.location` of `classpath:myconfig.properties`, you will also find appropriate `classpath:myconfig-.properties` files are loaded.

In most situations, each configprop:spring.config.location[] item you add will reference a single file or directory. Locations are processed in the order that they are defined and later ones can override the values of earlier ones.

If you have a complex location setup, and you use profile-specific configuration files, you may need to provide further hints so that Spring Boot knows how they should be grouped. A location group is a collection of locations that are all considered at the same level. For example, you might want to group all classpath locations, then all external locations. Items within a location group should be separated with `;`. See the example in the xref:features/external-config.adoc#features.external-config.files.profile-specific[] section for more details.

## Auto configuration

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/using/auto-configuration.adoc)

Spring Boot auto-configuration attempts to automatically configure your Spring application based on the jar dependencies that you have added. For example, if `HSQLDB` is on your classpath, and you have not manually configured any database connection beans, then Spring Boot auto-configures an in-memory database.

You need to opt-in to auto-configuration by adding the javadoc:org.springframework.boot.autoconfigure.EnableAutoConfiguration[format=annotation] or javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] annotations to one of your javadoc:org.springframework.context.annotation.Configuration[format=annotation] classes.

You should only ever add one javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] or javadoc:org.springframework.boot.autoconfigure.EnableAutoConfiguration[format=annotation] annotation. We generally recommend that you add one or the other to your primary javadoc:org.springframework.context.annotation.Configuration[format=annotation] class only.

### Gradually Replacing Auto-configuration

Auto-configuration is non-invasive. At any point, you can start to define your own configuration to replace specific parts of the auto-configuration. For example, if you add your own javadoc:javax.sql.DataSource[] bean, the default embedded database support backs away.

If you need to find out what auto-configuration is currently being applied, and why, start your application with the `--debug` switch. Doing so enables debug logs for a selection of core loggers and logs a conditions report to the console.

### Disabling Specific Auto-configuration Classes

If the class is not on the classpath, you can use the `excludeName` attribute of the annotation and specify the fully qualified name instead. If you prefer to use javadoc:org.springframework.boot.autoconfigure.EnableAutoConfiguration[format=annotation] rather than javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation], `exclude` and `excludeName` are also available. Finally, you can also control the list of auto-configuration classes to exclude by using the configprop:spring.autoconfigure.exclude[] property.

You can define exclusions both at the annotation level and by using the property.

Even though auto-configuration classes are `public`, the only aspect of the class that is considered public API is the name of the class which can be used for disabling the auto-configuration. The actual contents of those classes, such as nested configuration classes or bean methods are for internal use only and we do not recommend using those directly.

### Auto-configuration Packages

Auto-configuration packages are the packages that various auto-configured features look in by default when scanning for things such as entities and Spring Data repositories. The javadoc:org.springframework.boot.autoconfigure.EnableAutoConfiguration[format=annotation] annotation (either directly or through its presence on javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation]) determines the default auto-configuration package. Additional packages can be configured using the javadoc:org.springframework.boot.autoconfigure.AutoConfigurationPackage[format=annotation] annotation.

## Spring application

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/features/spring-application.adoc)

By default, `INFO` logging messages are shown, including some relevant startup details, such as the user that launched the application. If you need a log level other than `INFO`, you can set it, as described in xref:features/logging.adoc#features.logging.log-levels[]. The application version is determined using the implementation version from the main application class's package. Startup information logging can be turned off by setting `spring.main.log-startup-info` to `false`. This will also turn off logging of the application's active profiles.

To add additional logging during startup, you can override `logStartupInfo(boolean)` in a subclass of javadoc:org.springframework.boot.SpringApplication[].

### Startup Failure

Spring Boot provides numerous javadoc:org.springframework.boot.diagnostics.FailureAnalyzer[] implementations, and you can add your own.

If no failure analyzers are able to handle the exception, you can still display the full conditions report to better understand what went wrong. To do so, you need to enable the `debug` property or enable `DEBUG` logging for javadoc:org.springframework.boot.autoconfigure.logging.ConditionEvaluationReportLoggingListener[].

For instance, if you are running your application by using `java -jar`, you can enable the `debug` property as follows:

```shell
$ java -jar myproject-0.0.1-SNAPSHOT.jar --debug
```

### Lazy Initialization

javadoc:org.springframework.boot.SpringApplication[] allows an application to be initialized lazily. When lazy initialization is enabled, beans are created as they are needed rather than during application startup. As a result, enabling lazy initialization can reduce the time that it takes your application to start. In a web application, enabling lazy initialization will result in many web-related beans not being initialized until an HTTP request is received.

A downside of lazy initialization is that it can delay the discovery of a problem with the application. If a misconfigured bean is initialized lazily, a failure will no longer occur during startup and the problem will only become apparent when the bean is initialized. Care must also be taken to ensure that the JVM has sufficient memory to accommodate all of the application's beans and not just those that are initialized during startup. For these reasons, lazy initialization is not enabled by default and it is recommended that fine-tuning of the JVM's heap size is done before enabling lazy initialization.

If you want to disable lazy initialization for certain beans while using lazy initialization for the rest of the application, you can explicitly set their lazy attribute to false using the `@Lazy(false)` annotation.

### Customizing the Banner

The banner that is printed on start up can be changed by adding a `banner.txt` file to your classpath or by setting the configprop:spring.banner.location[] property to the location of such a file. If the file has an encoding other than UTF-8, you can set `spring.banner.charset`.

For example, `Implementation-Version: 1.0` is printed as `1.0`.

For example `Implementation-Title: MyApp` is printed as `MyApp`.

The `SpringApplication.setBanner(...)` method can be used if you want to generate a banner programmatically. Use the javadoc:org.springframework.boot.Banner[] interface and implement your own `printBanner()` method.

You can also use the configprop:spring.main.banner-mode[] property to determine if the banner has to be printed on javadoc:java.lang.System#out[] (`console`), sent to the configured logger (`log`), or not produced at all (`off`).

The printed banner is registered as a singleton bean under the following name: `springBootBanner`.

The `application.title`, `application.version`, and `application.formatted-version` properties are only available if you are using `java -jar` or `java -cp` with Spring Boot launchers. The values will not be resolved if you are running an unpacked jar and starting it with `java -cp ` or running your application as a native image.

To use the `application.*` properties, launch your application as a packed jar using `java -jar` or as an unpacked jar using `java org.springframework.boot.loader.launch.JarLauncher`. This will initialize the `application.*` banner properties before building the classpath and launching your app.

### Customizing SpringApplication

The constructor arguments passed to javadoc:org.springframework.boot.SpringApplication[] are configuration sources for Spring beans. In most cases, these are references to javadoc:org.springframework.context.annotation.Configuration[format=annotation] classes, but they could also be direct references javadoc:org.springframework.stereotype.Component[format=annotation] classes.

It is also possible to configure the javadoc:org.springframework.boot.SpringApplication[] by using an `application.properties` file. See xref:features/external-config.adoc[] for details.

For a complete list of the configuration options, see the javadoc:org.springframework.boot.SpringApplication[] API documentation.

### Fluent Builder API

If you need to build an javadoc:org.springframework.context.ApplicationContext[] hierarchy (multiple contexts with a parent/child relationship) or if you prefer using a fluent builder API, you can use the javadoc:org.springframework.boot.builder.SpringApplicationBuilder[].

There are some restrictions when creating an javadoc:org.springframework.context.ApplicationContext[] hierarchy. For example, Web components *must* be contained within the child context, and the same javadoc:org.springframework.core.env.Environment[] is used for both parent and child contexts. See the javadoc:org.springframework.boot.builder.SpringApplicationBuilder[] API documentation for full details.

### Application Availability

When deployed on platforms, applications can provide information about their availability to the platform using infrastructure such as Kubernetes Probes. Spring Boot includes out-of-the box support for the commonly used "`liveness`" and "`readiness`" availability states. If you are using Spring Boot's "`actuator`" support then these states are exposed as health endpoint groups.

In addition, you can also obtain availability states by injecting the javadoc:org.springframework.boot.availability.ApplicationAvailability[] interface into your own beans.

### Liveness State

The "`Liveness`" state of an application tells whether its internal state allows it to work correctly, or recover by itself if it is currently failing. A broken "`Liveness`" state means that the application is in a state that it cannot recover from, and the infrastructure should restart the application.

## Configuration classes

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/using/configuration-classes.adoc)

Spring Boot favors Java-based configuration. Although it is possible to use javadoc:org.springframework.boot.SpringApplication[] with XML sources, we generally recommend that your primary source be a single javadoc:org.springframework.context.annotation.Configuration[format=annotation] class. Usually the class that defines the `main` method is a good candidate as the primary javadoc:org.springframework.context.annotation.Configuration[format=annotation].

Many Spring configuration examples have been published on the Internet that use XML configuration. If possible, always try to use the equivalent Java-based configuration. Searching for `+Enable*+` annotations can be a good starting point.

### Importing XML Configuration

If you absolutely must use XML based configuration, we recommend that you still start with a javadoc:org.springframework.context.annotation.Configuration[format=annotation] class. You can then use an javadoc:org.springframework.context.annotation.ImportResource[format=annotation] annotation to load XML configuration files.

## Structuring your code

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/using/structuring-your-code.adoc)

Spring Boot does not require any specific code layout to work. However, there are some best practices that help.

If you wish to enforce a structure based on domains, take a look at Spring Modulith.

We recommend that you follow Java's recommended package naming conventions and use a reversed domain name (for example, `com.example.project`).

### Locating the Main Application Class

We generally recommend that you locate your main application class in a root package above other classes. The `@SpringBootApplication` annotation is often placed on your main class, and it implicitly defines a base "`search package`" for certain items. For example, if you are writing a JPA application, the package of the javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] annotated class is used to search for javadoc:jakarta.persistence.Entity[format=annotation] items. Using a root package also allows component scan to apply only on your project.

If you do not want to use javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation], the javadoc:org.springframework.boot.autoconfigure.EnableAutoConfiguration[format=annotation] and javadoc:org.springframework.context.annotation.ComponentScan[format=annotation] annotations that it imports defines that behavior so you can also use those instead.

## Spring boot applications

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/testing/spring-boot-applications.adoc)

= Testing Spring Boot Applications

A Spring Boot application is a Spring javadoc:org.springframework.context.ApplicationContext[], so nothing very special has to be done to test it beyond what you would normally do with a vanilla Spring context.

External properties, logging, and other features of Spring Boot are installed in the context by default only if you use javadoc:org.springframework.boot.SpringApplication[] to create it.

If you are using JUnit 4, do not forget to also add `@RunWith(SpringRunner.class)` to your test, otherwise the annotations will be ignored. If you are using JUnit 6, there is no need to add the equivalent `@ExtendWith(SpringExtension.class)` as javadoc:org.springframework.boot.test.context.SpringBootTest[format=annotation] and the other `@...Test` annotations are already annotated with it.

`RANDOM_PORT`: Loads a javadoc:org.springframework.boot.web.server.context.WebServerApplicationContext[] and provides a real web environment. Embedded servers are started and listen on a random port.

`DEFINED_PORT`: Loads a javadoc:org.springframework.boot.web.server.context.WebServerApplicationContext[] and provides a real web environment. Embedded servers are started and listen on a defined port (from your `application.properties`) or on the default port of `8080`.

`NONE`: Loads an javadoc:org.springframework.context.ApplicationContext[] by using javadoc:org.springframework.boot.SpringApplication[] but does not provide _any_ web environment (mock or otherwise).

If your test is javadoc:org.springframework.transaction.annotation.Transactional[format=annotation], it rolls back the transaction at the end of each test method by default. However, as using this arrangement with either `RANDOM_PORT` or `DEFINED_PORT` implicitly provides a real servlet environment, the HTTP client and server run in separate threads and, thus, in separate transactions. Any transaction initiated on the server does not roll back in this case.

javadoc:org.springframework.boot.test.context.SpringBootTest[format=annotation] with `webEnvironment = WebEnvironment.RANDOM_PORT` will also start the management server on a separate random port if your application uses a different port for the management server.

### Detecting Web Application Type

If Spring MVC is available, a regular MVC-based application context is configured. If you have only Spring WebFlux, we will detect that and configure a WebFlux-based application context instead.

### Detecting Test Configuration

If you are familiar with the Spring Test Framework, you may be used to using `@ContextConfiguration(classes=...)` in order to specify which Spring javadoc:org.springframework.context.annotation.Configuration[format=annotation] to load. Alternatively, you might have often used nested javadoc:org.springframework.context.annotation.Configuration[format=annotation] classes within your test.

When testing Spring Boot applications, this is often not required. Spring Boot's `@*Test` annotations search for your primary configuration automatically whenever you do not explicitly define one.

The search algorithm works up from the package that contains the test until it finds a class annotated with javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] or javadoc:org.springframework.boot.SpringBootConfiguration[format=annotation]. As long as you structured your code in a sensible way, your main configuration is usually found.

If you use a test annotation to test a more specific slice of your application, you should avoid adding configuration settings that are specific to a particular area on the main method's application class.

The underlying component scan configuration of javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] defines exclude filters that are used to make sure slicing works as expected. If you are using an explicit javadoc:org.springframework.context.annotation.ComponentScan[format=annotation] directive on your javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation]-annotated class, be aware that those filters will be disabled. If you are using slicing, you should define them again.

If you want to customize the primary configuration, you can use a nested javadoc:org.springframework.boot.test.context.TestConfiguration[format=annotation] class. Unlike a nested javadoc:org.springframework.context.annotation.Configuration[format=annotation] class, which would be used instead of your application's primary configuration, a nested javadoc:org.springframework.boot.test.context.TestConfiguration[format=annotation] class is used in addition to your application's primary configuration.

Spring's test framework caches application contexts between tests. Therefore, as long as your tests share the same configuration (no matter how it is discovered), the potentially time-consuming process of loading the context happens only once.

### Using the Test Configuration Main Method

Typically the test configuration discovered by javadoc:org.springframework.boot.test.context.SpringBootTest[format=annotation] will be your main javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation]. In most well structured applications, this configuration class will also include the `main` method used to launch the application.

If you want to change this behavior, you can change the `useMainMethod` attribute of javadoc:org.springframework.boot.test.context.SpringBootTest[format=annotation] to javadoc:org.springframework.boot.test.context.SpringBootTest$UseMainMethod#ALWAYS[] or javadoc:org.springframework.boot.test.context.SpringBootTest$UseMainMethod#WHEN_AVAILABLE[]. When set to `ALWAYS`, the test will fail if no `main` method can be found. When set to `WHEN_AVAILABLE` the `main` method will be used if it is available, otherwise the standard loading mechanism will be used.

### Excluding Test Configuration

If your application uses component scanning (for example, if you use javadoc:org.springframework.boot.autoconfigure.SpringBootApplication[format=annotation] or javadoc:org.springframework.context.annotation.ComponentScan[format=annotation]), you may find top-level configuration classes that you created only for specific tests accidentally get picked up everywhere.

An imported javadoc:org.springframework.boot.test.context.TestConfiguration[format=annotation] is processed earlier than an inner-class javadoc:org.springframework.boot.test.context.TestConfiguration[format=annotation] and an imported javadoc:org.springframework.boot.test.context.TestConfiguration[format=annotation] will be processed before any configuration found through component scanning. Generally speaking, this difference in ordering has no noticeable effect but it is something to be aware of if you're relying on bean overriding.

### Using Application Arguments

If your application expects arguments, you can have javadoc:org.springframework.boot.test.context.SpringBootTest[format=annotation] inject them using the `args` attribute.

## Spring beans and dependency injection

[Source · spring-projects/spring-boot](https://github.com/spring-projects/spring-boot/blob/main/documentation/spring-boot-docs/src/docs/antora/modules/reference/pages/using/spring-beans-and-dependency-injection.adoc)

= Spring Beans and Dependency Injection

You are free to use any of the standard Spring Framework techniques to define your beans and their injected dependencies. We generally recommend using constructor injection to wire up dependencies and javadoc:org.springframework.context.annotation.ComponentScan[format=annotation] to find beans.

Notice how using constructor injection lets the `riskAssessor` field be marked as `final`, indicating that it cannot be subsequently changed.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- spring-projects/spring-boot contributors — Apache 2.0

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
