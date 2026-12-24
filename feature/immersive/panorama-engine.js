const VERTEX_SHADER = [
  'attribute vec2 aPos;',
  'varying vec2 vUv;',
  'void main() {',
  '  vUv = aPos * 0.5 + 0.5;',
  '  gl_Position = vec4(aPos, 0.0, 1.0);',
  '}'
].join('\n')

const FRAGMENT_SHADER = [
  'precision highp float;',
  'varying vec2 vUv;',
  'uniform sampler2D uTex;',
  'uniform float uYaw;',
  'uniform float uPitch;',
  'uniform float uFov;',
  'uniform float uAspect;',
  'uniform float uLonSpan;',
  'uniform float uLatSpan;',
  'void main() {',
  '  float tanHalf = tan(radians(uFov) * 0.5);',
  '  vec2 p = vUv * 2.0 - 1.0;',
  '  float cx = p.x * uAspect * tanHalf;',
  '  float cyRay = p.y * tanHalf;',
  '  float cy = cos(uYaw);',
  '  float sy = sin(uYaw);',
  '  float cp = cos(uPitch);',
  '  float sp = sin(uPitch);',
  '  vec3 forward = vec3(cp * sy, sp, -cp * cy);',
  '  vec3 right = vec3(cy, 0.0, sy);',
  '  vec3 up = vec3(-sy * sp, cp, cy * sp);',
  '  vec3 dir = normalize(right * cx + up * cyRay + forward);',
  '  float lon = atan(dir.x, -dir.z);',
  '  float lat = asin(clamp(dir.y, -1.0, 1.0));',
  '  vec2 uv = vec2(lon / max(uLonSpan, 0.2) + 0.5, 0.5 - lat / max(uLatSpan, 0.2));',
  '  uv = clamp(uv, vec2(0.002, 0.002), vec2(0.998, 0.998));',
  '  vec3 color = texture2D(uTex, uv).rgb;',
  '  float vignette = 1.0 - 0.30 * smoothstep(0.45, 1.25, length(p));',
  '  color *= vignette;',
  '  gl_FragColor = vec4(color, 1.0);',
  '}'
].join('\n')

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error('SHADER_COMPILE_FAILED:' + log)
  }
  return shader
}

function createPanoramaRenderer(canvas) {
  if (!canvas) throw new Error('CANVAS_MISSING')
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, preserveDrawingBuffer: false })
  if (!gl) return null

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program)
    throw new Error('PROGRAM_LINK_FAILED:' + log)
  }
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniforms = {
    texture: gl.getUniformLocation(program, 'uTex'),
    yaw: gl.getUniformLocation(program, 'uYaw'),
    pitch: gl.getUniformLocation(program, 'uPitch'),
    fov: gl.getUniformLocation(program, 'uFov'),
    aspect: gl.getUniformLocation(program, 'uAspect'),
    lonSpan: gl.getUniformLocation(program, 'uLonSpan'),
    latSpan: gl.getUniformLocation(program, 'uLatSpan')
  }

  const texture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.uniform1i(uniforms.texture, 0)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  let textureReady = false
  let destroyed = false

  function resize(width, height) {
    if (destroyed) return
    canvas.width = Math.max(1, Math.round(width))
    canvas.height = Math.max(1, Math.round(height))
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  function setTexture(image) {
    if (destroyed || !image) return
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    textureReady = true
  }

  function render(view) {
    if (destroyed || !textureReady) return false
    const state = view || {}
    const width = canvas.width || 1
    const height = canvas.height || 1
    gl.viewport(0, 0, width, height)
    gl.useProgram(program)
    gl.uniform1f(uniforms.yaw, (Number(state.yaw) || 0) * Math.PI / 180)
    gl.uniform1f(uniforms.pitch, (Number(state.pitch) || 0) * Math.PI / 180)
    gl.uniform1f(uniforms.fov, Math.min(100, Math.max(35, Number(state.fov) || 72)))
    gl.uniform1f(uniforms.aspect, width / height)
    gl.uniform1f(uniforms.lonSpan, Math.max(0.2, (Number(state.lonSpan) || 132) * Math.PI / 180))
    gl.uniform1f(uniforms.latSpan, Math.max(0.2, (Number(state.latSpan) || 66) * Math.PI / 180))
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    return true
  }

  function destroy() {
    if (destroyed) return
    destroyed = true
    try {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    } catch (error) {
      // The runtime may already have released the GL context on page unload.
    }
  }

  return { gl, resize, setTexture, render, destroy }
}

module.exports = { createPanoramaRenderer, VERTEX_SHADER, FRAGMENT_SHADER }