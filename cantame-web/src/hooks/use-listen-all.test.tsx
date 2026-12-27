import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayerStore } from "@/store/audio-player";
import { apiError, ok } from "@/test/helpers";
import useListenAll, { queueId } from "./use-listen-all";

const fetchMock = vi.fn<typeof fetch>();

/** An audio element that plays instantly and lets the test decide when the clip ends */
const played: FakeAudio[] = [];
class FakeAudio {
  src = "";
  paused = true;
  onended: (() => void) | null = null;
  constructor() {
    played.push(this);
  }
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  end() {
    this.paused = true;
    this.onended?.();
  }
}

const songs = [{ externalId: "1" }, { externalId: "2" }, { externalId: "3" }];

function setup(list = songs) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useListenAll(list), { wrapper });
}

beforeEach(() => {
  played.length = 0;
  useAudioPlayerStore.setState({ playingId: null });
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("Audio", FakeAudio);
  fetchMock.mockImplementation(async (url) => {
    const id = /songs\/([^/]+)\/preview/.exec(String(url))?.[1];
    return ok({ externalId: id, previewUrl: `https://clip/${id}.m4a` });
  });
});
afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

const lastAudio = () => played[played.length - 1]!;

describe("useListenAll", () => {
  it("plays the songs in order, one after the other, and marks the one that sounds", async () => {
    const { result } = setup();
    act(() => result.current.start());

    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/1.m4a"));
    expect(result.current).toMatchObject({ listening: true, current: 1, total: 3 });
    expect(useAudioPlayerStore.getState().playingId).toBe(queueId("1"));

    act(() => lastAudio().end());
    await waitFor(() => expect(lastAudio().src).toBe("https://clip/2.m4a"));
    expect(useAudioPlayerStore.getState().playingId).toBe(queueId("2"));
    expect(result.current.current).toBe(2);
  });

  it("ends after the last song and gives the store back", async () => {
    const { result } = setup();
    act(() => result.current.start());
    for (const id of ["1", "2", "3"]) {
      await waitFor(() => expect(lastAudio()?.src).toBe(`https://clip/${id}.m4a`));
      act(() => lastAudio().end());
    }

    await waitFor(() => expect(result.current.listening).toBe(false));
    expect(useAudioPlayerStore.getState().playingId).toBeNull();
  });

  it("skips a song whose clip fails and goes on with the next", async () => {
    fetchMock.mockImplementation(async (url) => {
      const id = /songs\/([^/]+)\/preview/.exec(String(url))?.[1];
      if (id === "1") return apiError(502, "no clip");
      return ok({ externalId: id, previewUrl: `https://clip/${id}.m4a` });
    });
    const { result } = setup();
    act(() => result.current.start());

    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/2.m4a"));
    expect(result.current.current).toBe(2);
  });

  it("skips a song that has no clip", async () => {
    fetchMock.mockImplementation(async (url) => {
      const id = /songs\/([^/]+)\/preview/.exec(String(url))?.[1];
      return ok({ externalId: id, previewUrl: id === "1" ? null : `https://clip/${id}.m4a` });
    });
    const { result } = setup();
    act(() => result.current.start());

    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/2.m4a"));
  });

  it("stops when asked", async () => {
    const { result } = setup();
    act(() => result.current.start());
    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/1.m4a"));

    act(() => result.current.stop());
    await waitFor(() => expect(result.current.listening).toBe(false));
    expect(lastAudio().paused).toBe(true);
    expect(useAudioPlayerStore.getState().playingId).toBeNull();
  });

  it("ends when the person presses play on a card, which keeps the sound", async () => {
    const { result } = setup();
    act(() => result.current.start());
    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/1.m4a"));

    act(() => useAudioPlayerStore.getState().setPlaying("2"));
    await waitFor(() => expect(result.current.listening).toBe(false));
    expect(lastAudio().paused).toBe(true);
    expect(useAudioPlayerStore.getState().playingId).toBe("2");
  });

  it("starts over a card that was already playing", async () => {
    useAudioPlayerStore.setState({ playingId: "3" });
    const { result } = setup();
    act(() => result.current.start());

    await waitFor(() => expect(lastAudio()?.src).toBe("https://clip/1.m4a"));
    expect(result.current.listening).toBe(true);
    expect(useAudioPlayerStore.getState().playingId).toBe(queueId("1"));
  });
});
