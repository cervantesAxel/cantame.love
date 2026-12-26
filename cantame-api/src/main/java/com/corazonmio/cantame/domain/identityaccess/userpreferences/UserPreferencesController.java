package com.corazonmio.cantame.domain.identityaccess.userpreferences;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.corazonmio.cantame.domain.identityaccess.security.AuthContext;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.request.UpdateUserPreferencesRequest;
import com.corazonmio.cantame.domain.identityaccess.userpreferences.dto.response.UserPreferencesResponse;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/*
 * The preferences always exist as far as a client can tell: GET answers with the defaults for somebody who never
 * changed anything, and PATCH creates the stored row the first time. There is no POST because there is nothing to create.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping("/users/me/preferences")
public class UserPreferencesController {

    private final UserPreferencesService preferencesService;

    @GetMapping
    public UserPreferencesResponse get(@AuthenticationPrincipal AuthContext auth) {
        return preferencesService.get(auth.userId());
    }

    @PatchMapping
    public UserPreferencesResponse update(
            @AuthenticationPrincipal AuthContext auth,
            @Valid @RequestBody UpdateUserPreferencesRequest body) {
        return preferencesService.update(auth.userId(), body);
    }
}
