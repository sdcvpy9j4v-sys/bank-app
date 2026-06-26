package com.bank.service;

import com.bank.model.Currency;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.Map;

/**
 * Fixed exchange rates relative to EUR as base currency.
 * All rates represent how many units of that currency equal 1 EUR.
 */
@Service
public class ExchangeRateService {

    // Base currency: EUR = 1.0
    private static final Map<Currency, BigDecimal> RATES_TO_EUR = new HashMap<>();

    static {
        RATES_TO_EUR.put(Currency.EUR, BigDecimal.ONE);
        RATES_TO_EUR.put(Currency.USD, new BigDecimal("1.08"));
        RATES_TO_EUR.put(Currency.SEK, new BigDecimal("11.25"));
        RATES_TO_EUR.put(Currency.GBP, new BigDecimal("0.86"));
        RATES_TO_EUR.put(Currency.VND, new BigDecimal("27500.00"));
    }

    /**
     * Get exchange rate from one currency to another.
     * e.g. getRate(USD, SEK) = how many SEK per 1 USD
     */
    public BigDecimal getRate(Currency from, Currency to) {
        if (from == to) return BigDecimal.ONE;
        BigDecimal fromRate = RATES_TO_EUR.get(from);
        BigDecimal toRate = RATES_TO_EUR.get(to);
        // Convert: amount_in_from / fromRate * toRate
        return toRate.divide(fromRate, 8, RoundingMode.HALF_UP);
    }

    public BigDecimal convert(BigDecimal amount, Currency from, Currency to) {
        if (from == to) return amount;
        BigDecimal rate = getRate(from, to);
        return amount.multiply(rate).setScale(4, RoundingMode.HALF_UP);
    }

    public Map<String, BigDecimal> getAllRates() {
        Map<String, BigDecimal> result = new HashMap<>();
        for (Currency from : Currency.values()) {
            for (Currency to : Currency.values()) {
                if (from != to) {
                    result.put(from + "_" + to, getRate(from, to));
                }
            }
        }
        return result;
    }
}
