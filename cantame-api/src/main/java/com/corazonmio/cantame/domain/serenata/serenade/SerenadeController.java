package com.corazonmio.cantame.domain.serenata.serenade;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.identityaccess.security.AuthContext;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.PublicSerenadeResponse;
import com.corazonmio.cantame.domain.serenata.serenade.dto.response.SerenadeResponse;

import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/serenades")
@RequiredArgsConstructor
public class SerenadeController {

    private final SerenadeService serenadeService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SerenadeResponse create(@AuthenticationPrincipal AuthContext auth) {
        return serenadeService.create(auth.userId());
    }

    @GetMapping("/me")
    public SerenadeResponse findMine(@AuthenticationPrincipal AuthContext auth) {
        return serenadeService.findMine(auth.userId()).orElse(null);
    }

    @GetMapping("/me/last")
    public SerenadeResponse findLastMine(@AuthenticationPrincipal AuthContext auth) {
        return serenadeService.findLastMine(auth.userId()).orElse(null);
    }

    @GetMapping("/me/history")
    public Paginated<List<SerenadeResponse>> findAllMine(
            @AuthenticationPrincipal AuthContext auth,
            @Valid OffsetQuery query) {
        return serenadeService.findAllMine(auth.userId(), query);
    }

    @GetMapping("/{slug}")
    public PublicSerenadeResponse getBySlug(@PathVariable String slug) {
        return serenadeService.getBySlugOrThrow(slug);
    }
}
