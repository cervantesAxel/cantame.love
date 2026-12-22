package com.corazonmio.cantame.domain.serenata.season;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.serenata.season.dto.response.SeasonResponse;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/seasons")
@RequiredArgsConstructor
public class SeasonController {
    private final SeasonService seasonService;

    @GetMapping("/current")
    public SeasonResponse findCurrentSeason() {
        return seasonService.findCurrentSeason().orElse(null);
    }
    
}
