/*
 * Compiling shaders and drawing with them for the first time can take a slow graphics chip seconds.
 * These two wait for it without holding up the page.
 */

const soon = () => new Promise((done) => setTimeout(done, 24));

/** True once every program is linked, false if one of them cannot be. */
export async function linked(gl: WebGL2RenderingContext, programs: WebGLProgram[]) {
  const ask = gl.getExtension("KHR_parallel_shader_compile");
  if (ask)
    while (
      !gl.isContextLost() &&
      !programs.every((p) => gl.getProgramParameter(p, ask.COMPLETION_STATUS_KHR))
    )
      await soon();
  return !gl.isContextLost() && programs.every((p) => gl.getProgramParameter(p, gl.LINK_STATUS));
}

/** Resolves when everything asked for so far has really been drawn. */
export async function drawn(gl: WebGL2RenderingContext) {
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!mark) return !gl.isContextLost();
  gl.flush();
  while (!gl.isContextLost() && gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED)
    await soon();
  gl.deleteSync(mark);
  return !gl.isContextLost();
}
