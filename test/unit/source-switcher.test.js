import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import VideoPlayer from '../../src/video-player';
import { PLAYER_EVENT } from '../../src/utils/consts';
import { getResolveVideoElement, extractOptions } from '../../src/video-player.utils';

const videoSources = [
  { publicId: 'dog', label: 'Dog' },
  { publicId: 'sea_turtle', label: 'Sea turtle' }
];

describe('source switcher', () => {
  let vp;
  let button;
  let consoleErrorSpy;

  beforeEach(async () => {
    document.body.innerHTML = '<div><video id="switcher-player" class="video-js" controls></video></div>';
    const elem = getResolveVideoElement('switcher-player');
    vp = new VideoPlayer(elem, extractOptions(elem, { cloudinaryConfig: { cloud_name: 'demo' } }));
    await new Promise(resolve => vp.videojs.ready(resolve));

    button = vp.videojs.controlBar.getChild('sourceSwitcherButton');
    // Video.js catches errors thrown by event listeners and logs them
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vp.videojs.dispose();
  });

  it('shows the button when the source has videoSources', () => {
    vp.source('dog', { videoSources });

    expect(button.hasClass('vjs-hidden')).toBe(false);
  });

  it('hides the button without an error when the source is not from Cloudinary', () => {
    vp.source('dog', { videoSources });
    consoleErrorSpy.mockClear();

    vp.videojs.trigger(PLAYER_EVENT.SOURCE_CHANGED, { to: 'https://example.com/video.mp4' });

    expect(consoleErrorSpy).not.toHaveBeenCalled();
    expect(button.hasClass('vjs-hidden')).toBe(true);
  });
});
