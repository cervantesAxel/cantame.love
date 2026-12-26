package com.corazonmio.cantame.domain.serenata.song.dto.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.corazonmio.cantame.domain.serenata.dedication.entity.SongRef;
import com.corazonmio.cantame.domain.serenata.dedication.enums.SongProvider;
import com.corazonmio.cantame.domain.serenata.song.record.SongInfo;

class SongMapperTest {

    @Test
    void theCopyIsTrimmedAndKeepsTheGenreAsTheProviderNamedIt() {
        SongRef ref = SongMapper.toSongRef(new SongInfo(SongProvider.ITUNES, "42", " Title ", " Artist ",
                " https://img/100.jpg ", "https://preview", "https://track", " Música mexicana "));

        assertThat(ref.getExternalId()).isEqualTo("42");
        assertThat(ref.getTitle()).isEqualTo("Title");
        assertThat(ref.getArtist()).isEqualTo("Artist");
        assertThat(ref.getThumbnailUrl()).isEqualTo("https://img/100.jpg");
        assertThat(ref.getGenre()).isEqualTo("Música mexicana");
    }

    @Test
    void whatIsMissingOrBlankIsNull() {
        SongRef blank = SongMapper.toSongRef(new SongInfo(SongProvider.ITUNES, "42", "T", "A", "  ", null, null, "   "));
        SongRef missing = SongMapper.toSongRef(new SongInfo(SongProvider.ITUNES, "42", "T", "A", null, null, null, null));

        assertThat(blank.getThumbnailUrl()).isNull();
        assertThat(blank.getGenre()).isNull();
        assertThat(missing.getThumbnailUrl()).isNull();
        assertThat(missing.getGenre()).isNull();
    }
}
