import * as THREE from 'three';

/**
 * Detects CPU/software WebGL renderers (SwiftShader, llvmpipe, WARP)
 * strictly from the GPU renderer string so rendering cost adapts gracefully
 * without altering scene content, layout, or UI.
 */
let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

/**
 * Schedules the next frame safely on software WebGL by waiting for GPU commands
 * to complete via a WebGL2 sync fence before pausing 80ms so the main thread
 * stays responsive for DOM clicks and screenshots.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  onHandle: (id: number) => void,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        onHandle(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        onHandle(window.setTimeout(cb, 80));
      }
    };
    onHandle(window.setTimeout(poll, 5));
  } else {
    onHandle(window.setTimeout(cb, 90));
  }
}
