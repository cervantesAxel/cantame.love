import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioPlayerStore } from "@/store/audio-player";
import useAudioPreview from "./use-audio-preview";

class FakeAudio {
  static instances: FakeAudio[] = [];
  src = "";
  paused = true;
  onended: (() => void) | null = null;
  constructor() {
    FakeAudio.instances.push(this);
  }
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
}

beforeEach(() => {
  FakeAudio.instances = [];
  vi.stubGlobal("Audio", FakeAudio);
  useAudioPlayerStore.setState({ playingId: null });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useAudioPreview", () => {
  it("plays, then pauses on a second press", async () => {
    const { result } = renderHook(() => useAudioPreview("a", async () => "https://x/a.m4a"));

    await act(() => result.current.toggle());
    expect(result.current.status).toBe("playing");
    expect(FakeAudio.instances[0]?.src).toBe("https://x/a.m4a");

    await act(() => result.current.toggle());
    expect(result.current.status).toBe("idle");
    expect(FakeAudio.instances[0]?.paused).toBe(true);
  });

  it("lets only one clip play: starting another stops the first", async () => {
    const first = renderHook(() => useAudioPreview("a", async () => "https://x/a.m4a"));
    const second = renderHook(() => useAudioPreview("b", async () => "https://x/b.m4a"));

    await act(() => first.result.current.toggle());
    expect(first.result.current.status).toBe("playing");

    await act(() => second.result.current.toggle());
    await waitFor(() => expect(first.result.current.status).toBe("idle"));
    expect(second.result.current.status).toBe("playing");
    expect(FakeAudio.instances[0]?.paused).toBe(true);
  });

  it("reports an error, not a crash, when the song has no clip", async () => {
    const { result } = renderHook(() => useAudioPreview("a", async () => null));

    await act(() => result.current.toggle());

    expect(result.current.status).toBe("error");
    expect(FakeAudio.instances).toHaveLength(0);
    expect(useAudioPlayerStore.getState().playingId).toBeNull();
  });

  it("stops the clip when the component goes away", async () => {
    const { result, unmount } = renderHook(() => useAudioPreview("a", async () => "https://x/a.m4a"));
    await act(() => result.current.toggle());

    unmount();

    expect(FakeAudio.instances[0]?.paused).toBe(true);
    expect(useAudioPlayerStore.getState().playingId).toBeNull();
  });
});
