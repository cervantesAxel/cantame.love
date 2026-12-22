package com.corazonmio.cantame.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;

@Configuration
public class NotificationSchedulingConfig {

    /*
     * Two threads: the dispatcher sleeps between sends, and that must not delay the timer that opens the season.
     * Pending delayed tasks must not be waited for on shutdown (the next opening can be months away), so shutdown
     * interrupts them; whatever was claimed and not sent is retried after the backoff.
     */
    @Bean(name = "notificationTaskScheduler")
    public ThreadPoolTaskScheduler notificationTaskScheduler() {
        ThreadPoolTaskScheduler scheduler = new ThreadPoolTaskScheduler();
        scheduler.setPoolSize(2);
        scheduler.setThreadNamePrefix("notification-");
        scheduler.setRemoveOnCancelPolicy(true);
        scheduler.setWaitForTasksToCompleteOnShutdown(false);
        return scheduler;
    }
}
