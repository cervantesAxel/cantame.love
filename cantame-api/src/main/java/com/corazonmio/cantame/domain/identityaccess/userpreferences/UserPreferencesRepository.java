package com.corazonmio.cantame.domain.identityaccess.userpreferences;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.corazonmio.cantame.domain.identityaccess.userpreferences.entity.UserPreferences;

public interface UserPreferencesRepository extends JpaRepository<UserPreferences, UUID> {

    /*
     * Creates the row the first time a user changes something and updates it afterwards, in one statement: two
     * first changes at the same moment cannot collide on the key, which "look for the row, create it if missing"
     * would let happen. The persistence context is cleared so the next read sees the new value.
     */
    @Modifying(clearAutomatically = true)
    @Transactional
    @Query(nativeQuery = true, value = """
            INSERT INTO user_preferences (user_id, notify_portrait_songs)
            VALUES (:userId, :notifyPortraitSongs)
            ON CONFLICT (user_id) DO UPDATE
            SET notify_portrait_songs = EXCLUDED.notify_portrait_songs,
                updated_at = now()
            """)
    int upsert(@Param("userId") UUID userId, @Param("notifyPortraitSongs") boolean notifyPortraitSongs);
}
