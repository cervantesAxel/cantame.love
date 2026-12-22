package com.corazonmio.cantame.infrastructure.cli;

import java.time.Instant;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

/**
 * Creates the season of the year from the command line, like create-admin does in the RTLS. Not part of the
 * running API: it boots the application without a web server, does its work and exits.
 *
 * The season starts right now and opens on the next occurrence of the configured day (see
 * CreateSeasonProperties and application-cli.properties). Running it again for the same season changes nothing.
 *
 * Use scripts/create-season.sh. For a season with dates of your choosing see CreateCustomSeasonCommand.
 */
@Component
@Profile("cli")
@ConditionalOnProperty(name = "app.cli.command", havingValue = "create-season")
@RequiredArgsConstructor
public class CreateSeasonCommand implements ApplicationRunner {
    private final SeasonCreator creator;
    private final CreateSeasonProperties properties;
    private final ConfigurableApplicationContext context;

    @Override
    public void run(ApplicationArguments args) {
        int exitCode = execute(Instant.now());
        // The scheduler threads of the application are not daemons: without this the JVM would never end
        System.exit(SpringApplication.exit(context, () -> exitCode));
    }

    int execute(Instant now) {
        return creator.create(() -> SeasonSchedule.slug(properties, now), () -> SeasonSchedule.plan(properties, now));
    }
}
