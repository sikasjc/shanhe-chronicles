import{a as ne}from"./chunk-3RCH36Y3.js";var pe="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",he=`
uniform sampler2D tColor;uniform sampler2D tPaper;uniform vec2 texel,resolution;uniform float lines,colour,grain,wash,seed,lift;
varying vec2 vUv;
const vec3 PAPER=vec3(.937,.906,.824),INK=vec3(.105,.1,.09);
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 tap(vec2 o){return sqrt(max(texture2D(tColor,vUv+o*texel).rgb,0.));}
void main(){
  vec3 c=tap(vec2(0)),n=tap(vec2(0,1.5)),s=tap(vec2(0,-1.5)),e=tap(vec2(1.5,0)),w=tap(vec2(-1.5,0));
  vec3 ne=tap(vec2(1.5)),nw=tap(vec2(-1.5,1.5)),se=tap(vec2(1.5,-1.5)),sw=tap(vec2(-1.5));
  float gx=luma(ne)+2.*luma(e)+luma(se)-luma(nw)-2.*luma(w)-luma(sw);
  float gy=luma(nw)+2.*luma(n)+luma(ne)-luma(sw)-2.*luma(s)-luma(se);
  vec3 soft=(c*4.+n+s+e+w)/8.;
  vec2 px=vUv*resolution;
  float tone=luma(soft);
  // Light colour: the hue stays, at a wash's strength, and the sheet takes the warmth of the paper.
  vec3 col=mix(vec3(tone),soft,colour);
  col=mix(col,col*PAPER/.92,.4);
  // Scenes painted in full colour (the battlefields) are lifted toward the paper, so their colour reads as a wash.
  col=mix(col,PAPER,lift*smoothstep(.12,.9,tone));
  // Deep tones pool like ink; the wash runs unevenly over the sheet.
  col=mix(col,INK,smoothstep(.4,.06,tone)*.26);
  vec4 pLow=texture2D(tPaper,px/1040.+seed*.013);
  vec4 pMid=texture2D(tPaper,px/220.+seed*.037);
  vec4 pFine=texture2D(tPaper,px/96.+seed*.071);
  col*=1.+wash*(.07*(pLow.r-.5)+.03*(pMid.g-.5));
  float line=smoothstep(.2,.52,length(vec2(gx,gy)))*(.4+.6*pFine.a)*lines;
  col=mix(col,INK,line*.36);
  float fibre=.5*texture2D(tPaper,vec2(px.x/160.,px.y/960.)+seed*.02).b+.5*texture2D(tPaper,vec2(px.x/960.,px.y/150.)+seed*.03).b;
  col*=1.-grain*(.035*(pFine.g-.5)+.03*(fibre-.5));
  vec2 m=vUv-.5;col=mix(col,col*vec3(.9,.86,.77),smoothstep(.22,.8,dot(m,m)*2.2)*.7);
  vec3 outCol=clamp(col,0.,1.);
  gl_FragColor=vec4(outCol*outCol,1.);
  #include <colorspace_fragment>
}`,C=(e,t)=>{let o=Math.imul(e|0,374761393)+Math.imul(t|0,668265263);return o=Math.imul(o^o>>>13,1274126177),((o^o>>>16)>>>0)/4294967296};function j(e,t,o,i){let p=Math.floor(e),n=Math.floor(t),a=e-p,r=t-n;a=a*a*(3-2*a),r=r*r*(3-2*r);let s=(p%o+o)%o,c=(s+1)%o,v=(n%o+o)%o,f=(v+1)%o,u=C(s+i,v+i*3),b=C(c+i,v+i*3),m=C(s+i,f+i*3),R=C(c+i,f+i*3);return(u+(b-u)*a)*(1-r)+(m+(R-m)*a)*r}function le(e,t,o,i){let p=0,n=.5,a=o;for(let r=0;r<4;r++)p+=n*j(e*a,t*a,a,i+r*97),a*=2,n*=.5;return p}var O=null;function ve(){if(O)return O;let e=256,t=new Uint8Array(e*e*4);for(let o=0;o<e;o++){let i=o/e,p=o*e*4;for(let n=0;n<e;n++){let a=n/e,r=p+n*4;t[r]=Math.round(Math.min(1,le(a,i,4,17))*255),t[r+1]=Math.round(Math.min(1,le(a,i,8,53))*255),t[r+2]=Math.round(Math.min(1,j(a*16,i*16,16,131))*255),t[r+3]=Math.round(Math.min(1,j(a*32,i*32,32,211))*255)}}return O=t}function fe(e){if(!e.DataTexture||!e.RepeatWrapping||!e.LinearFilter)return null;let t=new e.DataTexture(ve(),256,256,e.RGBAFormat);return t.wrapS=t.wrapT=e.RepeatWrapping,t.magFilter=t.minFilter=e.LinearFilter,t.generateMipmaps=!1,t.needsUpdate=!0,t}function me(e,t,{lines:o=1,colour:i=.74,grain:p=1,wash:n=1,lift:a=0}={}){let r=t.render,s=new e.Vector2,c=ne(),v=typeof window<"u"&&window.devicePixelRatio||1,f=c?v>=1.5?0:2:4,u=new e.WebGLRenderTarget(1,1,{samples:f});u.texture.colorSpace=e.SRGBColorSpace;let b=fe(e),m={tColor:{value:u.texture},tPaper:{value:b},texel:{value:new e.Vector2(1,1)},resolution:{value:new e.Vector2(1,1)},lines:{value:o},colour:{value:i},grain:{value:p},wash:{value:n},lift:{value:a},seed:{value:Math.random()*40}},R=new e.ShaderMaterial({uniforms:m,vertexShader:pe,fragmentShader:he,depthTest:!1,depthWrite:!1}),D=new e.BufferGeometry;D.setAttribute("position",new e.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),D.setAttribute("uv",new e.Float32BufferAttribute([0,0,2,0,0,2],2));let S=new e.Mesh(D,R);S.frustumCulled=!1;let A=new e.Scene;A.add(S);let E=new e.OrthographicCamera(-1,1,1,-1,0,1);return{uniforms:m,render(I,d,G){t.getDrawingBufferSize(s),(u.width!==s.x||u.height!==s.y)&&(u.setSize(s.x,s.y),m.texel.value.set(1/s.x,1/s.y),m.resolution.value.copy(s));let M=t.getRenderTarget(),W=t.autoClear;t.setRenderTarget(u);try{r.call(t,I,d),G&&(t.autoClear=!1,r.call(t,G,d))}finally{t.autoClear=W,t.setRenderTarget(M)}r.call(t,A,E)},dispose(){u.dispose(),b?.dispose(),R.dispose(),D.dispose()}}}function ge(e,{lines:t=1,colour:o=.7,lift:i=.2}={}){let p=e.getContext("2d"),n=e.width,a=e.height;if(!p||!n||!a)return;let r=p.getImageData(0,0,n,a),s=r.data,c=new Float32Array(n*a),v=1/255;for(let l=0,x=0;l<c.length;l++,x+=4)c[l]=(s[x]*.299+s[x+1]*.587+s[x+2]*.114)*v;let f=l=>l<=0?0:l>=1?1:l*l*(3-2*l),u=Math.max(1,Math.round(n/1200)),b=Math.random()*1e4|0,m=.937,R=.906,D=.824,S=.105,A=.1,E=.09,I=110*u,d=Math.ceil(n/I)+2,G=Math.ceil(a/I)+2,M=new Float32Array(d*G);for(let l=0;l<M.length;l++)M[l]=C(l%d+b,l/d|0);let W=1/I,re=m/.92,se=R/.92,ce=D/.92;for(let l=0;l<a;l++){let x=(l>u?l-u:0)*n,k=(l+u<a?l+u:a-1)*n,V=l*n,X=l*W,H=X|0,J=f(X-H),ie=H*d;for(let h=0;h<n;h++){let L=h>u?h-u:0,U=h+u<n?h+u:n-1,Q=V+h,F=Q*4,Y=c[x+U]+2*c[V+U]+c[k+U]-c[x+L]-2*c[V+L]-c[k+L],Z=c[k+L]+2*c[k+h]+c[k+U]-c[x+L]-2*c[x+h]-c[x+U],P=c[Q],q=i*f((P-.12)/.78),z=f((.4-P)/.34)*.26,$=Math.sqrt(Y*Y+Z*Z),K=$>.2?f(($-.2)/.32)*(.4+.6*C(h>>1,l>>1))*t*.36:0,T=h*W,ee=T|0,te=f(T-ee),B=ie+ee,N=M[B],oe=M[B+1],ae=M[B+d],ue=M[B+d+1],_=(1+.07*(N+(oe-N)*te+(ae-N)*J+(N-oe-ae+ue)*te*J-.5))*(1-.03*(C(h+b,l)-.5))*255,g=P+(s[F]*v-P)*o;g+=g*(re-1)*.4,g+=(m-g)*q,g+=(S-g)*z,g+=(S-g)*K;let w=P+(s[F+1]*v-P)*o;w+=w*(se-1)*.4,w+=(R-w)*q,w+=(A-w)*z,w+=(A-w)*K;let y=P+(s[F+2]*v-P)*o;y+=y*(ce-1)*.4,y+=(D-y)*q,y+=(E-y)*z,y+=(E-y)*K,s[F]=g*_,s[F+1]=w*_,s[F+2]=y*_}}p.putImageData(r,0,0)}var we={colour:.5,lift:.32};function ye(e,t){class o extends e.WebGLRenderer{constructor(p){super(p);let n=this.render,a=this.dispose,r=me(e,this,t);this.render=(s,c)=>{this.getRenderTarget()===null?r.render(s,c):n.call(this,s,c)},this.dispose=()=>{r.dispose(),a.call(this)}}}return Object.freeze({...e,WebGLRenderer:o})}export{me as a,ge as b,we as c,ye as d};
