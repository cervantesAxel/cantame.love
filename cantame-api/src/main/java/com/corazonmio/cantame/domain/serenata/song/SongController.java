package com.corazonmio.cantame.domain.serenata.song;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.serenata.song.dto.request.GetSongQuery;
import com.corazonmio.cantame.domain.serenata.song.record.SongPreviewResponse;
import com.corazonmio.cantame.domain.serenata.song.record.SongSearchResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;


@RestController
@RequestMapping("/songs")
@RequiredArgsConstructor
public class SongController {
    private final SongCatalogService songCatalogService;

    @GetMapping("/search")
    public List<SongSearchResponse> searchSong(
        @Valid GetSongQuery query
    ) {
        return songCatalogService.search(query.q(), query.limit());
    }

    @GetMapping("/{externalId}/preview")
    public SongPreviewResponse getPreview(@PathVariable String externalId) {
        return songCatalogService.getPreviewByIdOrThrow(externalId);
    }
    
}
