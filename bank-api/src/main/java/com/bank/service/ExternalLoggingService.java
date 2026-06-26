package com.bank.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.time.Duration;

@Service
public class ExternalLoggingService {

    private static final Logger log = LoggerFactory.getLogger(ExternalLoggingService.class);

    private final WebClient webClient;

    public ExternalLoggingService(WebClient webClient) {
        this.webClient = webClient;
    }

    public void logDebitAttempt(Long accountId, BigDecimal amount, String currency) {
        log.info("Calling external logging system for debit: accountId={}, amount={} {}",
                accountId, amount, currency);
        try {
            String response = webClient.get()
                    .uri("https://httpstat.us/200")
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(5))
                    .block();
            log.info("External logging system responded: {}", response);
        } catch (Exception e) {
            log.warn("External logging system call failed (non-blocking): {}", e.getMessage());
        }
    }
}
