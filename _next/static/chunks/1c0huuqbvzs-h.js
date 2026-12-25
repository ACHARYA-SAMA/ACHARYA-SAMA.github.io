(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,90521,e=>{e.v({box:"lost-module__BCtH9a__box",links:"lost-module__BCtH9a__links",lost:"lost-module__BCtH9a__lost",words:"lost-module__BCtH9a__words"})},92698,e=>{"use strict";var t=e.i(43476),a=e.i(71645),r=e.i(25412),o=e.i(38569),i=e.i(38140),n=e.i(54510),l=e.i(90521);e.s(["default",0,function(){let e=(0,a.useRef)(null);return(0,a.useEffect)(()=>{let t=e.current,a=(0,r.prefersReducedMotion)(),l=document.createElement("canvas"),s=window.innerWidth/window.innerHeight<.95,u=null,c=!1,m=0,h=0,f=0,d=0,p=0;l.setAttribute("aria-hidden","true"),t.append(l);let x=(e,t)=>{p+=t,h+=(m-h)*(0,o.toward)(t,2.4),d+=(f-d)*(0,o.toward)(t,16),u?.draw({dist:s?9.2:8.6,steer:h,lean:0,speed:0,power:a?1:(0,n.strike)((p-.2)/.7),high:d,time:e,dt:t})};(0,i.createRide)(l,["No road","here"],s,()=>c).then(e=>{u=e,t.dataset.live="",a&&x(0,.016)},()=>l.remove());let v=e=>m=(0,o.clamp)(e.clientX/window.innerWidth*2-1,-1,1),g=()=>f=1,w=()=>f=0;window.addEventListener("pointermove",v,{passive:!0}),window.addEventListener("pointerdown",g),window.addEventListener("pointerup",w),window.addEventListener("pointercancel",w);let y=a?()=>{}:(0,r.whileSeen)(t,x),E=new ResizeObserver(()=>{u?.resize(),a&&x(0,.016)});return E.observe(t),()=>{c=!0,y(),E.disconnect(),window.removeEventListener("pointermove",v),window.removeEventListener("pointerdown",g),window.removeEventListener("pointerup",w),window.removeEventListener("pointercancel",w),u?.dispose(),l.remove()}},[]),(0,t.jsx)("div",{ref:e,className:l.default.box})}])},38140,e=>{"use strict";var t=e.i(13816),a=e.i(72058),r=e.i(52407),o=e.i(38569);let i=`#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D uHigh, uStone;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), n = textureSize(uHigh, 0);
  #define H(a, b) texelFetch(uHigh, (p + ivec2(a, b) + n) % n, 0).r
  vec2 g = vec2(H(-1, 0) - H(1, 0), H(0, -1) - H(0, 1));
  vec3 v = normalize(vec3(g * 1.5, 1.));
  o = vec4(v.xy * .5 + .5, H(0, 0), texelFetch(uStone, p, 0).r);
}`,n=`#version 300 es
precision highp float;
precision highp sampler2DArray;
out vec4 o;
uniform vec2 uRes, uTan;
uniform vec4 uRide;   // distance, sideways, yaw, lean
uniform vec4 uLamp;   // power, high beam, bend of the road, time
uniform vec4 uGauge;  // needle angle, blue light, green light, shake
uniform float uPost[4];
uniform float uPass[14];
uniform vec4 uCrop;   // half width, top, bottom, words
uniform vec3 uDialAt, uDialX, uDialY, uMirror[6];
uniform sampler2D uRoad, uYears, uWords, uCity, uTint;
uniform sampler2DArray uBike;

const vec3 EYE = vec3(0., 1.4, 0.), HEAD = vec3(0., .98, .86);
const vec3 SODIUM = vec3(1., .56, .20), HALOGEN = vec3(1., .90, .74);
float sq(float v) { return v * v; }

/** The pattern a fluted glass throws: a hot spot under a hard cut, a wide spread, faint streaks. */
float beam(vec3 to) {
  float az = atan(to.x, to.z) - uRide.z, el = atan(to.y, length(to.xz));
  float cut = smoothstep(.004, -.012, el + max(0., -az) * -.05);
  float low = 104. * exp(-sq(az / .17)) * exp(-sq((el + .062) / .040)) + 34. * exp(-sq(az / .42)) * exp(-sq((el + .11) / .085)) + 8. * exp(-sq(az / .70)) * smoothstep(-.75, -.10, el);
  float high = 420. * exp(-sq(az / .15)) * exp(-sq((el + .012) / .050));
  float streak = 1. + .10 * sin(az * 141. + 1.3) * sin(az * 47.) + .07 * sin(az * 233.);
  return (low * mix(cut, 1., uLamp.y) + high * uLamp.y) * streak;
}
float ggx(vec3 n, vec3 v, vec3 l, float r) {
  vec3 h = normalize(v + l);
  float a = r * r, nh = max(dot(n, h), 0.), nl = max(dot(n, l), 0.), nv = max(dot(n, v), .03);
  float d = a * a / (3.1416 * sq(nh * nh * (a * a - 1.) + 1.)), k = a * .5;
  float f = .04 + .96 * pow(1. - max(dot(h, v), 0.), 5.);
  return d * f * .25 / ((nl * (1. - k) + k) * (nv * (1. - k) + k)) * nl;
}
/** Everything above the ground in direction d: haze, the city, the lamps and their posts. */
vec3 air(vec3 d) {
  float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, d.z);
  vec3 c = vec3(.020, .0118, .0062) * exp(-abs(el) * 9.) + vec3(.0016, .0021, .0040);
  vec2 uv = vec2(az / 1.75 + .5 + uRide.z * .1 - uLamp.z * 20., .82 - el / .137);
  if (uv.y > 0. && uv.y < .99) { vec3 g = texture(uCity, uv).rgb; c += g * g * 1.15; }
  return c;
}
vec3 lamps(vec3 d, vec3 c, float reach) {
  for (int k = 0; k < 4; k++) {
    float z = uPost[k], x = -4.3 - uRide.y + uLamp.z * z * z;
    if (z * d.z < 0. || abs(z) < 1.) continue;
    vec3 S = vec3(x, 7.6, z) - EYE;
    float far = length(S), a = acos(clamp(dot(d, S / far), -1., 1.)), r = .26 / far;
    // The post, and the arm it hangs from.
    vec2 f = vec2(x - 1.3, z);
    float side = abs(d.x * f.y - d.z * f.x) / length(d.xz), t = dot(f, d.xz) / dot(d.xz, d.xz), y = EYE.y + d.y * t, px = far * 1.2 / uRes.y;
    float t2 = z / d.z, ax = d.x * t2, ay = EYE.y + d.y * t2;
    float post = max(smoothstep(.075 + px, .075 - px, side) * step(0., y) * step(y, 7.72), smoothstep(.05 + px, .05 - px, abs(ay - 7.72)) * step(x - 1.3, ax) * step(ax, x + .2));
    if (t < reach) c = mix(c, SODIUM * .030 * smoothstep(2., 7.6, y) + .0012, post);
    c += SODIUM * (5. * smoothstep(r * 1.5, r * .6, a) + .55 * exp(-a * 20.) * r * 14. + .010 / (a * a * 220. + .06)) * smoothstep(1., 6., abs(z));
  }
  return c;
}
void main() {
  vec2 s = gl_FragCoord.xy / uRes * 2. - 1.;
  vec3 look = vec3(s * uTan, 1.);
  // The machine stays put in your hands; the world tips when it leans.
  float cl = cos(uRide.w), sl = sin(uRide.w), cp = ${Math.cos(t.default.pitch).toFixed(5)}, sp = ${Math.sin(t.default.pitch).toFixed(5)};
  #define WORLD(a) vec3((a).x * cl + ((a).y * cp - (a).z * sp) * sl, ((a).y * cp - (a).z * sp) * cl - (a).x * sl, (a).y * sp + (a).z * cp)
  vec3 d = normalize(WORLD(look));
  float down = d.y < -.004 ? -EYE.y / d.y : 1e4;
  // Trees and scrub stand along both sides.
  float side = sign(d.x), wood = (9.5 + side * uRide.y) / max(abs(d.x), 1e-4);
  vec3 q = EYE + d * wood;
  float zz = q.z + uRide.x, crown = textureLod(uYears, vec2(.5 + side * .21, zz / 41.), 3.6).r;
  vec4 leaf = texture(uRoad, vec2(zz * .16 + side * .37, q.y * .16));
  float tuft = textureLod(uRoad, vec2(zz * .045, q.y * .06 + side * .3), 5.2).b, high = .9 + 8.5 * smoothstep(.40, .60, crown) + (tuft - .42) * 26. + (leaf.b - .4) * 1.1, tree = wood < min(down, 130.) ? smoothstep(-.12, .12, high - q.y) : 0.;
  float reach = tree > .5 ? wood : down;
  vec3 c = air(d);

  // Texture steps are taken here, before any branch.
  vec3 g0 = EYE + d * min(down, 400.);
  float bend = uLamp.z * g0.z * g0.z, X = g0.x + uRide.y - bend, Z = g0.z + uRide.x;
  vec4 tex = texture(uRoad, vec2(X, Z) / 2.4);
  float years = texture(uYears, vec2(X / 8. + .5, Z / 32.)).r, w = max(fwidth(X), .004), wz = fwidth(Z);
  vec2 lay = vec2(X / 7.0, -Z / (6.0 * uCrop.w)), gx = dFdx(lay) * 1.4, gy = dFdy(lay) * 1.4;

  if (reach < 400.) {
    vec3 p = EYE + d * reach, n, alb;
    float rough = .8, paint = 0., stud = 0.;
    if (tree > .5) {
      vec2 g = (leaf.rg - .5) * 2.;
      n = normalize(vec3(-side * .5 + g.x * .9, .30 + g.y * .9, -.75));
      alb = vec3(.115, .150, .055) * (.12 + 1.7 * leaf.b * leaf.a);
    } else {
      float grit = tex.b, grey = tex.a * tex.a;
      vec2 g = (tex.rg - .5) * 2.;
      n = normalize(vec3(g.x, sqrt(max(.05, 1. - dot(g, g))), g.y));
      float off = smoothstep(3.75, 4.15, abs(X) + (grit - .5) * .25);
      grey *= mix(.30, 1.75, years);
      rough = mix(.62, .40, smoothstep(.45, .75, years)) + off * .3;
      // Paint: the words, the edge lines, one dash between two words.
      float row = (Z - 15.0) / 11.0, i = floor(row), along = (row - i) * 11.0, ink = 0.;
      if (i >= 0. && i < uCrop.w && along < 6.0) ink = textureGrad(uWords, vec2(X / 7.0 + .5, (i + 1. - along / 6.0) / uCrop.w), gx, gy).r;
      float edge = 1. - smoothstep(.065 - w, .065 + w, abs(abs(X) - 3.5));
      float dash = (1. - smoothstep(.065 - w, .065 + w, abs(X))) * step(7.4, along) * step(along, 9.8);
      ink = max(ink, max(edge, dash));
      float worn = .16 + .46 * smoothstep(.42, .70, years) + .10 * sin(Z * .9 + X * 2.1);
      paint = smoothstep(.30, .62, ink * 1.12 - (1. - grit) * .30 - worn * smoothstep(.25, .95, grit) * .62);
      n = normalize(mix(n, vec3(0., 1., 0.), paint * .55));
      alb = mix(mix(vec3(grey), vec3(.10, .085, .062) * (.4 + grit), off), vec3(.80, .79, .76), paint);
      rough = mix(rough, .5, paint);
      // Studs that look back at you.
      float lane = abs(abs(X) - 3.72), post = abs(fract(Z / 5.5) - .5) * 5.5;
      stud = exp(-sq(lane / max(.05, w * 1.5))) * exp(-sq(post / max(.05, wz * 1.2)));
    }
    vec3 v = -d, L = HEAD - p, r = vec3(0.);
    float far = dot(L, L);
    vec3 l = L / sqrt(far);
    // Its own headlamp. Glass beads in the paint send the light straight back.
    float e = beam(-L) / far * uLamp.x;
    r += HALOGEN * e * (alb * (max(dot(n, l), 0.) * 1.25 + .012) + paint * .115 + ggx(n, v, l, rough) * .5);
    r += vec3(1., .62, .16) * stud * e * 3.2;
    // Sodium lamps along the left.
    for (int k = 0; k < 4; k++) {
      vec3 S = vec3(-4.3 - uRide.y + uLamp.z * uPost[k] * uPost[k], 7.6, uPost[k]) - p;
      float f = dot(S, S);
      vec3 m = S / sqrt(f);
      r += SODIUM * 26. * smoothstep(-.1, .75, m.y) / f * (alb * max(dot(n, m), 0.) * .55 + ggx(n, v, m, rough) * .85);
    }
    r = mix(vec3(.010, .0062, .0035), r, exp(-reach * .017));
    c = mix(r, c, smoothstep(140., 400., reach));
  }
  c = lamps(d, c, reach);
  // Dust in the beam.
  float az = atan(d.x, d.z) - uRide.z, el = asin(d.y);
  c += HALOGEN * uLamp.x * (.012 + .035 * uLamp.y) * exp(-sq(az / .34)) * exp(-sq((el + .10) / (.12 + .1 * uLamp.y)));

  // What you hold on to.
  vec2 at = vec2(s.x * uTan.x / (2. * uCrop.x) + .5, (-s.y * uTan.y - uCrop.y) / (uCrop.z - uCrop.y));
  at.y += uGauge.w;
  if (at.x > 0. && at.x < 1. && at.y > 0. && at.y < 1.) {
    float a = texture(uBike, vec3(at, 13.)).r;
    vec3 tint = texture(uTint, at).rgb, b = vec3(0.);
    #define P(n) (pow(texture(uBike, vec3(at, float(n))).r, 2.2) * uPass[n])
    b += vec3(1., .80, .55) * P(0) + HALOGEN * P(1) * tint + vec3(.10, .27, 1.) * P(2) * tint + vec3(1., .09, .06) * P(3) * tint;
    float sod = 0.;
    for (int n = 4; n < 13; n++) if (uPass[n] > .001) sod += P(n);
    b += SODIUM * sod * tint;
    // The needle, on the plane of the dial.
    vec3 nn = cross(uDialX, uDialY), q = look * (dot(uDialAt, nn) / dot(look, nn)) - uDialAt;
    vec2 u = vec2(dot(q, uDialX) / dot(uDialX, uDialX), dot(q, uDialY) / dot(uDialY, uDialY));
    float r = length(u);
    if (r < .86) {
      vec2 dir = vec2(cos(uGauge.x), sin(uGauge.x)), side = vec2(-dir.y, dir.x);
      float x = dot(u, dir), y = abs(dot(u, side)), px = fwidth(u.x) + fwidth(u.y);
      float nd = smoothstep(px, -px, y - mix(.030, .011, clamp(x / .72, 0., 1.))) * smoothstep(-.17, -.15, x) * smoothstep(.74, .72, x);
      float shade = smoothstep(.09, .0, abs(dot(u - vec2(.02, -.035), side))) * smoothstep(-.17, -.1, x) * smoothstep(.76, .7, x);
      b *= 1. - .55 * shade * uPass[0];
      b = mix(b, vec3(1.35, .24, .03) * (.12 + .88 * min(1., uPass[0])), nd);
      b = mix(b, vec3(.012) + b * .1, smoothstep(.115 + px, .115 - px, r));
      b += vec3(.05, .22, 1.6) * uGauge.y * (smoothstep(.045 + px, .045 - px, length(u - vec2(-.24, -.62))) + .05 * exp(-length(u - vec2(-.24, -.62)) * 14.));
      b += vec3(.04, 1., .25) * uGauge.z * (smoothstep(.045 + px, .045 - px, length(u - vec2(.24, -.62))) + .05 * exp(-length(u - vec2(.24, -.62)) * 14.));
    }
    // The mirrors show what is behind: the same road, the same lamps, going away.
    for (int k = 0; k < 2; k++) {
      vec3 mx = uMirror[k * 3 + 1], my = uMirror[k * 3 + 2], mn = cross(mx, my), mq = look * (dot(uMirror[k * 3], mn) / dot(look, mn)) - uMirror[k * 3];
      vec2 mu = vec2(dot(mq, mx) / dot(mx, mx), dot(mq, my) / dot(my, my));
      float mr = length(mu), px = fwidth(mr);
      if (mr < 1.) {
        // Convex, and tipped so the horizon sits just above the middle.
        vec3 face = -normalize(mn); face.y -= .078;
        vec3 rd = reflect(normalize(look), normalize(face + (mu.x * normalize(mx) + mu.y * normalize(my)) * .13)), wd = normalize(WORLD(rd)), g;
        if (wd.y < -.004) {
          vec3 gp = EYE + wd * (-EYE.y / wd.y);
          float gx2 = gp.x + uRide.y - uLamp.z * gp.z * gp.z;
          g = vec3(.004) + vec3(.9, .02, .01) * .035 * exp(-length(gp) * .35);
          float line = smoothstep(.16, .05, abs(abs(gx2) - 3.5));
          for (int j = 0; j < 4; j++) { vec3 S = vec3(-4.3 - uRide.y, 7.6, uPost[j]) - gp; float f = dot(S, S); g += SODIUM * 26. * S.y / (f * sqrt(f)) * (.06 + .5 * line); }
          g = mix(vec3(.010, .0062, .0035), g, exp(-length(gp) * .017));
        } else g = air(wd);
        g = lamps(wd, g, 1e4) * .82;
        b = mix(b, g, smoothstep(1., 1. - px * 1.6, mr) * smoothstep(.985, .965, mr));
      }
    }
    c = c * (1. - a) + b;
  }
  c *= 1. - .30 * dot(s, s) * .5;
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float grain = fract(sin(dot(gl_FragCoord.xy + fract(uLamp.w) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  o = vec4(c + grain * (.010 + .012 * (1. - c.g)) * smoothstep(0., .02, c.r + c.g), 1.);
}`;async function l(e,l,s,u){let c,m,h=e.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!h)throw Error("WebGL2 is not available");let f="/images/film/",d=["dial","spill","blue","red",...t.default.lamps.map((e,t)=>`s${t}`),"mask"];await document.fonts.load("800 40px Archivo",l.join("")).catch(()=>[]);let[p,[x,v,g,w,y],E]=await Promise.all([Promise.all(d.map(e=>(0,a.bitmap)(`${f}bike-${e}.webp`))),Promise.all(["road-height","road-stone","road-years","road-city","bike-tint"].map(e=>(0,a.bitmap)(`${f}${e}.webp`))),(m=(c=document.createElement("canvas")).getContext("2d"),c.width=1536,c.height=288*l.length,m.fillStyle="#fff",m.textBaseline="alphabetic",l.forEach((e,t)=>{m.font="800 300px Archivo, 'Arial Narrow', sans-serif";let a=m.measureText(e),r=Math.min(1426.2857142857142,.12285714285714286*e.length*1536),o=/[gjpqy,]/.test(e)?.22:.03;m.save(),m.translate(768-r/2,288*(t+1-o)),m.scale(r/a.width,288*(.97-o)/219),m.fillText(e,0,0),m.restore()}),createImageBitmap(c))]);if(u())return[...p,x,v,g,w,y,E].forEach(e=>e.close()),null;h.pixelStorei(h.UNPACK_ALIGNMENT,1);let b=x.width,T=await (0,a.program)(h,a.FULL,i);(0,a.picture)(h,1,x,{grey:!0}),(0,a.picture)(h,2,v,{grey:!0}),await (0,a.breath)(),h.activeTexture(h.TEXTURE0);let R=h.createTexture();h.bindTexture(h.TEXTURE_2D,R),h.texStorage2D(h.TEXTURE_2D,1+Math.log2(b),h.RGBA8,b,b);let A=h.createFramebuffer();h.bindFramebuffer(h.FRAMEBUFFER,A),h.framebufferTexture2D(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,R,0),h.bindVertexArray(h.createVertexArray()),T.use(),h.uniform1i(T.at("uHigh"),1),h.uniform1i(T.at("uStone"),2),h.viewport(0,0,b,b),h.drawArrays(h.TRIANGLES,0,3),h.bindFramebuffer(h.FRAMEBUFFER,null),h.deleteFramebuffer(A),h.generateMipmap(h.TEXTURE_2D),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_LINEAR);let M=h.getExtension("EXT_texture_filter_anisotropic"),_=e=>M&&h.texParameterf(h.TEXTURE_2D,M.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(e,h.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));_(s?4:8),await (0,a.breath)(),(0,a.picture)(h,1,g,{grey:!0,wrap:h.REPEAT}),_(4),(0,a.picture)(h,2,E,{grey:!0}),_(8),await (0,a.breath)(),(0,a.picture)(h,3,w,{wrap:h.REPEAT}),(0,a.picture)(h,4,y),h.activeTexture(h.TEXTURE5),await (0,a.layers)(h,p,u);let L=await (0,a.program)(h,a.FULL,n),z=t.default.dial;if(u())return p.forEach(e=>e.close()),null;L.use(),["uRoad","uYears","uWords","uCity","uTint","uBike"].forEach((e,t)=>h.uniform1i(L.at(e),t)),h.uniform4f(L.at("uCrop"),t.default.half,t.default.top,t.default.bottom,l.length),h.uniform3fv(L.at("uDialAt"),z.at),h.uniform3fv(L.at("uDialX"),z.x),h.uniform3fv(L.at("uDialY"),z.y),h.uniform3fv(L.at("uMirror[0]"),t.default.mirrors.flatMap(e=>[...e.at,...e.x,...e.y]));let P=(0,r.createPace)(.5,.0115,.7),D=(0,a.clipper)(h),S=1,k=()=>{let t=e.clientWidth,a=e.clientHeight,r=Math.min(window.devicePixelRatio||1,2,Math.sqrt(21e5/Math.max(1,t*a)))*S,i=t/a;e.width=Math.max(1,Math.round(t*r)),e.height=Math.max(1,Math.round(a*r)),h.viewport(0,0,e.width,e.height),h.uniform2f(L.at("uRes"),e.width,e.height);let n=i>1.9?.4*i:i>1?.755:(0,o.mix)(.4,.755,(0,o.seg)(i,.45,1));h.uniform2f(L.at("uTan"),Math.min(.79,n),Math.min(.79,n)/i)};k();let U=new Float32Array(14),F=new Float32Array(4),I=t.default.lamps;return{resize:k,long:15+11*l.length+2,draw({dist:e,steer:a,lean:r,speed:i,power:n,high:l,time:s,dt:u}){let c=P(u);c&&(S=c,k());let m=.0011*Math.sin(.036*e),f=Math.ceil((e-21)/30);U.fill(0),U[0]=t.default.scale[0]*(0,o.clamp)(.15+n)*(0,o.clamp)(3*n),U[1]=t.default.scale[1]*(.3+.55*l)*n,U[2]=U[3]=.42*t.default.scale[2];for(let a=0;a<4;a++){let r=F[a]=(f+a)*30-e;for(let e=0;e<I.length-1;e++)if(r<=I[e]&&r>I[e+1]){let a=(I[e]-r)/(I[e]-I[e+1]);U[4+e]+=(1-a)*t.default.scale[4+e],U[5+e]+=a*t.default.scale[5+e]}}let d=(.6*Math.sin(61*s)+.4*Math.sin(97*s))*(55e-5+7e-4*(0,o.clamp)(i/120))*(0,o.clamp)(2*n);h.uniform4f(L.at("uRide"),e,.95*a,.15*a,r),h.uniform4f(L.at("uLamp"),n,l,m,s%97),h.uniform4f(L.at("uGauge"),(0,o.mix)(z.a0,z.a1,(0,o.clamp)(i/z.max,0,1.02)),l,i<2?(0,o.clamp)(2*n):0,d),h.uniform1fv(L.at("uPost[0]"),F),h.uniform1fv(L.at("uPass[0]"),U),D(),h.drawArrays(h.TRIANGLES,0,3)},dispose:()=>h.getExtension("WEBGL_lose_context")?.loseContext()}}e.s(["createRide",0,l])},54510,e=>{"use strict";var t=e.i(52407),a=e.i(72058),r=e.i(38569);let o=`#version 300 es
precision highp float;
uniform vec4 uCam;     // photo point in the middle of the screen, photo px per device px, distance of the lens
uniform vec2 uRes, uLean;
uniform vec4 uLight;   // lamps: blue, red, the soft one in front, the reactor
uniform vec4 uArc;     // reactor: x, y, radius, how far it sits in the armour
uniform float uTime;
const vec2 PHOTO = vec2(1152., 1536.);
const vec3 BLUE = vec3(.05, .16, 1.), RED = vec3(1., .045, .03), ICE = vec3(.3, .78, 1.);
`,i=`
out vec4 o;
vec3 film(vec3 c) { return clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); }
// Photos pass through untouched; only light brighter than paper is rolled off.
vec3 show(vec3 c) { c = max(c, 0.); c = mix(c, .82 + .18 * (1. - exp((.82 - c) / .18)), step(.82, c)); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); return c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; }
`,n=`
uniform sampler2D uNoise;
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return textureLod(uNoise, (i + f + .5) / 256., 0.).r; }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
`,l=o+n+i+`
uniform sampler2D uBlue, uRed, uKey, uMask;
uniform vec4 uWall;    // units per device px, middle of the picture (units), pictures' half size in units is uSize
uniform vec2 uSize;
uniform vec3 uHand;    // the visitor's lamp: x, y in units, strength
uniform float uPulse;  // the reactor beating
void main() {
  vec2 px = vec2(gl_FragCoord.x - uRes.x * .5, uRes.y * .5 - gl_FragCoord.y);
  vec2 p = px * uWall.x + uWall.yz;                   // units, y down
  vec2 back = p + uLean * .05;
  float m0 = texture(uMask, back / uSize * .5 + .5).r;
  vec2 q = back + uLean * .045 * m0;                  // the letters stand proud of the wall
  vec2 uv = q / uSize * .5 + .5;
  float m = texture(uMask, uv).r;
  #define PASS(t, k) pow(texture(t, uv).r, 2.2) * k
  float b = PASS(uBlue, 2.4), r = PASS(uRed, 2.4), k = PASS(uKey, 1.2);
  vec3 c = BLUE * b * 2.6 * uLight.x + RED * r * 2.3 * uLight.y + vec3(1., .94, .87) * k * 1.3 * uLight.z;
  // The hand lamp: each flute is a half cylinder, so its highlight slides as the lamp moves.
  float u = fract(q.x / .3) - .5;
  vec3 n = m > .5 ? vec3(0., 0., 1.) : normalize(vec3(u * 2.6, 0., 1.));
  vec3 L = vec3(uHand.xy - q, 1.5);
  float d2 = dot(L, L);
  L /= sqrt(d2);
  vec3 h = normalize(L + vec3(0., 0., 1.));
  float sp = pow(max(dot(n, h), 0.), m > .5 ? 26. : 90.);
  c += (vec3(.85, .92, 1.) * sp * (m > .5 ? .55 : .8) + vec3(.8, .86, 1.) * (m * .16 + .012) * max(dot(n, L), 0.)) * uHand.z * 3. / (1. + d2 * .55);
  // Haze between the wall and the lens.
  float fog = fbm(p * .55 + vec2(uTime * .035, uTime * .012)) * fbm(p * 1.3 - vec2(uTime * .05, 0.) + 9.);
  float side = p.x / uSize.x;
  c += (BLUE * smoothstep(.35, -1., side) * uLight.x + RED * smoothstep(-.35, 1., side) * uLight.y) * fog * .13;
  c += ICE * exp(-length((px * uCam.z + uCam.xy - uArc.xy) / 1000.) * 3.4) * .035 * uLight.w;
  float gone = length((px * uCam.z + uCam.xy - uArc.xy) / 1000.);
  c += ICE * (k * .5 + b * .1 + r * .1) * exp(-gone * 1.5) * uPulse;
  c *= 1. - .42 * smoothstep(.55, 1.25, length(px / uRes.xy * vec2(1.7, 1.8)));
  // Past the ends of the picture it would repeat in a mirror: there the wall runs out of light.
  c *= 1. - smoothstep(.985, 1.07, abs(q.x) / uSize.x);
  o = vec4(show(film(c)), 1.);
}`,s=o+n+i+`
uniform sampler2D uArmour, uHuman, uRelief;
// Only the broad shape of him: the fine relief would turn cloth and steel into foil.
vec3 normalAt(vec2 uv, float soft) { vec3 r = textureLod(uRelief, uv, soft).rgb; vec3 n = vec3(r.rg * 2. - 1., 0.); n.z = sqrt(max(.05, 1. - dot(n.xy, n.xy))); return n; }
/** The photo taken apart into the lamps that lit it. With every lamp at 1 it is the photo again, untouched. */
vec3 relight(vec3 c) {
  vec3 key = min(c, c.g * vec3(2.2, 1., .8));
  vec3 rest = c - key;
  return key * uLight.z + vec3(rest.r, 0., 0.) * uLight.y + vec3(0., 0., rest.b) * uLight.x;
}
/** The reactor's own light on whatever is in front of it. */
vec3 arcOn(vec3 albedo, vec2 p, vec3 n) {
  vec2 d = p - uArc.xy;
  float r = length(d) / 1000.;
  vec3 L = normalize(vec3(-d / 1000., .13));
  float near = exp(-r * 13.) * max(dot(n, L) * .8 + .3, 0.) * 2.6;
  float far = max(dot(n, normalize(vec3(-d / 1000., .3))), 0.) * exp(-r * 2.6) * .9 * smoothstep(.02, .3, r);
  return albedo * ICE * (near + far) * uLight.w;
}
`+`
uniform sampler2D uFlow;
uniform float uWear, uPour;
uniform vec3 uFlare;   // the reactor's reach in photo px, its power, and how far out the armour is already on
uniform vec2 uBand;    // a strip lamp gliding down him: height, strength
uniform vec3 uTouch;   // the pointer in photo px, and its strength
uniform vec4 uShock;   // x, y, radius, strength
const vec2 CHEST = vec2(612., 955.), HOUSE = vec2(586., 1036.);
// The liquid, read with a cubic filter in four taps.
float flowAt(vec2 uv) {
  vec2 res = vec2(textureSize(uFlow, 0)), st = uv * res - .5, i = floor(st), f = st - i, f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (i + w1 / g0 - .5) / res, b = (i + w3 / g1 + 1.5) / res;
  vec2 v = (texture(uFlow, a).rg * g0.x + texture(uFlow, vec2(b.x, a.y)).rg * g1.x) * g0.y + (texture(uFlow, vec2(a.x, b.y)).rg * g0.x + texture(uFlow, b).rg * g1.x) * g1.y;
  return v.x * (255. * 256. / 65535.) + v.y * (255. / 65535.);
}
// Poured over the jacket, the chest plate is drawn up to meet the reactor.
vec2 plate(vec2 uv) { vec2 p = uv * PHOTO; return (p + (HOUSE - CHEST) * smoothstep(322., 0., length(p - CHEST)) * (1. - uArc.w)) / PHOTO; }
/** The armour photo under the same lamps, plus the two lights that find it in the dark. */
vec3 steel(vec3 c, vec2 uv, vec2 p, vec3 n, float away) {
  float b = clamp((c.b - c.r * .85) * 3. / (c.b + .05), 0., 1.);
  float r = (1. - b) * smoothstep(.52, .8, uv.x) * clamp((c.r - c.b * 1.6) / (c.r + .02), 0., 1.);
  float lum = dot(c, vec3(.3, .5, .2)), shine = pow(lum, 1.45);
  vec3 o = c * (b * uLight.x + r * uLight.y + (1. - b - r) * uLight.z);
  float fall = uFlare.y / (1. + pow(away / uFlare.x, 2.) * 2.6) * smoothstep(uFlare.x * 2.3, uFlare.x * .5, away);
  float facing = .3 + .8 * max(dot(n, normalize(vec3(uArc.xy - p, 170.))), 0.);
  o += (c * vec3(.62, .9, 1.12) + shine * vec3(.5, .85, 1.1)) * fall * facing * 1.5;
  float y = p.y + n.y * 210. + n.x * 70.;
  return o + (c * .8 + shine * vec3(1.1, 1.2, 1.3)) * exp(-pow((y - uBand.x) / 105., 2.)) * uBand.y;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x - uRes.x * .5, uRes.y * .5 - gl_FragCoord.y) * uCam.z + uCam.xy;
  vec2 uv = p / PHOTO;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) discard;
  vec2 gx = dFdx(uv), gy = dFdy(uv);
  float deep = texture(uRelief, uv).b;
  vec2 sd = p - uShock.xy;
  float sr = length(sd), ring = exp(-pow((sr - uShock.z) / 42., 2.)) * uShock.w;
  vec2 q = uv - uLean * (deep - .45) * vec2(.02, .012) - sd / max(sr, 1.) * ring * 26. / PHOTO;
    vec2 qp = q * PHOTO;
  vec4 man = texture(uHuman, q), arm = texture(uArmour, q);
  float shape = max(man.a, arm.a);
  // How far the light has to travel over his body, not over the paper.
  float away = length(vec3(qp - uArc.xy, (deep - .62) * 460.));
  float worn = max(uWear, smoothstep(uFlare.z, uFlare.z - 90., away));
  vec3 ns = normalAt(q, 3.6);
  float key = dot(ns, normalize(vec3(uLean.x * .9, uLean.y * .7 - .35, .65)));
  vec2 td = (uTouch.xy - qp) / 1000.;
  vec3 TL = normalize(vec3(td, .2));
  float reach = exp(-dot(td, td) * 14.) * uTouch.z, diff = max(dot(ns, TL), 0.);
  vec3 skin = relight(man.rgb) * (.94 + .24 * key + reach * diff * .55);
  vec3 suit = steel(arm.rgb, q, qp, ns, away) + arm.rgb * (.3 * key - .12 + reach * diff * .9) * uLight.z;
  vec3 c = mix(skin * man.a, suit * arm.a, worn);
  float cover = mix(man.a, arm.a, worn), metal = worn * arm.a;
  float f = flowAt(q) * uPour;
  f += (vnoise(q * vec2(11., 15.) + vec2(0., uTime * .25)) - .5) * .1 * smoothstep(.1, .4, f) * smoothstep(1., .7, f);
  float fw = max(fwidth(f) * .75, .002);
  if (f > .2) {
    vec2 e = vec2(.012, .009);
    vec2 slope = vec2(flowAt(q + vec2(e.x, 0.)) - flowAt(q - vec2(e.x, 0.)), flowAt(q + vec2(0., e.y)) - flowAt(q - vec2(0., e.y)));
    float face = smoothstep(1.15, .8, length((q - vec2(.514, .285)) / vec2(.088, .092)));
    float m = smoothstep(.5 - fw, .5 + fw, f), steep = max(length(slope) / .021, .35);
    // Distance from the edge, as a share of his height: a hair of bent light, then the photo itself.
    float inside = (f - .5) / steep * .021;
    vec2 dir = slope / (length(slope) + .03), bent = q + dir * exp(-max(inside, 0.) * 420.) * vec2(.0055, .0041);
    vec4 other = uWear < .5 ? textureGrad(uArmour, plate(bent), gx, gy) : textureGrad(uHuman, bent, gx, gy);
    vec3 oc = uWear < .5 ? other.rgb * (.9 + .3 * key + reach * diff * .9) : relight(other.rgb);
    // It lies under the cloth: the edge throws a soft shadow both ways.
    oc *= 1. - .55 * exp(-max(inside, 0.) * 170.) * (1. - face);
    c *= 1. - .6 * exp(-max(-inside, 0.) * 130.) * (1. - face) * smoothstep(.2, .42, f);
    c = mix(c, oc * other.a, m);
    cover = mix(cover, other.a, m);
    c += vec3(.55, .85, 1.) * smoothstep(1., 0., abs(f - .5) / (fw * 2.2)) * (.1 + .3 * max(dot(-dir, normalize(vec2(.3, -1.))), 0.)) * (1. - face) * shape;
    metal = mix(metal, uWear < .5 ? other.a : 0., m);
    if (uWear < .5) arm = mix(arm, other, m);
  }
  c *= mix(1., smoothstep(1532., 1390., p.y), uArc.w); // the photo ends at the waist; the light ends before it
  c += arcOn(mix(man.rgb * 1.6 + .004, arm.rgb * .5, metal), qp, ns) * cover;
  c += ICE * ring * .4 * cover;
  // show() bends colour, so the edge is mixed after it.
  o = vec4(show(c / max(cover, .001)) * cover, cover);
}`,u=o+`
uniform float uReach;
out vec2 vQ;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vQ = k * uReach;
  vec2 d = (uArc.xy + vQ * uArc.z - uCam.xy) / uCam.z / (uRes * .5);
  gl_Position = vec4(d.x, -d.y, 0., 1.);
}`,c=o+i+`
uniform sampler2D uOn, uOff;
uniform float uSurge, uDim;
in vec2 vQ;
void main() {
  float r = length(vQ), on = clamp(uLight.w, 0., 1.), rim = smoothstep(1.005, .985, r);
  vec2 uv = vQ / 1.0427 * .5 + .5;
  vec4 a = texture(uOff, uv), b = texture(uOn, uv);
  vec4 body = mix(a, b, on) * rim;
  body.rgb *= body.a * (1. + on * .35 + uSurge * .6);
  // It sits in the cloth: a soft dark line round it.
  float seat = smoothstep(1.32, 1., r) * (1. - body.a) * .55 * (1. - uArc.w);
  vec3 glow = ICE * (exp(-max(r - .85, 0.) * 2.4) * .42 + exp(-max(r - .85, 0.) * .8) * .13 + uSurge * exp(-r * .5) * .5) * uLight.w;
  glow += ICE * exp(-abs(vQ.y) * 9.) * exp(-abs(vQ.x) * .5) * uSurge * .9;
  glow = 1. - exp(-glow * 1.6);
  o = vec4((body.rgb + glow * (1. - body.a * .75)) * uDim, max(body.a, seat) * uDim);
}`,m=e=>t=>{let a=0;for(;a<e.length-2&&t>e[a+1][0];)a++;return(0,r.mix)(e[a][1],e[a+1][1],(0,r.smooth)((0,r.seg)(t,e[a][0],e[a+1][0])))},h=m([[0,1],[.1,1],[.15,.03],[.19,.03],[.26,1.25],[.35,.05],[.39,.05],[.47,1.7],[.55,.08],[.585,.08],[.66,2.2],[.78,1.5],[1,1]]),f=m([[0,200],[.17,150],[.26,185],[.37,185],[.4,330],[.47,400],[.57,400],[.6,900],[.66,1100],[1,1100]]),d=m([[0,-100],[.155,-100],[.185,620],[.36,620],[.385,1050],[.56,1050],[.58,2400],[1,2400]]),p=e=>e<=0?0:e<.16?.8:e<.36?.08:e<.52?1.1:e<.7?.25:1,x=612,v=955,g={x:586,y:1036};async function w(e,o,i){let n,m,w,y,E,b,T,R,A,M,_,L,z,P,D,S,k,U,F=e.getContext("webgl2",{alpha:!o,antialias:!0,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!F)throw Error("WebGL2 is not available");let I="/images/film/",C=o?["blue","red","key","mask"].map(e=>(0,a.bitmap)(`${I}wall-${o}-${e}.webp`)):[],[X,q]=await Promise.all([Promise.all(["/images/suit/armour.webp","/images/suit/human.webp","/images/suit/relief.jpg",`${I}arc-on.webp`,`${I}arc-off.webp`].map(a.bitmap)),Promise.all(C)]);if(i())return[...X,...q].forEach(e=>e.close()),null;for(let[e,t]of(F.pixelStorei(F.UNPACK_ALIGNMENT,1),["armour","human","relief","on","off"].entries()))(0,a.picture)(F,e,X[e],{srgb:"relief"!==t}),await (0,a.breath)();for(let[e,t]of q.entries())(0,a.picture)(F,7+e,t,{grey:!0,wrap:F.MIRRORED_REPEAT}),await (0,a.breath)();let O=(e,t,a)=>{F.activeTexture(F.TEXTURE0+e),F.bindTexture(F.TEXTURE_2D,F.createTexture()),F.texParameteri(F.TEXTURE_2D,F.TEXTURE_WRAP_S,t),F.texParameteri(F.TEXTURE_2D,F.TEXTURE_WRAP_T,t),F.texParameteri(F.TEXTURE_2D,F.TEXTURE_MIN_FILTER,F.LINEAR),a()},N=(n=new Float32Array(5808),m=new Float32Array(5808),w=new Float32Array(5808),y=new Float32Array(5808),E=new Float32Array(5808),b=new Float32Array(5808),T=new Float32Array(5808),R=new Float32Array(23232),A=new Float32Array(23232),M=new Uint8Array(46464),_=!1,L=0,z=!0,P=0,D=0,S=0,k=0,U=(e,t,a,r,o,i,l,s=0)=>{let u=2.2*o;for(let l=Math.max(1,Math.floor(t-u));l<=Math.min(86,t+u);l++)for(let c=Math.max(1,Math.floor(e-u));c<=Math.min(64,e+u);c++){let u=c+.5-e,h=l+.5-t,f=Math.exp(-(u*u+h*h)/(o*o)),d=66*l+c,p=s/Math.max(.6,Math.hypot(u,h));n[d]+=(a-n[d])*f*i+u*p*f,m[d]+=(r-m[d])*f*i+h*p*f}if(l<=0)return;let c=2*u,h=o*o*4;for(let a=Math.max(0,Math.floor(2*t-c));a<=Math.min(175,2*t+c);a++)for(let r=Math.max(0,Math.floor(2*e-c));r<=Math.min(131,2*e+c);r++){let o=r+.5-2*e,i=a+.5-2*t,n=1.3*Math.exp(-(o*o+i*i)/h),s=132*a+r;n>R[s]&&(R[s]+=(Math.min(1,n)-R[s])*l*(n>1?1:n))}},{bytes:M,step(e,t,a,r){e=Math.min(e,.034);let o=66*a,i=88*r;if(t>.05){_||(P=o,D=i,S=k=0,_=!0);let a=e/6;for(let e=0;e<6;e++){S+=(576*(o-P)-48*S)*a,k+=(576*(i-D)-48*k)*a,P+=S*a,D+=k*a;let e=Math.hypot(S,k),r=(5.6+Math.min(3.8,.04*e))*(.5+.5*t),n=Math.min(1,95/Math.max(1,e));U(P,D,S*n,k*n,r,1-Math.exp(-(34*a)),(1-Math.exp(-(26*a)))*t)}L=1}else _=!1;if(L<=0){z||M.fill(0);let e=z;return z=!0,!e}return z=!1,.004>(e=>{for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;E[a]=(m[a+1]-m[a-1]-n[a+66]+n[a-66])*.5}for(let t=2;t<86;t++)for(let a=2;a<64;a++){let r=66*t+a,o=Math.abs(E[r+1])-Math.abs(E[r-1]),i=Math.abs(E[r+66])-Math.abs(E[r-66]),l=7*E[r]*e/(Math.hypot(o,i)+.001);n[r]+=i*l,m[r]-=o*l}let t=Math.exp(-(2.1*e));for(let a=1;a<87;a++)for(let r=1;r<65;r++){let o=66*a+r,i=Math.min(64.49,Math.max(.5,r-n[o]*e)),l=Math.min(86.49,Math.max(.5,a-m[o]*e)),s=0|i,u=0|l,c=i-s,h=l-u,f=66*u+s,d=(1-c)*(1-h),p=c*(1-h),x=(1-c)*h,v=c*h;w[o]=(n[f]*d+n[f+1]*p+n[f+66]*x+n[f+66+1]*v)*t,y[o]=(m[f]*d+m[f+1]*p+m[f+66]*x+m[f+66+1]*v)*t}[n,w]=[w,n],[m,y]=[y,m];for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;b[a]=-((n[a+1]-n[a-1]+m[a+66]-m[a-66])*.5),T[a]*=.7}for(let e=0;e<12;e++)for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;T[a]=(b[a]+T[a-1]+T[a+1]+T[a-66]+T[a+66])*.25}for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;n[a]-=(T[a+1]-T[a-1])*.5,m[a]-=(T[a+66]-T[a-66])*.5}let a=Math.exp(-(.24*e)),r=.085*e,o=0;for(let t=0;t<176;t++)for(let i=0;i<132;i++){let l=66*Math.min(86,t>>1)+Math.min(64,i>>1),s=(1&i)*.5,u=(1&t)*.5,c=(n[l]*(1-s)+n[l+1]*s)*(1-u)+(n[l+66]*(1-s)+n[l+66+1]*s)*u,h=(m[l]*(1-s)+m[l+1]*s)*(1-u)+(m[l+66]*(1-s)+m[l+66+1]*s)*u,f=Math.min(130.99,Math.max(0,i-c*e*2)),d=Math.min(174.99,Math.max(0,t-h*e*2)),p=0|f,x=0|d,v=f-p,g=d-x,w=132*x+p,y=((R[w]*(1-v)+R[w+1]*v)*(1-g)+(R[w+132]*(1-v)+R[w+132+1]*v)*g)*a-r,E=132*t+i;A[E]=y>0?y:0,y>o&&(o=y);let b=0|Math.min(65535,65535*A[E]);M[2*E]=b>>8,M[2*E+1]=255&b}return[R,A]=[A,R],o})(e)&&!_&&(L=0,n.fill(0),m.fill(0),R.fill(0)),!0},burst(e,t){U(66*e,88*t,0,0,9,0,1,210),L=1}});O(5,F.REPEAT,()=>F.texImage2D(F.TEXTURE_2D,0,F.R8,256,256,0,F.RED,F.UNSIGNED_BYTE,function(){let e=new Uint8Array(65536),t=9301;for(let a=0;a<e.length;a++)t=0x41c64e6d*t+12345&0x7fffffff,e[a]=t>>16&255;return e}())),O(6,F.CLAMP_TO_EDGE,()=>F.texImage2D(F.TEXTURE_2D,0,F.RG8,132,176,0,F.RG,F.UNSIGNED_BYTE,N.bytes));let[H,B,G]=await Promise.all([o?(0,a.program)(F,a.FULL,l):null,(0,a.program)(F,a.FULL,s),(0,a.program)(F,u,c)]),Y={wall:H,man:B,arc:G};if(i())return null;let W={uArmour:0,uHuman:1,uRelief:2,uOn:3,uOff:4,uNoise:5,uFlow:6,uBlue:7,uRed:8,uKey:9,uMask:10};for(let e of Object.values(Y))if(e)for(let[t,a]of(e.use(),Object.entries(W)))F.uniform1i(e.at(t),a);let $=F.createVertexArray(),j=(0,a.clipper)(F),V=(0,t.createPace)(.55,.0135),K=1,Q=1,Z=0,J=0,ee=0,et=9,ea=0,er=0,eo=!0,ei={x:.5,y:.6},en={x:0,y:0},el=()=>{let t=e.clientWidth,a=e.clientHeight;K=Math.min(window.devicePixelRatio||1,2,Math.sqrt(26e5/Math.max(1,t*a)))*Q,e.width=Math.max(1,Math.round(t*K)),e.height=Math.max(1,Math.round(a*K)),F.viewport(0,0,e.width,e.height)};return el(),F.enable(F.BLEND),F.blendFunc(F.ONE,F.ONE_MINUS_SRC_ALPHA),F.clearColor(0,0,0,0),{resize:el,burst:(e=x,t=v)=>{ei.x=e/1152,ei.y=t/1536,N.burst(ei.x,ei.y),et=0},surge:e=>{ea=Math.max(ea,e),et=0,ei.x=g.x/1152,ei.y=g.y/1536},draw(t,a){let i=Math.min(a.dt,.05),n=e.width/K,l=e.height/K,s=t.scale,u=V(a.dt);u&&(Q=u,el());let c=(0,r.toward)(i,6);Z+=(!!a.on-Z)*c,J+=((a.on?a.x/n*2-1:.35*Math.sin(.4*a.time))-J)*(0,r.toward)(i,4),ee+=((a.on?a.y/l*2-1:.2*Math.cos(.31*a.time))-ee)*(0,r.toward)(i,4),a.still&&(J=ee=ea=0,et=9),er=a.still||eo?t.suit:er+(t.suit-er)*(0,r.toward)(i,12),.002>Math.abs(t.suit-er)&&(er=t.suit),eo=!1;let m=(0,r.smooth)((0,r.seg)(er,.15,.19)),w=h(er),y=er>.62,E=1-(0,r.smooth)((0,r.seg)(er,0,.13)),b=Math.max(E,p((0,r.seg)(er,.76,.84))),T=Math.max(E,p((0,r.seg)(er,.82,.9))),R=Math.max(E,(0,r.smooth)((0,r.seg)(er,.88,1)));ea*=Math.exp(-(1.7*i)),et+=i;let A=t.x,M=t.y,_=(a.x-n/2)/s+A,L=(a.y-l/2)/s+M;N.step(i,a.still||t.pour<.05?0:+!!a.on,_/1152,L/1536)&&(F.activeTexture(F.TEXTURE6),F.texSubImage2D(F.TEXTURE_2D,0,0,0,132,176,F.RG,F.UNSIGNED_BYTE,N.bytes));let z=t.arc*w*(.95+.05*Math.sin(2.3*a.time))+1.6*ea,P={x:(0,r.mix)(x,g.x,m),y:(0,r.mix)(v,g.y,m),r:(0,r.mix)(55,60,m)},D=r=>{r.use(),F.uniform4f(r.at("uCam"),A,M,1/(s*K),0),F.uniform2f(r.at("uRes"),e.width,e.height),F.uniform2f(r.at("uLean"),J,ee),F.uniform4f(r.at("uLight"),t.blue*b*(1-.3*J)+.4*ea,t.red*T*(1+.3*J)+.4*ea,t.key*R,z),F.uniform4f(r.at("uArc"),P.x,P.y,P.r,m),F.uniform1f(r.at("uTime"),a.still?0:a.time)};if(j(),F.clear(F.COLOR_BUFFER_BIT),F.bindVertexArray($),Y.wall&&t.wall>.002){let e=t.unit;en.x+=(((a.on?a.x:n*(.5+.42*Math.sin(.42*a.time)))-n/2)/e-en.x)*(0,r.toward)(i,5),en.y+=(((a.on?a.y:.3*l)-l/2)/e-t.drop-en.y)*(0,r.toward)(i,5),D(Y.wall),F.uniform4f(Y.wall.at("uWall"),1/(e*K),0,-t.drop,0),F.uniform2f(Y.wall.at("uSize"),"tall"===o?4.5:8,"tall"===o?10:6),F.uniform3f(Y.wall.at("uHand"),en.x,en.y,(.35+.65*Z)*t.key*R*t.wall),F.uniform1f(Y.wall.at("uPulse"),t.arc*w*(1-R)*t.wall),F.uniform4f(Y.wall.at("uLight"),t.blue*b*t.wall*(1-.3*J)+.6*ea,t.red*T*t.wall*(1+.3*J)+.6*ea,t.key*R*t.wall,z),F.disable(F.BLEND),F.drawArrays(F.TRIANGLES,0,3),F.enable(F.BLEND)}let S=Y.man;D(S),F.uniform1f(S.at("uWear"),+!!y),F.uniform3f(S.at("uFlare"),f(er),t.arc*w*(1-.75*R)*m,d(er)),t.band?F.uniform2f(S.at("uBand"),t.band[0],t.band[1]):F.uniform2f(S.at("uBand"),(0,r.mix)(-150,1750,(0,r.seg)(er,.62,.8)),1.5*(0,r.smooth)((0,r.seg)(er,.62,.65))*(1-(0,r.smooth)((0,r.seg)(er,.78,.82)))),F.uniform1f(S.at("uPour"),y?t.pour*(0,r.seg)(er,.97,1):t.pour*(0,r.clamp)(1-9*er)),F.uniform3f(S.at("uTouch"),_,L,Z),F.uniform4f(S.at("uShock"),1152*ei.x,1536*ei.y,1500*et,Math.max(0,1-et/1.1)),F.drawArrays(F.TRIANGLES,0,3),F.bindVertexArray($);let k=Y.arc;D(k),F.uniform1f(k.at("uReach"),9),F.uniform1f(k.at("uSurge"),ea),F.uniform1f(k.at("uDim"),1),F.drawArrays(F.TRIANGLE_STRIP,0,4)},dispose:()=>F.getExtension("WEBGL_lose_context")?.loseContext()}}e.s(["ARC_FULL",0,60,"HOUSE",0,g,"createSuit",0,w,"strike",0,p],54510)},13816,(e,t,a)=>{t.exports={mirrors:[{at:[-.334302,-.064373,.688616],x:[.046375,.002202,.015668],y:[-.002998,.048867,.002007]},{at:[.334302,-.064373,.688616],x:[.046375,-.002202,-.015668],y:[.002998,.048867,.002007]}],half:.8,top:-.27,bottom:.93,pitch:.13962634015954636,eye:1.4,lamps:[44,24,14,8,4,1,-2,-7,-20],dial:{at:[0,-.178593,.76209],x:[.056,0,-0],y:[0,.053688,.015924],a0:3.874630939427412,a1:-.7330382858376184,max:160},scale:[1.6,1.2,1.2,1.2,3,3,3,3,3,3,3,3,3]}},72058,e=>{"use strict";var t=e.i(25412);let a=0;async function r(){performance.now()-a<6||(await new Promise(e=>{let t=setTimeout(e,80);requestAnimationFrame(()=>{clearTimeout(t),e()})}),a=performance.now())}async function o(e,t,o){let i=e.createProgram(),n=e.getExtension("KHR_parallel_shader_compile");for(let[a,r]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,o]]){let t=e.createShader(a);e.shaderSource(t,r),e.compileShader(t),e.attachShader(i,t)}if(e.linkProgram(i),n)for(;!e.isContextLost()&&!e.getProgramParameter(i,n.COMPLETION_STATUS_KHR);)a=0,await r();if(!e.isContextLost()&&!e.getProgramParameter(i,e.LINK_STATUS))throw Error(`WebGL program: ${e.getProgramInfoLog(i)} ${e.getAttachedShaders(i)?.map(t=>e.getShaderInfoLog(t)).join(" ")}`);let l=new Map;return{use:()=>e.useProgram(i),at:t=>(l.has(t)||l.set(t,e.getUniformLocation(i,t)),l.get(t))}}async function i(e){let t=await fetch(e);if(!t.ok)throw Error(`${e}: ${t.status}`);return createImageBitmap(await t.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"})}async function n(e,t,a,o=!0){e.bindTexture(e.TEXTURE_2D_ARRAY,e.createTexture());let{width:i,height:l}=t[0];for(let[n,s]of(e.texStorage3D(e.TEXTURE_2D_ARRAY,o?1+Math.floor(Math.log2(Math.max(i,l))):1,e.R8,i,l,t.length),t.entries())){if(a())return;e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,n,i,l,1,e.RED,e.UNSIGNED_BYTE,s),s.close(),e.flush(),await r()}o&&e.generateMipmap(e.TEXTURE_2D_ARRAY),e.flush(),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,o?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}let l=`#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;function s(e){let t=window.matchMedia("(pointer: coarse)").matches?.3:.03,a=0;return()=>{let r=e.getBoundingClientRect(),o=e.height/Math.max(1,r.height),i=window.innerHeight*t+3*Math.abs(r.top-a),n=t=>Math.min(e.height,Math.max(0,t*o));return a=r.top,[Math.floor(n(-r.top-i)),Math.ceil(n(window.innerHeight-r.top+i))]}}e.s(["FULL",0,l,"bitmap",0,i,"breath",0,r,"clipper",0,function(e){if((0,t.prefersReducedMotion)())return()=>{};let{canvas:a}=e,r=s(a);return()=>{let[t,o]=r();e.enable(e.SCISSOR_TEST),e.scissor(0,a.height-o,a.width,Math.max(0,o-t))}},"inView",0,s,"layers",0,n,"picture",0,function(e,t,a,{srgb:r=!1,grey:o=!1,wrap:i=e.CLAMP_TO_EDGE}={}){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),o?e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,a):e.texImage2D(e.TEXTURE_2D,0,r?e.SRGB8_ALPHA8:e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,a),e.generateMipmap(e.TEXTURE_2D),e.flush(),a.close()},"program",0,o])},25412,e=>{"use strict";function t(e,a,r="0px"){let o=new IntersectionObserver(e=>a(e[e.length-1].isIntersecting),{rootMargin:r});return o.observe(e),()=>o.disconnect()}let a=e=>{let t=e.getBoundingClientRect();return t.bottom>1&&t.top<window.innerHeight-1};e.s(["observeVisibility",0,t,"onScreen",0,a,"prefersReducedMotion",0,()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,"whileSeen",0,function(e,r){let o=0,i=0,n=t=>{if(o=requestAnimationFrame(n),!a(e)){i=t;return}r(t/1e3,Math.min(.05,Math.max(.001,(t-i)/1e3))),i=t},l=t(e,e=>{cancelAnimationFrame(o),e&&(i=performance.now(),o=requestAnimationFrame(n))});return()=>{cancelAnimationFrame(o),l()}}])},52407,e=>{"use strict";let t=1/60,a=!1;e.s(["createPace",0,function(e,r=.0115,o=1){let i=1,n=0,l=-90;return s=>(s<t&&(t+=(s-t)*.25),l<0)?-90==l++&&a&&o<1?i=o:0:(n=l?n+(Math.min(s,.04)-n)*.06:t,++l<45||n<Math.max(1.3*t,r)||i<=e)?0:(l=0,a=!0,i=Math.max(e,.85*i))}])},38569,e=>{"use strict";var t=e.i(25412);let a=(e,t=0,a=1)=>Math.min(a,Math.max(t,e)),r=(e,t)=>1-Math.exp(-e*t),o=e=>{let t=e.getBoundingClientRect();return a(-t.top/Math.max(1,t.height-window.innerHeight))};e.s(["clamp",0,a,"mix",0,(e,t,a)=>e+(t-e)*a,"onStage",0,function(e,i,n=11){let l=0,s=0,u=o(e),c=!1,m=h=>{l=requestAnimationFrame(m);let f=a((h-s)/1e3,.001,.05);s=h,u+=(o(e)-u)*r(f,n);let d=!(0,t.onScreen)(e);d&&c||(c=d,i(u,h/1e3,f))},h=(0,t.observeVisibility)(e,t=>{cancelAnimationFrame(l),t&&(u=o(e),s=performance.now(),l=requestAnimationFrame(m))},"2% 0px");return()=>{cancelAnimationFrame(l),h()}},"progressOf",0,o,"seg",0,(e,t,r)=>a((e-t)/(r-t)),"smooth",0,e=>e*e*(3-2*e),"toward",0,r])}]);