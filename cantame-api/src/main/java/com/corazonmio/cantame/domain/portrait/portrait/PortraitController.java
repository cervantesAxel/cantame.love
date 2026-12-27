package com.corazonmio.cantame.domain.portrait.portrait;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.identityaccess.security.AuthContext;
import com.corazonmio.cantame.domain.portrait.contributor.ContributorCookie;
import com.corazonmio.cantame.domain.portrait.contributor.ContributorToken;
import com.corazonmio.cantame.domain.portrait.portrait.dto.request.UpdatePortraitVisibilityRequest;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PortraitSummaryResponse;
import com.corazonmio.cantame.domain.portrait.portrait.dto.response.PublicPortraitResponse;
import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.request.AddPortraitSongRequest;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.request.UpdatePortraitSongVisibilityRequest;
import com.corazonmio.cantame.domain.portrait.portraitsong.dto.response.PortraitSongResponse;
import com.corazonmio.cantame.shared.pagination.Paginated;
import com.corazonmio.cantame.shared.pagination.dto.CursorQuery;
import com.corazonmio.cantame.shared.pagination.dto.OffsetQuery;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/portraits")
@RequiredArgsConstructor
public class PortraitController {
    private final PortraitService portraitService;
    private final ContributorToken contributorToken;
    private final ContributorCookie contributorCookie;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PortraitResponse create(@AuthenticationPrincipal AuthContext auth) {
        return portraitService.create(auth.userId());
    }

    @GetMapping("/me")
    public Paginated<List<PortraitSummaryResponse>> findMine(
            @AuthenticationPrincipal AuthContext auth,
            @Valid OffsetQuery query) {
        return portraitService.findMine(auth.userId(), query);
    }

    @GetMapping("/me/{slug}")
    public PortraitResponse findMineBySlug(@AuthenticationPrincipal AuthContext auth, @PathVariable String slug) {
        return portraitService.findMineBySlug(auth.userId(), slug);
    }

    @PostMapping("/me/{slug}/songs")
    @ResponseStatus(HttpStatus.CREATED)
    public PortraitSongResponse addOwnSong(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable String slug,
            @Valid @RequestBody AddPortraitSongRequest body) {
        return portraitService.addOwnSong(auth.userId(), slug, body);
    }

    @DeleteMapping("/me/{slug}/songs/{songId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeOwnSong(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable String slug,
            @PathVariable UUID songId) {
        portraitService.removeOwnSong(auth.userId(), slug, songId);
    }

    @GetMapping("/me/{slug}/songs")
    public Paginated<List<PortraitSongResponse>> findSongs(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable String slug,
            @RequestParam PortraitAuthor author,
            @Valid CursorQuery query) {
        return portraitService.findSongs(auth.userId(), slug, author, query);
    }

    @PatchMapping("/me/{slug}/songs/{songId}/visibility")
    public PortraitSongResponse updateSongVisibility(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable String slug,
            @PathVariable UUID songId,
            @Valid @RequestBody UpdatePortraitSongVisibilityRequest body) {
        return portraitService.updateSongVisibility(auth.userId(), slug, songId, body.status());
    }

    @PatchMapping("/me/{slug}/visibility")
    public PortraitResponse updateVisibility(
            @AuthenticationPrincipal AuthContext auth,
            @PathVariable String slug,
            @Valid @RequestBody UpdatePortraitVisibilityRequest body) {
        return portraitService.updateVisibility(auth.userId(), slug, body.visibility());
    }

    @PostMapping("/me/{slug}/seal")
    public PortraitResponse seal(@AuthenticationPrincipal AuthContext auth, @PathVariable String slug) {
        return portraitService.seal(auth.userId(), slug);
    }

    @DeleteMapping("/me/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void discard(@AuthenticationPrincipal AuthContext auth, @PathVariable String slug) {
        portraitService.discard(auth.userId(), slug);
    }

    @PostMapping("/me/{slug}/archive")
    public PortraitResponse archive(@AuthenticationPrincipal AuthContext auth, @PathVariable String slug) {
        return portraitService.archive(auth.userId(), slug);
    }

    // ---- visitors

    @GetMapping("/{slug}")
    public PublicPortraitResponse getPublic(
            @PathVariable String slug,
            @CookieValue(name = ContributorCookie.NAME, required = false) String token) {
        return portraitService.getPublic(slug, token == null ? null : contributorToken.hash(token));
    }

    @PostMapping("/{slug}/songs")
    @ResponseStatus(HttpStatus.CREATED)
    public PublicPortraitResponse contribute(
            @PathVariable String slug,
            @Valid @RequestBody AddPortraitSongRequest body,
            @CookieValue(name = ContributorCookie.NAME, required = false) String token,
            HttpServletResponse response) {
        // The first contribution of a device gives it its token; the front end never sees it
        String deviceToken = token != null ? token : contributorToken.generate();
        PublicPortraitResponse result = portraitService.contribute(slug, body, contributorToken.hash(deviceToken));
        if (token == null) {
            contributorCookie.set(response, deviceToken);
        }
        return result;
    }
}
