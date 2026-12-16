"use client";
// Nimbus UI · Liquid Checkout — Tidepool. O canvas desenha a água e responde a toques no passe.
import * as React from "react";

/* ===================== the water card ===================== */

export type NimbusCardTheme = "sky" | "glass" | "deep";

export const CARD_THEMES: Record<
  NimbusCardTheme,
  {
    a: number[];
    b: number[];
    w: number[];
    fg: string;
    soft: string;
    back: string;
  }
> = {
  sky: {
    a: [0.2, 0.62, 1],
    b: [0.0, 0.3, 0.82],
    w: [0.5, 0.92, 1],
    fg: "#FFFFFF",
    soft: "rgba(255,255,255,.72)",
    back: "linear-gradient(160deg,#2E9BFF,#0050CC)",
  },
  glass: {
    a: [0.93, 0.97, 1],
    b: [0.72, 0.87, 0.99],
    w: [0.2, 0.74, 1],
    fg: "#0B132B",
    soft: "rgba(11,19,43,.62)",
    back: "linear-gradient(160deg,#EEF7FF,#B9DCF8)",
  },
  deep: {
    a: [0.01, 0.13, 0.065],
    b: [0, 0, 0],
    w: [0, 0.88, 0.42],
    fg: "#F1F7FF",
    soft: "rgba(241,247,255,.66)",
    back: "linear-gradient(160deg,#16244A,#050A1C)",
  },
};

const CARD_VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const CARD_FRAG = `precision highp float;
uniform vec2 uRes;uniform float uDpr;uniform float uTime;uniform vec2 uTilt;uniform float uLevel;uniform float uSlope;uniform float uWave;
uniform vec3 uA;uniform vec3 uB;uniform vec3 uW;uniform float uR;uniform float uBub;uniform float uOk;uniform vec4 uRip[4];
float sdRB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float caus(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.1+t),cos(q.x*1.3-t*.7))*.6;c+=1./(1.+16.*abs(sin(q.x)*sin(q.y)));}return c/3.;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float surfY(float x){
 float rip=0.;for(int i=0;i<4;i++){vec4 R=uRip[i];if(R.w>0.){float dx=abs(x-R.x)-R.z*240.;rip+=R.w*exp(-R.z*1.8)*sin(dx*.13)*exp(-dx*dx/700.);}}
 return uRes.y*(1.-uLevel)+uSlope*(x-uRes.x*.5)+uWave*sin(x*.045+uTime*2.6)+(.9+uWave*.25)*sin(x*.11-uTime*1.7)+rip*4.;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
 vec2 c=uRes*.5;float d=sdRB(p-c,c-.5,uR);float m=smoothstep(.8,-.8,d);
 if(m<=0.){gl_FragColor=vec4(0.);return;}
 vec2 uv=p/uRes;
 vec3 col=mix(uA,uB,clamp(uv.y*.75+uv.x*.4,0.,1.));
 vec2 lp=vec2(.22-uTilt.x*.3,.15-uTilt.y*.3);vec2 q=(uv-lp)*vec2(1.5,2.3);
 col+=.16*exp(-dot(q,q)*2.5);
 float s=surfY(p.x);
 float sd=p.y-s;
 float under=smoothstep(-.8,.8,sd);
 float depth=clamp(sd/uRes.y,0.,1.);
 vec2 n=vec2(surfY(p.x+1.)-s,1.);
 vec3 wc=mix(uW,uW*vec3(.35,.6,.85),depth*1.3);
 float cs=caus(p*.042+vec2(uSlope*3.,uTime*.05),uTime*.9);
 wc+=vec3(.8,.96,1.)*smoothstep(.55,1.,cs)*.38*(1.-depth*.7);
 float bub=0.;
 for(int i=0;i<7;i++){float fi=float(i);float bx=uRes.x*(.1+.8*hash(vec2(fi,3.1)));float sp=30.+40.*hash(vec2(fi,7.7));
  float by=uRes.y-mod(uTime*sp+hash(vec2(fi,1.3))*uRes.y,uRes.y*1.2);float br=1.2+2.2*hash(vec2(fi,9.1));
  vec2 bp=p-vec2(bx+sin(uTime*2.+fi)*3.,by);float bd=length(bp)-br;
  bub+=(smoothstep(.8,-.8,bd)*.25+smoothstep(.8,0.,abs(bd))*.5)*step(s+br,by);}
 wc+=vec3(1.)*bub*uBub;
 col=mix(col,mix(col,wc,.74),under);
 col+=vec3(1.)*(exp(-pow(sd+1.,2.)/2.)*.75+exp(-pow(sd-3.5,2.)/12.)*.14);
 col=mix(col,col+vec3(-.02,.06,.03),uOk);
 float ang=dot(uv-.5,normalize(vec2(1.,.55)))+uTilt.x*.32-uTilt.y*.22;
 vec3 irid=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+ang*1.7+uTime*.03));
 float sheen=exp(-pow((ang-.06)/.07,2.))*.2+exp(-pow((ang+.3)/.025,2.))*.1;
 col+=mix(vec3(1.),irid,.5)*sheen;
 float rim=smoothstep(-7.,0.,d);
 col=mix(col,mix(vec3(1.),irid,.65),rim*.16);
 col+=smoothstep(-1.6,0.,d)*.35*(.35+.65*(1.-uv.y));
 col+=(hash(p+fract(uTime))-.5)*.014;
 gl_FragColor=vec4(col*m,m);
}`;

type CardGL = {
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null>;
};

function initCardGL(canvas: HTMLCanvasElement): CardGL | null {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    alpha: true,
    antialias: false,
  }) as WebGLRenderingContext | null;
  if (!gl) return null;
  const sh = (t: number, src: string) => {
    const s = gl.createShader(t);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, CARD_VERT),
    fs = sh(gl.FRAGMENT_SHADER, CARD_FRAG),
    p = gl.createProgram();
  if (!vs || !fs || !p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const loc = gl.getAttribLocation(p, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (const n of [
    "uRes",
    "uDpr",
    "uTime",
    "uTilt",
    "uLevel",
    "uSlope",
    "uWave",
    "uA",
    "uB",
    "uW",
    "uR",
    "uBub",
    "uOk",
    "uRip",
  ])
    u[n] = gl.getUniformLocation(p, n);
  return { gl, u };
}

export type WaterCardHandle = { splash: (x?: number, amp?: number) => void };
type WaterCardProps = {
  level: number;
  width: number;
  children: React.ReactNode;
};
export const WaterCard = React.forwardRef<WaterCardHandle, WaterCardProps>(
  function WaterCard({ level, width, children }, ref) {
    const theme = "deep",
      flipped = false,
      bubbles = true,
      success = false,
      interactive = true,
      live = true;
    const T = CARD_THEMES[theme];
    const W = width,
      H = Math.round(width / 1.586),
      R = Math.round(width * 0.052);
    const sceneRef = React.useRef<HTMLDivElement>(null);
    const cardRef = React.useRef<HTMLDivElement>(null);
    const shadowRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const props = React.useRef({ flipped, level, bubbles, success, live, T });
    props.current = { flipped, level, bubbles, success, live, T };
    const [gl, setGl] = React.useState(true);
    const st = React.useRef({
      tilt: { x: 0, y: 0, vx: 0, vy: 0 },
      aim: { x: 0, y: 0, on: false },
      flip: { a: 0, v: 0 },
      slope: { s: 0, v: 0 },
      lvl: { l: level, v: 0 },
      ok: 0,
      rips: [] as { x: number; age: number; amp: number }[],
      time: 0,
      last: 0,
      raf: 0,
      visible: true,
      reduce: false,
      glc: null as CardGL | null,
    });

    const draw = React.useCallback(() => {
      const s = st.current;
      const P = props.current;
      const tx = s.tilt.x,
        ty = s.tilt.y;
      if (cardRef.current) {
        const roll = tx * 2.2;
        cardRef.current.style.transform = `rotateX(${(-ty * 13).toFixed(3)}deg) rotateY(${(tx * 17 + s.flip.a).toFixed(3)}deg) rotateZ(${roll.toFixed(3)}deg)`;
      }
      if (shadowRef.current)
        shadowRef.current.style.transform = `translate(${(tx * 14).toFixed(2)}px, ${(18 + ty * 8).toFixed(2)}px) scale(${(0.92 - Math.abs(ty) * 0.04).toFixed(3)})`;
      const g = s.glc;
      if (!g) return;
      const { gl: c, u } = g;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.viewport(0, 0, c.drawingBufferWidth, c.drawingBufferHeight);
      c.uniform2f(u.uRes, W, H);
      c.uniform1f(u.uDpr, dpr);
      c.uniform1f(u.uTime, s.time);
      c.uniform2f(u.uTilt, tx, ty);
      c.uniform1f(u.uLevel, s.lvl.l);
      c.uniform1f(u.uSlope, s.slope.s);
      c.uniform1f(
        u.uWave,
        s.reduce
          ? 0
          : Math.min(1.2 + Math.abs(s.slope.v) * 6 + Math.abs(s.lvl.v) * 30, 6),
      );
      c.uniform3fv(u.uA, P.T.a);
      c.uniform3fv(u.uB, P.T.b);
      c.uniform3fv(u.uW, P.T.w);
      c.uniform1f(u.uR, R);
      c.uniform1f(u.uBub, P.bubbles && !s.reduce ? 1 : 0);
      c.uniform1f(u.uOk, s.ok);
      const rips = new Float32Array(16);
      s.rips
        .slice(-4)
        .forEach((r, i) => rips.set([r.x, 0, r.age, r.amp], i * 4));
      c.uniform4fv(u.uRip, rips);
      c.clearColor(0, 0, 0, 0);
      c.clear(c.COLOR_BUFFER_BIT);
      c.drawArrays(c.TRIANGLES, 0, 3);
    }, [W, H, R]);

    const step = React.useCallback((dt: number) => {
      const s = st.current;
      const P = props.current;
      s.time += dt;
      // tilt: follow the pointer, or float gently when idle
      const ax = s.aim.on
        ? s.aim.x
        : s.reduce
          ? 0
          : Math.sin(s.time * 0.7) * 0.18;
      const ay = s.aim.on
        ? s.aim.y
        : s.reduce
          ? 0
          : Math.sin(s.time * 0.53 + 1) * 0.12;
      if (s.reduce) {
        s.tilt.x = ax;
        s.tilt.y = ay;
      } else {
        s.tilt.vx += (60 * (ax - s.tilt.x) - 11 * s.tilt.vx) * dt;
        s.tilt.vy += (60 * (ay - s.tilt.y) - 11 * s.tilt.vy) * dt;
        s.tilt.x += s.tilt.vx * dt;
        s.tilt.y += s.tilt.vy * dt;
      }
      // flip
      const fa = P.flipped ? 180 : 0;
      if (s.reduce) s.flip.a = fa;
      else {
        const before = s.flip.a;
        s.flip.v += (150 * (fa - s.flip.a) - 17 * s.flip.v) * dt;
        s.flip.a += s.flip.v * dt;
        if (Math.abs(fa - before) > 1)
          s.slope.v += (s.flip.v > 0 ? 1 : -1) * dt * 1.4; // flipping throws the water
      }
      // water: stays level in the world, so it slopes against the card's roll and sloshes back
      const slopeT = -s.tilt.x * 0.075;
      if (s.reduce) s.slope.s = slopeT;
      else {
        s.slope.v += (26 * (slopeT - s.slope.s) - 1.6 * s.slope.v) * dt;
        s.slope.s += s.slope.v * dt;
      }
      s.slope.s = Math.max(-0.35, Math.min(0.35, s.slope.s));
      if (s.reduce) s.lvl.l = P.level;
      else {
        s.lvl.v += (14 * (P.level - s.lvl.l) - 5 * s.lvl.v) * dt;
        s.lvl.l += s.lvl.v * dt;
      }
      s.ok += ((P.success ? 1 : 0) - s.ok) * Math.min(1, dt * 4);
      s.rips.forEach((r) => (r.age += dt));
      s.rips = s.rips.filter((r) => r.age < 2);
    }, []);

    const loop = React.useCallback(() => {
      const s = st.current;
      if (s.raf) return;
      s.last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - s.last) / 1000, 1 / 30);
        s.last = now;
        step(dt);
        draw();
        const settling =
          Math.abs(s.flip.v) > 0.5 ||
          Math.abs(s.lvl.v) > 0.002 ||
          s.rips.length > 0 ||
          s.aim.on;
        if (s.visible && props.current.live && (!s.reduce || settling))
          s.raf = requestAnimationFrame(tick);
        else s.raf = 0;
      };
      s.raf = requestAnimationFrame(tick);
    }, [draw, step]);

    React.useImperativeHandle(
      ref,
      () => ({
        splash: (x, amp = 1) => {
          const s = st.current;
          if (s.reduce) return;
          s.rips.push({ x: x ?? W / 2, age: 0, amp });
          s.lvl.v += 0.25 * amp;
          loop();
        },
      }),
      [W, loop],
    );

    React.useEffect(() => {
      const s = st.current;
      s.reduce = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")
        .matches;
      const cv = canvasRef.current;
      s.glc = cv ? initCardGL(cv) : null;
      if (!s.glc) setGl(false);
      const lost = (e: Event) => {
        e.preventDefault();
        s.glc = null;
        setGl(false);
      };
      cv?.addEventListener("webglcontextlost", lost);
      const io = new IntersectionObserver(([e]) => {
        s.visible = e.isIntersecting;
        if (s.visible) loop();
      });
      if (sceneRef.current) io.observe(sceneRef.current);
      return () => {
        cv?.removeEventListener("webglcontextlost", lost);
        io.disconnect();
        cancelAnimationFrame(s.raf);
        s.raf = 0;
      };
    }, [loop]);

    React.useLayoutEffect(() => {
      const cv = canvasRef.current;
      if (cv) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        cv.style.width = `${W}px`;
        cv.style.height = `${H}px`;
      }
      draw();
      loop();
    }, [W, H, draw, loop]);

    React.useEffect(() => {
      loop();
    }, [flipped, level, bubbles, success, live, theme, loop]);

    const onMove = (e: React.PointerEvent) => {
      if (!interactive || e.pointerType === "touch") return;
      const r = sceneRef.current?.getBoundingClientRect();
      if (!r) return;
      const s = st.current;
      s.aim.x = Math.max(
        -1,
        Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2),
      );
      s.aim.y = Math.max(
        -1,
        Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2),
      );
      s.aim.on = true;
      loop();
    };

    return (
      <div
        ref={sceneRef}
        className={"nc-scene"}
        data-theme={theme}
        data-gl={gl ? "on" : "off"}
        style={{
          width: W,
          height: H,
          fontSize: W * 0.042,
          ["--nc-fg" as string]: T.fg,
          ["--nc-soft" as string]: T.soft,
          ["--nc-back" as string]: T.back,
          ["--nc-r" as string]: `${R}px`,
        }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          st.current.aim.on = false;
          loop();
        }}
        onPointerDown={(e) => {
          const r = sceneRef.current?.getBoundingClientRect();
          if (r && interactive) {
            st.current.rips.push({ x: e.clientX - r.left, age: 0, amp: 0.8 });
            loop();
          }
        }}
      >
        <div className="nc-shadow" ref={shadowRef} aria-hidden="true" />
        <div className="nc-card" ref={cardRef}>
          <div className="nc-edge" aria-hidden="true" />
          <div className="nc-face nc-front">
            <canvas className="nc-water" ref={canvasRef} aria-hidden="true" />
            <div
              className="nc-fallback"
              aria-hidden="true"
              style={{
                background: `linear-gradient(160deg, rgb(${T.a.map((v) => Math.round(v * 255)).join(",")}), rgb(${T.b.map((v) => Math.round(v * 255)).join(",")}))`,
              }}
            >
              <span
                style={{
                  height: `${Math.round(level * 100)}%`,
                  background: `rgba(${T.w.map((v) => Math.round(v * 255)).join(",")},.55)`,
                }}
              />
            </div>
            <div className="nc-ui">{children}</div>
          </div>
        </div>
      </div>
    );
  },
);

export function WaterPass({
  level,
  children,
}: {
  level: number;
  children: React.ReactNode;
}) {
  const host = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="pass" ref={host}>
      {width > 0 ? (
        <WaterCard level={level} width={width}>
          {children}
        </WaterCard>
      ) : (
        children
      )}
    </div>
  );
}
