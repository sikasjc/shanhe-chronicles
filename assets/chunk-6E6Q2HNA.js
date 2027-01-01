import{a as re}from"./chunk-OOBBICSO.js";var pe="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fe=`
uniform sampler2D tColor;uniform sampler2D tPaper;uniform vec2 texel,resolution,uPaperOffset;uniform float lines,colour,grain,wash,seed,lift,haze,uEdgeStep;
varying vec2 vUv;
const vec3 PAPER=vec3(.937,.906,.824),INK=vec3(.133,.114,.090),MIST=vec3(.902,.894,.834);
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 tap(vec2 o){return sqrt(max(texture2D(tColor,vUv+o*texel).rgb,0.));}
void main(){
  float es=max(.5,uEdgeStep);
  vec3 c=tap(vec2(0)),n=tap(vec2(0,es)),s=tap(vec2(0,-es)),e=tap(vec2(es,0)),w=tap(vec2(-es,0));
  vec3 ne=tap(vec2(es)),nw=tap(vec2(-es,es)),se=tap(vec2(es,-es)),sw=tap(vec2(-es));
  float gx=luma(ne)+2.*luma(e)+luma(se)-luma(nw)-2.*luma(w)-luma(sw);
  float gy=luma(nw)+2.*luma(n)+luma(ne)-luma(sw)-2.*luma(s)-luma(se);
  // Add a mild chromatic-difference term so equal-luma earth walls and celadon foothills keep crisp ink seams.
  float edgeMag=length(vec2(gx,gy))+0.35*(length(e-w)+length(n-s));
  vec3 soft=(c*6.+n+s+e+w)/10.;
  vec2 px=vUv*resolution,pCoord=px+uPaperOffset;
  float tone=luma(soft);
  // Light colour: the hue stays, at a wash's strength, and the sheet takes the warmth of the paper.
  vec3 col=mix(vec3(tone),soft,colour);
  col=mix(col,col*PAPER/.92,.4);
  // Scenes painted in full colour (the battlefields) are lifted toward the paper, so their colour reads as a wash.
  col=mix(col,PAPER,lift*smoothstep(.12,.9,tone));
  // Deep tones pool like ink; the wash runs unevenly over the sheet.
  col=mix(col,INK,(1.-smoothstep(.06,.4,tone))*.26);
  // Power-of-two denominators divide 1024 evenly so uPaperOffset mod 1024 scrolls every paper layer seamlessly with camera panning.
  vec4 pLow=texture2D(tPaper,pCoord/1024.+seed*.013);
  vec4 pMid=texture2D(tPaper,pCoord/256.+seed*.037);
  vec4 pFine=texture2D(tPaper,pCoord/128.+seed*.071);
  col*=1.+wash*(.07*(pLow.r-.5)+.03*(pMid.g-.5));
  // 只在远处留一道湿气。纸纹打散雾边，屋脊与前景的线条仍保留浓墨。
  float farMist=smoothstep(.52,.985,vUv.y+.065*(pLow.r-.5))*haze*(.75+.33*pLow.r);
  float line=smoothstep(.22,.56,edgeMag)*(.4+.6*pFine.a)*lines*(1.-farMist*.44);
  col=mix(col,INK,line*.36);
  // Subtle Song-landscape pale ink mist softens distant mountains along the upper horizon without washing out close terrain or flat charts.
  col=mix(col,MIST,farMist*.30);
  float fibre=.5*texture2D(tPaper,vec2(pCoord.x/128.,pCoord.y/1024.)+seed*.02).b+.5*texture2D(tPaper,vec2(pCoord.x/1024.,pCoord.y/128.)+seed*.03).b;
  col*=1.-grain*(.035*(pFine.g-.5)+.03*(fibre-.5));
  vec2 m=vUv-.5;col=mix(col,col*vec3(.91,.89,.84),smoothstep(.22,.8,dot(m,m)*2.2)*.66);
  vec3 outCol=clamp(col,0.,1.);
  gl_FragColor=vec4(outCol*outCol,1.);
  #include <colorspace_fragment>
}`,R=(e,t)=>{let l=Math.imul(e|0,374761393)+Math.imul(t|0,668265263);return l=Math.imul(l^l>>>13,1274126177),((l^l>>>16)>>>0)/4294967296};function J(e,t,l,i){let p=Math.floor(e),s=Math.floor(t),n=e-p,r=t-s;n=n*n*(3-2*n),r=r*r*(3-2*r);let c=(p%l+l)%l,a=(c+1)%l,d=(s%l+l)%l,m=(d+1)%l,u=R(c+i,d+i*3),b=R(a+i,d+i*3),w=R(c+i,m+i*3),L=R(a+i,m+i*3);return(u+(b-u)*n)*(1-r)+(w+(L-w)*n)*r}function ie(e,t,l,i){let p=0,s=.5,n=l;for(let r=0;r<4;r++)p+=s*J(e*n,t*n,n,i+r*97),n*=2,s*=.5;return p}var H=null;function ve(){if(H)return H;let e=256,t=new Uint8Array(e*e*4);for(let l=0;l<e;l++){let i=l/e,p=l*e*4;for(let s=0;s<e;s++){let n=s/e,r=p+s*4;t[r]=Math.round(Math.min(1,ie(n,i,4,17))*255),t[r+1]=Math.round(Math.min(1,ie(n,i,8,53))*255),t[r+2]=Math.round(Math.min(1,J(n*16,i*16,16,131))*255),t[r+3]=Math.round(Math.min(1,J(n*32,i*32,32,211))*255)}}return H=t}function me(e){if(!e.DataTexture||!e.RepeatWrapping||!e.LinearFilter)return null;let t=new e.DataTexture(ve(),256,256,e.RGBAFormat);return t.wrapS=t.wrapT=e.RepeatWrapping,t.magFilter=e.LinearFilter,t.minFilter=e.LinearMipmapLinearFilter||e.LinearFilter,t.generateMipmaps=!!e.LinearMipmapLinearFilter,t.needsUpdate=!0,t}function ge(e,t,{lines:l=1,colour:i=.74,grain:p=1,wash:s=1,lift:n=0,haze:r=0}={}){let c=t.render,a=new e.Vector2,d=re(),m=typeof window<"u"&&window.devicePixelRatio||1,u=t.getPixelRatio?.()||m,b=d?u>=1.5?0:2:u>=1.5?2:4,w=t.capabilities,L=w?w.isWebGL2?Math.min(b,w.maxSamples??4):0:b,g=new e.WebGLRenderTarget(1,1,{samples:L});g.texture.colorSpace=e.SRGBColorSpace;let E=me(e),D=new e.Vector2(0,0);D.x===void 0&&(D.x=0,D.y=0);let C={tColor:{value:g.texture},tPaper:{value:E},texel:{value:new e.Vector2(1,1)},resolution:{value:new e.Vector2(1,1)},uPaperOffset:{value:D},uEdgeStep:{value:1.15*u},lines:{value:l},colour:{value:i},grain:{value:p},wash:{value:s},lift:{value:n},haze:{value:r},seed:{value:13.7}},A=new e.ShaderMaterial({uniforms:C,vertexShader:pe,fragmentShader:fe,depthTest:!1,depthWrite:!1}),h=new e.BufferGeometry;h.setAttribute("position",new e.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),h.setAttribute("uv",new e.Float32BufferAttribute([0,0,2,0,0,2],2));let z=new e.Mesh(h,A);z.frustumCulled=!1;let x=new e.Scene;x.add(z);let B=new e.OrthographicCamera(-1,1,1,-1,0,1);return{uniforms:C,render(q,V,G){if(t.getDrawingBufferSize(a),a.x<=0||a.y<=0)return;(g.width!==a.x||g.height!==a.y)&&(g.setSize(a.x,a.y),C.texel.value.set(1/a.x,1/a.y),C.resolution.value.copy(a));let o=t.getPixelRatio?.()||m;C.uEdgeStep.value=1.15*o;let f=t.getRenderTarget(),F=t.autoClear;t.setRenderTarget(g);try{c.call(t,q,V),G&&(t.autoClear=!1,c.call(t,G,V))}finally{t.autoClear=F,t.setRenderTarget(f)}c.call(t,x,B)},dispose(){g.dispose(),E?.dispose(),A.dispose(),h.dispose()}}}function we(e,{lines:t=1,colour:l=.7,lift:i=.2}={}){let p=e.getContext("2d"),s=e.width,n=e.height;if(!p||!s||!n)return;let r=p.getImageData(0,0,s,n),c=r.data,a=new Float32Array(s*n),d=1/255;for(let o=0,f=0;o<a.length;o++,f+=4)a[o]=(c[f]*.299+c[f+1]*.587+c[f+2]*.114)*d;let m=o=>o<=0?0:o>=1?1:o*o*(3-2*o),u=Math.max(1,Math.round(s/1200)),b=2026,w=.937,L=.906,g=.824,E=.133,D=.114,C=.09,A=110*u,h=Math.ceil(s/A)+2,z=Math.ceil(n/A)+2,x=new Float32Array(h*z);for(let o=0;o<x.length;o++)x[o]=R(o%h+b,o/h|0);let B=1/A,q=w/.92,V=L/.92,G=g/.92;for(let o=0;o<n;o++){let f=(o>u?o-u:0)*s,F=(o+u<n?o+u:n-1)*s,N=o*s,Q=o*B,Y=Q|0,Z=m(Q-Y),ce=Y*h;for(let v=0;v<s;v++){let I=v>u?v-u:0,U=v+u<s?v+u:s-1,$=N+v,k=$*4,T=a[f+U]+2*a[N+U]+a[F+U]-a[f+I]-2*a[N+I]-a[F+I],ee=a[F+I]+2*a[F+v]+a[F+U]-a[f+I]-2*a[f+v]-a[f+U],S=a[$],K=i*m((S-.12)/.78),_=m((.4-S)/.34)*.26,te=Math.sqrt(T*T+ee*ee),X=te>.2?m((te-.2)/.32)*(.4+.6*R(v>>1,o>>1))*t*.36:0,ae=v*B,oe=ae|0,le=m(ae-oe),O=ce+oe,W=x[O],ne=x[O+1],se=x[O+h],ue=x[O+h+1],j=(1+.07*(W+(ne-W)*le+(se-W)*Z+(W-ne-se+ue)*le*Z-.5))*(1-.03*(R(v+b,o)-.5))*255,y=S+(c[k]*d-S)*l;y+=y*(q-1)*.4,y+=(w-y)*K,y+=(E-y)*_,y+=(E-y)*X;let M=S+(c[k+1]*d-S)*l;M+=M*(V-1)*.4,M+=(L-M)*K,M+=(D-M)*_,M+=(D-M)*X;let P=S+(c[k+2]*d-S)*l;P+=P*(G-1)*.4,P+=(g-P)*K,P+=(C-P)*_,P+=(C-P)*X,c[k]=y*j,c[k+1]=M*j,c[k+2]=P*j}}p.putImageData(r,0,0)}export{ge as a,we as b};
