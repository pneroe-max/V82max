// ============================================================
// SCENA — il disegno in tre dimensioni: WebGL 2 e nient'altro, funziona
// senza rete. Uno studio fotografico in piccolo: un telo di luce in alto,
// due ai lati, il fondo scuro, una pedana graduata che gira. Un solo foglio
// da disegno per tutta l'app, che passa da un posto all'altro.
// La pelle arriva già in posa da 21_pelle.js, una maglia per ogni istante.
// ============================================================
const scena3 = (() => {
  const C = corpo3, LATO = 1024;
  const lin = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));

  const TESTA = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2DShadow;\n';
  const LUCI = `
  uniform vec3 uOcchio, uDx, uDz, uL1, uFondo; uniform float uVela; uniform sampler2DShadow uNera; uniform mat4 uSole;
  // cosa si specchia in una superficie girata verso R: telo in alto, luce fredda a destra, calda a sinistra. k: quanto è opaca
  vec3 studio(vec3 R, float k) {
    vec3 r = vec3(dot(R, uDx), R.y, dot(R, uDz));
    float a = smoothstep(.30 - k, .80 + k, r.y) * smoothstep(-1.1, .1, r.z), d = smoothstep(.45 - k, .92 + k * .2, r.x) * smoothstep(-.60 - k, .10 + k, r.y), s = smoothstep(.45 - k, .92 + k * .2, -r.x) * smoothstep(-.75 - k, .0 + k, r.y);
    return vec3(1., 1.02, 1.06) * a * 1.05 + vec3(.86, .93, 1.04) * d * .95 + vec3(1.04, .88, .70) * s * .8 + vec3(.05, .048, .045); }
  float sole(vec3 P, vec3 N) {
    vec4 q = uSole * vec4(P + N * .007, 1.); vec3 c = q.xyz * .5 + .5; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 1.; float s = 0.;
    for (int i = 0; i < 14; i++) { float t = float(i) * 2.399963, r = sqrt((float(i) + .5) / 14.) * .0085; s += texture(uNera, vec3(c.xy + vec2(cos(t), sin(t)) * r, c.z - .0012)); } return s / 14.; }
  float lustro(vec3 N, vec3 H, float ru) { float a = ru * ru, a2 = a * a, h = max(0., dot(N, H)), d = h * h * (a2 - 1.) + 1.; return a2 / (3.1416 * d * d); }
  vec3 morbido(vec3 c) { vec3 x = max(c - .62, 0.); return min(c, .62) + .38 * (1. - exp(-x / .38)); }
  vec3 luce(vec3 alb, vec3 N, vec3 P, float ao, float ru, float gloss, vec3 F0) {
    vec3 V = normalize(uOcchio - P); float nv = clamp(dot(N, V), 0., 1.), k = dot(N, uL1), om = sole(P, N) * smoothstep(-.05, .22, k); vec3 n = vec3(dot(N, uDx), N.y, dot(N, uDz));
    vec3 amb = mix(vec3(.060, .050, .042), vec3(.205, .214, .232), n.y * .5 + .5) + vec3(.190, .112, .058) * pow(clamp(-n.x * .85 - n.y * .25 + .05, 0., 1.), 1.5) + vec3(.085, .100, .122) * pow(clamp(n.x * .9 + .05, 0., 1.), 1.4);
    vec3 c = alb * (amb * ao * ao + vec3(.86, .83, .78) * max(0., (k + .10) / 1.10) * om * mix(.65, 1., ao));
    vec3 R = reflect(-V, N), F = F0 + (1. - F0) * pow(1. - nv, 5.) * (1. - ru * .55);
    c += studio(R, ru * .75) * F * gloss * mix(ao, 1., .15) * mix(.55, 1., om * .5 + .5); c += vec3(1., .97, .92) * lustro(N, normalize(uL1 + V), ru) * F0 * max(0., k) * om * gloss * 1.5;
    return c; }
  vec4 esce(vec3 c) { return vec4(pow(mix(uFondo, morbido(c), uVela), vec3(1. / 2.2)), 1.); }`;

  // ---------- corpo ----------
  // due pose vicine e quanto siamo fra l'una e l'altra
  const POSA_V = `
  layout(location = 0) in vec4 aP0; layout(location = 1) in vec4 aP1; layout(location = 2) in vec4 aN0; layout(location = 3) in vec4 aN1; layout(location = 4) in vec2 aUV; layout(location = 5) in vec2 aLati; uniform float uT; uniform mat4 uVP;`;
  const V_CORPO = TESTA + POSA_V + ` out vec3 vN, vP; out vec2 vUV; out float vAo, vAcceso; uniform vec2 uSpento; // gamba e braccio che non lavorano: -1 destra, 1 sinistra
  void main() { vec4 p = mix(aP0, aP1, uT); vP = p.xyz * 4.; vAo = p.w; vAcceso = (1. - max(0., aLati.x * uSpento.x)) * (1. - max(0., aLati.y * uSpento.y)); vN = mix(aN0.xyz, aN1.xyz, uT); vUV = aUV; gl_Position = uVP * vec4(vP, 1.); }`;
  const F_CORPO = TESTA + LUCI + `
  in vec3 vN, vP; in vec2 vUV; in float vAo, vAcceso; out vec4 oC; uniform sampler2D uTinta, uPieghe; uniform vec3 uPelle, uForte, uAiuto; uniform float uCarica;
  void main() {
    vec3 N = normalize(vN); vec4 t = texture(uTinta, vUV), g = texture(uPieghe, vUV) * 255. - 128.; float vivo = t.r * vAcceso, carne = t.g * vAcceso, tono = t.b, sd = t.a, mus = max(vivo, carne);
    // rilievo dei muscoli e delle fibre: pendenze in millimetri per quadratino, che piegano la normale
    vec2 pe = (g.rg / 90. * mix(.7, 1.25, smoothstep(.0, .5, mus)) + g.ba / 260. * .34 * mus) * ${(LATO / 1000).toFixed(3)}, dx = dFdx(vUV), dy = dFdy(vUV); vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float de = dot(sx, r1);
    N = normalize(abs(de) * N - sign(de) * (dot(pe, dx) * r1 + dot(pe, dy) * r2));
    float f = tono * 1.25 - .125, solco = smoothstep(.0, .30, sd), orlo = 1. - solco, ventre = smoothstep(.16, 1., sd); vec3 c = uPelle * mix(1., sd, .45);
    vec3 ca = uAiuto * mix(.66, 1.40, f) * mix(.62, 1.10, ventre), ac = mix(uForte * vec3(.62, .84, 1.), vec3(.95, .43, .10), f * .55 + .22) * mix(vec3(.66, .46, .34), vec3(.98, 1.02, 1.08), ventre);
    ac = mix(vec3(.96, .74, .40), ac, smoothstep(.10, .80, vivo)); ac = mix(ac, vec3(1., .56, .09), orlo * .75);
    c = mix(c, ca * mix(.28, 1., solco), smoothstep(.02, .75, carne)); c = mix(c, ac, smoothstep(.02, .6, vivo));
    float ao = vAo * mix(1., solco, .4 * (1. - vivo) * mus);
    vec3 l = luce(c, N, vP, ao, mix(.33, .44, mus), mix(1.5, 1.15, mus), vec3(.045));
    l += ac * smoothstep(.05, .7, vivo) * uCarica * (.17 + .62 * orlo + .08 * f); oC = esce(l); }`;
  const F_ALONE = TESTA + `in vec3 vN, vP; in vec2 vUV; in float vAo, vAcceso; out vec4 oC; uniform sampler2D uTinta; uniform vec3 uForte; uniform float uCarica; void main() { float v = smoothstep(.1, .8, texture(uTinta, vUV).r * vAcceso); oC = vec4((uForte + vec3(0., .05, .0)) * v * uCarica, 1.); }`;
  const V_NERA = TESTA + POSA_V + ` out vec3 vP; void main() { vP = mix(aP0, aP1, uT).xyz * 4.; gl_Position = uVP * vec4(vP, 1.); }`;
  const F_NERA = TESTA + `void main() {}`;

  // ---------- attrezzi ----------
  // le forme e i materiali stanno in 22_attrezzi.js
  const V_COSE = TESTA + `layout(location = 0) in vec3 aPos; layout(location = 1) in vec3 aNor; layout(location = 2) in vec3 aCol; layout(location = 3) in vec2 aMat; uniform mat4 uVP, uM; out vec3 vN, vP, vC, vO; out vec2 vM; void main() { vM = aMat; vO = aPos; vec4 p = uM * vec4(aPos, 1.); vP = p.xyz; vN = mat3(uM) * aNor; vC = aCol; gl_Position = uVP * p; }`;
  const F_COSE = TESTA + LUCI + `in vec3 vN, vP, vC, vO; in vec2 vM; out vec4 oC; uniform float uPieno, uLatoX; uniform sampler2D uScritta; uniform mat4 uM;
  float caso(vec2 p) { return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5); }
  float grana(vec2 p) { vec2 f = fract(p), u = f * f * (3. - 2. * f); return mix(mix(caso(p), caso(p + vec2(1, 0)), u.x), mix(caso(p + vec2(0, 1)), caso(p + vec2(1, 1)), u.x), u.y); }
  void main() { if (vP.y < -.002) discard; /* le catene finiscono sul pavimento */
    vec3 N = normalize(vN), V = normalize(uOcchio - vP); if (dot(N, V) < 0.) N = -N; int m = int(vM.x + .5); vec3 c;
    if (m == 1 || m == 2) {
      float ru = m == 1 ? .16 : .46; if (m == 2) { vec2 z = vec2(atan(vO.y, vO.z) * 14., vO.x * 1000.) * .9; N = normalize(N + .35 * vec3(sin(z.y * 2.1 + z.x * 2.1), 0., sin(z.y * 2.1 - z.x * 2.1)) * .35); }
      vec3 R = reflect(-V, N); float om = sole(vP, N); c = pow(studio(R, ru), vec3(1.35)) * vC * (m == 1 ? .95 : .52) * mix(.5, 1., om) + vC * .07; c += vec3(1., .97, .92) * lustro(N, normalize(uL1 + V), ru + .08) * max(0., dot(N, uL1)) * om * vC * .5; c += studio(R, .3) * pow(1. - clamp(dot(N, V), 0., 1.), 5.) * .3; }
    else {
      vec3 col = vC; float ru = m == 4 ? .62 : .5;
      if (m == 3 || m == 5) { // ghisa: un po' di grana e, sui dischi grandi, la scritta in rilievo
        col *= .72 + .56 * grana(vO.zy * 38.) * (.6 + .4 * grana(vO.zy * 130.)); if (m == 3 && abs(dot(normalize(vN), normalize(uM[0].xyz))) > .8) { float sx = sign(dot(N, uM[0].xyz)) * uLatoX; vec2 uv = vec2(.5 - vO.z * sx / .45, .5 + vO.y / .45), e = vec2(.004, 0.); float h = texture(uScritta, uv).r, hx = texture(uScritta, uv + e.xy).r - texture(uScritta, uv - e.xy).r, hy = texture(uScritta, uv + e.yx).r - texture(uScritta, uv - e.yx).r; N = normalize(N - (-uM[2].xyz * sx * hx + uM[1].xyz * hy) * .7); col *= 1. + .9 * h; } }
      c = luce(col, N, vP, 1., ru, m == 4 ? .6 : .95, vec3(.045)); }
    oC = esce(c); oC.a = mix(.08 + .42 * vM.y, 1., uPieno); oC.rgb *= oC.a; }`;
  const V_NERA2 = TESTA + `layout(location = 0) in vec3 aPos; uniform mat4 uVP, uM; out vec3 vP; void main() { vec4 p = uM * vec4(aPos, 1.); vP = p.xyz; gl_Position = uVP * p; }`;
  const F_BUIO = TESTA + `out vec4 oC; void main() { oC = vec4(0., 0., 0., 1.); }`;

  // ---------- pavimento ----------
  // ombra a terra: tutto visto da sotto; resta quanto è vicino al pavimento
  const F_OMBRA = TESTA + `in vec3 vP; out vec4 oC; void main() { oC = vec4(exp(-max(0., vP.y) * 6.5), 0., 0., 1.); }`;
  const V_PIANO = TESTA + `uniform mat4 uVP; uniform vec2 uCentro; uniform float uRaggio; layout(location = 0) in vec2 aXY; out vec2 vXZ; void main() { vXZ = aXY * uRaggio * 1.9; gl_Position = uVP * vec4(vXZ.x + uCentro.x, 0., vXZ.y + uCentro.y, 1.); }`;
  const F_PIANO = TESTA + `in vec2 vXZ; out vec4 oC; uniform sampler2D uOmbra; uniform vec3 uFondo, uPiano, uTacca, uDx, uDz; uniform float uRaggio, uLato, uVela, uPozza;
  float riga(float d, float w, float e) { return 1. - smoothstep(w - e * .4, w + e, d); }
  void main() {
    float r = length(vXZ), R = uRaggio, e = fwidth(r), a = atan(vXZ.x, vXZ.y); vec2 uv = vXZ / uLato * .5 + .5; float o = 0.;
    for (int i = 0; i < 16; i++) { float t = float(i) * 2.399963, q = sqrt((float(i) + .5) / 16.) * .05; o += texture(uOmbra, uv + vec2(cos(t), sin(t)) * q / uLato * .5).r; } o /= 16.;
    // una pozza di luce, più calda a sinistra di chi guarda
    float x = dot(vXZ, uDx.xz) / R, lu = exp(-r * r / (R * R) * .85) * (1. - smoothstep(uPozza * .5, uPozza, r / R)); vec3 c = mix(uFondo, uPiano * mix(vec3(1.16, .98, .80), vec3(.93, 1., 1.09), smoothstep(-1.1, .9, x)), lu); c *= 1. - o * .85;
    // cerchio graduato, cerchio tratteggiato, due frecce ai lati ferme rispetto a chi guarda
    float n = 120., f = a / 6.2831853 * n, i = floor(f + .5), k = abs(fract(f + .5) - .5) / n * 6.2831853 * r, g30 = step(mod(i + .1, 10.), .5), g90 = step(mod(i + .1, 30.), .5), g15 = step(mod(i + .1, 5.), .5);
    float lungo = mix(mix(.045, .062, g15), .10, g30), ta = riga(k, .0014 + .0012 * g30 + .0022 * g90, e) * smoothstep(R * .965 - lungo - e, R * .965 - lungo + e, r) * riga(r, R * .965, e);
    ta = max(ta * .75, riga(abs(r - R), .0030, e)); float tr = fract(a / 6.2831853 * 60.); ta = max(ta, .7 * riga(abs(r - R * .70), .0022, e) * smoothstep(0., .06, tr) * (1. - smoothstep(.56, .62, tr)));
    float b = atan(dot(vXZ, uDx.xz), dot(vXZ, uDz.xz)), l = abs(b), ra = R * 1.13, da = .98, al = 2.16, w = .0030; float ar = riga(abs(r - ra), w, e) * step(da, l) * step(l, al); // frecce: arco e due punte
    for (int q = 0; q < 2; q++) { float z = q == 0 ? da : al, s = q == 0 ? 1. : -1., u = (l - z) * s * ra / .075, v = abs(r - ra) / .022; ar = max(ar, step(0., u) * step(u, 1.) * (1. - smoothstep(u - e / .022, u + e / .022, v))); }
    ta = max(ta, ar * .85); c = mix(c, uTacca, ta * .62 * (1. - o * .6)); c = mix(uFondo, c, uVela); oC = vec4(pow(c, vec3(1. / 2.2)), 1.); }`;
  // alone attorno ai muscoli accesi: si sfoca e si somma
  const V_PIENO = TESTA + `out vec2 vUV; void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); vUV = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const F_SFOCA = TESTA + `in vec2 vUV; out vec4 oC; uniform sampler2D uImg; uniform vec2 uPasso; void main() { vec3 c = texture(uImg, vUV).rgb * .16; c += (texture(uImg, vUV + uPasso * 1.42).rgb + texture(uImg, vUV - uPasso * 1.42).rgb) * .25; c += (texture(uImg, vUV + uPasso * 3.3).rgb + texture(uImg, vUV - uPasso * 3.3).rgb) * .125; c += (texture(uImg, vUV + uPasso * 5.2).rgb + texture(uImg, vUV - uPasso * 5.2).rgb) * .045; oC = vec4(c, 1.); }`;
  const F_SOMMA = TESTA + `in vec2 vUV; out vec4 oC; uniform sampler2D uImg, uImg2; uniform float uVela; void main() { vec3 c = texture(uImg, vUV).rgb * .30 + texture(uImg2, vUV).rgb * .34; oC = vec4(pow(c * uVela, vec3(1. / 1.35)) * .42, 1.); }`;

  // ---------- matrici ----------
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; };
  const guarda = (e, m) => { const z = C.uni(C.meno(e, m)), x = C.uni(C.cro([0, 1, 0], z)), y = C.cro(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -C.sca(x, e), -C.sca(y, e), -C.sca(z, e), 1]); };
  const lente = (fy, asp, n, f) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const daTerna = (o, t, l) => { o[0] = t[3] * l; o[1] = t[4] * l; o[2] = t[5] * l; o[4] = t[6]; o[5] = t[7]; o[6] = t[8]; o[8] = t[9]; o[9] = t[10]; o[10] = t[11]; o[12] = t[0]; o[13] = t[1]; o[14] = t[2]; o[15] = 1; return o; };

  // ---------- il foglio da disegno ----------
  function crea(tela) {
    const gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); if (!gl) return null;
    // i programmi si compilano tutti insieme e in disparte: finché non sono pronti la pagina va avanti
    const ext = gl.getExtension('KHR_parallel_shader_compile'), ani = gl.getExtension('EXT_texture_filter_anisotropic');
    const NOMI = ['corpo', 'alone', 'corpoN', 'corpoO', 'cose', 'coseN', 'coseO', 'coseB', 'piano', 'sfoca', 'somma'];
    const bozze = [[V_CORPO, F_CORPO], [V_CORPO, F_ALONE], [V_NERA, F_NERA], [V_NERA, F_OMBRA], [V_COSE, F_COSE], [V_NERA2, F_NERA], [V_NERA2, F_OMBRA], [V_NERA2, F_BUIO], [V_PIANO, F_PIANO], [V_PIENO, F_SFOCA], [V_PIENO, F_SOMMA]].map(q => { const p = gl.createProgram(), o = q.map((t, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, t); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return { p, o }; });
    const finito = b => { if (!gl.getProgramParameter(b.p, gl.LINK_STATUS)) throw new Error((b.o.map(h => gl.getShaderInfoLog(h)).join(' ') + ' ' + gl.getProgramInfoLog(b.p)).trim() || 'programma'); const u = {}, n = gl.getProgramParameter(b.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(b.p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(b.p, a.name); } return { p: b.p, u }; };
    let su = false, vaoP; const Q = {};
    const buf = (dati, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, dati, gl.STATIC_DRAW); return b; };
    function pronta() {
      if (su) return true; if (gl.isContextLost()) return false; if (ext && bozze.some(b => !gl.getProgramParameter(b.p, ext.COMPLETION_STATUS_KHR))) return false;
      bozze.forEach((b, i) => { Q[NOMI[i]] = finito(b); });
      vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return su = true;
    }
    // immagini: carte dei muscoli (con le versioni piccole per quando la figura è lontana) e fogli su cui disegnare
    function carta(dati, l, h = l, f = gl.RGBA, fi = gl.RGBA8) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, fi, l, h, 0, f, gl.UNSIGNED_BYTE, dati); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
    function foglio2(w, h, prof) {
      const t = gl.createTexture(), f = gl.createFramebuffer(); let r = null; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (prof) { r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, r, w, h, via() { gl.deleteTexture(t); gl.deleteFramebuffer(f); if (r) gl.deleteRenderbuffer(r); } };
    }
    // corpo: maglia e pieghe valgono sempre; di ogni esercizio, le pose e i colori. Se ne tengono pochi sulla scheda grafica
    let m = null, vaoC = null, tP = null; const inSala = new Map(), SALA = 3;
    function vesti(M) {
      m = M; gl.bindVertexArray(null); const uv = buf(m.uv), lati = buf(m.lati), ind = buf(m.tri, gl.ELEMENT_ARRAY_BUFFER); vaoC = gl.createVertexArray(); gl.bindVertexArray(vaoC); gl.bindBuffer(gl.ARRAY_BUFFER, uv); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, lati); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 2, gl.BYTE, true, 4, 0); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ind); gl.bindVertexArray(null); tP = carta(m.pieghe, LATO);
    }
    function sala(f) { let s = inSala.get(f); if (s) { inSala.delete(f); inSala.set(f, s); return s; } gl.bindVertexArray(null); s = { b: buf(f.pelle), t: carta(f.tinta, LATO) }; inSala.set(f, s); for (const [k, v] of Array.from(inSala)) if (inSala.size > SALA) { gl.deleteBuffer(v.b); gl.deleteTexture(v.t); inSala.delete(k); } return s; }
    // un esercizio buttato lascia anche la scheda grafica
    function lascia(f) { const s = inSala.get(f); if (s) { gl.deleteBuffer(s.b); gl.deleteTexture(s.t); inSala.delete(f); } }
    function posa(b, i) { gl.bindVertexArray(vaoC); gl.bindBuffer(gl.ARRAY_BUFFER, b); const p = m.nv * 12; for (let k = 0; k < 2; k++) { gl.vertexAttribPointer(k, 4, gl.SHORT, true, 12, (i + k) * p); gl.vertexAttribPointer(2 + k, 4, gl.INT_2_10_10_10_REV, true, 12, (i + k) * p + 8); } }
    const corpo = () => gl.drawElements(gl.TRIANGLES, m.tri.length, gl.UNSIGNED_SHORT, 0);
    // attrezzi
    const cose = new Map();
    const cosa = nome => { let c = cose.get(nome); if (c) return c; const forma = attrezzi3.forma(nome), v = gl.createVertexArray(); gl.bindVertexArray(v); buf(forma.v); [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(([l, k, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 44, o); }); buf(forma.i, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); c = { v, n: forma.i.length }; cose.set(nome, c); return c; };
    const uM = new Float32Array(16), pezzo = (q, c) => { const o = cosa(c.nome); gl.uniformMatrix4fv(q.u.uM, false, daTerna(uM, c.t, c.lato || 1)); gl.bindVertexArray(o.v); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0); };
    // la scritta dei dischi
    const tS = (() => { const c = document.createElement('canvas'), l = 256; c.width = c.height = l; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, l, l); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 27px "Arial Narrow", Arial, "Roboto Condensed", sans-serif'; for (const u of [.245, .755]) { x.fillText('20', l * u, l * .445); x.fillText('KG', l * u, l * .555); } const d = x.getImageData(0, 0, l, l).data, o = new Uint8Array(l * l); for (let y = 0; y < l; y++) for (let i = 0; i < l; i++) o[(l - 1 - y) * l + i] = d[(y * l + i) * 4]; return carta(o, l, l, gl.RED, gl.R8); })();
    // pavimento, ombra a terra e ombra del faro
    const LO = 256, omb = foglio2(LO, LO, true), LN = 1024, tN = gl.createTexture(), fN = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tN); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, LN, LN, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fN); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tN, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let aloni = null; const perAloni = (w, h) => { const a = Math.max(8, w >> 2), b = Math.max(8, h >> 2); if (aloni && aloni[0].w === a && aloni[0].h === b) return aloni; if (aloni) aloni.forEach(x => x.via()); return aloni = [foglio2(a, b, true), foglio2(a, b), foglio2(a, b)]; };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    const tex = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };

    // s: film, x (a che punto del film), cose [{ nome, lato, t }], az, el, mira, dist, col, carica, piano, vela
    function disegna(s) {
      const w = tela.width, h = tela.height, k = s.col; if (!m || !su || gl.isContextLost()) return false;
      const S = sala(s.film), i0 = Math.min(s.film.passi - 1, Math.floor(s.x)), T = s.x - i0, vela = s.vela == null ? 1 : s.vela, forza = s.carica == null ? 1 : s.carica;
      const az = s.az * C.RAD, el = s.el * C.RAD, dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], occhio = C.piu(s.mira, C.per(dir, s.dist)), DX = [Math.cos(az), 0, -Math.sin(az)], DZ = [Math.sin(az), 0, Math.cos(az)];
      const VP = s.VP || mul(lente(26 * C.RAD, w / h, s.dist * .3, s.dist * 2.2), guarda(occhio, s.mira)), ce = s.piano.centro, LA = s.piano.raggio * 1.15;
      // faro grande davanti a sinistra, in alto; gira con chi guarda, come in uno studio dove gira la pedana
      const L1 = C.uni([Math.sin(az - .86) * .80, .84, Math.cos(az - .86) * .80]), me = [ce[0], s.film.mezzo || .9, ce[1]], RS = s.film.largo || 1.35, V1 = guarda(C.piu(me, C.per(L1, 3)), me), SOLE = mul(new Float32Array([1 / RS, 0, 0, 0, 0, 1 / RS, 0, 0, 0, 0, -1 / 2.2, 0, 0, 0, -3 / 2.2, 1]), V1);
      // quanto si vede ogni attrezzo: i dischi visti di piatto e le colonne che stanno fra chi guarda e il corpo si fanno trasparenti, resta il bordo
      const vede = c => { const t = c.t; let x = -1; if (c.lato) x = ((dir[0] * t[3] + dir[1] * t[4] + dir[2] * t[5]) * c.lato - .55) / .3; else if (c.davanti) { const a = t[0] - ce[0], b = t[2] - ce[1]; x = ((dir[0] * a + dir[2] * b) / (Math.hypot(a, b) * Math.cos(el) || 1) - .58) / .28; } return 1 - Math.min(1, Math.max(0, x)); }, vis = s.cose.map(vede);
      const pelle = (q, vp) => { gl.uniformMatrix4fv(q.u.uVP, false, vp); gl.uniform1f(q.u.uT, T); posa(S.b, i0); corpo(); };
      gl.disable(gl.BLEND); gl.depthFunc(gl.LESS);
      // 1. ombra del faro
      gl.bindFramebuffer(gl.FRAMEBUFFER, fN); gl.viewport(0, 0, LN, LN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.useProgram(Q.corpoN.p); pelle(Q.corpoN, SOLE); gl.useProgram(Q.coseN.p); gl.uniformMatrix4fv(Q.coseN.u.uVP, false, SOLE); s.cose.forEach(c => { if (!c.lato && !c.davanti) pezzo(Q.coseN, c); }); // dischi e colonne no: coprirebbero d'ombra mezzo corpo
      gl.disable(gl.POLYGON_OFFSET_FILL);
      // 2. ombra a terra, vista da sotto
      const O = new Float32Array([1 / LA, 0, 0, 0, 0, 0, 1 / 1.3, 0, 0, 1 / LA, 0, 0, -ce[0] / LA, -ce[1] / LA, -1, 1]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, omb.f); gl.viewport(0, 0, LO, LO); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(Q.corpoO.p); pelle(Q.corpoO, O); gl.useProgram(Q.coseO.p); gl.uniformMatrix4fv(Q.coseO.u.uVP, false, O); s.cose.forEach(c => pezzo(Q.coseO, c));
      // 3. alone dei muscoli accesi, in piccolo e sfocato due volte
      const [A, B, D] = perAloni(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(Q.alone.p); tex(Q.alone.u.uTinta, 0, S.t); gl.uniform3fv(Q.alone.u.uForte, k.forte); gl.uniform1f(Q.alone.u.uCarica, .35 + .65 * forza); gl.uniform2fv(Q.alone.u.uSpento, s.film.spento || [0, 0]); pelle(Q.alone, VP); gl.useProgram(Q.coseB.p); gl.uniformMatrix4fv(Q.coseB.u.uVP, false, VP); s.cose.forEach((c, i) => { if (!c.lato && vis[i] > .5) pezzo(Q.coseB, c); });
      gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.sfoca.p); gl.bindVertexArray(vaoP); const passa = (da, a, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); tex(Q.sfoca.u.uImg, 0, da.t); gl.uniform2f(Q.sfoca.u.uPasso, x / A.w, y / A.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }, gr = Math.max(.5, A.h / 230);
      passa(A, B, gr, 0); passa(B, A, 0, gr); passa(A, B, gr * 2.6, 0); passa(B, D, 0, gr * 2.6); gl.enable(gl.DEPTH_TEST);
      // 4. la scena
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); const fo = k.fondo; gl.clearColor(...fo.map(c => Math.pow(c, 1 / 2.2)), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const luci = q => { const u = q.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uOcchio, occhio); gl.uniform3fv(u.uDx, DX); gl.uniform3fv(u.uDz, DZ); gl.uniform3fv(u.uL1, L1); gl.uniform3fv(u.uFondo, fo); gl.uniform1f(u.uVela, vela); gl.uniformMatrix4fv(u.uSole, false, SOLE); tex(u.uNera, 3, tN); };
      { const q = Q.piano, u = q.u; gl.useProgram(q.p); gl.uniformMatrix4fv(u.uVP, false, VP); tex(u.uOmbra, 0, omb.t); gl.uniform2fv(u.uCentro, ce); gl.uniform1f(u.uRaggio, s.piano.raggio); gl.uniform1f(u.uLato, LA); gl.uniform1f(u.uPozza, s.piccolo ? 1.3 : 1.85); gl.uniform3fv(u.uFondo, fo); gl.uniform3fv(u.uPiano, k.piano); gl.uniform3fv(u.uTacca, k.tacca); gl.uniform3fv(u.uDx, DX); gl.uniform3fv(u.uDz, DZ); gl.uniform1f(u.uVela, vela); gl.bindVertexArray(vaoP); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      { const q = Q.corpo, u = q.u; gl.useProgram(q.p); luci(q); tex(u.uTinta, 0, S.t); tex(u.uPieghe, 1, tP); gl.uniform3fv(u.uPelle, k.pelle); gl.uniform3fv(u.uForte, k.forte); gl.uniform3fv(u.uAiuto, k.aiuto); gl.uniform1f(u.uCarica, forza); gl.uniform2fv(u.uSpento, s.film.spento || [0, 0]); pelle(q, VP); }
      const q = Q.cose; gl.useProgram(q.p); luci(q); tex(q.u.uScritta, 2, tS); const mostra = (c, pieno) => { gl.uniform1f(q.u.uPieno, pieno); gl.uniform1f(q.u.uLatoX, c.lato || 1); pezzo(q, c); };
      const velate = []; s.cose.forEach((c, i) => { if (vis[i] > .98) mostra(c, 1); else velate.push([c, vis[i]]); });
      if (velate.length) { gl.colorMask(false, false, false, false); velate.forEach(([c]) => mostra(c, 1)); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); velate.forEach(([c, p]) => mostra(c, p)); gl.depthFunc(gl.LESS); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.disable(gl.DEPTH_TEST); gl.useProgram(Q.somma.p); tex(Q.somma.u.uImg, 0, A.t); tex(Q.somma.u.uImg2, 1, D.t); gl.uniform1f(Q.somma.u.uVela, vela); gl.bindVertexArray(vaoP); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindVertexArray(null); return true;
    }
    return { gl, pronta, vesti, disegna, lascia };
  }
  return { crea, lin, CAMPO: 26 };
})();
