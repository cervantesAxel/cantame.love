package com.corazonmio.cantame.domain.serenata.dedication;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.identityaccess.security.AuthContext;
import com.corazonmio.cantame.domain.serenata.dedication.dto.request.CreateDedicationRequest;
import com.corazonmio.cantame.domain.serenata.dedication.dto.request.UpdateDedicationVisibilityRequest;
import com.corazonmio.cantame.domain.serenata.dedication.dto.response.DedicationResponse;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class DedicationController {

    private final DedicationService dedicationService;

    @PostMapping("/serenades/{slug}/dedications")
    @ResponseStatus(HttpStatus.CREATED)
    public DedicationResponse create(
            @PathVariable String slug,
            @Valid @RequestBody CreateDedicationRequest body) {
        return dedicationService.create(slug, body);
    }

    @GetMapping("/serenades/{slug}/dedications")
    public Paginated<List<DedicationResponse>> findBySerenade(
            @PathVariable String slug,
            @Valid CursorQuery query) {
        return dedicationService.findBySerenade(slug, query);
    }

    @GetMapping("/serenades/me/dedications")
    public Paginated<List<DedicationResponse>> findMine(
            @AuthenticationPrincipal AuthContext auth,
            @Valid CursorQuery query) {
        return dedicationService.findMine(auth.userId(), query);
    }

    @PatchMapping("/dedications/{dedicationId}/visibility")
    public DedicationResponse updateVisibility(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable UUID dedicationId,
            @Valid @RequestBody UpdateDedicationVisibilityRequest body) {
        return dedicationService.updateVisibility(auth.userId(), dedicationId, body.status());
    }
}
