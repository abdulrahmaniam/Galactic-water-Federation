/* Galactic Water Federation. Deep-water caustic background, no dependencies. */
(function () {
  "use strict";

  var canvas = document.getElementById("water-field");
  if (!canvas) return;

  var options = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" };
  var gl = canvas.getContext("webgl", options) || canvas.getContext("experimental-webgl", options);

  if (!gl) {
    canvas.className += " is-off";
    return;
  }

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = motionQuery.matches;

  var VERT = [
    "attribute vec2 a_position;",
    "void main() {",
    "  gl_Position = vec4(a_position, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FRAG = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    "uniform vec2 u_pointer;",
    "uniform float u_pointer_strength;",
    "uniform float u_scroll;",
    "uniform float u_pulse;",
    "",
    "float hash(vec2 p) {",
    "  p = fract(p * vec2(123.34, 456.21));",
    "  p += dot(p, p + 45.32);",
    "  return fract(p.x * p.y);",
    "}",
    "",
    "float noise(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  f = f * f * (3.0 - 2.0 * f);",
    "  float a = hash(i);",
    "  float b = hash(i + vec2(1.0, 0.0));",
    "  float c = hash(i + vec2(0.0, 1.0));",
    "  float d = hash(i + vec2(1.0, 1.0));",
    "  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);",
    "}",
    "",
    "float fbm(vec2 p) {",
    "  float v = 0.0;",
    "  float amp = 0.5;",
    "  for (int i = 0; i < 3; i++) {",
    "    v += amp * noise(p);",
    "    p = p * 2.07 + vec2(17.3, 9.1);",
    "    amp *= 0.5;",
    "  }",
    "  return v;",
    "}",
    "",
    "float caustic(vec2 p, float t) {",
    "  vec2 flow = vec2(",
    "    fbm(p * 0.55 + vec2(t * 0.020, 0.0)),",
    "    fbm(p * 0.55 + vec2(4.7, -t * 0.016))",
    "  );",
    "  vec2 q = p + 0.48 * (flow - 0.5);",
    "",
    "  float a = sin(q.x * 1.55 + q.y * 0.90 + t * 0.28);",
    "  float b = sin(q.x * 2.35 - q.y * 1.75 - t * 0.22 + 1.9);",
    "  float c = sin(q.x * 0.85 + q.y * 2.85 + t * 0.16 + 3.7);",
    "  float band = abs(a + b * 0.72 + c * 0.48) / 2.20;",
    "",
    "  return pow(1.0 - smoothstep(0.0, 0.48, band), 7.0);",
    "}",
    "",
    "void main() {",
    "  vec2 uv = gl_FragCoord.xy / u_res.xy;",
    "  float aspect = u_res.x / u_res.y;",
    "  vec2 p = (uv - 0.5) * 2.0;",
    "  p.x *= aspect;",
    "",
    "  vec2 ptr = u_pointer;",
    "  ptr.x *= aspect;",
    "  vec2 delta = p - ptr;",
    "  float dist = length(delta) + 0.0001;",
    "",
    "  float ring = sin(dist * 18.0 - u_time * 1.5) * exp(-dist * 3.6);",
    "  p += (delta / dist) * ring * 0.018 * u_pointer_strength;",
    "  p.y -= u_scroll * 0.30;",
    "",
    "  float t = u_time;",
    "  float c1 = caustic(p * 1.9 + vec2(t * 0.035, -t * 0.022), t);",
    "  float c2 = caustic(p * 3.2 + vec2(-2.4, 1.6) - vec2(t * 0.026, t * 0.018), t * 1.13);",
    "  float c3 = caustic(p * 4.7 + vec2(1.9, -2.7) + vec2(t * 0.015, 0.0), t * 0.87);",
    "  float causticValue = c1 * 0.60 + c2 * 0.34 + c3 * 0.18;",
    "",
    "  float shaft = 0.0;",
    "  shaft += 1.0 - smoothstep(0.0, 0.42, abs(uv.x - 0.78 + (uv.y - 0.5) * 0.08));",
    "  shaft += (1.0 - smoothstep(0.0, 0.20, abs(uv.x - 0.92 + (uv.y - 0.5) * 0.15))) * 0.55;",
    "  shaft *= smoothstep(0.15, 0.95, uv.y) * 0.07;",
    "",
    "  float surface = exp(-pow((uv.y - 0.84) / 0.22, 2.0)) * 0.035;",
    "",
    "  vec3 base = vec3(0.004, 0.018, 0.028);",
    "  vec3 deep = vec3(0.008, 0.072, 0.105);",
    "  vec3 light = vec3(0.12, 0.68, 0.78);",
    "  vec3 pale = vec3(0.70, 0.97, 1.0);",
    "",
    "  vec3 col = base;",
    "  col += deep * (0.55 + 0.45 * smoothstep(0.0, 1.0, uv.y));",
    "  col += light * causticValue * 0.30;",
    "  col += pale * pow(causticValue, 2.6) * 0.12;",
    "  vec3 ray = light;",
    "  col += ray * shaft;",
    "  col += light * surface;",
    "  col += light * exp(-dist * 5.0) * 0.04 * u_pointer_strength;",
    "",
    "  float pulse_ring = 0.0;",
    "  if (u_pulse > 0.001) {",
    "    float radius = (1.0 - u_pulse) * 0.75;",
    "    pulse_ring = (1.0 - smoothstep(0.0, 0.014, abs(dist - radius))) * u_pulse;",
    "  }",
    "  col += pale * pulse_ring * 0.45;",
    "",
    "  float grain = hash(gl_FragCoord.xy + fract(t * 0.7) * 117.0) - 0.5;",
    "  col += grain * 0.016;",
    "",
    "  float vig = 1.0 - smoothstep(0.35, 1.5, length((uv - 0.5) * vec2(1.15, 1.0)));",
    "  col *= mix(0.50, 1.0, vig);",
    "  col *= mix(0.72, 1.0, smoothstep(0.0, 0.18, uv.y));",
    "",
    "  gl_FragColor = vec4(min(col, vec3(1.0)), 1.0);",
    "}"
  ].join("\n");

  var compile = function (type, source) {
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  var vertex = compile(gl.VERTEX_SHADER, VERT);
  var fragment = compile(gl.FRAGMENT_SHADER, FRAG);

  if (!vertex || !fragment) {
    canvas.className += " is-off";
    return;
  }

  var program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    canvas.className += " is-off";
    return;
  }

  gl.useProgram(program);

  var buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  var position = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(program, "u_res");
  var uTime = gl.getUniformLocation(program, "u_time");
  var uPointer = gl.getUniformLocation(program, "u_pointer");
  var uPointerStrength = gl.getUniformLocation(program, "u_pointer_strength");
  var uScroll = gl.getUniformLocation(program, "u_scroll");
  var uPulse = gl.getUniformLocation(program, "u_pulse");

  var pointer = { x: 0.62, y: 0.34, tx: 0.62, ty: 0.34, strength: 0, pulse: 0 };
  var scroll = 0;
  var scrollTarget = 0;
  var time = reduced ? 11.0 : 0;
  var last = 0;
  var frame = 0;
  var running = false;

  var resize = function () {
    var width = Math.max(1, canvas.clientWidth);
    var height = Math.max(1, canvas.clientHeight);
    var scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.8;
    var pixelWidth = Math.max(1, Math.round(width * scale));
    var pixelHeight = Math.max(1, Math.round(height * scale));

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      gl.viewport(0, 0, pixelWidth, pixelHeight);
    }
  };

  var draw = function (now) {
    if (!running) return;

    var delta = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;

    if (!reduced) time += delta;

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 2.4);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 2.4);
    pointer.strength *= Math.exp(-delta * 0.9);
    pointer.pulse *= Math.exp(-delta * 1.9);
    scroll += (scrollTarget - scroll) * Math.min(1, delta * 3.0);

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform1f(uPointerStrength, pointer.strength);
    gl.uniform1f(uScroll, scroll);
    gl.uniform1f(uPulse, pointer.pulse);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!reduced) frame = window.requestAnimationFrame(draw);
  };

  var start = function () {
    if (running) return;
    running = true;
    last = 0;
    resize();
    frame = window.requestAnimationFrame(draw);
  };

  var stop = function () {
    running = false;
    window.cancelAnimationFrame(frame);
  };

  var setPointer = function (event) {
    pointer.tx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointer.ty = 1 - (event.clientY / Math.max(1, window.innerHeight)) * 2;
    pointer.strength = 1;
  };

  window.addEventListener("pointermove", setPointer, { passive: true });
  window.addEventListener("pointerdown", function (event) {
    setPointer(event);
    pointer.pulse = 1;
  }, { passive: true });

  window.addEventListener("scroll", function () {
    var range = document.documentElement.scrollHeight - window.innerHeight;
    scrollTarget = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
  }, { passive: true });

  var onResize = function () {
    resize();
    if (reduced && running) draw(performance.now());
  };

  if ("ResizeObserver" in window) {
    new ResizeObserver(onResize).observe(canvas);
  } else {
    window.addEventListener("resize", onResize);
  }

  var onMotionChange = function (event) {
    reduced = event.matches;
    stop();
    start();
  };

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", onMotionChange);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(onMotionChange);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  start();
})();
