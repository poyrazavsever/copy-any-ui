/**
 * Depth of field over a flat scene. The scene is one texture; every pixel gets a blur circle that
 * grows with its distance from the plane of focus, gathered with 56 taps on a spiral. Smaller
 * copies of the texture are read for wide circles, so the blur stays smooth.
 */

const vertex = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0, 1); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D scene;
uniform vec2 size;   // canvas in css pixels
uniform float ratio; // device pixels per css pixel
uniform float focus; // x of the plane of focus, 0 to 1
uniform float iris;  // 0 closed, everything nearly sharp; 1 wide open
out vec4 color;

void main() {
  vec2 p = gl_FragCoord.xy / ratio;
  // The plane of focus leans a little, like a tilted lens.
  float d = abs((p.x + (p.y - size.y * 0.5) * 0.16) / size.x - focus);
  float depth = mix(0.3, 0.055, min(iris, 1.0));
  float r = max(0.0, d - depth) * mix(9.0, 92.0, iris) * min(1.0, 0.45 + size.x / 2600.0);
  r = min(r, mix(3.4, 34.0, iris));

  vec2 uv = p / size;
  if (r < 0.3) {
    color = texture(scene, uv);
    return;
  }
  vec4 sum = vec4(0);
  float lod = max(0.0, log2(r * ratio * 0.52));
  for (int i = 0; i < 56; i++) {
    float t = sqrt((float(i) + 0.5) / 56.0);
    float g = float(i) * 2.39996;
    sum += textureLod(scene, uv + vec2(cos(g), sin(g)) * t * r / size, lod);
  }
  color = sum / 56.0;
}`;

export type Optics = {
  load: (scene: HTMLCanvasElement, width: number, height: number, ratio: number) => void;
  draw: (focus: number, iris: number) => void;
  free: () => void;
};

export function createOptics(canvas: HTMLCanvasElement): Optics | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a hook
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [size, ratioAt, focusAt, irisAt] = ["size", "ratio", "focus", "iris"].map(uniform);

  return {
    load(scene, width, height, ratio) {
      canvas.width = scene.width;
      canvas.height = scene.height;
      gl.viewport(0, 0, scene.width, scene.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform2f(size, width, height);
      gl.uniform1f(ratioAt, ratio);
    },
    draw(focus, iris) {
      gl.uniform1f(focusAt, focus);
      gl.uniform1f(irisAt, iris);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/** Paints the headline and the pictures exactly where the page has them. */
export function paintScene(
  stage: HTMLElement,
  title: HTMLElement,
  pictures: HTMLImageElement[],
  ratio: number,
) {
  const canvas = document.createElement("canvas");
  const box = stage.getBoundingClientRect();
  canvas.width = Math.round(box.width * ratio);
  canvas.height = Math.round(box.height * ratio);
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.scale(ratio, ratio);

  for (const img of pictures) {
    const r = img.getBoundingClientRect();
    if (!r.width || !img.naturalWidth) continue;
    const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const w = r.width / scale;
    const h = r.height / scale;
    c.save();
    c.beginPath();
    c.roundRect(
      r.left - box.left,
      r.top - box.top,
      r.width,
      r.height,
      Number.parseFloat(getComputedStyle(img).borderRadius) || 0,
    );
    c.clip();
    c.drawImage(
      img,
      (img.naturalWidth - w) / 2,
      (img.naturalHeight - h) / 2,
      w,
      h,
      r.left - box.left,
      r.top - box.top,
      r.width,
      r.height,
    );
    c.restore();
  }

  const style = getComputedStyle(title);
  const wide = Number.parseFloat(style.fontStretch) >= 120 ? "expanded " : "";
  c.font = `${style.fontWeight} ${wide}${style.fontSize} ${style.fontFamily}`;
  c.fillStyle = style.getPropertyValue("--sec-fg");
  c.textBaseline = "alphabetic";
  const ascent = c.measureText("H").fontBoundingBoxAscent;
  const range = document.createRange();
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    for (let i = 0; i < node.length; i++) {
      const letter = node.data[i];
      if (!letter.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      c.fillText(letter.toUpperCase(), r.left - box.left, r.top - box.top + ascent);
    }
  }
  return { canvas, width: box.width, height: box.height };
}
