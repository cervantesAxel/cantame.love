package com.corazonmio.cantame.domain.serenata.dedication;

import java.util.List;
import java.util.UUID;

import com.corazonmio.cantame.domain.serenata.dedication.dto.request.CreateDedicationRequest;
import com.corazonmio.cantame.domain.serenata.dedication.dto.response.DedicationResponse;
import com.corazonmio.cantame.domain.serenata.dedication.enums.DedicationStatus;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;

public interface DedicationService {
    DedicationResponse create(String slug, CreateDedicationRequest request);

    /* Visible dedications of an opened serenade, oldest first */
    Paginated<List<DedicationResponse>> findBySerenade(String slug, CursorQuery query);
    /* Every dedication (visible and hidden) of the user's serenade for the current season, once opened */
    Paginated<List<DedicationResponse>> findMine(UUID userId, CursorQuery query);

    DedicationResponse updateVisibility(UUID userId, UUID dedicationId, DedicationStatus status);
}
