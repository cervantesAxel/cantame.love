package com.corazonmio.cantame.domain.portrait.portraitsong;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.corazonmio.cantame.domain.portrait.portrait.enums.PortraitAuthor;
import com.corazonmio.cantame.domain.portrait.portraitsong.entity.PortraitSong;
import com.corazonmio.cantame.domain.portrait.portraitsong.enums.PortraitSongStatus;
import com.corazonmio.cantame.domain.portrait.portraitsong.record.PortraitSongCount;

public interface PortraitSongRepository extends JpaRepository<PortraitSong, UUID> {

    Optional<PortraitSong> findByPortraitSongIdAndPortrait_PortraitId(UUID portraitSongId, UUID portraitId);

    long countByPortrait_PortraitIdAndAuthor(UUID portraitId, PortraitAuthor author);

    /* Every status counts, so a device cannot keep sending songs the owner keeps hiding */
    long countByPortrait_PortraitIdAndAuthorAndContributorTokenHash(UUID portraitId, PortraitAuthor author, String hash);

    boolean existsByPortrait_PortraitIdAndContributorTokenHash(UUID portraitId, String hash);

    long countByPortrait_PortraitIdAndAuthorAndCreatedAtAfter(UUID portraitId, PortraitAuthor author, Instant since);

    /* One query for a whole page of portraits instead of two per portrait */
    @Query("""
            select new com.corazonmio.cantame.domain.portrait.portraitsong.record.PortraitSongCount(s.portrait.portraitId, s.author, count(s))
            from PortraitSong s
            where s.portrait.portraitId in :ids
              and s.portraitSongStatus = :status
            group by s.portrait.portraitId, s.author
            """)
    List<PortraitSongCount> countByPortraitAndAuthor(@Param("ids") Collection<UUID> ids,
            @Param("status") PortraitSongStatus status);

    /* What the rules read. Oldest first so the same songs always give the same look; the window bounds the work. */
    @Query("""
            select s from PortraitSong s
            where s.portrait.portraitId = :portraitId
              and s.author = :author
              and s.portraitSongStatus = :status
            order by s.createdAt asc, s.portraitSongId asc
            """)
    List<PortraitSong> findForLook(@Param("portraitId") UUID portraitId,
            @Param("author") PortraitAuthor author,
            @Param("status") PortraitSongStatus status,
            Pageable window);

    /* Owner listing, every status, cursor pagination as in the dedications */
    @Query("""
            select s from PortraitSong s
            where s.portrait.portraitId = :portraitId
              and s.author = :author
            order by s.createdAt asc, s.portraitSongId asc
            """)
    List<PortraitSong> findFirstPage(@Param("portraitId") UUID portraitId,
            @Param("author") PortraitAuthor author,
            Pageable window);

    @Query("""
            select s from PortraitSong s
            where s.portrait.portraitId = :portraitId
              and s.author = :author
              and (s.createdAt > :at or (s.createdAt = :at and s.portraitSongId > :id))
            order by s.createdAt asc, s.portraitSongId asc
            """)
    List<PortraitSong> findPageAfter(@Param("portraitId") UUID portraitId,
            @Param("author") PortraitAuthor author,
            @Param("at") Instant at,
            @Param("id") UUID id,
            Pageable window);
}
