(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,38140,e=>{"use strict";var t=e.i(13816),a=e.i(72058),o=e.i(52407),r=e.i(38569);let i=`#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D uHigh, uStone;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), n = textureSize(uHigh, 0);
  #define H(a, b) texelFetch(uHigh, (p + ivec2(a, b) + n) % n, 0).r
  vec2 g = vec2(H(-1, 0) - H(1, 0), H(0, -1) - H(0, 1));
  vec3 v = normalize(vec3(g * 1.5, 1.));
  o = vec4(v.xy * .5 + .5, H(0, 0), texelFetch(uStone, p, 0).r);
}`,l=`#version 300 es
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
}`;async function s(e,s,u,n){let c,m,h=e.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!h)throw Error("WebGL2 is not available");let f="/images/film/",p=["dial","spill","blue","red",...t.default.lamps.map((e,t)=>`s${t}`),"mask"];await document.fonts.load("800 40px Archivo",s.join("")).catch(()=>[]);let[d,[x,v,g,y,w],b]=await Promise.all([Promise.all(p.map(e=>(0,a.bitmap)(`${f}bike-${e}.webp`))),Promise.all(["road-height","road-stone","road-years","road-city","bike-tint"].map(e=>(0,a.bitmap)(`${f}${e}.webp`))),(m=(c=document.createElement("canvas")).getContext("2d"),c.width=1536,c.height=288*s.length,m.fillStyle="#fff",m.textBaseline="alphabetic",s.forEach((e,t)=>{m.font="800 300px Archivo, 'Arial Narrow', sans-serif";let a=m.measureText(e),o=Math.min(1426.2857142857142,.12285714285714286*e.length*1536),r=/[gjpqy,]/.test(e)?.22:.03;m.save(),m.translate(768-o/2,288*(t+1-r)),m.scale(o/a.width,288*(.97-r)/219),m.fillText(e,0,0),m.restore()}),createImageBitmap(c))]);if(n())return[...d,x,v,g,y,w,b].forEach(e=>e.close()),null;h.pixelStorei(h.UNPACK_ALIGNMENT,1);let E=x.width,T=await (0,a.program)(h,a.FULL,i);(0,a.picture)(h,1,x,{grey:!0}),(0,a.picture)(h,2,v,{grey:!0}),await (0,a.breath)(),h.activeTexture(h.TEXTURE0);let M=h.createTexture();h.bindTexture(h.TEXTURE_2D,M),h.texStorage2D(h.TEXTURE_2D,1+Math.log2(E),h.RGBA8,E,E);let R=h.createFramebuffer();h.bindFramebuffer(h.FRAMEBUFFER,R),h.framebufferTexture2D(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,M,0),h.bindVertexArray(h.createVertexArray()),T.use(),h.uniform1i(T.at("uHigh"),1),h.uniform1i(T.at("uStone"),2),h.viewport(0,0,E,E),h.drawArrays(h.TRIANGLES,0,3),h.bindFramebuffer(h.FRAMEBUFFER,null),h.deleteFramebuffer(R),h.generateMipmap(h.TEXTURE_2D),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_LINEAR);let z=h.getExtension("EXT_texture_filter_anisotropic"),A=e=>z&&h.texParameterf(h.TEXTURE_2D,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(e,h.getParameter(z.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));A(u?4:8),await (0,a.breath)(),(0,a.picture)(h,1,g,{grey:!0,wrap:h.REPEAT}),A(4),(0,a.picture)(h,2,b,{grey:!0}),A(8),await (0,a.breath)(),(0,a.picture)(h,3,y,{wrap:h.REPEAT}),(0,a.picture)(h,4,w),h.activeTexture(h.TEXTURE5),await (0,a.layers)(h,d,n);let L=await (0,a.program)(h,a.FULL,l),k=t.default.dial;if(n())return d.forEach(e=>e.close()),null;L.use(),["uRoad","uYears","uWords","uCity","uTint","uBike"].forEach((e,t)=>h.uniform1i(L.at(e),t)),h.uniform4f(L.at("uCrop"),t.default.half,t.default.top,t.default.bottom,s.length),h.uniform3fv(L.at("uDialAt"),k.at),h.uniform3fv(L.at("uDialX"),k.x),h.uniform3fv(L.at("uDialY"),k.y),h.uniform3fv(L.at("uMirror[0]"),t.default.mirrors.flatMap(e=>[...e.at,...e.x,...e.y]));let P=(0,o.createPace)(.5,.0115,.7),S=(0,a.clipper)(h),D=1,F=()=>{let t=e.clientWidth,a=e.clientHeight,o=Math.min(window.devicePixelRatio||1,2,Math.sqrt(21e5/Math.max(1,t*a)))*D,i=t/a;e.width=Math.max(1,Math.round(t*o)),e.height=Math.max(1,Math.round(a*o)),h.viewport(0,0,e.width,e.height),h.uniform2f(L.at("uRes"),e.width,e.height);let l=i>1.9?.4*i:i>1?.755:(0,r.mix)(.4,.755,(0,r.seg)(i,.45,1));h.uniform2f(L.at("uTan"),Math.min(.79,l),Math.min(.79,l)/i)};F();let _=new Float32Array(14),C=new Float32Array(4),q=t.default.lamps;return{resize:F,long:15+11*s.length+2,draw({dist:e,steer:a,lean:o,speed:i,power:l,high:s,time:u,dt:n}){let c=P(n);c&&(D=c,F());let m=.0011*Math.sin(.036*e),f=Math.ceil((e-21)/30);_.fill(0),_[0]=t.default.scale[0]*(0,r.clamp)(.15+l)*(0,r.clamp)(3*l),_[1]=t.default.scale[1]*(.3+.55*s)*l,_[2]=_[3]=.42*t.default.scale[2];for(let a=0;a<4;a++){let o=C[a]=(f+a)*30-e;for(let e=0;e<q.length-1;e++)if(o<=q[e]&&o>q[e+1]){let a=(q[e]-o)/(q[e]-q[e+1]);_[4+e]+=(1-a)*t.default.scale[4+e],_[5+e]+=a*t.default.scale[5+e]}}let p=(.6*Math.sin(61*u)+.4*Math.sin(97*u))*(55e-5+7e-4*(0,r.clamp)(i/120))*(0,r.clamp)(2*l);h.uniform4f(L.at("uRide"),e,.95*a,.15*a,o),h.uniform4f(L.at("uLamp"),l,s,m,u%97),h.uniform4f(L.at("uGauge"),(0,r.mix)(k.a0,k.a1,(0,r.clamp)(i/k.max,0,1.02)),s,i<2?(0,r.clamp)(2*l):0,p),h.uniform1fv(L.at("uPost[0]"),C),h.uniform1fv(L.at("uPass[0]"),_),S(),h.drawArrays(h.TRIANGLES,0,3)},dispose:()=>h.getExtension("WEBGL_lose_context")?.loseContext()}}e.s(["createRide",0,s])},54510,e=>{"use strict";var t=e.i(52407),a=e.i(72058),o=e.i(38569);let r=`#version 300 es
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
`,l=`
uniform sampler2D uNoise;
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return textureLod(uNoise, (i + f + .5) / 256., 0.).r; }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
`,s=r+l+i+`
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
}`,u=r+l+i+`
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
}`,n=r+`
uniform float uReach;
out vec2 vQ;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vQ = k * uReach;
  vec2 d = (uArc.xy + vQ * uArc.z - uCam.xy) / uCam.z / (uRes * .5);
  gl_Position = vec4(d.x, -d.y, 0., 1.);
}`,c=r+i+`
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
}`,m=e=>t=>{let a=0;for(;a<e.length-2&&t>e[a+1][0];)a++;return(0,o.mix)(e[a][1],e[a+1][1],(0,o.smooth)((0,o.seg)(t,e[a][0],e[a+1][0])))},h=m([[0,1],[.1,1],[.15,.03],[.19,.03],[.26,1.25],[.35,.05],[.39,.05],[.47,1.7],[.55,.08],[.585,.08],[.66,2.2],[.78,1.5],[1,1]]),f=m([[0,200],[.17,150],[.26,185],[.37,185],[.4,330],[.47,400],[.57,400],[.6,900],[.66,1100],[1,1100]]),p=m([[0,-100],[.155,-100],[.185,620],[.36,620],[.385,1050],[.56,1050],[.58,2400],[1,2400]]),d=e=>e<=0?0:e<.16?.8:e<.36?.08:e<.52?1.1:e<.7?.25:1,x=612,v=955,g={x:586,y:1036};async function y(e,r,i){let l,m,y,w,b,E,T,M,R,z,A,L,k,P,S,D,F,_,C=e.getContext("webgl2",{alpha:!r,antialias:!0,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!C)throw Error("WebGL2 is not available");let q="/images/film/",U=r?["blue","red","key","mask"].map(e=>(0,a.bitmap)(`${q}wall-${r}-${e}.webp`)):[],[O,I]=await Promise.all([Promise.all(["/images/suit/armour.webp","/images/suit/human.webp","/images/suit/relief.jpg",`${q}arc-on.webp`,`${q}arc-off.webp`].map(a.bitmap)),Promise.all(U)]);if(i())return[...O,...I].forEach(e=>e.close()),null;for(let[e,t]of(C.pixelStorei(C.UNPACK_ALIGNMENT,1),["armour","human","relief","on","off"].entries()))(0,a.picture)(C,e,O[e],{srgb:"relief"!==t}),await (0,a.breath)();for(let[e,t]of I.entries())(0,a.picture)(C,7+e,t,{grey:!0,wrap:C.MIRRORED_REPEAT}),await (0,a.breath)();let X=(e,t,a)=>{C.activeTexture(C.TEXTURE0+e),C.bindTexture(C.TEXTURE_2D,C.createTexture()),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_WRAP_S,t),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_WRAP_T,t),C.texParameteri(C.TEXTURE_2D,C.TEXTURE_MIN_FILTER,C.LINEAR),a()},H=(l=new Float32Array(5808),m=new Float32Array(5808),y=new Float32Array(5808),w=new Float32Array(5808),b=new Float32Array(5808),E=new Float32Array(5808),T=new Float32Array(5808),M=new Float32Array(23232),R=new Float32Array(23232),z=new Uint8Array(46464),A=!1,L=0,k=!0,P=0,S=0,D=0,F=0,_=(e,t,a,o,r,i,s,u=0)=>{let n=2.2*r;for(let s=Math.max(1,Math.floor(t-n));s<=Math.min(86,t+n);s++)for(let c=Math.max(1,Math.floor(e-n));c<=Math.min(64,e+n);c++){let n=c+.5-e,h=s+.5-t,f=Math.exp(-(n*n+h*h)/(r*r)),p=66*s+c,d=u/Math.max(.6,Math.hypot(n,h));l[p]+=(a-l[p])*f*i+n*d*f,m[p]+=(o-m[p])*f*i+h*d*f}if(s<=0)return;let c=2*n,h=r*r*4;for(let a=Math.max(0,Math.floor(2*t-c));a<=Math.min(175,2*t+c);a++)for(let o=Math.max(0,Math.floor(2*e-c));o<=Math.min(131,2*e+c);o++){let r=o+.5-2*e,i=a+.5-2*t,l=1.3*Math.exp(-(r*r+i*i)/h),u=132*a+o;l>M[u]&&(M[u]+=(Math.min(1,l)-M[u])*s*(l>1?1:l))}},{bytes:z,step(e,t,a,o){e=Math.min(e,.034);let r=66*a,i=88*o;if(t>.05){A||(P=r,S=i,D=F=0,A=!0);let a=e/6;for(let e=0;e<6;e++){D+=(576*(r-P)-48*D)*a,F+=(576*(i-S)-48*F)*a,P+=D*a,S+=F*a;let e=Math.hypot(D,F),o=(5.6+Math.min(3.8,.04*e))*(.5+.5*t),l=Math.min(1,95/Math.max(1,e));_(P,S,D*l,F*l,o,1-Math.exp(-(34*a)),(1-Math.exp(-(26*a)))*t)}L=1}else A=!1;if(L<=0){k||z.fill(0);let e=k;return k=!0,!e}return k=!1,.004>(e=>{for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;b[a]=(m[a+1]-m[a-1]-l[a+66]+l[a-66])*.5}for(let t=2;t<86;t++)for(let a=2;a<64;a++){let o=66*t+a,r=Math.abs(b[o+1])-Math.abs(b[o-1]),i=Math.abs(b[o+66])-Math.abs(b[o-66]),s=7*b[o]*e/(Math.hypot(r,i)+.001);l[o]+=i*s,m[o]-=r*s}let t=Math.exp(-(2.1*e));for(let a=1;a<87;a++)for(let o=1;o<65;o++){let r=66*a+o,i=Math.min(64.49,Math.max(.5,o-l[r]*e)),s=Math.min(86.49,Math.max(.5,a-m[r]*e)),u=0|i,n=0|s,c=i-u,h=s-n,f=66*n+u,p=(1-c)*(1-h),d=c*(1-h),x=(1-c)*h,v=c*h;y[r]=(l[f]*p+l[f+1]*d+l[f+66]*x+l[f+66+1]*v)*t,w[r]=(m[f]*p+m[f+1]*d+m[f+66]*x+m[f+66+1]*v)*t}[l,y]=[y,l],[m,w]=[w,m];for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;E[a]=-((l[a+1]-l[a-1]+m[a+66]-m[a-66])*.5),T[a]*=.7}for(let e=0;e<12;e++)for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;T[a]=(E[a]+T[a-1]+T[a+1]+T[a-66]+T[a+66])*.25}for(let e=1;e<87;e++)for(let t=1;t<65;t++){let a=66*e+t;l[a]-=(T[a+1]-T[a-1])*.5,m[a]-=(T[a+66]-T[a-66])*.5}let a=Math.exp(-(.24*e)),o=.085*e,r=0;for(let t=0;t<176;t++)for(let i=0;i<132;i++){let s=66*Math.min(86,t>>1)+Math.min(64,i>>1),u=(1&i)*.5,n=(1&t)*.5,c=(l[s]*(1-u)+l[s+1]*u)*(1-n)+(l[s+66]*(1-u)+l[s+66+1]*u)*n,h=(m[s]*(1-u)+m[s+1]*u)*(1-n)+(m[s+66]*(1-u)+m[s+66+1]*u)*n,f=Math.min(130.99,Math.max(0,i-c*e*2)),p=Math.min(174.99,Math.max(0,t-h*e*2)),d=0|f,x=0|p,v=f-d,g=p-x,y=132*x+d,w=((M[y]*(1-v)+M[y+1]*v)*(1-g)+(M[y+132]*(1-v)+M[y+132+1]*v)*g)*a-o,b=132*t+i;R[b]=w>0?w:0,w>r&&(r=w);let E=0|Math.min(65535,65535*R[b]);z[2*b]=E>>8,z[2*b+1]=255&E}return[M,R]=[R,M],r})(e)&&!A&&(L=0,l.fill(0),m.fill(0),M.fill(0)),!0},burst(e,t){_(66*e,88*t,0,0,9,0,1,210),L=1}});X(5,C.REPEAT,()=>C.texImage2D(C.TEXTURE_2D,0,C.R8,256,256,0,C.RED,C.UNSIGNED_BYTE,function(){let e=new Uint8Array(65536),t=9301;for(let a=0;a<e.length;a++)t=0x41c64e6d*t+12345&0x7fffffff,e[a]=t>>16&255;return e}())),X(6,C.CLAMP_TO_EDGE,()=>C.texImage2D(C.TEXTURE_2D,0,C.RG8,132,176,0,C.RG,C.UNSIGNED_BYTE,H.bytes));let[N,G,B]=await Promise.all([r?(0,a.program)(C,a.FULL,s):null,(0,a.program)(C,a.FULL,u),(0,a.program)(C,n,c)]),W={wall:N,man:G,arc:B};if(i())return null;let Y={uArmour:0,uHuman:1,uRelief:2,uOn:3,uOff:4,uNoise:5,uFlow:6,uBlue:7,uRed:8,uKey:9,uMask:10};for(let e of Object.values(W))if(e)for(let[t,a]of(e.use(),Object.entries(Y)))C.uniform1i(e.at(t),a);let $=C.createVertexArray(),j=(0,a.clipper)(C),K=(0,t.createPace)(.55,.0135),Q=1,Z=1,V=0,J=0,ee=0,et=9,ea=0,eo=0,er=!0,ei={x:.5,y:.6},el={x:0,y:0},es=()=>{let t=e.clientWidth,a=e.clientHeight;Q=Math.min(window.devicePixelRatio||1,2,Math.sqrt(26e5/Math.max(1,t*a)))*Z,e.width=Math.max(1,Math.round(t*Q)),e.height=Math.max(1,Math.round(a*Q)),C.viewport(0,0,e.width,e.height)};return es(),C.enable(C.BLEND),C.blendFunc(C.ONE,C.ONE_MINUS_SRC_ALPHA),C.clearColor(0,0,0,0),{resize:es,burst:(e=x,t=v)=>{ei.x=e/1152,ei.y=t/1536,H.burst(ei.x,ei.y),et=0},surge:e=>{ea=Math.max(ea,e),et=0,ei.x=g.x/1152,ei.y=g.y/1536},draw(t,a){let i=Math.min(a.dt,.05),l=e.width/Q,s=e.height/Q,u=t.scale,n=K(a.dt);n&&(Z=n,es());let c=(0,o.toward)(i,6);V+=(!!a.on-V)*c,J+=((a.on?a.x/l*2-1:.35*Math.sin(.4*a.time))-J)*(0,o.toward)(i,4),ee+=((a.on?a.y/s*2-1:.2*Math.cos(.31*a.time))-ee)*(0,o.toward)(i,4),a.still&&(J=ee=ea=0,et=9),eo=a.still||er?t.suit:eo+(t.suit-eo)*(0,o.toward)(i,12),.002>Math.abs(t.suit-eo)&&(eo=t.suit),er=!1;let m=(0,o.smooth)((0,o.seg)(eo,.15,.19)),y=h(eo),w=eo>.62,b=1-(0,o.smooth)((0,o.seg)(eo,0,.13)),E=Math.max(b,d((0,o.seg)(eo,.76,.84))),T=Math.max(b,d((0,o.seg)(eo,.82,.9))),M=Math.max(b,(0,o.smooth)((0,o.seg)(eo,.88,1)));ea*=Math.exp(-(1.7*i)),et+=i;let R=t.x,z=t.y,A=(a.x-l/2)/u+R,L=(a.y-s/2)/u+z;H.step(i,a.still||t.pour<.05?0:+!!a.on,A/1152,L/1536)&&(C.activeTexture(C.TEXTURE6),C.texSubImage2D(C.TEXTURE_2D,0,0,0,132,176,C.RG,C.UNSIGNED_BYTE,H.bytes));let k=t.arc*y*(.95+.05*Math.sin(2.3*a.time))+1.6*ea,P={x:(0,o.mix)(x,g.x,m),y:(0,o.mix)(v,g.y,m),r:(0,o.mix)(55,60,m)},S=o=>{o.use(),C.uniform4f(o.at("uCam"),R,z,1/(u*Q),0),C.uniform2f(o.at("uRes"),e.width,e.height),C.uniform2f(o.at("uLean"),J,ee),C.uniform4f(o.at("uLight"),t.blue*E*(1-.3*J)+.4*ea,t.red*T*(1+.3*J)+.4*ea,t.key*M,k),C.uniform4f(o.at("uArc"),P.x,P.y,P.r,m),C.uniform1f(o.at("uTime"),a.still?0:a.time)};if(j(),C.clear(C.COLOR_BUFFER_BIT),C.bindVertexArray($),W.wall&&t.wall>.002){let e=t.unit;el.x+=(((a.on?a.x:l*(.5+.42*Math.sin(.42*a.time)))-l/2)/e-el.x)*(0,o.toward)(i,5),el.y+=(((a.on?a.y:.3*s)-s/2)/e-t.drop-el.y)*(0,o.toward)(i,5),S(W.wall),C.uniform4f(W.wall.at("uWall"),1/(e*Q),0,-t.drop,0),C.uniform2f(W.wall.at("uSize"),"tall"===r?4.5:8,"tall"===r?10:6),C.uniform3f(W.wall.at("uHand"),el.x,el.y,(.35+.65*V)*t.key*M*t.wall),C.uniform1f(W.wall.at("uPulse"),t.arc*y*(1-M)*t.wall),C.uniform4f(W.wall.at("uLight"),t.blue*E*t.wall*(1-.3*J)+.6*ea,t.red*T*t.wall*(1+.3*J)+.6*ea,t.key*M*t.wall,k),C.disable(C.BLEND),C.drawArrays(C.TRIANGLES,0,3),C.enable(C.BLEND)}let D=W.man;S(D),C.uniform1f(D.at("uWear"),+!!w),C.uniform3f(D.at("uFlare"),f(eo),t.arc*y*(1-.75*M)*m,p(eo)),t.band?C.uniform2f(D.at("uBand"),t.band[0],t.band[1]):C.uniform2f(D.at("uBand"),(0,o.mix)(-150,1750,(0,o.seg)(eo,.62,.8)),1.5*(0,o.smooth)((0,o.seg)(eo,.62,.65))*(1-(0,o.smooth)((0,o.seg)(eo,.78,.82)))),C.uniform1f(D.at("uPour"),w?t.pour*(0,o.seg)(eo,.97,1):t.pour*(0,o.clamp)(1-9*eo)),C.uniform3f(D.at("uTouch"),A,L,V),C.uniform4f(D.at("uShock"),1152*ei.x,1536*ei.y,1500*et,Math.max(0,1-et/1.1)),C.drawArrays(C.TRIANGLES,0,3),C.bindVertexArray($);let F=W.arc;S(F),C.uniform1f(F.at("uReach"),9),C.uniform1f(F.at("uSurge"),ea),C.uniform1f(F.at("uDim"),1),C.drawArrays(C.TRIANGLE_STRIP,0,4)},dispose:()=>C.getExtension("WEBGL_lose_context")?.loseContext()}}e.s(["ARC_FULL",0,60,"HOUSE",0,g,"createSuit",0,y,"strike",0,d],54510)},13816,(e,t,a)=>{t.exports={mirrors:[{at:[-.334302,-.064373,.688616],x:[.046375,.002202,.015668],y:[-.002998,.048867,.002007]},{at:[.334302,-.064373,.688616],x:[.046375,-.002202,-.015668],y:[.002998,.048867,.002007]}],half:.8,top:-.27,bottom:.93,pitch:.13962634015954636,eye:1.4,lamps:[44,24,14,8,4,1,-2,-7,-20],dial:{at:[0,-.178593,.76209],x:[.056,0,-0],y:[0,.053688,.015924],a0:3.874630939427412,a1:-.7330382858376184,max:160},scale:[1.6,1.2,1.2,1.2,3,3,3,3,3,3,3,3,3]}},53424,e=>{"use strict";var t=e.i(8803);let a="Hello from your portfolio",o={name:100,message:1400,messageMin:10};e.s(["LIMITS",0,o,"mailtoHref",0,(e=a,o="")=>`mailto:${t.CONTACT.email}?subject=${encodeURIComponent(e)}${o&&`&body=${encodeURIComponent(o)}`}`,"validateContact",0,function(e){let t=e=>"string"==typeof e?e.trim():"",a={name:t(e.name),message:t(e.message)},r={};return a.name?a.name.length>o.name&&(r.name=`Keep it under ${o.name} characters.`):r.name="Your name, please.",a.message.length<o.messageMin?r.message=`A little more than ${o.messageMin} characters.`:a.message.length>o.message&&(r.message=`Keep it under ${o.message} characters.`),Object.keys(r).length?{errors:r}:{value:a,errors:r}}])},46289,e=>{"use strict";e.s(["Kalman",0,class{x;shake;doubt;v;pxx;pxv;pvv;soon(e){return this.x+this.v*e}rest(e){this.x=e,this.v=0,this.pxx=1,this.pxv=0,this.pvv=1}constructor(e,t,a){this.x=e,this.shake=t,this.doubt=a,this.v=0,this.pxx=1,this.pxv=0,this.pvv=1}step(e,t){this.x+=this.v*t;let a=this.shake*t;this.pxx+=t*(2*this.pxv+t*this.pvv)+a*t*t/3,this.pxv+=t*this.pvv+a*t/2,this.pvv+=a;let o=this.pxx+this.doubt,r=this.pxx/o,i=this.pxv/o,l=e-this.x;return this.x+=r*l,this.v+=i*l,this.pvv-=i*this.pxv,this.pxv*=1-r,this.pxx*=1-r,this.x}}])},52407,e=>{"use strict";let t=1/60,a=!1;e.s(["createPace",0,function(e,o=.0115,r=1){let i=1,l=0,s=-90;return u=>(u<t&&(t+=(u-t)*.25),s<0)?-90==s++&&a&&r<1?i=r:0:(l=s?l+(Math.min(u,.04)-l)*.06:t,++s<45||l<Math.max(1.3*t,o)||i<=e)?0:(s=0,a=!0,i=Math.max(e,.85*i))}])}]);