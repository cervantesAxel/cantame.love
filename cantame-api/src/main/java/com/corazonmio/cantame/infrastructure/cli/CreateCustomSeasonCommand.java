package com.corazonmio.cantame.infrastructure.cli;

import java.time.Instant;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

/**
 * Creates a season with the dates and times given in environment variables (see CustomSeasonPlan), for the
 * cases the yearly season does not cover: a short season to try the whole flow, one that opens in a few minutes.
 *
 * Use scripts/create-custom-season.sh. Running it again for the same slug changes nothing.
 */
@Component
@Profile("cli")
@ConditionalOnProperty(name = "app.cli.command", havingValue = "create-custom-season")
@RequiredArgsConstructor
public class CreateCustomSeasonCommand implements ApplicationRunner {
    private final SeasonCreator creator;
    private final CreateSeasonProperties properties;
    private final Environment environment;
    private final ConfigurableApplicationContext context;

    @Override
    public void run(ApplicationArguments args) {
        int exitCode = execute(Instant.now());
        System.exit(SpringApplication.exit(context, () -> exitCode));
    }

    int execute(Instant now) {
        return creator.create(
            () -> CustomSeasonPlan.slug(environment::getProperty, properties),
            () -> CustomSeasonPlan.plan(environment::getProperty, properties, now));
    }
}
