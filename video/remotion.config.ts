// Remotion CLI configuration for the MarsWalk60 video.
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setPixelFormat('yuv420p');
// BT.709, limited (TV) range: without it the JPEG frames give a full-range
// yuvj420p stream, which some players show with the wrong contrast.
Config.setColorSpace('bt709');
Config.setCodec('h264');
Config.setCrf(18);
Config.setAudioCodec('aac');
Config.setAudioBitrate('320k');

// WebGL for the terrain scenes. "angle" uses the GPU when one is available;
// on a headless machine without a GPU set MARSWALK_GL=swangle (SwiftShader).
Config.setChromiumOpenGlRenderer((process.env.MARSWALK_GL as 'angle' | 'swangle' | 'egl' | 'swiftshader' | 'vulkan' | 'angle-egl') || 'angle');

// Optional: use a locally installed Chrome / Chrome Headless Shell instead of
// the one Remotion downloads (set MARSWALK_BROWSER to its path).
if (process.env.MARSWALK_BROWSER) {
  Config.setBrowserExecutable(process.env.MARSWALK_BROWSER);
}

// Larger timeout for the first terrain frame (texture + DEM upload).
Config.setDelayRenderTimeoutInMilliseconds(120000);
