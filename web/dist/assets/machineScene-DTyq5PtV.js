import{c as Gr,N as At,S as Hr,C as Je,R as Vr,V as ft,w as Nn,M as qt,F as ur,W as ni,a as Ht,b as it,L as Xt,H as _n,U as It,D as Et,B as _t,d as Zt,e as Ge,f as vn,p as kr,E as zr,P as cn,A as Wr,g as Tn,h as dt,i as xt,j as un,k as Yn,l as $t,m as Qt,n as pr,o as Xr,q as Ft,r as pn,s as Yr,t as Kr,u as Wt,O as qr,v as Zr,x as $r,y as Qr,z as Jr,G as jr,I as ea,J as ta,K as na,Q as ia,T as ra,X as aa,Y as oa,Z as sa,_ as ca,$ as la,a0 as fa,a1 as da,a2 as xn,a3 as Bt,a4 as tn,a5 as ua,a6 as Kt,a7 as pa,a8 as ha,a9 as ma,aa as _a,ab as hr,ac as va,ad as ga,ae as Ea,af as Sa,ag as ke,ah as Ma,ai as Ta,aj as xa,ak as yt,al as Kn,am as ln,an as St,ao as mr,ap as wt,aq as Tt,ar as hn,as as _r,at as vr,au as gr,av as qn,aw as Aa,ax as Ra,ay as Ca,az as ba,aA as Er,aB as Dt,aC as Pa,aD as La,aE as Ua,aF as Sr,aG as Da,aH as Mr,aI as Tr,aJ as An,aK as Rn,aL as Cn,aM as bn,aN as $e,aO as ii,aP as ri,aQ as ai,aR as oi,aS as si,aT as ci,aU as li,aV as fi,aW as di,aX as ui,aY as pi,aZ as hi,a_ as mi,a$ as _i,b0 as vi,b1 as gi,b2 as Ei,b3 as Si,b4 as Mi,b5 as Ti,b6 as xi,b7 as Ai,b8 as Ri,b9 as Ci,ba as bi,bb as Pi,bc as Li,bd as Ui,be as On,bf as Fn,bg as Bn,bh as Gn,bi as Hn,bj as Vn,bk as kn,bl as wa,bm as Di,bn as Ia,bo as fn,bp as ya,bq as wi,br as Ii,bs as yi,bt as zn,bu as Wn,bv as Na,bw as xr,bx as Oa,by as gn,bz as Fa,bA as Ba,bB as Ar,bC as mn,bD as Ni,bE as Rr,bF as Oi,bG as Cr,bH as Jt,bI as Vt,bJ as br,bK as Ga,bL as Ha,bM as Va,bN as ka,bO as Fi,bP as lt,bQ as za,bR as Wa,bS as Xa,bT as Ya,bU as Ka,bV as qa,bW as Za,bX as $a,bY as Qa,bZ as Ja,b_ as ja,b$ as eo,c0 as to,c1 as no,c2 as io,c3 as ro,c4 as ao,c5 as oo,c6 as so,c7 as nn,c8 as Bi,c9 as co,ca as lo,cb as fo,cc as Pn,cd as Gi,ce as uo,cf as Hi,cg as Vi,ch as rn,ci as po,cj as ho,ck as mo,cl as _o,cm as vo,cn as go}from"./geometry-CNKbDGmV.js";/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Pr(){let e=null,n=!1,t=null,i=null;function f(s,h){t(s,h),i=e.requestAnimationFrame(f)}return{start:function(){n!==!0&&t!==null&&(i=e.requestAnimationFrame(f),n=!0)},stop:function(){e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(s){t=s},setContext:function(s){e=s}}}function Eo(e){const n=new WeakMap;function t(o,T){const A=o.array,w=o.usage,M=A.byteLength,S=e.createBuffer();e.bindBuffer(T,S),e.bufferData(T,A,w),o.onUploadCallback();let P;if(A instanceof Float32Array)P=e.FLOAT;else if(typeof Float16Array<"u"&&A instanceof Float16Array)P=e.HALF_FLOAT;else if(A instanceof Uint16Array)o.isFloat16BufferAttribute?P=e.HALF_FLOAT:P=e.UNSIGNED_SHORT;else if(A instanceof Int16Array)P=e.SHORT;else if(A instanceof Uint32Array)P=e.UNSIGNED_INT;else if(A instanceof Int32Array)P=e.INT;else if(A instanceof Int8Array)P=e.BYTE;else if(A instanceof Uint8Array)P=e.UNSIGNED_BYTE;else if(A instanceof Uint8ClampedArray)P=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+A);return{buffer:S,type:P,bytesPerElement:A.BYTES_PER_ELEMENT,version:o.version,size:M}}function i(o,T,A){const w=T.array,M=T.updateRanges;if(e.bindBuffer(A,o),M.length===0)e.bufferSubData(A,0,w);else{M.sort((P,y)=>P.start-y.start);let S=0;for(let P=1;P<M.length;P++){const y=M[S],D=M[P];D.start<=y.start+y.count+1?y.count=Math.max(y.count,D.start+D.count-y.start):(++S,M[S]=D)}M.length=S+1;for(let P=0,y=M.length;P<y;P++){const D=M[P];e.bufferSubData(A,D.start*w.BYTES_PER_ELEMENT,w,D.start,D.count)}T.clearUpdateRanges()}T.onUploadCallback()}function f(o){return o.isInterleavedBufferAttribute&&(o=o.data),n.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const T=n.get(o);T&&(e.deleteBuffer(T.buffer),n.delete(o))}function h(o,T){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const w=n.get(o);(!w||w.version<o.version)&&n.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const A=n.get(o);if(A===void 0)n.set(o,t(o,T));else if(A.version<o.version){if(A.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(A.buffer,o,T),A.version=o.version}}return{get:f,remove:s,update:h}}var So=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mo=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,To=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,xo=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ao=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ro=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Co=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,bo=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Po=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Lo=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Uo=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Do=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wo=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Io=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,yo=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,No=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Oo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bo=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Go=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ho=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vo=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ko=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,zo=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Wo=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Xo=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Yo=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ko=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,qo=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zo=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$o="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qo=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Jo=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,jo=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,es=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ts=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ns=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,is=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rs=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,as=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,os=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ss=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,cs=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ls=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fs=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ds=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,us=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,ps=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hs=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ms=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_s=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vs=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,gs=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Es=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ss=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ms=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ts=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,xs=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,As=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rs=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Cs=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,bs=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ps=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ls=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Us=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ds=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ws=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Is=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ys=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ns=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Os=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fs=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bs=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Gs=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hs=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vs=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ks=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,zs=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ws=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Xs=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ys=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ks=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,qs=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Zs=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$s=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qs=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Js=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,js=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ec=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,tc=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,nc=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ic=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,rc=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ac=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,oc=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,sc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cc=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,lc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,fc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,uc=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pc=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,hc=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,mc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_c=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,gc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ec=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Sc=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tc=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ac=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rc=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Cc=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,bc=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Pc=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Lc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Uc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dc=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wc=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ic=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,yc=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nc=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Oc=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fc=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bc=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gc=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Hc=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vc=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kc=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zc=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Wc=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xc=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yc=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kc=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,qc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Zc=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$c=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Qc=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jc=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Oe={alphahash_fragment:So,alphahash_pars_fragment:Mo,alphamap_fragment:To,alphamap_pars_fragment:xo,alphatest_fragment:Ao,alphatest_pars_fragment:Ro,aomap_fragment:Co,aomap_pars_fragment:bo,batching_pars_vertex:Po,batching_vertex:Lo,begin_vertex:Uo,beginnormal_vertex:Do,bsdfs:wo,iridescence_fragment:Io,bumpmap_pars_fragment:yo,clipping_planes_fragment:No,clipping_planes_pars_fragment:Oo,clipping_planes_pars_vertex:Fo,clipping_planes_vertex:Bo,color_fragment:Go,color_pars_fragment:Ho,color_pars_vertex:Vo,color_vertex:ko,common:zo,cube_uv_reflection_fragment:Wo,defaultnormal_vertex:Xo,displacementmap_pars_vertex:Yo,displacementmap_vertex:Ko,emissivemap_fragment:qo,emissivemap_pars_fragment:Zo,colorspace_fragment:$o,colorspace_pars_fragment:Qo,envmap_fragment:Jo,envmap_common_pars_fragment:jo,envmap_pars_fragment:es,envmap_pars_vertex:ts,envmap_physical_pars_fragment:us,envmap_vertex:ns,fog_vertex:is,fog_pars_vertex:rs,fog_fragment:as,fog_pars_fragment:os,gradientmap_pars_fragment:ss,lightmap_pars_fragment:cs,lights_lambert_fragment:ls,lights_lambert_pars_fragment:fs,lights_pars_begin:ds,lights_toon_fragment:ps,lights_toon_pars_fragment:hs,lights_phong_fragment:ms,lights_phong_pars_fragment:_s,lights_physical_fragment:vs,lights_physical_pars_fragment:gs,lights_fragment_begin:Es,lights_fragment_maps:Ss,lights_fragment_end:Ms,logdepthbuf_fragment:Ts,logdepthbuf_pars_fragment:xs,logdepthbuf_pars_vertex:As,logdepthbuf_vertex:Rs,map_fragment:Cs,map_pars_fragment:bs,map_particle_fragment:Ps,map_particle_pars_fragment:Ls,metalnessmap_fragment:Us,metalnessmap_pars_fragment:Ds,morphinstance_vertex:ws,morphcolor_vertex:Is,morphnormal_vertex:ys,morphtarget_pars_vertex:Ns,morphtarget_vertex:Os,normal_fragment_begin:Fs,normal_fragment_maps:Bs,normal_pars_fragment:Gs,normal_pars_vertex:Hs,normal_vertex:Vs,normalmap_pars_fragment:ks,clearcoat_normal_fragment_begin:zs,clearcoat_normal_fragment_maps:Ws,clearcoat_pars_fragment:Xs,iridescence_pars_fragment:Ys,opaque_fragment:Ks,packing:qs,premultiplied_alpha_fragment:Zs,project_vertex:$s,dithering_fragment:Qs,dithering_pars_fragment:Js,roughnessmap_fragment:js,roughnessmap_pars_fragment:ec,shadowmap_pars_fragment:tc,shadowmap_pars_vertex:nc,shadowmap_vertex:ic,shadowmask_pars_fragment:rc,skinbase_vertex:ac,skinning_pars_vertex:oc,skinning_vertex:sc,skinnormal_vertex:cc,specularmap_fragment:lc,specularmap_pars_fragment:fc,tonemapping_fragment:dc,tonemapping_pars_fragment:uc,transmission_fragment:pc,transmission_pars_fragment:hc,uv_pars_fragment:mc,uv_pars_vertex:_c,uv_vertex:vc,worldpos_vertex:gc,background_vert:Ec,background_frag:Sc,backgroundCube_vert:Mc,backgroundCube_frag:Tc,cube_vert:xc,cube_frag:Ac,depth_vert:Rc,depth_frag:Cc,distanceRGBA_vert:bc,distanceRGBA_frag:Pc,equirect_vert:Lc,equirect_frag:Uc,linedashed_vert:Dc,linedashed_frag:wc,meshbasic_vert:Ic,meshbasic_frag:yc,meshlambert_vert:Nc,meshlambert_frag:Oc,meshmatcap_vert:Fc,meshmatcap_frag:Bc,meshnormal_vert:Gc,meshnormal_frag:Hc,meshphong_vert:Vc,meshphong_frag:kc,meshphysical_vert:zc,meshphysical_frag:Wc,meshtoon_vert:Xc,meshtoon_frag:Yc,points_vert:Kc,points_frag:qc,shadow_vert:Zc,shadow_frag:$c,sprite_vert:Qc,sprite_frag:Jc},ue={common:{diffuse:{value:new Je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ke}},envmap:{envMap:{value:null},envMapRotation:{value:new ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ke},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0},uvTransform:{value:new ke}},sprite:{diffuse:{value:new Je(16777215)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}}},gt={basic:{uniforms:lt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.fog]),vertexShader:Oe.meshbasic_vert,fragmentShader:Oe.meshbasic_frag},lambert:{uniforms:lt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new Je(0)}}]),vertexShader:Oe.meshlambert_vert,fragmentShader:Oe.meshlambert_frag},phong:{uniforms:lt([ue.common,ue.specularmap,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,ue.lights,{emissive:{value:new Je(0)},specular:{value:new Je(1118481)},shininess:{value:30}}]),vertexShader:Oe.meshphong_vert,fragmentShader:Oe.meshphong_frag},standard:{uniforms:lt([ue.common,ue.envmap,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.roughnessmap,ue.metalnessmap,ue.fog,ue.lights,{emissive:{value:new Je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag},toon:{uniforms:lt([ue.common,ue.aomap,ue.lightmap,ue.emissivemap,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.gradientmap,ue.fog,ue.lights,{emissive:{value:new Je(0)}}]),vertexShader:Oe.meshtoon_vert,fragmentShader:Oe.meshtoon_frag},matcap:{uniforms:lt([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,ue.fog,{matcap:{value:null}}]),vertexShader:Oe.meshmatcap_vert,fragmentShader:Oe.meshmatcap_frag},points:{uniforms:lt([ue.points,ue.fog]),vertexShader:Oe.points_vert,fragmentShader:Oe.points_frag},dashed:{uniforms:lt([ue.common,ue.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Oe.linedashed_vert,fragmentShader:Oe.linedashed_frag},depth:{uniforms:lt([ue.common,ue.displacementmap]),vertexShader:Oe.depth_vert,fragmentShader:Oe.depth_frag},normal:{uniforms:lt([ue.common,ue.bumpmap,ue.normalmap,ue.displacementmap,{opacity:{value:1}}]),vertexShader:Oe.meshnormal_vert,fragmentShader:Oe.meshnormal_frag},sprite:{uniforms:lt([ue.sprite,ue.fog]),vertexShader:Oe.sprite_vert,fragmentShader:Oe.sprite_frag},background:{uniforms:{uvTransform:{value:new ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Oe.background_vert,fragmentShader:Oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ke}},vertexShader:Oe.backgroundCube_vert,fragmentShader:Oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Oe.cube_vert,fragmentShader:Oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Oe.equirect_vert,fragmentShader:Oe.equirect_frag},distanceRGBA:{uniforms:lt([ue.common,ue.displacementmap,{referencePosition:{value:new Ge},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Oe.distanceRGBA_vert,fragmentShader:Oe.distanceRGBA_frag},shadow:{uniforms:lt([ue.lights,ue.fog,{color:{value:new Je(0)},opacity:{value:1}}]),vertexShader:Oe.shadow_vert,fragmentShader:Oe.shadow_frag}};gt.physical={uniforms:lt([gt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ke},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ke},sheen:{value:0},sheenColor:{value:new Je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ke},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ke},attenuationDistance:{value:0},attenuationColor:{value:new Je(0)},specularColor:{value:new Je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ke},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ke}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag};const an={r:0,b:0,g:0},bt=new Rr,jc=new qt;function el(e,n,t,i,f,s,h){const o=new Je(0);let T=s===!0?0:1,A,w,M=null,S=0,P=null;function y(x){let E=x.isScene===!0?x.background:null;return E&&E.isTexture&&(E=(x.backgroundBlurriness>0?t:n).get(E)),E}function D(x){let E=!1;const H=y(x);H===null?a(o,T):H&&H.isColor&&(a(H,1),E=!0);const U=e.xr.getEnvironmentBlendMode();U==="additive"?i.buffers.color.setClear(0,0,0,1,h):U==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,h),(e.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function l(x,E){const H=y(E);H&&(H.isCubeTexture||H.mapping===gn)?(w===void 0&&(w=new St(new mn(1,1,1),new yt({name:"BackgroundCubeMaterial",uniforms:Ni(gt.backgroundCube.uniforms),vertexShader:gt.backgroundCube.vertexShader,fragmentShader:gt.backgroundCube.fragmentShader,side:_t,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),w.geometry.deleteAttribute("normal"),w.geometry.deleteAttribute("uv"),w.onBeforeRender=function(U,G,V){this.matrixWorld.copyPosition(V.matrixWorld)},Object.defineProperty(w.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),f.update(w)),bt.copy(E.backgroundRotation),bt.x*=-1,bt.y*=-1,bt.z*=-1,H.isCubeTexture&&H.isRenderTargetTexture===!1&&(bt.y*=-1,bt.z*=-1),w.material.uniforms.envMap.value=H,w.material.uniforms.flipEnvMap.value=H.isCubeTexture&&H.isRenderTargetTexture===!1?-1:1,w.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,w.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,w.material.uniforms.backgroundRotation.value.setFromMatrix4(jc.makeRotationFromEuler(bt)),w.material.toneMapped=it.getTransfer(H.colorSpace)!==$e,(M!==H||S!==H.version||P!==e.toneMapping)&&(w.material.needsUpdate=!0,M=H,S=H.version,P=e.toneMapping),w.layers.enableAll(),x.unshift(w,w.geometry,w.material,0,0,null)):H&&H.isTexture&&(A===void 0&&(A=new St(new qn(2,2),new yt({name:"BackgroundMaterial",uniforms:Ni(gt.background.uniforms),vertexShader:gt.background.vertexShader,fragmentShader:gt.background.fragmentShader,side:Zt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),A.geometry.deleteAttribute("normal"),Object.defineProperty(A.material,"map",{get:function(){return this.uniforms.t2D.value}}),f.update(A)),A.material.uniforms.t2D.value=H,A.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,A.material.toneMapped=it.getTransfer(H.colorSpace)!==$e,H.matrixAutoUpdate===!0&&H.updateMatrix(),A.material.uniforms.uvTransform.value.copy(H.matrix),(M!==H||S!==H.version||P!==e.toneMapping)&&(A.material.needsUpdate=!0,M=H,S=H.version,P=e.toneMapping),A.layers.enableAll(),x.unshift(A,A.geometry,A.material,0,0,null))}function a(x,E){x.getRGB(an,Ar(e)),i.buffers.color.setClear(an.r,an.g,an.b,E,h)}function I(){w!==void 0&&(w.geometry.dispose(),w.material.dispose(),w=void 0),A!==void 0&&(A.geometry.dispose(),A.material.dispose(),A=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,E=1){o.set(x),T=E,a(o,T)},getClearAlpha:function(){return T},setClearAlpha:function(x){T=x,a(o,T)},render:D,addToRenderList:l,dispose:I}}function tl(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},f=S(null);let s=f,h=!1;function o(u,m,L,K,q){let ee=!1;const $=M(K,L,m);s!==$&&(s=$,A(s.object)),ee=P(u,K,L,q),ee&&y(u,K,L,q),q!==null&&n.update(q,e.ELEMENT_ARRAY_BUFFER),(ee||h)&&(h=!1,E(u,m,L,K),q!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(q).buffer))}function T(){return e.createVertexArray()}function A(u){return e.bindVertexArray(u)}function w(u){return e.deleteVertexArray(u)}function M(u,m,L){const K=L.wireframe===!0;let q=i[u.id];q===void 0&&(q={},i[u.id]=q);let ee=q[m.id];ee===void 0&&(ee={},q[m.id]=ee);let $=ee[K];return $===void 0&&($=S(T()),ee[K]=$),$}function S(u){const m=[],L=[],K=[];for(let q=0;q<t;q++)m[q]=0,L[q]=0,K[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:m,enabledAttributes:L,attributeDivisors:K,object:u,attributes:{},index:null}}function P(u,m,L,K){const q=s.attributes,ee=m.attributes;let $=0;const ce=L.getAttributes();for(const z in ce)if(ce[z].location>=0){const Ce=q[z];let Ne=ee[z];if(Ne===void 0&&(z==="instanceMatrix"&&u.instanceMatrix&&(Ne=u.instanceMatrix),z==="instanceColor"&&u.instanceColor&&(Ne=u.instanceColor)),Ce===void 0||Ce.attribute!==Ne||Ne&&Ce.data!==Ne.data)return!0;$++}return s.attributesNum!==$||s.index!==K}function y(u,m,L,K){const q={},ee=m.attributes;let $=0;const ce=L.getAttributes();for(const z in ce)if(ce[z].location>=0){let Ce=ee[z];Ce===void 0&&(z==="instanceMatrix"&&u.instanceMatrix&&(Ce=u.instanceMatrix),z==="instanceColor"&&u.instanceColor&&(Ce=u.instanceColor));const Ne={};Ne.attribute=Ce,Ce&&Ce.data&&(Ne.data=Ce.data),q[z]=Ne,$++}s.attributes=q,s.attributesNum=$,s.index=K}function D(){const u=s.newAttributes;for(let m=0,L=u.length;m<L;m++)u[m]=0}function l(u){a(u,0)}function a(u,m){const L=s.newAttributes,K=s.enabledAttributes,q=s.attributeDivisors;L[u]=1,K[u]===0&&(e.enableVertexAttribArray(u),K[u]=1),q[u]!==m&&(e.vertexAttribDivisor(u,m),q[u]=m)}function I(){const u=s.newAttributes,m=s.enabledAttributes;for(let L=0,K=m.length;L<K;L++)m[L]!==u[L]&&(e.disableVertexAttribArray(L),m[L]=0)}function x(u,m,L,K,q,ee,$){$===!0?e.vertexAttribIPointer(u,m,L,q,ee):e.vertexAttribPointer(u,m,L,K,q,ee)}function E(u,m,L,K){D();const q=K.attributes,ee=L.getAttributes(),$=m.defaultAttributeValues;for(const ce in ee){const z=ee[ce];if(z.location>=0){let Ae=q[ce];if(Ae===void 0&&(ce==="instanceMatrix"&&u.instanceMatrix&&(Ae=u.instanceMatrix),ce==="instanceColor"&&u.instanceColor&&(Ae=u.instanceColor)),Ae!==void 0){const Ce=Ae.normalized,Ne=Ae.itemSize,He=n.get(Ae);if(He===void 0)continue;const je=He.buffer,Qe=He.type,We=He.bytesPerElement,Y=Qe===e.INT||Qe===e.UNSIGNED_INT||Ae.gpuType===Er;if(Ae.isInterleavedBufferAttribute){const j=Ae.data,ge=j.stride,Le=Ae.offset;if(j.isInstancedInterleavedBuffer){for(let xe=0;xe<z.locationSize;xe++)a(z.location+xe,j.meshPerAttribute);u.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let xe=0;xe<z.locationSize;xe++)l(z.location+xe);e.bindBuffer(e.ARRAY_BUFFER,je);for(let xe=0;xe<z.locationSize;xe++)x(z.location+xe,Ne/z.locationSize,Qe,Ce,ge*We,(Le+Ne/z.locationSize*xe)*We,Y)}else{if(Ae.isInstancedBufferAttribute){for(let j=0;j<z.locationSize;j++)a(z.location+j,Ae.meshPerAttribute);u.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Ae.meshPerAttribute*Ae.count)}else for(let j=0;j<z.locationSize;j++)l(z.location+j);e.bindBuffer(e.ARRAY_BUFFER,je);for(let j=0;j<z.locationSize;j++)x(z.location+j,Ne/z.locationSize,Qe,Ce,Ne*We,Ne/z.locationSize*j*We,Y)}}else if($!==void 0){const Ce=$[ce];if(Ce!==void 0)switch(Ce.length){case 2:e.vertexAttrib2fv(z.location,Ce);break;case 3:e.vertexAttrib3fv(z.location,Ce);break;case 4:e.vertexAttrib4fv(z.location,Ce);break;default:e.vertexAttrib1fv(z.location,Ce)}}}}I()}function H(){V();for(const u in i){const m=i[u];for(const L in m){const K=m[L];for(const q in K)w(K[q].object),delete K[q];delete m[L]}delete i[u]}}function U(u){if(i[u.id]===void 0)return;const m=i[u.id];for(const L in m){const K=m[L];for(const q in K)w(K[q].object),delete K[q];delete m[L]}delete i[u.id]}function G(u){for(const m in i){const L=i[m];if(L[u.id]===void 0)continue;const K=L[u.id];for(const q in K)w(K[q].object),delete K[q];delete L[u.id]}}function V(){p(),h=!0,s!==f&&(s=f,A(s.object))}function p(){f.geometry=null,f.program=null,f.wireframe=!1}return{setup:o,reset:V,resetDefaultState:p,dispose:H,releaseStatesOfGeometry:U,releaseStatesOfProgram:G,initAttributes:D,enableAttribute:l,disableUnusedAttributes:I}}function nl(e,n,t){let i;function f(A){i=A}function s(A,w){e.drawArrays(i,A,w),t.update(w,i,1)}function h(A,w,M){M!==0&&(e.drawArraysInstanced(i,A,w,M),t.update(w,i,M))}function o(A,w,M){if(M===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,A,0,w,0,M);let P=0;for(let y=0;y<M;y++)P+=w[y];t.update(P,i,1)}function T(A,w,M,S){if(M===0)return;const P=n.get("WEBGL_multi_draw");if(P===null)for(let y=0;y<A.length;y++)h(A[y],w[y],S[y]);else{P.multiDrawArraysInstancedWEBGL(i,A,0,w,0,S,0,M);let y=0;for(let D=0;D<M;D++)y+=w[D]*S[D];t.update(y,i,1)}}this.setMode=f,this.render=s,this.renderInstances=h,this.renderMultiDraw=o,this.renderMultiDrawInstances=T}function il(e,n,t,i){let f;function s(){if(f!==void 0)return f;if(n.has("EXT_texture_filter_anisotropic")===!0){const G=n.get("EXT_texture_filter_anisotropic");f=e.getParameter(G.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else f=0;return f}function h(G){return!(G!==xt&&i.convert(G)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(G){const V=G===_n&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(G!==It&&i.convert(G)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&G!==Dt&&!V)}function T(G){if(G==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";G="mediump"}return G==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let A=t.precision!==void 0?t.precision:"highp";const w=T(A);w!==A&&(console.warn("THREE.WebGLRenderer:",A,"not supported, using",w,"instead."),A=w);const M=t.logarithmicDepthBuffer===!0,S=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),P=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),y=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),D=e.getParameter(e.MAX_TEXTURE_SIZE),l=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),a=e.getParameter(e.MAX_VERTEX_ATTRIBS),I=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),x=e.getParameter(e.MAX_VARYING_VECTORS),E=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),H=y>0,U=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:T,textureFormatReadable:h,textureTypeReadable:o,precision:A,logarithmicDepthBuffer:M,reversedDepthBuffer:S,maxTextures:P,maxVertexTextures:y,maxTextureSize:D,maxCubemapSize:l,maxAttributes:a,maxVertexUniforms:I,maxVaryings:x,maxFragmentUniforms:E,vertexTextures:H,maxSamples:U}}function rl(e){const n=this;let t=null,i=0,f=!1,s=!1;const h=new Sa,o=new ke,T={value:null,needsUpdate:!1};this.uniform=T,this.numPlanes=0,this.numIntersection=0,this.init=function(M,S){const P=M.length!==0||S||i!==0||f;return f=S,i=M.length,P},this.beginShadows=function(){s=!0,w(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(M,S){t=w(M,S,0)},this.setState=function(M,S,P){const y=M.clippingPlanes,D=M.clipIntersection,l=M.clipShadows,a=e.get(M);if(!f||y===null||y.length===0||s&&!l)s?w(null):A();else{const I=s?0:i,x=I*4;let E=a.clippingState||null;T.value=E,E=w(y,S,x,P);for(let H=0;H!==x;++H)E[H]=t[H];a.clippingState=E,this.numIntersection=D?this.numPlanes:0,this.numPlanes+=I}};function A(){T.value!==t&&(T.value=t,T.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function w(M,S,P,y){const D=M!==null?M.length:0;let l=null;if(D!==0){if(l=T.value,y!==!0||l===null){const a=P+D*4,I=S.matrixWorldInverse;o.getNormalMatrix(I),(l===null||l.length<a)&&(l=new Float32Array(a));for(let x=0,E=P;x!==D;++x,E+=4)h.copy(M[x]).applyMatrix4(I,o),h.normal.toArray(l,E),l[E+3]=h.constant}T.value=l,T.needsUpdate=!0}return n.numPlanes=D,n.numIntersection=0,l}}function al(e){let n=new WeakMap;function t(h,o){return o===zn?h.mapping=Jt:o===Wn&&(h.mapping=Vt),h}function i(h){if(h&&h.isTexture){const o=h.mapping;if(o===zn||o===Wn)if(n.has(h)){const T=n.get(h).texture;return t(T,h.mapping)}else{const T=h.image;if(T&&T.height>0){const A=new Na(T.height);return A.fromEquirectangularTexture(e,h),n.set(h,A),h.addEventListener("dispose",f),t(A.texture,h.mapping)}else return null}}return h}function f(h){const o=h.target;o.removeEventListener("dispose",f);const T=n.get(o);T!==void 0&&(n.delete(o),T.dispose())}function s(){n=new WeakMap}return{get:i,dispose:s}}const Gt=4,ki=[.125,.215,.35,.446,.526,.582],Ut=20,Ln=new br,zi=new Je;let Un=null,Dn=0,wn=0,In=!1;const Lt=(1+Math.sqrt(5))/2,Ot=1/Lt,Wi=[new Ge(-Lt,Ot,0),new Ge(Lt,Ot,0),new Ge(-Ot,0,Lt),new Ge(Ot,0,Lt),new Ge(0,Lt,-Ot),new Ge(0,Lt,Ot),new Ge(-1,1,-1),new Ge(1,1,-1),new Ge(-1,1,1),new Ge(1,1,1)],ol=new Ge;class Xi{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(n,t=0,i=.1,f=100,s={}){const{size:h=256,position:o=ol}=s;Un=this._renderer.getRenderTarget(),Dn=this._renderer.getActiveCubeFace(),wn=this._renderer.getActiveMipmapLevel(),In=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(h);const T=this._allocateTargets();return T.depthBuffer=!0,this._sceneToCubeUV(n,i,f,T,o),t>0&&this._blur(T,0,0,t),this._applyPMREM(T),this._cleanup(T),T}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qi(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ki(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodPlanes.length;n++)this._lodPlanes[n].dispose()}_cleanup(n){this._renderer.setRenderTarget(Un,Dn,wn),this._renderer.xr.enabled=In,n.scissorTest=!1,on(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===Jt||n.mapping===Vt?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),Un=this._renderer.getRenderTarget(),Dn=this._renderer.getActiveCubeFace(),wn=this._renderer.getActiveMipmapLevel(),In=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Bt,minFilter:Bt,generateMipmaps:!1,type:_n,format:xt,colorSpace:vn,depthBuffer:!1},f=Yi(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Yi(n,t,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=sl(s)),this._blurMaterial=cl(s,n,t)}return f}_compileMaterial(n){const t=new St(this._lodPlanes[0],n);this._renderer.compile(t,Ln)}_sceneToCubeUV(n,t,i,f,s){const T=new cn(90,1,t,i),A=[1,-1,1,1,1,1],w=[1,1,1,-1,-1,-1],M=this._renderer,S=M.autoClear,P=M.toneMapping;M.getClearColor(zi),M.toneMapping=At,M.autoClear=!1,M.state.buffers.depth.getReversed()&&(M.setRenderTarget(f),M.clearDepth(),M.setRenderTarget(null));const D=new Ga({name:"PMREM.Background",side:_t,depthWrite:!1,depthTest:!1}),l=new St(new mn,D);let a=!1;const I=n.background;I?I.isColor&&(D.color.copy(I),n.background=null,a=!0):(D.color.copy(zi),a=!0);for(let x=0;x<6;x++){const E=x%3;E===0?(T.up.set(0,A[x],0),T.position.set(s.x,s.y,s.z),T.lookAt(s.x+w[x],s.y,s.z)):E===1?(T.up.set(0,0,A[x]),T.position.set(s.x,s.y,s.z),T.lookAt(s.x,s.y+w[x],s.z)):(T.up.set(0,A[x],0),T.position.set(s.x,s.y,s.z),T.lookAt(s.x,s.y,s.z+w[x]));const H=this._cubeSize;on(f,E*H,x>2?H:0,H,H),M.setRenderTarget(f),a&&M.render(l,T),M.render(n,T)}l.geometry.dispose(),l.material.dispose(),M.toneMapping=P,M.autoClear=S,n.background=I}_textureToCubeUV(n,t){const i=this._renderer,f=n.mapping===Jt||n.mapping===Vt;f?(this._cubemapMaterial===null&&(this._cubemapMaterial=qi()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ki());const s=f?this._cubemapMaterial:this._equirectMaterial,h=new St(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=n;const T=this._cubeSize;on(t,0,0,3*T,2*T),i.setRenderTarget(t),i.render(h,Ln)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const f=this._lodPlanes.length;for(let s=1;s<f;s++){const h=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Wi[(f-s-1)%Wi.length];this._blur(n,s-1,s,h,o)}t.autoClear=i}_blur(n,t,i,f,s){const h=this._pingPongRenderTarget;this._halfBlur(n,h,t,i,f,"latitudinal",s),this._halfBlur(h,n,i,i,f,"longitudinal",s)}_halfBlur(n,t,i,f,s,h,o){const T=this._renderer,A=this._blurMaterial;h!=="latitudinal"&&h!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const w=3,M=new St(this._lodPlanes[f],A),S=A.uniforms,P=this._sizeLods[i]-1,y=isFinite(s)?Math.PI/(2*P):2*Math.PI/(2*Ut-1),D=s/y,l=isFinite(s)?1+Math.floor(w*D):Ut;l>Ut&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${l} samples when the maximum is set to ${Ut}`);const a=[];let I=0;for(let G=0;G<Ut;++G){const V=G/D,p=Math.exp(-V*V/2);a.push(p),G===0?I+=p:G<l&&(I+=2*p)}for(let G=0;G<a.length;G++)a[G]=a[G]/I;S.envMap.value=n.texture,S.samples.value=l,S.weights.value=a,S.latitudinal.value=h==="latitudinal",o&&(S.poleAxis.value=o);const{_lodMax:x}=this;S.dTheta.value=y,S.mipInt.value=x-i;const E=this._sizeLods[f],H=3*E*(f>x-Gt?f-x+Gt:0),U=4*(this._cubeSize-E);on(t,H,U,3*E,2*E),T.setRenderTarget(t),T.render(M,Ln)}}function sl(e){const n=[],t=[],i=[];let f=e;const s=e-Gt+1+ki.length;for(let h=0;h<s;h++){const o=Math.pow(2,f);t.push(o);let T=1/o;h>e-Gt?T=ki[h-e+Gt-1]:h===0&&(T=0),i.push(T);const A=1/(o-2),w=-A,M=1+A,S=[w,w,M,w,M,M,w,w,M,M,w,M],P=6,y=6,D=3,l=2,a=1,I=new Float32Array(D*y*P),x=new Float32Array(l*y*P),E=new Float32Array(a*y*P);for(let U=0;U<P;U++){const G=U%3*2/3-1,V=U>2?0:-1,p=[G,V,0,G+2/3,V,0,G+2/3,V+1,0,G,V,0,G+2/3,V+1,0,G,V+1,0];I.set(p,D*y*U),x.set(S,l*y*U);const u=[U,U,U,U,U,U];E.set(u,a*y*U)}const H=new Kn;H.setAttribute("position",new ln(I,D)),H.setAttribute("uv",new ln(x,l)),H.setAttribute("faceIndex",new ln(E,a)),n.push(H),f>Gt&&f--}return{lodPlanes:n,sizeLods:t,sigmas:i}}function Yi(e,n,t){const i=new Ht(e,n,t);return i.texture.mapping=gn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function on(e,n,t,i,f){e.viewport.set(n,t,i,f),e.scissor.set(n,t,i,f)}function cl(e,n,t){const i=new Float32Array(Ut),f=new Ge(0,1,0);return new yt({name:"SphericalGaussianBlur",defines:{n:Ut,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:f}},vertexShader:Zn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function Ki(){return new yt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Zn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function qi(){return new yt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Zn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:wt,depthTest:!1,depthWrite:!1})}function Zn(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ll(e){let n=new WeakMap,t=null;function i(o){if(o&&o.isTexture){const T=o.mapping,A=T===zn||T===Wn,w=T===Jt||T===Vt;if(A||w){let M=n.get(o);const S=M!==void 0?M.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==S)return t===null&&(t=new Xi(e)),M=A?t.fromEquirectangular(o,M):t.fromCubemap(o,M),M.texture.pmremVersion=o.pmremVersion,n.set(o,M),M.texture;if(M!==void 0)return M.texture;{const P=o.image;return A&&P&&P.height>0||w&&P&&f(P)?(t===null&&(t=new Xi(e)),M=A?t.fromEquirectangular(o):t.fromCubemap(o),M.texture.pmremVersion=o.pmremVersion,n.set(o,M),o.addEventListener("dispose",s),M.texture):null}}}return o}function f(o){let T=0;const A=6;for(let w=0;w<A;w++)o[w]!==void 0&&T++;return T===A}function s(o){const T=o.target;T.removeEventListener("dispose",s);const A=n.get(T);A!==void 0&&(n.delete(T),A.dispose())}function h(){n=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:h}}function fl(e){const n={};function t(i){if(n[i]!==void 0)return n[i];let f;switch(i){case"WEBGL_depth_texture":f=e.getExtension("WEBGL_depth_texture")||e.getExtension("MOZ_WEBGL_depth_texture")||e.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":f=e.getExtension("EXT_texture_filter_anisotropic")||e.getExtension("MOZ_EXT_texture_filter_anisotropic")||e.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":f=e.getExtension("WEBGL_compressed_texture_s3tc")||e.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":f=e.getExtension("WEBGL_compressed_texture_pvrtc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:f=e.getExtension(i)}return n[i]=f,f}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const f=t(i);return f===null&&Nn("THREE.WebGLRenderer: "+i+" extension not supported."),f}}}function dl(e,n,t,i){const f={},s=new WeakMap;function h(M){const S=M.target;S.index!==null&&n.remove(S.index);for(const y in S.attributes)n.remove(S.attributes[y]);S.removeEventListener("dispose",h),delete f[S.id];const P=s.get(S);P&&(n.remove(P),s.delete(S)),i.releaseStatesOfGeometry(S),S.isInstancedBufferGeometry===!0&&delete S._maxInstanceCount,t.memory.geometries--}function o(M,S){return f[S.id]===!0||(S.addEventListener("dispose",h),f[S.id]=!0,t.memory.geometries++),S}function T(M){const S=M.attributes;for(const P in S)n.update(S[P],e.ARRAY_BUFFER)}function A(M){const S=[],P=M.index,y=M.attributes.position;let D=0;if(P!==null){const I=P.array;D=P.version;for(let x=0,E=I.length;x<E;x+=3){const H=I[x+0],U=I[x+1],G=I[x+2];S.push(H,U,U,G,G,H)}}else if(y!==void 0){const I=y.array;D=y.version;for(let x=0,E=I.length/3-1;x<E;x+=3){const H=x+0,U=x+1,G=x+2;S.push(H,U,U,G,G,H)}}else return;const l=new(ka(S)?Ha:Va)(S,1);l.version=D;const a=s.get(M);a&&n.remove(a),s.set(M,l)}function w(M){const S=s.get(M);if(S){const P=M.index;P!==null&&S.version<P.version&&A(M)}else A(M);return s.get(M)}return{get:o,update:T,getWireframeAttribute:w}}function ul(e,n,t){let i;function f(S){i=S}let s,h;function o(S){s=S.type,h=S.bytesPerElement}function T(S,P){e.drawElements(i,P,s,S*h),t.update(P,i,1)}function A(S,P,y){y!==0&&(e.drawElementsInstanced(i,P,s,S*h,y),t.update(P,i,y))}function w(S,P,y){if(y===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,P,0,s,S,0,y);let l=0;for(let a=0;a<y;a++)l+=P[a];t.update(l,i,1)}function M(S,P,y,D){if(y===0)return;const l=n.get("WEBGL_multi_draw");if(l===null)for(let a=0;a<S.length;a++)A(S[a]/h,P[a],D[a]);else{l.multiDrawElementsInstancedWEBGL(i,P,0,s,S,0,D,0,y);let a=0;for(let I=0;I<y;I++)a+=P[I]*D[I];t.update(a,i,1)}}this.setMode=f,this.setIndex=o,this.render=T,this.renderInstances=A,this.renderMultiDraw=w,this.renderMultiDrawInstances=M}function pl(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,h,o){switch(t.calls++,h){case e.TRIANGLES:t.triangles+=o*(s/3);break;case e.LINES:t.lines+=o*(s/2);break;case e.LINE_STRIP:t.lines+=o*(s-1);break;case e.LINE_LOOP:t.lines+=o*s;break;case e.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",h);break}}function f(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:f,update:i}}function hl(e,n,t){const i=new WeakMap,f=new ft;function s(h,o,T){const A=h.morphTargetInfluences,w=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,M=w!==void 0?w.length:0;let S=i.get(o);if(S===void 0||S.count!==M){let p=function(){G.dispose(),i.delete(o),o.removeEventListener("dispose",p)};S!==void 0&&S.texture.dispose();const P=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,D=o.morphAttributes.color!==void 0,l=o.morphAttributes.position||[],a=o.morphAttributes.normal||[],I=o.morphAttributes.color||[];let x=0;P===!0&&(x=1),y===!0&&(x=2),D===!0&&(x=3);let E=o.attributes.position.count*x,H=1;E>n.maxTextureSize&&(H=Math.ceil(E/n.maxTextureSize),E=n.maxTextureSize);const U=new Float32Array(E*H*4*M),G=new xr(U,E,H,M);G.type=Dt,G.needsUpdate=!0;const V=x*4;for(let u=0;u<M;u++){const m=l[u],L=a[u],K=I[u],q=E*H*4*u;for(let ee=0;ee<m.count;ee++){const $=ee*V;P===!0&&(f.fromBufferAttribute(m,ee),U[q+$+0]=f.x,U[q+$+1]=f.y,U[q+$+2]=f.z,U[q+$+3]=0),y===!0&&(f.fromBufferAttribute(L,ee),U[q+$+4]=f.x,U[q+$+5]=f.y,U[q+$+6]=f.z,U[q+$+7]=0),D===!0&&(f.fromBufferAttribute(K,ee),U[q+$+8]=f.x,U[q+$+9]=f.y,U[q+$+10]=f.z,U[q+$+11]=K.itemSize===4?f.w:1)}}S={count:M,texture:G,size:new dt(E,H)},i.set(o,S),o.addEventListener("dispose",p)}if(h.isInstancedMesh===!0&&h.morphTexture!==null)T.getUniforms().setValue(e,"morphTexture",h.morphTexture,t);else{let P=0;for(let D=0;D<A.length;D++)P+=A[D];const y=o.morphTargetsRelative?1:1-P;T.getUniforms().setValue(e,"morphTargetBaseInfluence",y),T.getUniforms().setValue(e,"morphTargetInfluences",A)}T.getUniforms().setValue(e,"morphTargetsTexture",S.texture,t),T.getUniforms().setValue(e,"morphTargetsTextureSize",S.size)}return{update:s}}function ml(e,n,t,i){let f=new WeakMap;function s(T){const A=i.render.frame,w=T.geometry,M=n.get(T,w);if(f.get(M)!==A&&(n.update(M),f.set(M,A)),T.isInstancedMesh&&(T.hasEventListener("dispose",o)===!1&&T.addEventListener("dispose",o),f.get(T)!==A&&(t.update(T.instanceMatrix,e.ARRAY_BUFFER),T.instanceColor!==null&&t.update(T.instanceColor,e.ARRAY_BUFFER),f.set(T,A))),T.isSkinnedMesh){const S=T.skeleton;f.get(S)!==A&&(S.update(),f.set(S,A))}return M}function h(){f=new WeakMap}function o(T){const A=T.target;A.removeEventListener("dispose",o),t.remove(A.instanceMatrix),A.instanceColor!==null&&t.remove(A.instanceColor)}return{update:s,dispose:h}}const Lr=new eo,Zi=new pr(1,1),Ur=new xr,Dr=new ja,wr=new Ja,$i=[],Qi=[],Ji=new Float32Array(16),ji=new Float32Array(9),er=new Float32Array(4);function kt(e,n,t){const i=e[0];if(i<=0||i>0)return e;const f=n*t;let s=$i[f];if(s===void 0&&(s=new Float32Array(f),$i[f]=s),n!==0){i.toArray(s,0);for(let h=1,o=0;h!==n;++h)o+=t,e[h].toArray(s,o)}return s}function at(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function ot(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function En(e,n){let t=Qi[n];t===void 0&&(t=new Int32Array(n),Qi[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function _l(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function vl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2fv(this.addr,n),ot(t,n)}}function gl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(at(t,n))return;e.uniform3fv(this.addr,n),ot(t,n)}}function El(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4fv(this.addr,n),ot(t,n)}}function Sl(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;er.set(i),e.uniformMatrix2fv(this.addr,!1,er),ot(t,i)}}function Ml(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;ji.set(i),e.uniformMatrix3fv(this.addr,!1,ji),ot(t,i)}}function Tl(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(at(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),ot(t,n)}else{if(at(t,i))return;Ji.set(i),e.uniformMatrix4fv(this.addr,!1,Ji),ot(t,i)}}function xl(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function Al(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2iv(this.addr,n),ot(t,n)}}function Rl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(at(t,n))return;e.uniform3iv(this.addr,n),ot(t,n)}}function Cl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4iv(this.addr,n),ot(t,n)}}function bl(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function Pl(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(at(t,n))return;e.uniform2uiv(this.addr,n),ot(t,n)}}function Ll(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(at(t,n))return;e.uniform3uiv(this.addr,n),ot(t,n)}}function Ul(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(at(t,n))return;e.uniform4uiv(this.addr,n),ot(t,n)}}function Dl(e,n,t){const i=this.cache,f=t.allocateTextureUnit();i[0]!==f&&(e.uniform1i(this.addr,f),i[0]=f);let s;this.type===e.SAMPLER_2D_SHADOW?(Zi.compareFunction=hr,s=Zi):s=Lr,t.setTexture2D(n||s,f)}function wl(e,n,t){const i=this.cache,f=t.allocateTextureUnit();i[0]!==f&&(e.uniform1i(this.addr,f),i[0]=f),t.setTexture3D(n||Dr,f)}function Il(e,n,t){const i=this.cache,f=t.allocateTextureUnit();i[0]!==f&&(e.uniform1i(this.addr,f),i[0]=f),t.setTextureCube(n||wr,f)}function yl(e,n,t){const i=this.cache,f=t.allocateTextureUnit();i[0]!==f&&(e.uniform1i(this.addr,f),i[0]=f),t.setTexture2DArray(n||Ur,f)}function Nl(e){switch(e){case 5126:return _l;case 35664:return vl;case 35665:return gl;case 35666:return El;case 35674:return Sl;case 35675:return Ml;case 35676:return Tl;case 5124:case 35670:return xl;case 35667:case 35671:return Al;case 35668:case 35672:return Rl;case 35669:case 35673:return Cl;case 5125:return bl;case 36294:return Pl;case 36295:return Ll;case 36296:return Ul;case 35678:case 36198:case 36298:case 36306:case 35682:return Dl;case 35679:case 36299:case 36307:return wl;case 35680:case 36300:case 36308:case 36293:return Il;case 36289:case 36303:case 36311:case 36292:return yl}}function Ol(e,n){e.uniform1fv(this.addr,n)}function Fl(e,n){const t=kt(n,this.size,2);e.uniform2fv(this.addr,t)}function Bl(e,n){const t=kt(n,this.size,3);e.uniform3fv(this.addr,t)}function Gl(e,n){const t=kt(n,this.size,4);e.uniform4fv(this.addr,t)}function Hl(e,n){const t=kt(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function Vl(e,n){const t=kt(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function kl(e,n){const t=kt(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function zl(e,n){e.uniform1iv(this.addr,n)}function Wl(e,n){e.uniform2iv(this.addr,n)}function Xl(e,n){e.uniform3iv(this.addr,n)}function Yl(e,n){e.uniform4iv(this.addr,n)}function Kl(e,n){e.uniform1uiv(this.addr,n)}function ql(e,n){e.uniform2uiv(this.addr,n)}function Zl(e,n){e.uniform3uiv(this.addr,n)}function $l(e,n){e.uniform4uiv(this.addr,n)}function Ql(e,n,t){const i=this.cache,f=n.length,s=En(t,f);at(i,s)||(e.uniform1iv(this.addr,s),ot(i,s));for(let h=0;h!==f;++h)t.setTexture2D(n[h]||Lr,s[h])}function Jl(e,n,t){const i=this.cache,f=n.length,s=En(t,f);at(i,s)||(e.uniform1iv(this.addr,s),ot(i,s));for(let h=0;h!==f;++h)t.setTexture3D(n[h]||Dr,s[h])}function jl(e,n,t){const i=this.cache,f=n.length,s=En(t,f);at(i,s)||(e.uniform1iv(this.addr,s),ot(i,s));for(let h=0;h!==f;++h)t.setTextureCube(n[h]||wr,s[h])}function ef(e,n,t){const i=this.cache,f=n.length,s=En(t,f);at(i,s)||(e.uniform1iv(this.addr,s),ot(i,s));for(let h=0;h!==f;++h)t.setTexture2DArray(n[h]||Ur,s[h])}function tf(e){switch(e){case 5126:return Ol;case 35664:return Fl;case 35665:return Bl;case 35666:return Gl;case 35674:return Hl;case 35675:return Vl;case 35676:return kl;case 5124:case 35670:return zl;case 35667:case 35671:return Wl;case 35668:case 35672:return Xl;case 35669:case 35673:return Yl;case 5125:return Kl;case 36294:return ql;case 36295:return Zl;case 36296:return $l;case 35678:case 36198:case 36298:case 36306:case 35682:return Ql;case 35679:case 36299:case 36307:return Jl;case 35680:case 36300:case 36308:case 36293:return jl;case 36289:case 36303:case 36311:case 36292:return ef}}class nf{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Nl(t.type)}}class rf{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=tf(t.type)}}class af{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const f=this.seq;for(let s=0,h=f.length;s!==h;++s){const o=f[s];o.setValue(n,t[o.id],i)}}}const yn=/(\w+)(\])?(\[|\.)?/g;function tr(e,n){e.seq.push(n),e.map[n.id]=n}function of(e,n,t){const i=e.name,f=i.length;for(yn.lastIndex=0;;){const s=yn.exec(i),h=yn.lastIndex;let o=s[1];const T=s[2]==="]",A=s[3];if(T&&(o=o|0),A===void 0||A==="["&&h+2===f){tr(t,A===void 0?new nf(o,e,n):new rf(o,e,n));break}else{let M=t.map[o];M===void 0&&(M=new af(o),tr(t,M)),t=M}}}class dn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let f=0;f<i;++f){const s=n.getActiveUniform(t,f),h=n.getUniformLocation(t,s.name);of(s,h,this)}}setValue(n,t,i,f){const s=this.map[t];s!==void 0&&s.setValue(n,i,f)}setOptional(n,t,i){const f=t[i];f!==void 0&&this.setValue(n,i,f)}static upload(n,t,i,f){for(let s=0,h=t.length;s!==h;++s){const o=t[s],T=i[o.id];T.needsUpdate!==!1&&o.setValue(n,T.value,f)}}static seqWithValue(n,t){const i=[];for(let f=0,s=n.length;f!==s;++f){const h=n[f];h.id in t&&i.push(h)}return i}}function nr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const sf=37297;let cf=0;function lf(e,n){const t=e.split(`
`),i=[],f=Math.max(n-6,0),s=Math.min(n+6,t.length);for(let h=f;h<s;h++){const o=h+1;i.push(`${o===n?">":" "} ${o}: ${t[h]}`)}return i.join(`
`)}const ir=new ke;function ff(e){it._getMatrix(ir,it.workingColorSpace,e);const n=`mat3( ${ir.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(e)){case Cr:return[n,"LinearTransferOETF"];case $e:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function rr(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),s=(e.getShaderInfoLog(n)||"").trim();if(i&&s==="")return"";const h=/ERROR: 0:(\d+)/.exec(s);if(h){const o=parseInt(h[1]);return t.toUpperCase()+`

`+s+`

`+lf(e.getShaderSource(n),o)}else return s}function df(e,n){const t=ff(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function uf(e,n){let t;switch(n){case Qa:t="Linear";break;case $a:t="Reinhard";break;case Za:t="Cineon";break;case qa:t="ACESFilmic";break;case Ka:t="AgX";break;case Ya:t="Neutral";break;case Xa:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",n),t="Linear"}return"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const sn=new Ge;function pf(){it.getLuminanceCoefficients(sn);const e=sn.x.toFixed(4),n=sn.y.toFixed(4),t=sn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hf(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Yt).join(`
`)}function mf(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function _f(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let f=0;f<i;f++){const s=e.getActiveAttrib(n,f),h=s.name;let o=1;s.type===e.FLOAT_MAT2&&(o=2),s.type===e.FLOAT_MAT3&&(o=3),s.type===e.FLOAT_MAT4&&(o=4),t[h]={type:s.type,location:e.getAttribLocation(n,h),locationSize:o}}return t}function Yt(e){return e!==""}function ar(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function or(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const vf=/^[ \t]*#include +<([\w\d./]+)>/gm;function Xn(e){return e.replace(vf,Ef)}const gf=new Map;function Ef(e,n){let t=Oe[n];if(t===void 0){const i=gf.get(n);if(i!==void 0)t=Oe[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("Can not resolve #include <"+n+">")}return Xn(t)}const Sf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sr(e){return e.replace(Sf,Mf)}function Mf(e,n,t,i){let f="";for(let s=parseInt(n);s<parseInt(t);s++)f+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return f}function cr(e){let n=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}function Tf(e){let n="SHADOWMAP_TYPE_BASIC";return e.shadowMapType===mr?n="SHADOWMAP_TYPE_PCF":e.shadowMapType===Wa?n="SHADOWMAP_TYPE_PCF_SOFT":e.shadowMapType===Tt&&(n="SHADOWMAP_TYPE_VSM"),n}function xf(e){let n="ENVMAP_TYPE_CUBE";if(e.envMap)switch(e.envMapMode){case Jt:case Vt:n="ENVMAP_TYPE_CUBE";break;case gn:n="ENVMAP_TYPE_CUBE_UV";break}return n}function Af(e){let n="ENVMAP_MODE_REFLECTION";if(e.envMap)switch(e.envMapMode){case Vt:n="ENVMAP_MODE_REFRACTION";break}return n}function Rf(e){let n="ENVMAP_BLENDING_NONE";if(e.envMap)switch(e.combine){case ro:n="ENVMAP_BLENDING_MULTIPLY";break;case io:n="ENVMAP_BLENDING_MIX";break;case no:n="ENVMAP_BLENDING_ADD";break}return n}function Cf(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function bf(e,n,t,i){const f=e.getContext(),s=t.defines;let h=t.vertexShader,o=t.fragmentShader;const T=Tf(t),A=xf(t),w=Af(t),M=Rf(t),S=Cf(t),P=hf(t),y=mf(s),D=f.createProgram();let l,a,I=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(l=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Yt).join(`
`),l.length>0&&(l+=`
`),a=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(Yt).join(`
`),a.length>0&&(a+=`
`)):(l=[cr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+w:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+T:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Yt).join(`
`),a=[cr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+A:"",t.envMap?"#define "+w:"",t.envMap?"#define "+M:"",S?"#define CUBEUV_TEXEL_WIDTH "+S.texelWidth:"",S?"#define CUBEUV_TEXEL_HEIGHT "+S.texelHeight:"",S?"#define CUBEUV_MAX_MIP "+S.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+T:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==At?"#define TONE_MAPPING":"",t.toneMapping!==At?Oe.tonemapping_pars_fragment:"",t.toneMapping!==At?uf("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Oe.colorspace_pars_fragment,df("linearToOutputTexel",t.outputColorSpace),pf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Yt).join(`
`)),h=Xn(h),h=ar(h,t),h=or(h,t),o=Xn(o),o=ar(o,t),o=or(o,t),h=sr(h),o=sr(o),t.isRawShaderMaterial!==!0&&(I=`#version 300 es
`,l=[P,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+l,a=["#define varying in",t.glslVersion===Fi?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Fi?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+a);const x=I+l+h,E=I+a+o,H=nr(f,f.VERTEX_SHADER,x),U=nr(f,f.FRAGMENT_SHADER,E);f.attachShader(D,H),f.attachShader(D,U),t.index0AttributeName!==void 0?f.bindAttribLocation(D,0,t.index0AttributeName):t.morphTargets===!0&&f.bindAttribLocation(D,0,"position"),f.linkProgram(D);function G(m){if(e.debug.checkShaderErrors){const L=f.getProgramInfoLog(D)||"",K=f.getShaderInfoLog(H)||"",q=f.getShaderInfoLog(U)||"",ee=L.trim(),$=K.trim(),ce=q.trim();let z=!0,Ae=!0;if(f.getProgramParameter(D,f.LINK_STATUS)===!1)if(z=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(f,D,H,U);else{const Ce=rr(f,H,"vertex"),Ne=rr(f,U,"fragment");console.error("THREE.WebGLProgram: Shader Error "+f.getError()+" - VALIDATE_STATUS "+f.getProgramParameter(D,f.VALIDATE_STATUS)+`

Material Name: `+m.name+`
Material Type: `+m.type+`

Program Info Log: `+ee+`
`+Ce+`
`+Ne)}else ee!==""?console.warn("THREE.WebGLProgram: Program Info Log:",ee):($===""||ce==="")&&(Ae=!1);Ae&&(m.diagnostics={runnable:z,programLog:ee,vertexShader:{log:$,prefix:l},fragmentShader:{log:ce,prefix:a}})}f.deleteShader(H),f.deleteShader(U),V=new dn(f,D),p=_f(f,D)}let V;this.getUniforms=function(){return V===void 0&&G(this),V};let p;this.getAttributes=function(){return p===void 0&&G(this),p};let u=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return u===!1&&(u=f.getProgramParameter(D,sf)),u},this.destroy=function(){i.releaseStatesOfProgram(this),f.deleteProgram(D),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=cf++,this.cacheKey=n,this.usedTimes=1,this.program=D,this.vertexShader=H,this.fragmentShader=U,this}let Pf=0;class Lf{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n){const t=n.vertexShader,i=n.fragmentShader,f=this._getShaderStage(t),s=this._getShaderStage(i),h=this._getShaderCacheForMaterial(n);return h.has(f)===!1&&(h.add(f),f.usedTimes++),h.has(s)===!1&&(h.add(s),s.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderID(n){return this._getShaderStage(n.vertexShader).id}getFragmentShaderID(n){return this._getShaderStage(n.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new Uf(n),t.set(n,i)),i}}class Uf{constructor(n){this.id=Pf++,this.code=n,this.usedTimes=0}}function Df(e,n,t,i,f,s,h){const o=new za,T=new Lf,A=new Set,w=[],M=f.logarithmicDepthBuffer,S=f.vertexTextures;let P=f.precision;const y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function D(p){return A.add(p),p===0?"uv":`uv${p}`}function l(p,u,m,L,K){const q=L.fog,ee=K.geometry,$=p.isMeshStandardMaterial?L.environment:null,ce=(p.isMeshStandardMaterial?t:n).get(p.envMap||$),z=ce&&ce.mapping===gn?ce.image.height:null,Ae=y[p.type];p.precision!==null&&(P=f.getMaxPrecision(p.precision),P!==p.precision&&console.warn("THREE.WebGLProgram.getParameters:",p.precision,"not supported, using",P,"instead."));const Ce=ee.morphAttributes.position||ee.morphAttributes.normal||ee.morphAttributes.color,Ne=Ce!==void 0?Ce.length:0;let He=0;ee.morphAttributes.position!==void 0&&(He=1),ee.morphAttributes.normal!==void 0&&(He=2),ee.morphAttributes.color!==void 0&&(He=3);let je,Qe,We,Y;if(Ae){const ze=gt[Ae];je=ze.vertexShader,Qe=ze.fragmentShader}else je=p.vertexShader,Qe=p.fragmentShader,T.update(p),We=T.getVertexShaderID(p),Y=T.getFragmentShaderID(p);const j=e.getRenderTarget(),ge=e.state.buffers.depth.getReversed(),Le=K.isInstancedMesh===!0,xe=K.isBatchedMesh===!0,Fe=!!p.map,rt=!!p.matcap,_=!!ce,Ye=!!p.aoMap,ye=!!p.lightMap,Ue=!!p.bumpMap,Se=!!p.normalMap,X=!!p.displacementMap,C=!!p.emissiveMap,k=!!p.metalnessMap,pe=!!p.roughnessMap,le=p.anisotropy>0,d=p.clearcoat>0,r=p.dispersion>0,v=p.iridescence>0,N=p.sheen>0,W=p.transmission>0,B=le&&!!p.anisotropyMap,fe=d&&!!p.clearcoatMap,ne=d&&!!p.clearcoatNormalMap,me=d&&!!p.clearcoatRoughnessMap,Me=v&&!!p.iridescenceMap,ae=v&&!!p.iridescenceThicknessMap,de=N&&!!p.sheenColorMap,Q=N&&!!p.sheenRoughnessMap,te=!!p.specularMap,J=!!p.specularColorMap,be=!!p.specularIntensityMap,g=W&&!!p.transmissionMap,ie=W&&!!p.thicknessMap,se=!!p.gradientMap,_e=!!p.alphaMap,re=p.alphaTest>0,Z=!!p.alphaHash,Ee=!!p.extensions;let we=At;p.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(we=e.toneMapping);const qe={shaderID:Ae,shaderType:p.type,shaderName:p.name,vertexShader:je,fragmentShader:Qe,defines:p.defines,customVertexShaderID:We,customFragmentShaderID:Y,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:P,batching:xe,batchingColor:xe&&K._colorsTexture!==null,instancing:Le,instancingColor:Le&&K.instanceColor!==null,instancingMorph:Le&&K.morphTexture!==null,supportsVertexTextures:S,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:vn,alphaToCoverage:!!p.alphaToCoverage,map:Fe,matcap:rt,envMap:_,envMapMode:_&&ce.mapping,envMapCubeUVHeight:z,aoMap:Ye,lightMap:ye,bumpMap:Ue,normalMap:Se,displacementMap:S&&X,emissiveMap:C,normalMapObjectSpace:Se&&p.normalMapType===Ba,normalMapTangentSpace:Se&&p.normalMapType===Fa,metalnessMap:k,roughnessMap:pe,anisotropy:le,anisotropyMap:B,clearcoat:d,clearcoatMap:fe,clearcoatNormalMap:ne,clearcoatRoughnessMap:me,dispersion:r,iridescence:v,iridescenceMap:Me,iridescenceThicknessMap:ae,sheen:N,sheenColorMap:de,sheenRoughnessMap:Q,specularMap:te,specularColorMap:J,specularIntensityMap:be,transmission:W,transmissionMap:g,thicknessMap:ie,gradientMap:se,opaque:p.transparent===!1&&p.blending===fn&&p.alphaToCoverage===!1,alphaMap:_e,alphaTest:re,alphaHash:Z,combine:p.combine,mapUv:Fe&&D(p.map.channel),aoMapUv:Ye&&D(p.aoMap.channel),lightMapUv:ye&&D(p.lightMap.channel),bumpMapUv:Ue&&D(p.bumpMap.channel),normalMapUv:Se&&D(p.normalMap.channel),displacementMapUv:X&&D(p.displacementMap.channel),emissiveMapUv:C&&D(p.emissiveMap.channel),metalnessMapUv:k&&D(p.metalnessMap.channel),roughnessMapUv:pe&&D(p.roughnessMap.channel),anisotropyMapUv:B&&D(p.anisotropyMap.channel),clearcoatMapUv:fe&&D(p.clearcoatMap.channel),clearcoatNormalMapUv:ne&&D(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:me&&D(p.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&D(p.iridescenceMap.channel),iridescenceThicknessMapUv:ae&&D(p.iridescenceThicknessMap.channel),sheenColorMapUv:de&&D(p.sheenColorMap.channel),sheenRoughnessMapUv:Q&&D(p.sheenRoughnessMap.channel),specularMapUv:te&&D(p.specularMap.channel),specularColorMapUv:J&&D(p.specularColorMap.channel),specularIntensityMapUv:be&&D(p.specularIntensityMap.channel),transmissionMapUv:g&&D(p.transmissionMap.channel),thicknessMapUv:ie&&D(p.thicknessMap.channel),alphaMapUv:_e&&D(p.alphaMap.channel),vertexTangents:!!ee.attributes.tangent&&(Se||le),vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!ee.attributes.color&&ee.attributes.color.itemSize===4,pointsUvs:K.isPoints===!0&&!!ee.attributes.uv&&(Fe||_e),fog:!!q,useFog:p.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:p.flatShading===!0&&p.wireframe===!1,sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:M,reversedDepthBuffer:ge,skinning:K.isSkinnedMesh===!0,morphTargets:ee.morphAttributes.position!==void 0,morphNormals:ee.morphAttributes.normal!==void 0,morphColors:ee.morphAttributes.color!==void 0,morphTargetsCount:Ne,morphTextureStride:He,numDirLights:u.directional.length,numPointLights:u.point.length,numSpotLights:u.spot.length,numSpotLightMaps:u.spotLightMap.length,numRectAreaLights:u.rectArea.length,numHemiLights:u.hemi.length,numDirLightShadows:u.directionalShadowMap.length,numPointLightShadows:u.pointShadowMap.length,numSpotLightShadows:u.spotShadowMap.length,numSpotLightShadowsWithMaps:u.numSpotLightShadowsWithMaps,numLightProbes:u.numLightProbes,numClippingPlanes:h.numPlanes,numClipIntersection:h.numIntersection,dithering:p.dithering,shadowMapEnabled:e.shadowMap.enabled&&m.length>0,shadowMapType:e.shadowMap.type,toneMapping:we,decodeVideoTexture:Fe&&p.map.isVideoTexture===!0&&it.getTransfer(p.map.colorSpace)===$e,decodeVideoTextureEmissive:C&&p.emissiveMap.isVideoTexture===!0&&it.getTransfer(p.emissiveMap.colorSpace)===$e,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===Et,flipSided:p.side===_t,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Ee&&p.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ee&&p.extensions.multiDraw===!0||xe)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return qe.vertexUv1s=A.has(1),qe.vertexUv2s=A.has(2),qe.vertexUv3s=A.has(3),A.clear(),qe}function a(p){const u=[];if(p.shaderID?u.push(p.shaderID):(u.push(p.customVertexShaderID),u.push(p.customFragmentShaderID)),p.defines!==void 0)for(const m in p.defines)u.push(m),u.push(p.defines[m]);return p.isRawShaderMaterial===!1&&(I(u,p),x(u,p),u.push(e.outputColorSpace)),u.push(p.customProgramCacheKey),u.join()}function I(p,u){p.push(u.precision),p.push(u.outputColorSpace),p.push(u.envMapMode),p.push(u.envMapCubeUVHeight),p.push(u.mapUv),p.push(u.alphaMapUv),p.push(u.lightMapUv),p.push(u.aoMapUv),p.push(u.bumpMapUv),p.push(u.normalMapUv),p.push(u.displacementMapUv),p.push(u.emissiveMapUv),p.push(u.metalnessMapUv),p.push(u.roughnessMapUv),p.push(u.anisotropyMapUv),p.push(u.clearcoatMapUv),p.push(u.clearcoatNormalMapUv),p.push(u.clearcoatRoughnessMapUv),p.push(u.iridescenceMapUv),p.push(u.iridescenceThicknessMapUv),p.push(u.sheenColorMapUv),p.push(u.sheenRoughnessMapUv),p.push(u.specularMapUv),p.push(u.specularColorMapUv),p.push(u.specularIntensityMapUv),p.push(u.transmissionMapUv),p.push(u.thicknessMapUv),p.push(u.combine),p.push(u.fogExp2),p.push(u.sizeAttenuation),p.push(u.morphTargetsCount),p.push(u.morphAttributeCount),p.push(u.numDirLights),p.push(u.numPointLights),p.push(u.numSpotLights),p.push(u.numSpotLightMaps),p.push(u.numHemiLights),p.push(u.numRectAreaLights),p.push(u.numDirLightShadows),p.push(u.numPointLightShadows),p.push(u.numSpotLightShadows),p.push(u.numSpotLightShadowsWithMaps),p.push(u.numLightProbes),p.push(u.shadowMapType),p.push(u.toneMapping),p.push(u.numClippingPlanes),p.push(u.numClipIntersection),p.push(u.depthPacking)}function x(p,u){o.disableAll(),u.supportsVertexTextures&&o.enable(0),u.instancing&&o.enable(1),u.instancingColor&&o.enable(2),u.instancingMorph&&o.enable(3),u.matcap&&o.enable(4),u.envMap&&o.enable(5),u.normalMapObjectSpace&&o.enable(6),u.normalMapTangentSpace&&o.enable(7),u.clearcoat&&o.enable(8),u.iridescence&&o.enable(9),u.alphaTest&&o.enable(10),u.vertexColors&&o.enable(11),u.vertexAlphas&&o.enable(12),u.vertexUv1s&&o.enable(13),u.vertexUv2s&&o.enable(14),u.vertexUv3s&&o.enable(15),u.vertexTangents&&o.enable(16),u.anisotropy&&o.enable(17),u.alphaHash&&o.enable(18),u.batching&&o.enable(19),u.dispersion&&o.enable(20),u.batchingColor&&o.enable(21),u.gradientMap&&o.enable(22),p.push(o.mask),o.disableAll(),u.fog&&o.enable(0),u.useFog&&o.enable(1),u.flatShading&&o.enable(2),u.logarithmicDepthBuffer&&o.enable(3),u.reversedDepthBuffer&&o.enable(4),u.skinning&&o.enable(5),u.morphTargets&&o.enable(6),u.morphNormals&&o.enable(7),u.morphColors&&o.enable(8),u.premultipliedAlpha&&o.enable(9),u.shadowMapEnabled&&o.enable(10),u.doubleSided&&o.enable(11),u.flipSided&&o.enable(12),u.useDepthPacking&&o.enable(13),u.dithering&&o.enable(14),u.transmission&&o.enable(15),u.sheen&&o.enable(16),u.opaque&&o.enable(17),u.pointsUvs&&o.enable(18),u.decodeVideoTexture&&o.enable(19),u.decodeVideoTextureEmissive&&o.enable(20),u.alphaToCoverage&&o.enable(21),p.push(o.mask)}function E(p){const u=y[p.type];let m;if(u){const L=gt[u];m=Oa.clone(L.uniforms)}else m=p.uniforms;return m}function H(p,u){let m;for(let L=0,K=w.length;L<K;L++){const q=w[L];if(q.cacheKey===u){m=q,++m.usedTimes;break}}return m===void 0&&(m=new bf(e,u,p,s),w.push(m)),m}function U(p){if(--p.usedTimes===0){const u=w.indexOf(p);w[u]=w[w.length-1],w.pop(),p.destroy()}}function G(p){T.remove(p)}function V(){T.dispose()}return{getParameters:l,getProgramCacheKey:a,getUniforms:E,acquireProgram:H,releaseProgram:U,releaseShaderCache:G,programs:w,dispose:V}}function wf(){let e=new WeakMap;function n(h){return e.has(h)}function t(h){let o=e.get(h);return o===void 0&&(o={},e.set(h,o)),o}function i(h){e.delete(h)}function f(h,o,T){e.get(h)[o]=T}function s(){e=new WeakMap}return{has:n,get:t,remove:i,update:f,dispose:s}}function If(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.z!==n.z?e.z-n.z:e.id-n.id}function lr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function fr(){const e=[];let n=0;const t=[],i=[],f=[];function s(){n=0,t.length=0,i.length=0,f.length=0}function h(M,S,P,y,D,l){let a=e[n];return a===void 0?(a={id:M.id,object:M,geometry:S,material:P,groupOrder:y,renderOrder:M.renderOrder,z:D,group:l},e[n]=a):(a.id=M.id,a.object=M,a.geometry=S,a.material=P,a.groupOrder=y,a.renderOrder=M.renderOrder,a.z=D,a.group=l),n++,a}function o(M,S,P,y,D,l){const a=h(M,S,P,y,D,l);P.transmission>0?i.push(a):P.transparent===!0?f.push(a):t.push(a)}function T(M,S,P,y,D,l){const a=h(M,S,P,y,D,l);P.transmission>0?i.unshift(a):P.transparent===!0?f.unshift(a):t.unshift(a)}function A(M,S){t.length>1&&t.sort(M||If),i.length>1&&i.sort(S||lr),f.length>1&&f.sort(S||lr)}function w(){for(let M=n,S=e.length;M<S;M++){const P=e[M];if(P.id===null)break;P.id=null,P.object=null,P.geometry=null,P.material=null,P.group=null}}return{opaque:t,transmissive:i,transparent:f,init:s,push:o,unshift:T,finish:w,sort:A}}function yf(){let e=new WeakMap;function n(i,f){const s=e.get(i);let h;return s===void 0?(h=new fr,e.set(i,[h])):f>=s.length?(h=new fr,s.push(h)):h=s[f],h}function t(){e=new WeakMap}return{get:n,dispose:t}}function Nf(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new Ge,color:new Je};break;case"SpotLight":t={position:new Ge,direction:new Ge,color:new Je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new Ge,color:new Je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new Ge,skyColor:new Je,groundColor:new Je};break;case"RectAreaLight":t={color:new Je,position:new Ge,halfWidth:new Ge,halfHeight:new Ge};break}return e[n.id]=t,t}}}function Of(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let Ff=0;function Bf(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function Gf(e){const n=new Nf,t=Of(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let A=0;A<9;A++)i.probe.push(new Ge);const f=new Ge,s=new qt,h=new qt;function o(A){let w=0,M=0,S=0;for(let p=0;p<9;p++)i.probe[p].set(0,0,0);let P=0,y=0,D=0,l=0,a=0,I=0,x=0,E=0,H=0,U=0,G=0;A.sort(Bf);for(let p=0,u=A.length;p<u;p++){const m=A[p],L=m.color,K=m.intensity,q=m.distance,ee=m.shadow&&m.shadow.map?m.shadow.map.texture:null;if(m.isAmbientLight)w+=L.r*K,M+=L.g*K,S+=L.b*K;else if(m.isLightProbe){for(let $=0;$<9;$++)i.probe[$].addScaledVector(m.sh.coefficients[$],K);G++}else if(m.isDirectionalLight){const $=n.get(m);if($.color.copy(m.color).multiplyScalar(m.intensity),m.castShadow){const ce=m.shadow,z=t.get(m);z.shadowIntensity=ce.intensity,z.shadowBias=ce.bias,z.shadowNormalBias=ce.normalBias,z.shadowRadius=ce.radius,z.shadowMapSize=ce.mapSize,i.directionalShadow[P]=z,i.directionalShadowMap[P]=ee,i.directionalShadowMatrix[P]=m.shadow.matrix,I++}i.directional[P]=$,P++}else if(m.isSpotLight){const $=n.get(m);$.position.setFromMatrixPosition(m.matrixWorld),$.color.copy(L).multiplyScalar(K),$.distance=q,$.coneCos=Math.cos(m.angle),$.penumbraCos=Math.cos(m.angle*(1-m.penumbra)),$.decay=m.decay,i.spot[D]=$;const ce=m.shadow;if(m.map&&(i.spotLightMap[H]=m.map,H++,ce.updateMatrices(m),m.castShadow&&U++),i.spotLightMatrix[D]=ce.matrix,m.castShadow){const z=t.get(m);z.shadowIntensity=ce.intensity,z.shadowBias=ce.bias,z.shadowNormalBias=ce.normalBias,z.shadowRadius=ce.radius,z.shadowMapSize=ce.mapSize,i.spotShadow[D]=z,i.spotShadowMap[D]=ee,E++}D++}else if(m.isRectAreaLight){const $=n.get(m);$.color.copy(L).multiplyScalar(K),$.halfWidth.set(m.width*.5,0,0),$.halfHeight.set(0,m.height*.5,0),i.rectArea[l]=$,l++}else if(m.isPointLight){const $=n.get(m);if($.color.copy(m.color).multiplyScalar(m.intensity),$.distance=m.distance,$.decay=m.decay,m.castShadow){const ce=m.shadow,z=t.get(m);z.shadowIntensity=ce.intensity,z.shadowBias=ce.bias,z.shadowNormalBias=ce.normalBias,z.shadowRadius=ce.radius,z.shadowMapSize=ce.mapSize,z.shadowCameraNear=ce.camera.near,z.shadowCameraFar=ce.camera.far,i.pointShadow[y]=z,i.pointShadowMap[y]=ee,i.pointShadowMatrix[y]=m.shadow.matrix,x++}i.point[y]=$,y++}else if(m.isHemisphereLight){const $=n.get(m);$.skyColor.copy(m.color).multiplyScalar(K),$.groundColor.copy(m.groundColor).multiplyScalar(K),i.hemi[a]=$,a++}}l>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ue.LTC_FLOAT_1,i.rectAreaLTC2=ue.LTC_FLOAT_2):(i.rectAreaLTC1=ue.LTC_HALF_1,i.rectAreaLTC2=ue.LTC_HALF_2)),i.ambient[0]=w,i.ambient[1]=M,i.ambient[2]=S;const V=i.hash;(V.directionalLength!==P||V.pointLength!==y||V.spotLength!==D||V.rectAreaLength!==l||V.hemiLength!==a||V.numDirectionalShadows!==I||V.numPointShadows!==x||V.numSpotShadows!==E||V.numSpotMaps!==H||V.numLightProbes!==G)&&(i.directional.length=P,i.spot.length=D,i.rectArea.length=l,i.point.length=y,i.hemi.length=a,i.directionalShadow.length=I,i.directionalShadowMap.length=I,i.pointShadow.length=x,i.pointShadowMap.length=x,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=I,i.pointShadowMatrix.length=x,i.spotLightMatrix.length=E+H-U,i.spotLightMap.length=H,i.numSpotLightShadowsWithMaps=U,i.numLightProbes=G,V.directionalLength=P,V.pointLength=y,V.spotLength=D,V.rectAreaLength=l,V.hemiLength=a,V.numDirectionalShadows=I,V.numPointShadows=x,V.numSpotShadows=E,V.numSpotMaps=H,V.numLightProbes=G,i.version=Ff++)}function T(A,w){let M=0,S=0,P=0,y=0,D=0;const l=w.matrixWorldInverse;for(let a=0,I=A.length;a<I;a++){const x=A[a];if(x.isDirectionalLight){const E=i.directional[M];E.direction.setFromMatrixPosition(x.matrixWorld),f.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(f),E.direction.transformDirection(l),M++}else if(x.isSpotLight){const E=i.spot[P];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(l),E.direction.setFromMatrixPosition(x.matrixWorld),f.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(f),E.direction.transformDirection(l),P++}else if(x.isRectAreaLight){const E=i.rectArea[y];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(l),h.identity(),s.copy(x.matrixWorld),s.premultiply(l),h.extractRotation(s),E.halfWidth.set(x.width*.5,0,0),E.halfHeight.set(0,x.height*.5,0),E.halfWidth.applyMatrix4(h),E.halfHeight.applyMatrix4(h),y++}else if(x.isPointLight){const E=i.point[S];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(l),S++}else if(x.isHemisphereLight){const E=i.hemi[D];E.direction.setFromMatrixPosition(x.matrixWorld),E.direction.transformDirection(l),D++}}}return{setup:o,setupView:T,state:i}}function dr(e){const n=new Gf(e),t=[],i=[];function f(w){A.camera=w,t.length=0,i.length=0}function s(w){t.push(w)}function h(w){i.push(w)}function o(){n.setup(t)}function T(w){n.setupView(t,w)}const A={lightsArray:t,shadowsArray:i,camera:null,lights:n,transmissionRenderTarget:{}};return{init:f,state:A,setupLights:o,setupLightsView:T,pushLight:s,pushShadow:h}}function Hf(e){let n=new WeakMap;function t(f,s=0){const h=n.get(f);let o;return h===void 0?(o=new dr(e),n.set(f,[o])):s>=h.length?(o=new dr(e),h.push(o)):o=h[s],o}function i(){n=new WeakMap}return{get:t,dispose:i}}const Vf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,kf=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function zf(e,n,t){let i=new ur;const f=new dt,s=new dt,h=new ft,o=new Ma({depthPacking:Ta}),T=new xa,A={},w=t.maxTextureSize,M={[Zt]:_t,[_t]:Zt,[Et]:Et},S=new yt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:Vf,fragmentShader:kf}),P=S.clone();P.defines.HORIZONTAL_PASS=1;const y=new Kn;y.setAttribute("position",new ln(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const D=new St(y,S),l=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=mr;let a=this.type;this.render=function(U,G,V){if(l.enabled===!1||l.autoUpdate===!1&&l.needsUpdate===!1||U.length===0)return;const p=e.getRenderTarget(),u=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),L=e.state;L.setBlending(wt),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const K=a!==Tt&&this.type===Tt,q=a===Tt&&this.type!==Tt;for(let ee=0,$=U.length;ee<$;ee++){const ce=U[ee],z=ce.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",ce,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;f.copy(z.mapSize);const Ae=z.getFrameExtents();if(f.multiply(Ae),s.copy(z.mapSize),(f.x>w||f.y>w)&&(f.x>w&&(s.x=Math.floor(w/Ae.x),f.x=s.x*Ae.x,z.mapSize.x=s.x),f.y>w&&(s.y=Math.floor(w/Ae.y),f.y=s.y*Ae.y,z.mapSize.y=s.y)),z.map===null||K===!0||q===!0){const Ne=this.type!==Tt?{minFilter:Kt,magFilter:Kt}:{};z.map!==null&&z.map.dispose(),z.map=new Ht(f.x,f.y,Ne),z.map.texture.name=ce.name+".shadowMap",z.camera.updateProjectionMatrix()}e.setRenderTarget(z.map),e.clear();const Ce=z.getViewportCount();for(let Ne=0;Ne<Ce;Ne++){const He=z.getViewport(Ne);h.set(s.x*He.x,s.y*He.y,s.x*He.z,s.y*He.w),L.viewport(h),z.updateMatrices(ce,Ne),i=z.getFrustum(),E(G,V,z.camera,ce,this.type)}z.isPointLightShadow!==!0&&this.type===Tt&&I(z,V),z.needsUpdate=!1}a=this.type,l.needsUpdate=!1,e.setRenderTarget(p,u,m)};function I(U,G){const V=n.update(D);S.defines.VSM_SAMPLES!==U.blurSamples&&(S.defines.VSM_SAMPLES=U.blurSamples,P.defines.VSM_SAMPLES=U.blurSamples,S.needsUpdate=!0,P.needsUpdate=!0),U.mapPass===null&&(U.mapPass=new Ht(f.x,f.y)),S.uniforms.shadow_pass.value=U.map.texture,S.uniforms.resolution.value=U.mapSize,S.uniforms.radius.value=U.radius,e.setRenderTarget(U.mapPass),e.clear(),e.renderBufferDirect(G,null,V,S,D,null),P.uniforms.shadow_pass.value=U.mapPass.texture,P.uniforms.resolution.value=U.mapSize,P.uniforms.radius.value=U.radius,e.setRenderTarget(U.map),e.clear(),e.renderBufferDirect(G,null,V,P,D,null)}function x(U,G,V,p){let u=null;const m=V.isPointLight===!0?U.customDistanceMaterial:U.customDepthMaterial;if(m!==void 0)u=m;else if(u=V.isPointLight===!0?T:o,e.localClippingEnabled&&G.clipShadows===!0&&Array.isArray(G.clippingPlanes)&&G.clippingPlanes.length!==0||G.displacementMap&&G.displacementScale!==0||G.alphaMap&&G.alphaTest>0||G.map&&G.alphaTest>0||G.alphaToCoverage===!0){const L=u.uuid,K=G.uuid;let q=A[L];q===void 0&&(q={},A[L]=q);let ee=q[K];ee===void 0&&(ee=u.clone(),q[K]=ee,G.addEventListener("dispose",H)),u=ee}if(u.visible=G.visible,u.wireframe=G.wireframe,p===Tt?u.side=G.shadowSide!==null?G.shadowSide:G.side:u.side=G.shadowSide!==null?G.shadowSide:M[G.side],u.alphaMap=G.alphaMap,u.alphaTest=G.alphaToCoverage===!0?.5:G.alphaTest,u.map=G.map,u.clipShadows=G.clipShadows,u.clippingPlanes=G.clippingPlanes,u.clipIntersection=G.clipIntersection,u.displacementMap=G.displacementMap,u.displacementScale=G.displacementScale,u.displacementBias=G.displacementBias,u.wireframeLinewidth=G.wireframeLinewidth,u.linewidth=G.linewidth,V.isPointLight===!0&&u.isMeshDistanceMaterial===!0){const L=e.properties.get(u);L.light=V}return u}function E(U,G,V,p,u){if(U.visible===!1)return;if(U.layers.test(G.layers)&&(U.isMesh||U.isLine||U.isPoints)&&(U.castShadow||U.receiveShadow&&u===Tt)&&(!U.frustumCulled||i.intersectsObject(U))){U.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,U.matrixWorld);const K=n.update(U),q=U.material;if(Array.isArray(q)){const ee=K.groups;for(let $=0,ce=ee.length;$<ce;$++){const z=ee[$],Ae=q[z.materialIndex];if(Ae&&Ae.visible){const Ce=x(U,Ae,p,u);U.onBeforeShadow(e,U,G,V,K,Ce,z),e.renderBufferDirect(V,null,K,Ce,U,z),U.onAfterShadow(e,U,G,V,K,Ce,z)}}}else if(q.visible){const ee=x(U,q,p,u);U.onBeforeShadow(e,U,G,V,K,ee,null),e.renderBufferDirect(V,null,K,ee,U,null),U.onAfterShadow(e,U,G,V,K,ee,null)}}const L=U.children;for(let K=0,q=L.length;K<q;K++)E(L[K],G,V,p,u)}function H(U){U.target.removeEventListener("dispose",H);for(const V in A){const p=A[V],u=U.target.uuid;u in p&&(p[u].dispose(),delete p[u])}}}const Wf={[kn]:Vn,[Hn]:Fn,[Gn]:On,[pn]:Bn,[Vn]:kn,[Fn]:Hn,[On]:Gn,[Bn]:pn};function Xf(e,n){function t(){let g=!1;const ie=new ft;let se=null;const _e=new ft(0,0,0,0);return{setMask:function(re){se!==re&&!g&&(e.colorMask(re,re,re,re),se=re)},setLocked:function(re){g=re},setClear:function(re,Z,Ee,we,qe){qe===!0&&(re*=we,Z*=we,Ee*=we),ie.set(re,Z,Ee,we),_e.equals(ie)===!1&&(e.clearColor(re,Z,Ee,we),_e.copy(ie))},reset:function(){g=!1,se=null,_e.set(-1,0,0,0)}}}function i(){let g=!1,ie=!1,se=null,_e=null,re=null;return{setReversed:function(Z){if(ie!==Z){const Ee=n.get("EXT_clip_control");Z?Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.ZERO_TO_ONE_EXT):Ee.clipControlEXT(Ee.LOWER_LEFT_EXT,Ee.NEGATIVE_ONE_TO_ONE_EXT),ie=Z;const we=re;re=null,this.setClear(we)}},getReversed:function(){return ie},setTest:function(Z){Z?j(e.DEPTH_TEST):ge(e.DEPTH_TEST)},setMask:function(Z){se!==Z&&!g&&(e.depthMask(Z),se=Z)},setFunc:function(Z){if(ie&&(Z=Wf[Z]),_e!==Z){switch(Z){case kn:e.depthFunc(e.NEVER);break;case Vn:e.depthFunc(e.ALWAYS);break;case Hn:e.depthFunc(e.LESS);break;case pn:e.depthFunc(e.LEQUAL);break;case Gn:e.depthFunc(e.EQUAL);break;case Bn:e.depthFunc(e.GEQUAL);break;case Fn:e.depthFunc(e.GREATER);break;case On:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}_e=Z}},setLocked:function(Z){g=Z},setClear:function(Z){re!==Z&&(ie&&(Z=1-Z),e.clearDepth(Z),re=Z)},reset:function(){g=!1,se=null,_e=null,re=null,ie=!1}}}function f(){let g=!1,ie=null,se=null,_e=null,re=null,Z=null,Ee=null,we=null,qe=null;return{setTest:function(ze){g||(ze?j(e.STENCIL_TEST):ge(e.STENCIL_TEST))},setMask:function(ze){ie!==ze&&!g&&(e.stencilMask(ze),ie=ze)},setFunc:function(ze,Mt,vt){(se!==ze||_e!==Mt||re!==vt)&&(e.stencilFunc(ze,Mt,vt),se=ze,_e=Mt,re=vt)},setOp:function(ze,Mt,vt){(Z!==ze||Ee!==Mt||we!==vt)&&(e.stencilOp(ze,Mt,vt),Z=ze,Ee=Mt,we=vt)},setLocked:function(ze){g=ze},setClear:function(ze){qe!==ze&&(e.clearStencil(ze),qe=ze)},reset:function(){g=!1,ie=null,se=null,_e=null,re=null,Z=null,Ee=null,we=null,qe=null}}}const s=new t,h=new i,o=new f,T=new WeakMap,A=new WeakMap;let w={},M={},S=new WeakMap,P=[],y=null,D=!1,l=null,a=null,I=null,x=null,E=null,H=null,U=null,G=new Je(0,0,0),V=0,p=!1,u=null,m=null,L=null,K=null,q=null;const ee=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,ce=0;const z=e.getParameter(e.VERSION);z.indexOf("WebGL")!==-1?(ce=parseFloat(/^WebGL (\d)/.exec(z)[1]),$=ce>=1):z.indexOf("OpenGL ES")!==-1&&(ce=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),$=ce>=2);let Ae=null,Ce={};const Ne=e.getParameter(e.SCISSOR_BOX),He=e.getParameter(e.VIEWPORT),je=new ft().fromArray(Ne),Qe=new ft().fromArray(He);function We(g,ie,se,_e){const re=new Uint8Array(4),Z=e.createTexture();e.bindTexture(g,Z),e.texParameteri(g,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(g,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Ee=0;Ee<se;Ee++)g===e.TEXTURE_3D||g===e.TEXTURE_2D_ARRAY?e.texImage3D(ie,0,e.RGBA,1,1,_e,0,e.RGBA,e.UNSIGNED_BYTE,re):e.texImage2D(ie+Ee,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,re);return Z}const Y={};Y[e.TEXTURE_2D]=We(e.TEXTURE_2D,e.TEXTURE_2D,1),Y[e.TEXTURE_CUBE_MAP]=We(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[e.TEXTURE_2D_ARRAY]=We(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),Y[e.TEXTURE_3D]=We(e.TEXTURE_3D,e.TEXTURE_3D,1,1),s.setClear(0,0,0,1),h.setClear(1),o.setClear(0),j(e.DEPTH_TEST),h.setFunc(pn),Ue(!1),Se(Di),j(e.CULL_FACE),Ye(wt);function j(g){w[g]!==!0&&(e.enable(g),w[g]=!0)}function ge(g){w[g]!==!1&&(e.disable(g),w[g]=!1)}function Le(g,ie){return M[g]!==ie?(e.bindFramebuffer(g,ie),M[g]=ie,g===e.DRAW_FRAMEBUFFER&&(M[e.FRAMEBUFFER]=ie),g===e.FRAMEBUFFER&&(M[e.DRAW_FRAMEBUFFER]=ie),!0):!1}function xe(g,ie){let se=P,_e=!1;if(g){se=S.get(ie),se===void 0&&(se=[],S.set(ie,se));const re=g.textures;if(se.length!==re.length||se[0]!==e.COLOR_ATTACHMENT0){for(let Z=0,Ee=re.length;Z<Ee;Z++)se[Z]=e.COLOR_ATTACHMENT0+Z;se.length=re.length,_e=!0}}else se[0]!==e.BACK&&(se[0]=e.BACK,_e=!0);_e&&e.drawBuffers(se)}function Fe(g){return y!==g?(e.useProgram(g),y=g,!0):!1}const rt={[Wt]:e.FUNC_ADD,[Kr]:e.FUNC_SUBTRACT,[Yr]:e.FUNC_REVERSE_SUBTRACT};rt[ao]=e.MIN,rt[oo]=e.MAX;const _={[ca]:e.ZERO,[sa]:e.ONE,[oa]:e.SRC_COLOR,[aa]:e.SRC_ALPHA,[ra]:e.SRC_ALPHA_SATURATE,[ia]:e.DST_COLOR,[na]:e.DST_ALPHA,[ta]:e.ONE_MINUS_SRC_COLOR,[ea]:e.ONE_MINUS_SRC_ALPHA,[jr]:e.ONE_MINUS_DST_COLOR,[Jr]:e.ONE_MINUS_DST_ALPHA,[Qr]:e.CONSTANT_COLOR,[$r]:e.ONE_MINUS_CONSTANT_COLOR,[Zr]:e.CONSTANT_ALPHA,[qr]:e.ONE_MINUS_CONSTANT_ALPHA};function Ye(g,ie,se,_e,re,Z,Ee,we,qe,ze){if(g===wt){D===!0&&(ge(e.BLEND),D=!1);return}if(D===!1&&(j(e.BLEND),D=!0),g!==ya){if(g!==l||ze!==p){if((a!==Wt||E!==Wt)&&(e.blendEquation(e.FUNC_ADD),a=Wt,E=Wt),ze)switch(g){case fn:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case yi:e.blendFunc(e.ONE,e.ONE);break;case Ii:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case wi:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",g);break}else switch(g){case fn:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case yi:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case Ii:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wi:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",g);break}I=null,x=null,H=null,U=null,G.set(0,0,0),V=0,l=g,p=ze}return}re=re||ie,Z=Z||se,Ee=Ee||_e,(ie!==a||re!==E)&&(e.blendEquationSeparate(rt[ie],rt[re]),a=ie,E=re),(se!==I||_e!==x||Z!==H||Ee!==U)&&(e.blendFuncSeparate(_[se],_[_e],_[Z],_[Ee]),I=se,x=_e,H=Z,U=Ee),(we.equals(G)===!1||qe!==V)&&(e.blendColor(we.r,we.g,we.b,qe),G.copy(we),V=qe),l=g,p=!1}function ye(g,ie){g.side===Et?ge(e.CULL_FACE):j(e.CULL_FACE);let se=g.side===_t;ie&&(se=!se),Ue(se),g.blending===fn&&g.transparent===!1?Ye(wt):Ye(g.blending,g.blendEquation,g.blendSrc,g.blendDst,g.blendEquationAlpha,g.blendSrcAlpha,g.blendDstAlpha,g.blendColor,g.blendAlpha,g.premultipliedAlpha),h.setFunc(g.depthFunc),h.setTest(g.depthTest),h.setMask(g.depthWrite),s.setMask(g.colorWrite);const _e=g.stencilWrite;o.setTest(_e),_e&&(o.setMask(g.stencilWriteMask),o.setFunc(g.stencilFunc,g.stencilRef,g.stencilFuncMask),o.setOp(g.stencilFail,g.stencilZFail,g.stencilZPass)),C(g.polygonOffset,g.polygonOffsetFactor,g.polygonOffsetUnits),g.alphaToCoverage===!0?j(e.SAMPLE_ALPHA_TO_COVERAGE):ge(e.SAMPLE_ALPHA_TO_COVERAGE)}function Ue(g){u!==g&&(g?e.frontFace(e.CW):e.frontFace(e.CCW),u=g)}function Se(g){g!==wa?(j(e.CULL_FACE),g!==m&&(g===Di?e.cullFace(e.BACK):g===Ia?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):ge(e.CULL_FACE),m=g}function X(g){g!==L&&($&&e.lineWidth(g),L=g)}function C(g,ie,se){g?(j(e.POLYGON_OFFSET_FILL),(K!==ie||q!==se)&&(e.polygonOffset(ie,se),K=ie,q=se)):ge(e.POLYGON_OFFSET_FILL)}function k(g){g?j(e.SCISSOR_TEST):ge(e.SCISSOR_TEST)}function pe(g){g===void 0&&(g=e.TEXTURE0+ee-1),Ae!==g&&(e.activeTexture(g),Ae=g)}function le(g,ie,se){se===void 0&&(Ae===null?se=e.TEXTURE0+ee-1:se=Ae);let _e=Ce[se];_e===void 0&&(_e={type:void 0,texture:void 0},Ce[se]=_e),(_e.type!==g||_e.texture!==ie)&&(Ae!==se&&(e.activeTexture(se),Ae=se),e.bindTexture(g,ie||Y[g]),_e.type=g,_e.texture=ie)}function d(){const g=Ce[Ae];g!==void 0&&g.type!==void 0&&(e.bindTexture(g.type,null),g.type=void 0,g.texture=void 0)}function r(){try{e.compressedTexImage2D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function v(){try{e.compressedTexImage3D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function N(){try{e.texSubImage2D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function W(){try{e.texSubImage3D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function B(){try{e.compressedTexSubImage2D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function fe(){try{e.compressedTexSubImage3D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function ne(){try{e.texStorage2D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function me(){try{e.texStorage3D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function Me(){try{e.texImage2D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function ae(){try{e.texImage3D(...arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function de(g){je.equals(g)===!1&&(e.scissor(g.x,g.y,g.z,g.w),je.copy(g))}function Q(g){Qe.equals(g)===!1&&(e.viewport(g.x,g.y,g.z,g.w),Qe.copy(g))}function te(g,ie){let se=A.get(ie);se===void 0&&(se=new WeakMap,A.set(ie,se));let _e=se.get(g);_e===void 0&&(_e=e.getUniformBlockIndex(ie,g.name),se.set(g,_e))}function J(g,ie){const _e=A.get(ie).get(g);T.get(ie)!==_e&&(e.uniformBlockBinding(ie,_e,g.__bindingPointIndex),T.set(ie,_e))}function be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),h.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),w={},Ae=null,Ce={},M={},S=new WeakMap,P=[],y=null,D=!1,l=null,a=null,I=null,x=null,E=null,H=null,U=null,G=new Je(0,0,0),V=0,p=!1,u=null,m=null,L=null,K=null,q=null,je.set(0,0,e.canvas.width,e.canvas.height),Qe.set(0,0,e.canvas.width,e.canvas.height),s.reset(),h.reset(),o.reset()}return{buffers:{color:s,depth:h,stencil:o},enable:j,disable:ge,bindFramebuffer:Le,drawBuffers:xe,useProgram:Fe,setBlending:Ye,setMaterial:ye,setFlipSided:Ue,setCullFace:Se,setLineWidth:X,setPolygonOffset:C,setScissorTest:k,activeTexture:pe,bindTexture:le,unbindTexture:d,compressedTexImage2D:r,compressedTexImage3D:v,texImage2D:Me,texImage3D:ae,updateUBOMapping:te,uniformBlockBinding:J,texStorage2D:ne,texStorage3D:me,texSubImage2D:N,texSubImage3D:W,compressedTexSubImage2D:B,compressedTexSubImage3D:fe,scissor:de,viewport:Q,reset:be}}function Yf(e,n,t,i,f,s,h){const o=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,T=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),A=new dt,w=new WeakMap;let M;const S=new WeakMap;let P=!1;try{P=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(d,r){return P?new OffscreenCanvas(d,r):to("canvas")}function D(d,r,v){let N=1;const W=le(d);if((W.width>v||W.height>v)&&(N=v/Math.max(W.width,W.height)),N<1)if(typeof HTMLImageElement<"u"&&d instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&d instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&d instanceof ImageBitmap||typeof VideoFrame<"u"&&d instanceof VideoFrame){const B=Math.floor(N*W.width),fe=Math.floor(N*W.height);M===void 0&&(M=y(B,fe));const ne=r?y(B,fe):M;return ne.width=B,ne.height=fe,ne.getContext("2d").drawImage(d,0,0,B,fe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+W.width+"x"+W.height+") to ("+B+"x"+fe+")."),ne}else return"data"in d&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+W.width+"x"+W.height+")."),d;return d}function l(d){return d.generateMipmaps}function a(d){e.generateMipmap(d)}function I(d){return d.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:d.isWebGL3DRenderTarget?e.TEXTURE_3D:d.isWebGLArrayRenderTarget||d.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function x(d,r,v,N,W=!1){if(d!==null){if(e[d]!==void 0)return e[d];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+d+"'")}let B=r;if(r===e.RED&&(v===e.FLOAT&&(B=e.R32F),v===e.HALF_FLOAT&&(B=e.R16F),v===e.UNSIGNED_BYTE&&(B=e.R8)),r===e.RED_INTEGER&&(v===e.UNSIGNED_BYTE&&(B=e.R8UI),v===e.UNSIGNED_SHORT&&(B=e.R16UI),v===e.UNSIGNED_INT&&(B=e.R32UI),v===e.BYTE&&(B=e.R8I),v===e.SHORT&&(B=e.R16I),v===e.INT&&(B=e.R32I)),r===e.RG&&(v===e.FLOAT&&(B=e.RG32F),v===e.HALF_FLOAT&&(B=e.RG16F),v===e.UNSIGNED_BYTE&&(B=e.RG8)),r===e.RG_INTEGER&&(v===e.UNSIGNED_BYTE&&(B=e.RG8UI),v===e.UNSIGNED_SHORT&&(B=e.RG16UI),v===e.UNSIGNED_INT&&(B=e.RG32UI),v===e.BYTE&&(B=e.RG8I),v===e.SHORT&&(B=e.RG16I),v===e.INT&&(B=e.RG32I)),r===e.RGB_INTEGER&&(v===e.UNSIGNED_BYTE&&(B=e.RGB8UI),v===e.UNSIGNED_SHORT&&(B=e.RGB16UI),v===e.UNSIGNED_INT&&(B=e.RGB32UI),v===e.BYTE&&(B=e.RGB8I),v===e.SHORT&&(B=e.RGB16I),v===e.INT&&(B=e.RGB32I)),r===e.RGBA_INTEGER&&(v===e.UNSIGNED_BYTE&&(B=e.RGBA8UI),v===e.UNSIGNED_SHORT&&(B=e.RGBA16UI),v===e.UNSIGNED_INT&&(B=e.RGBA32UI),v===e.BYTE&&(B=e.RGBA8I),v===e.SHORT&&(B=e.RGBA16I),v===e.INT&&(B=e.RGBA32I)),r===e.RGB&&(v===e.UNSIGNED_INT_5_9_9_9_REV&&(B=e.RGB9_E5),v===e.UNSIGNED_INT_10F_11F_11F_REV&&(B=e.R11F_G11F_B10F)),r===e.RGBA){const fe=W?Cr:it.getTransfer(N);v===e.FLOAT&&(B=e.RGBA32F),v===e.HALF_FLOAT&&(B=e.RGBA16F),v===e.UNSIGNED_BYTE&&(B=fe===$e?e.SRGB8_ALPHA8:e.RGBA8),v===e.UNSIGNED_SHORT_4_4_4_4&&(B=e.RGBA4),v===e.UNSIGNED_SHORT_5_5_5_1&&(B=e.RGB5_A1)}return(B===e.R16F||B===e.R32F||B===e.RG16F||B===e.RG32F||B===e.RGBA16F||B===e.RGBA32F)&&n.get("EXT_color_buffer_float"),B}function E(d,r){let v;return d?r===null||r===Qt||r===$t?v=e.DEPTH24_STENCIL8:r===Dt?v=e.DEPTH32F_STENCIL8:r===hn&&(v=e.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):r===null||r===Qt||r===$t?v=e.DEPTH_COMPONENT24:r===Dt?v=e.DEPTH_COMPONENT32F:r===hn&&(v=e.DEPTH_COMPONENT16),v}function H(d,r){return l(d)===!0||d.isFramebufferTexture&&d.minFilter!==Kt&&d.minFilter!==Bt?Math.log2(Math.max(r.width,r.height))+1:d.mipmaps!==void 0&&d.mipmaps.length>0?d.mipmaps.length:d.isCompressedTexture&&Array.isArray(d.image)?r.mipmaps.length:1}function U(d){const r=d.target;r.removeEventListener("dispose",U),V(r),r.isVideoTexture&&w.delete(r)}function G(d){const r=d.target;r.removeEventListener("dispose",G),u(r)}function V(d){const r=i.get(d);if(r.__webglInit===void 0)return;const v=d.source,N=S.get(v);if(N){const W=N[r.__cacheKey];W.usedTimes--,W.usedTimes===0&&p(d),Object.keys(N).length===0&&S.delete(v)}i.remove(d)}function p(d){const r=i.get(d);e.deleteTexture(r.__webglTexture);const v=d.source,N=S.get(v);delete N[r.__cacheKey],h.memory.textures--}function u(d){const r=i.get(d);if(d.depthTexture&&(d.depthTexture.dispose(),i.remove(d.depthTexture)),d.isWebGLCubeRenderTarget)for(let N=0;N<6;N++){if(Array.isArray(r.__webglFramebuffer[N]))for(let W=0;W<r.__webglFramebuffer[N].length;W++)e.deleteFramebuffer(r.__webglFramebuffer[N][W]);else e.deleteFramebuffer(r.__webglFramebuffer[N]);r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer[N])}else{if(Array.isArray(r.__webglFramebuffer))for(let N=0;N<r.__webglFramebuffer.length;N++)e.deleteFramebuffer(r.__webglFramebuffer[N]);else e.deleteFramebuffer(r.__webglFramebuffer);if(r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer),r.__webglMultisampledFramebuffer&&e.deleteFramebuffer(r.__webglMultisampledFramebuffer),r.__webglColorRenderbuffer)for(let N=0;N<r.__webglColorRenderbuffer.length;N++)r.__webglColorRenderbuffer[N]&&e.deleteRenderbuffer(r.__webglColorRenderbuffer[N]);r.__webglDepthRenderbuffer&&e.deleteRenderbuffer(r.__webglDepthRenderbuffer)}const v=d.textures;for(let N=0,W=v.length;N<W;N++){const B=i.get(v[N]);B.__webglTexture&&(e.deleteTexture(B.__webglTexture),h.memory.textures--),i.remove(v[N])}i.remove(d)}let m=0;function L(){m=0}function K(){const d=m;return d>=f.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+d+" texture units while this GPU supports only "+f.maxTextures),m+=1,d}function q(d){const r=[];return r.push(d.wrapS),r.push(d.wrapT),r.push(d.wrapR||0),r.push(d.magFilter),r.push(d.minFilter),r.push(d.anisotropy),r.push(d.internalFormat),r.push(d.format),r.push(d.type),r.push(d.generateMipmaps),r.push(d.premultiplyAlpha),r.push(d.flipY),r.push(d.unpackAlignment),r.push(d.colorSpace),r.join()}function ee(d,r){const v=i.get(d);if(d.isVideoTexture&&k(d),d.isRenderTargetTexture===!1&&d.isExternalTexture!==!0&&d.version>0&&v.__version!==d.version){const N=d.image;if(N===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(N.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(v,d,r);return}}else d.isExternalTexture&&(v.__webglTexture=d.sourceTexture?d.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,v.__webglTexture,e.TEXTURE0+r)}function $(d,r){const v=i.get(d);if(d.isRenderTargetTexture===!1&&d.version>0&&v.__version!==d.version){Y(v,d,r);return}t.bindTexture(e.TEXTURE_2D_ARRAY,v.__webglTexture,e.TEXTURE0+r)}function ce(d,r){const v=i.get(d);if(d.isRenderTargetTexture===!1&&d.version>0&&v.__version!==d.version){Y(v,d,r);return}t.bindTexture(e.TEXTURE_3D,v.__webglTexture,e.TEXTURE0+r)}function z(d,r){const v=i.get(d);if(d.version>0&&v.__version!==d.version){j(v,d,r);return}t.bindTexture(e.TEXTURE_CUBE_MAP,v.__webglTexture,e.TEXTURE0+r)}const Ae={[da]:e.REPEAT,[fa]:e.CLAMP_TO_EDGE,[la]:e.MIRRORED_REPEAT},Ce={[Kt]:e.NEAREST,[ua]:e.NEAREST_MIPMAP_NEAREST,[tn]:e.NEAREST_MIPMAP_LINEAR,[Bt]:e.LINEAR,[xn]:e.LINEAR_MIPMAP_NEAREST,[Xt]:e.LINEAR_MIPMAP_LINEAR},Ne={[Ea]:e.NEVER,[ga]:e.ALWAYS,[va]:e.LESS,[hr]:e.LEQUAL,[_a]:e.EQUAL,[ma]:e.GEQUAL,[ha]:e.GREATER,[pa]:e.NOTEQUAL};function He(d,r){if(r.type===Dt&&n.has("OES_texture_float_linear")===!1&&(r.magFilter===Bt||r.magFilter===xn||r.magFilter===tn||r.magFilter===Xt||r.minFilter===Bt||r.minFilter===xn||r.minFilter===tn||r.minFilter===Xt)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(d,e.TEXTURE_WRAP_S,Ae[r.wrapS]),e.texParameteri(d,e.TEXTURE_WRAP_T,Ae[r.wrapT]),(d===e.TEXTURE_3D||d===e.TEXTURE_2D_ARRAY)&&e.texParameteri(d,e.TEXTURE_WRAP_R,Ae[r.wrapR]),e.texParameteri(d,e.TEXTURE_MAG_FILTER,Ce[r.magFilter]),e.texParameteri(d,e.TEXTURE_MIN_FILTER,Ce[r.minFilter]),r.compareFunction&&(e.texParameteri(d,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(d,e.TEXTURE_COMPARE_FUNC,Ne[r.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(r.magFilter===Kt||r.minFilter!==tn&&r.minFilter!==Xt||r.type===Dt&&n.has("OES_texture_float_linear")===!1)return;if(r.anisotropy>1||i.get(r).__currentAnisotropy){const v=n.get("EXT_texture_filter_anisotropic");e.texParameterf(d,v.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,f.getMaxAnisotropy())),i.get(r).__currentAnisotropy=r.anisotropy}}}function je(d,r){let v=!1;d.__webglInit===void 0&&(d.__webglInit=!0,r.addEventListener("dispose",U));const N=r.source;let W=S.get(N);W===void 0&&(W={},S.set(N,W));const B=q(r);if(B!==d.__cacheKey){W[B]===void 0&&(W[B]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,v=!0),W[B].usedTimes++;const fe=W[d.__cacheKey];fe!==void 0&&(W[d.__cacheKey].usedTimes--,fe.usedTimes===0&&p(r)),d.__cacheKey=B,d.__webglTexture=W[B].texture}return v}function Qe(d,r,v){return Math.floor(Math.floor(d/v)/r)}function We(d,r,v,N){const B=d.updateRanges;if(B.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,v,N,r.data);else{B.sort((ae,de)=>ae.start-de.start);let fe=0;for(let ae=1;ae<B.length;ae++){const de=B[fe],Q=B[ae],te=de.start+de.count,J=Qe(Q.start,r.width,4),be=Qe(de.start,r.width,4);Q.start<=te+1&&J===be&&Qe(Q.start+Q.count-1,r.width,4)===J?de.count=Math.max(de.count,Q.start+Q.count-de.start):(++fe,B[fe]=Q)}B.length=fe+1;const ne=e.getParameter(e.UNPACK_ROW_LENGTH),me=e.getParameter(e.UNPACK_SKIP_PIXELS),Me=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let ae=0,de=B.length;ae<de;ae++){const Q=B[ae],te=Math.floor(Q.start/4),J=Math.ceil(Q.count/4),be=te%r.width,g=Math.floor(te/r.width),ie=J,se=1;e.pixelStorei(e.UNPACK_SKIP_PIXELS,be),e.pixelStorei(e.UNPACK_SKIP_ROWS,g),t.texSubImage2D(e.TEXTURE_2D,0,be,g,ie,se,v,N,r.data)}d.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,ne),e.pixelStorei(e.UNPACK_SKIP_PIXELS,me),e.pixelStorei(e.UNPACK_SKIP_ROWS,Me)}}function Y(d,r,v){let N=e.TEXTURE_2D;(r.isDataArrayTexture||r.isCompressedArrayTexture)&&(N=e.TEXTURE_2D_ARRAY),r.isData3DTexture&&(N=e.TEXTURE_3D);const W=je(d,r),B=r.source;t.bindTexture(N,d.__webglTexture,e.TEXTURE0+v);const fe=i.get(B);if(B.version!==fe.__version||W===!0){t.activeTexture(e.TEXTURE0+v);const ne=it.getPrimaries(it.workingColorSpace),me=r.colorSpace===Ft?null:it.getPrimaries(r.colorSpace),Me=r.colorSpace===Ft||ne===me?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,r.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,r.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let ae=D(r.image,!1,f.maxTextureSize);ae=pe(r,ae);const de=s.convert(r.format,r.colorSpace),Q=s.convert(r.type);let te=x(r.internalFormat,de,Q,r.colorSpace,r.isVideoTexture);He(N,r);let J;const be=r.mipmaps,g=r.isVideoTexture!==!0,ie=fe.__version===void 0||W===!0,se=B.dataReady,_e=H(r,ae);if(r.isDepthTexture)te=E(r.format===un,r.type),ie&&(g?t.texStorage2D(e.TEXTURE_2D,1,te,ae.width,ae.height):t.texImage2D(e.TEXTURE_2D,0,te,ae.width,ae.height,0,de,Q,null));else if(r.isDataTexture)if(be.length>0){g&&ie&&t.texStorage2D(e.TEXTURE_2D,_e,te,be[0].width,be[0].height);for(let re=0,Z=be.length;re<Z;re++)J=be[re],g?se&&t.texSubImage2D(e.TEXTURE_2D,re,0,0,J.width,J.height,de,Q,J.data):t.texImage2D(e.TEXTURE_2D,re,te,J.width,J.height,0,de,Q,J.data);r.generateMipmaps=!1}else g?(ie&&t.texStorage2D(e.TEXTURE_2D,_e,te,ae.width,ae.height),se&&We(r,ae,de,Q)):t.texImage2D(e.TEXTURE_2D,0,te,ae.width,ae.height,0,de,Q,ae.data);else if(r.isCompressedTexture)if(r.isCompressedArrayTexture){g&&ie&&t.texStorage3D(e.TEXTURE_2D_ARRAY,_e,te,be[0].width,be[0].height,ae.depth);for(let re=0,Z=be.length;re<Z;re++)if(J=be[re],r.format!==xt)if(de!==null)if(g){if(se)if(r.layerUpdates.size>0){const Ee=Oi(J.width,J.height,r.format,r.type);for(const we of r.layerUpdates){const qe=J.data.subarray(we*Ee/J.data.BYTES_PER_ELEMENT,(we+1)*Ee/J.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,re,0,0,we,J.width,J.height,1,de,qe)}r.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,re,0,0,0,J.width,J.height,ae.depth,de,J.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,re,te,J.width,J.height,ae.depth,0,J.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else g?se&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,re,0,0,0,J.width,J.height,ae.depth,de,Q,J.data):t.texImage3D(e.TEXTURE_2D_ARRAY,re,te,J.width,J.height,ae.depth,0,de,Q,J.data)}else{g&&ie&&t.texStorage2D(e.TEXTURE_2D,_e,te,be[0].width,be[0].height);for(let re=0,Z=be.length;re<Z;re++)J=be[re],r.format!==xt?de!==null?g?se&&t.compressedTexSubImage2D(e.TEXTURE_2D,re,0,0,J.width,J.height,de,J.data):t.compressedTexImage2D(e.TEXTURE_2D,re,te,J.width,J.height,0,J.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):g?se&&t.texSubImage2D(e.TEXTURE_2D,re,0,0,J.width,J.height,de,Q,J.data):t.texImage2D(e.TEXTURE_2D,re,te,J.width,J.height,0,de,Q,J.data)}else if(r.isDataArrayTexture)if(g){if(ie&&t.texStorage3D(e.TEXTURE_2D_ARRAY,_e,te,ae.width,ae.height,ae.depth),se)if(r.layerUpdates.size>0){const re=Oi(ae.width,ae.height,r.format,r.type);for(const Z of r.layerUpdates){const Ee=ae.data.subarray(Z*re/ae.data.BYTES_PER_ELEMENT,(Z+1)*re/ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,Z,ae.width,ae.height,1,de,Q,Ee)}r.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,ae.width,ae.height,ae.depth,de,Q,ae.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,te,ae.width,ae.height,ae.depth,0,de,Q,ae.data);else if(r.isData3DTexture)g?(ie&&t.texStorage3D(e.TEXTURE_3D,_e,te,ae.width,ae.height,ae.depth),se&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,ae.width,ae.height,ae.depth,de,Q,ae.data)):t.texImage3D(e.TEXTURE_3D,0,te,ae.width,ae.height,ae.depth,0,de,Q,ae.data);else if(r.isFramebufferTexture){if(ie)if(g)t.texStorage2D(e.TEXTURE_2D,_e,te,ae.width,ae.height);else{let re=ae.width,Z=ae.height;for(let Ee=0;Ee<_e;Ee++)t.texImage2D(e.TEXTURE_2D,Ee,te,re,Z,0,de,Q,null),re>>=1,Z>>=1}}else if(be.length>0){if(g&&ie){const re=le(be[0]);t.texStorage2D(e.TEXTURE_2D,_e,te,re.width,re.height)}for(let re=0,Z=be.length;re<Z;re++)J=be[re],g?se&&t.texSubImage2D(e.TEXTURE_2D,re,0,0,de,Q,J):t.texImage2D(e.TEXTURE_2D,re,te,de,Q,J);r.generateMipmaps=!1}else if(g){if(ie){const re=le(ae);t.texStorage2D(e.TEXTURE_2D,_e,te,re.width,re.height)}se&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,de,Q,ae)}else t.texImage2D(e.TEXTURE_2D,0,te,de,Q,ae);l(r)&&a(N),fe.__version=B.version,r.onUpdate&&r.onUpdate(r)}d.__version=r.version}function j(d,r,v){if(r.image.length!==6)return;const N=je(d,r),W=r.source;t.bindTexture(e.TEXTURE_CUBE_MAP,d.__webglTexture,e.TEXTURE0+v);const B=i.get(W);if(W.version!==B.__version||N===!0){t.activeTexture(e.TEXTURE0+v);const fe=it.getPrimaries(it.workingColorSpace),ne=r.colorSpace===Ft?null:it.getPrimaries(r.colorSpace),me=r.colorSpace===Ft||fe===ne?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,r.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,r.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);const Me=r.isCompressedTexture||r.image[0].isCompressedTexture,ae=r.image[0]&&r.image[0].isDataTexture,de=[];for(let Z=0;Z<6;Z++)!Me&&!ae?de[Z]=D(r.image[Z],!0,f.maxCubemapSize):de[Z]=ae?r.image[Z].image:r.image[Z],de[Z]=pe(r,de[Z]);const Q=de[0],te=s.convert(r.format,r.colorSpace),J=s.convert(r.type),be=x(r.internalFormat,te,J,r.colorSpace),g=r.isVideoTexture!==!0,ie=B.__version===void 0||N===!0,se=W.dataReady;let _e=H(r,Q);He(e.TEXTURE_CUBE_MAP,r);let re;if(Me){g&&ie&&t.texStorage2D(e.TEXTURE_CUBE_MAP,_e,be,Q.width,Q.height);for(let Z=0;Z<6;Z++){re=de[Z].mipmaps;for(let Ee=0;Ee<re.length;Ee++){const we=re[Ee];r.format!==xt?te!==null?g?se&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee,0,0,we.width,we.height,te,we.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee,be,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):g?se&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee,0,0,we.width,we.height,te,J,we.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee,be,we.width,we.height,0,te,J,we.data)}}}else{if(re=r.mipmaps,g&&ie){re.length>0&&_e++;const Z=le(de[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,_e,be,Z.width,Z.height)}for(let Z=0;Z<6;Z++)if(ae){g?se&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,de[Z].width,de[Z].height,te,J,de[Z].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,be,de[Z].width,de[Z].height,0,te,J,de[Z].data);for(let Ee=0;Ee<re.length;Ee++){const qe=re[Ee].image[Z].image;g?se&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee+1,0,0,qe.width,qe.height,te,J,qe.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee+1,be,qe.width,qe.height,0,te,J,qe.data)}}else{g?se&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,0,0,te,J,de[Z]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0,be,te,J,de[Z]);for(let Ee=0;Ee<re.length;Ee++){const we=re[Ee];g?se&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee+1,0,0,te,J,we.image[Z]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+Z,Ee+1,be,te,J,we.image[Z])}}}l(r)&&a(e.TEXTURE_CUBE_MAP),B.__version=W.version,r.onUpdate&&r.onUpdate(r)}d.__version=r.version}function ge(d,r,v,N,W,B){const fe=s.convert(v.format,v.colorSpace),ne=s.convert(v.type),me=x(v.internalFormat,fe,ne,v.colorSpace),Me=i.get(r),ae=i.get(v);if(ae.__renderTarget=r,!Me.__hasExternalTextures){const de=Math.max(1,r.width>>B),Q=Math.max(1,r.height>>B);W===e.TEXTURE_3D||W===e.TEXTURE_2D_ARRAY?t.texImage3D(W,B,me,de,Q,r.depth,0,fe,ne,null):t.texImage2D(W,B,me,de,Q,0,fe,ne,null)}t.bindFramebuffer(e.FRAMEBUFFER,d),C(r)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,N,W,ae.__webglTexture,0,X(r)):(W===e.TEXTURE_2D||W>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&W<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,N,W,ae.__webglTexture,B),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Le(d,r,v){if(e.bindRenderbuffer(e.RENDERBUFFER,d),r.depthBuffer){const N=r.depthTexture,W=N&&N.isDepthTexture?N.type:null,B=E(r.stencilBuffer,W),fe=r.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ne=X(r);C(r)?o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ne,B,r.width,r.height):v?e.renderbufferStorageMultisample(e.RENDERBUFFER,ne,B,r.width,r.height):e.renderbufferStorage(e.RENDERBUFFER,B,r.width,r.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,fe,e.RENDERBUFFER,d)}else{const N=r.textures;for(let W=0;W<N.length;W++){const B=N[W],fe=s.convert(B.format,B.colorSpace),ne=s.convert(B.type),me=x(B.internalFormat,fe,ne,B.colorSpace),Me=X(r);v&&C(r)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me,me,r.width,r.height):C(r)?o.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me,me,r.width,r.height):e.renderbufferStorage(e.RENDERBUFFER,me,r.width,r.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function xe(d,r){if(r&&r.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(e.FRAMEBUFFER,d),!(r.depthTexture&&r.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const N=i.get(r.depthTexture);N.__renderTarget=r,(!N.__webglTexture||r.depthTexture.image.width!==r.width||r.depthTexture.image.height!==r.height)&&(r.depthTexture.image.width=r.width,r.depthTexture.image.height=r.height,r.depthTexture.needsUpdate=!0),ee(r.depthTexture,0);const W=N.__webglTexture,B=X(r);if(r.depthTexture.format===Yn)C(r)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,W,0,B):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,W,0);else if(r.depthTexture.format===un)C(r)?o.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,W,0,B):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,W,0);else throw new Error("Unknown depthTexture format")}function Fe(d){const r=i.get(d),v=d.isWebGLCubeRenderTarget===!0;if(r.__boundDepthTexture!==d.depthTexture){const N=d.depthTexture;if(r.__depthDisposeCallback&&r.__depthDisposeCallback(),N){const W=()=>{delete r.__boundDepthTexture,delete r.__depthDisposeCallback,N.removeEventListener("dispose",W)};N.addEventListener("dispose",W),r.__depthDisposeCallback=W}r.__boundDepthTexture=N}if(d.depthTexture&&!r.__autoAllocateDepthBuffer){if(v)throw new Error("target.depthTexture not supported in Cube render targets");const N=d.texture.mipmaps;N&&N.length>0?xe(r.__webglFramebuffer[0],d):xe(r.__webglFramebuffer,d)}else if(v){r.__webglDepthbuffer=[];for(let N=0;N<6;N++)if(t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer[N]),r.__webglDepthbuffer[N]===void 0)r.__webglDepthbuffer[N]=e.createRenderbuffer(),Le(r.__webglDepthbuffer[N],d,!1);else{const W=d.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,B=r.__webglDepthbuffer[N];e.bindRenderbuffer(e.RENDERBUFFER,B),e.framebufferRenderbuffer(e.FRAMEBUFFER,W,e.RENDERBUFFER,B)}}else{const N=d.texture.mipmaps;if(N&&N.length>0?t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,r.__webglFramebuffer),r.__webglDepthbuffer===void 0)r.__webglDepthbuffer=e.createRenderbuffer(),Le(r.__webglDepthbuffer,d,!1);else{const W=d.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,B=r.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,B),e.framebufferRenderbuffer(e.FRAMEBUFFER,W,e.RENDERBUFFER,B)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function rt(d,r,v){const N=i.get(d);r!==void 0&&ge(N.__webglFramebuffer,d,d.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),v!==void 0&&Fe(d)}function _(d){const r=d.texture,v=i.get(d),N=i.get(r);d.addEventListener("dispose",G);const W=d.textures,B=d.isWebGLCubeRenderTarget===!0,fe=W.length>1;if(fe||(N.__webglTexture===void 0&&(N.__webglTexture=e.createTexture()),N.__version=r.version,h.memory.textures++),B){v.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(r.mipmaps&&r.mipmaps.length>0){v.__webglFramebuffer[ne]=[];for(let me=0;me<r.mipmaps.length;me++)v.__webglFramebuffer[ne][me]=e.createFramebuffer()}else v.__webglFramebuffer[ne]=e.createFramebuffer()}else{if(r.mipmaps&&r.mipmaps.length>0){v.__webglFramebuffer=[];for(let ne=0;ne<r.mipmaps.length;ne++)v.__webglFramebuffer[ne]=e.createFramebuffer()}else v.__webglFramebuffer=e.createFramebuffer();if(fe)for(let ne=0,me=W.length;ne<me;ne++){const Me=i.get(W[ne]);Me.__webglTexture===void 0&&(Me.__webglTexture=e.createTexture(),h.memory.textures++)}if(d.samples>0&&C(d)===!1){v.__webglMultisampledFramebuffer=e.createFramebuffer(),v.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,v.__webglMultisampledFramebuffer);for(let ne=0;ne<W.length;ne++){const me=W[ne];v.__webglColorRenderbuffer[ne]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,v.__webglColorRenderbuffer[ne]);const Me=s.convert(me.format,me.colorSpace),ae=s.convert(me.type),de=x(me.internalFormat,Me,ae,me.colorSpace,d.isXRRenderTarget===!0),Q=X(d);e.renderbufferStorageMultisample(e.RENDERBUFFER,Q,de,d.width,d.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ne,e.RENDERBUFFER,v.__webglColorRenderbuffer[ne])}e.bindRenderbuffer(e.RENDERBUFFER,null),d.depthBuffer&&(v.__webglDepthRenderbuffer=e.createRenderbuffer(),Le(v.__webglDepthRenderbuffer,d,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(B){t.bindTexture(e.TEXTURE_CUBE_MAP,N.__webglTexture),He(e.TEXTURE_CUBE_MAP,r);for(let ne=0;ne<6;ne++)if(r.mipmaps&&r.mipmaps.length>0)for(let me=0;me<r.mipmaps.length;me++)ge(v.__webglFramebuffer[ne][me],d,r,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ne,me);else ge(v.__webglFramebuffer[ne],d,r,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);l(r)&&a(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(fe){for(let ne=0,me=W.length;ne<me;ne++){const Me=W[ne],ae=i.get(Me);let de=e.TEXTURE_2D;(d.isWebGL3DRenderTarget||d.isWebGLArrayRenderTarget)&&(de=d.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(de,ae.__webglTexture),He(de,Me),ge(v.__webglFramebuffer,d,Me,e.COLOR_ATTACHMENT0+ne,de,0),l(Me)&&a(de)}t.unbindTexture()}else{let ne=e.TEXTURE_2D;if((d.isWebGL3DRenderTarget||d.isWebGLArrayRenderTarget)&&(ne=d.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(ne,N.__webglTexture),He(ne,r),r.mipmaps&&r.mipmaps.length>0)for(let me=0;me<r.mipmaps.length;me++)ge(v.__webglFramebuffer[me],d,r,e.COLOR_ATTACHMENT0,ne,me);else ge(v.__webglFramebuffer,d,r,e.COLOR_ATTACHMENT0,ne,0);l(r)&&a(ne),t.unbindTexture()}d.depthBuffer&&Fe(d)}function Ye(d){const r=d.textures;for(let v=0,N=r.length;v<N;v++){const W=r[v];if(l(W)){const B=I(d),fe=i.get(W).__webglTexture;t.bindTexture(B,fe),a(B),t.unbindTexture()}}}const ye=[],Ue=[];function Se(d){if(d.samples>0){if(C(d)===!1){const r=d.textures,v=d.width,N=d.height;let W=e.COLOR_BUFFER_BIT;const B=d.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,fe=i.get(d),ne=r.length>1;if(ne)for(let Me=0;Me<r.length;Me++)t.bindFramebuffer(e.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+Me,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,fe.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+Me,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,fe.__webglMultisampledFramebuffer);const me=d.texture.mipmaps;me&&me.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,fe.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let Me=0;Me<r.length;Me++){if(d.resolveDepthBuffer&&(d.depthBuffer&&(W|=e.DEPTH_BUFFER_BIT),d.stencilBuffer&&d.resolveStencilBuffer&&(W|=e.STENCIL_BUFFER_BIT)),ne){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,fe.__webglColorRenderbuffer[Me]);const ae=i.get(r[Me]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ae,0)}e.blitFramebuffer(0,0,v,N,0,0,v,N,W,e.NEAREST),T===!0&&(ye.length=0,Ue.length=0,ye.push(e.COLOR_ATTACHMENT0+Me),d.depthBuffer&&d.resolveDepthBuffer===!1&&(ye.push(B),Ue.push(B),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Ue)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ye))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),ne)for(let Me=0;Me<r.length;Me++){t.bindFramebuffer(e.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+Me,e.RENDERBUFFER,fe.__webglColorRenderbuffer[Me]);const ae=i.get(r[Me]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,fe.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+Me,e.TEXTURE_2D,ae,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,fe.__webglMultisampledFramebuffer)}else if(d.depthBuffer&&d.resolveDepthBuffer===!1&&T){const r=d.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[r])}}}function X(d){return Math.min(f.maxSamples,d.samples)}function C(d){const r=i.get(d);return d.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&r.__useRenderToTexture!==!1}function k(d){const r=h.render.frame;w.get(d)!==r&&(w.set(d,r),d.update())}function pe(d,r){const v=d.colorSpace,N=d.format,W=d.type;return d.isCompressedTexture===!0||d.isVideoTexture===!0||v!==vn&&v!==Ft&&(it.getTransfer(v)===$e?(N!==xt||W!==It)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",v)),r}function le(d){return typeof HTMLImageElement<"u"&&d instanceof HTMLImageElement?(A.width=d.naturalWidth||d.width,A.height=d.naturalHeight||d.height):typeof VideoFrame<"u"&&d instanceof VideoFrame?(A.width=d.displayWidth,A.height=d.displayHeight):(A.width=d.width,A.height=d.height),A}this.allocateTextureUnit=K,this.resetTextureUnits=L,this.setTexture2D=ee,this.setTexture2DArray=$,this.setTexture3D=ce,this.setTextureCube=z,this.rebindTextures=rt,this.setupRenderTarget=_,this.updateRenderTargetMipmap=Ye,this.updateMultisampleRenderTarget=Se,this.setupDepthRenderbuffer=Fe,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=C}function Kf(e,n){function t(i,f=Ft){let s;const h=it.getTransfer(f);if(i===It)return e.UNSIGNED_BYTE;if(i===_r)return e.UNSIGNED_SHORT_4_4_4_4;if(i===vr)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Aa)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===Ra)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===Ca)return e.BYTE;if(i===ba)return e.SHORT;if(i===hn)return e.UNSIGNED_SHORT;if(i===Er)return e.INT;if(i===Qt)return e.UNSIGNED_INT;if(i===Dt)return e.FLOAT;if(i===_n)return e.HALF_FLOAT;if(i===Pa)return e.ALPHA;if(i===La)return e.RGB;if(i===xt)return e.RGBA;if(i===Yn)return e.DEPTH_COMPONENT;if(i===un)return e.DEPTH_STENCIL;if(i===Ua)return e.RED;if(i===Sr)return e.RED_INTEGER;if(i===Da)return e.RG;if(i===Mr)return e.RG_INTEGER;if(i===Tr)return e.RGBA_INTEGER;if(i===An||i===Rn||i===Cn||i===bn)if(h===$e)if(s=n.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===An)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Rn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Cn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===bn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=n.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===An)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Rn)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Cn)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===bn)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ii||i===ri||i===ai||i===oi)if(s=n.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===ii)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===ri)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ai)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===oi)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===si||i===ci||i===li)if(s=n.get("WEBGL_compressed_texture_etc"),s!==null){if(i===si||i===ci)return h===$e?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===li)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===fi||i===di||i===ui||i===pi||i===hi||i===mi||i===_i||i===vi||i===gi||i===Ei||i===Si||i===Mi||i===Ti||i===xi)if(s=n.get("WEBGL_compressed_texture_astc"),s!==null){if(i===fi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===di)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ui)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===pi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===hi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===mi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===_i)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===vi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===gi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ei)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Si)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Mi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ti)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===xi)return h===$e?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ai||i===Ri||i===Ci)if(s=n.get("EXT_texture_compression_bptc"),s!==null){if(i===Ai)return h===$e?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ri)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ci)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===bi||i===Pi||i===Li||i===Ui)if(s=n.get("EXT_texture_compression_rgtc"),s!==null){if(i===bi)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Pi)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Li)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ui)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===$t?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const qf=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zf=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class $f{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new gr(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new yt({vertexShader:qf,fragmentShader:Zf,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new St(new qn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Qf extends zr{constructor(n,t){super();const i=this;let f=null,s=1,h=null,o="local-floor",T=1,A=null,w=null,M=null,S=null,P=null,y=null;const D=typeof XRWebGLBinding<"u",l=new $f,a={},I=t.getContextAttributes();let x=null,E=null;const H=[],U=[],G=new dt;let V=null;const p=new cn;p.viewport=new ft;const u=new cn;u.viewport=new ft;const m=[p,u],L=new Wr;let K=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let j=H[Y];return j===void 0&&(j=new Tn,H[Y]=j),j.getTargetRaySpace()},this.getControllerGrip=function(Y){let j=H[Y];return j===void 0&&(j=new Tn,H[Y]=j),j.getGripSpace()},this.getHand=function(Y){let j=H[Y];return j===void 0&&(j=new Tn,H[Y]=j),j.getHandSpace()};function ee(Y){const j=U.indexOf(Y.inputSource);if(j===-1)return;const ge=H[j];ge!==void 0&&(ge.update(Y.inputSource,Y.frame,A||h),ge.dispatchEvent({type:Y.type,data:Y.inputSource}))}function $(){f.removeEventListener("select",ee),f.removeEventListener("selectstart",ee),f.removeEventListener("selectend",ee),f.removeEventListener("squeeze",ee),f.removeEventListener("squeezestart",ee),f.removeEventListener("squeezeend",ee),f.removeEventListener("end",$),f.removeEventListener("inputsourceschange",ce);for(let Y=0;Y<H.length;Y++){const j=U[Y];j!==null&&(U[Y]=null,H[Y].disconnect(j))}K=null,q=null,l.reset();for(const Y in a)delete a[Y];n.setRenderTarget(x),P=null,S=null,M=null,f=null,E=null,We.stop(),i.isPresenting=!1,n.setPixelRatio(V),n.setSize(G.width,G.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){s=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return A||h},this.setReferenceSpace=function(Y){A=Y},this.getBaseLayer=function(){return S!==null?S:P},this.getBinding=function(){return M===null&&D&&(M=new XRWebGLBinding(f,t)),M},this.getFrame=function(){return y},this.getSession=function(){return f},this.setSession=async function(Y){if(f=Y,f!==null){if(x=n.getRenderTarget(),f.addEventListener("select",ee),f.addEventListener("selectstart",ee),f.addEventListener("selectend",ee),f.addEventListener("squeeze",ee),f.addEventListener("squeezestart",ee),f.addEventListener("squeezeend",ee),f.addEventListener("end",$),f.addEventListener("inputsourceschange",ce),I.xrCompatible!==!0&&await t.makeXRCompatible(),V=n.getPixelRatio(),n.getSize(G),D&&"createProjectionLayer"in XRWebGLBinding.prototype){let ge=null,Le=null,xe=null;I.depth&&(xe=I.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ge=I.stencil?un:Yn,Le=I.stencil?$t:Qt);const Fe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:s};M=this.getBinding(),S=M.createProjectionLayer(Fe),f.updateRenderState({layers:[S]}),n.setPixelRatio(1),n.setSize(S.textureWidth,S.textureHeight,!1),E=new Ht(S.textureWidth,S.textureHeight,{format:xt,type:It,depthTexture:new pr(S.textureWidth,S.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,ge),stencilBuffer:I.stencil,colorSpace:n.outputColorSpace,samples:I.antialias?4:0,resolveDepthBuffer:S.ignoreDepthValues===!1,resolveStencilBuffer:S.ignoreDepthValues===!1})}else{const ge={antialias:I.antialias,alpha:!0,depth:I.depth,stencil:I.stencil,framebufferScaleFactor:s};P=new XRWebGLLayer(f,t,ge),f.updateRenderState({baseLayer:P}),n.setPixelRatio(1),n.setSize(P.framebufferWidth,P.framebufferHeight,!1),E=new Ht(P.framebufferWidth,P.framebufferHeight,{format:xt,type:It,colorSpace:n.outputColorSpace,stencilBuffer:I.stencil,resolveDepthBuffer:P.ignoreDepthValues===!1,resolveStencilBuffer:P.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(T),A=null,h=await f.requestReferenceSpace(o),We.setContext(f),We.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(f!==null)return f.environmentBlendMode},this.getDepthTexture=function(){return l.getDepthTexture()};function ce(Y){for(let j=0;j<Y.removed.length;j++){const ge=Y.removed[j],Le=U.indexOf(ge);Le>=0&&(U[Le]=null,H[Le].disconnect(ge))}for(let j=0;j<Y.added.length;j++){const ge=Y.added[j];let Le=U.indexOf(ge);if(Le===-1){for(let Fe=0;Fe<H.length;Fe++)if(Fe>=U.length){U.push(ge),Le=Fe;break}else if(U[Fe]===null){U[Fe]=ge,Le=Fe;break}if(Le===-1)break}const xe=H[Le];xe&&xe.connect(ge)}}const z=new Ge,Ae=new Ge;function Ce(Y,j,ge){z.setFromMatrixPosition(j.matrixWorld),Ae.setFromMatrixPosition(ge.matrixWorld);const Le=z.distanceTo(Ae),xe=j.projectionMatrix.elements,Fe=ge.projectionMatrix.elements,rt=xe[14]/(xe[10]-1),_=xe[14]/(xe[10]+1),Ye=(xe[9]+1)/xe[5],ye=(xe[9]-1)/xe[5],Ue=(xe[8]-1)/xe[0],Se=(Fe[8]+1)/Fe[0],X=rt*Ue,C=rt*Se,k=Le/(-Ue+Se),pe=k*-Ue;if(j.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(pe),Y.translateZ(k),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),xe[10]===-1)Y.projectionMatrix.copy(j.projectionMatrix),Y.projectionMatrixInverse.copy(j.projectionMatrixInverse);else{const le=rt+k,d=_+k,r=X-pe,v=C+(Le-pe),N=Ye*_/d*le,W=ye*_/d*le;Y.projectionMatrix.makePerspective(r,v,N,W,le,d),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function Ne(Y,j){j===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(j.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(f===null)return;let j=Y.near,ge=Y.far;l.texture!==null&&(l.depthNear>0&&(j=l.depthNear),l.depthFar>0&&(ge=l.depthFar)),L.near=u.near=p.near=j,L.far=u.far=p.far=ge,(K!==L.near||q!==L.far)&&(f.updateRenderState({depthNear:L.near,depthFar:L.far}),K=L.near,q=L.far),L.layers.mask=Y.layers.mask|6,p.layers.mask=L.layers.mask&3,u.layers.mask=L.layers.mask&5;const Le=Y.parent,xe=L.cameras;Ne(L,Le);for(let Fe=0;Fe<xe.length;Fe++)Ne(xe[Fe],Le);xe.length===2?Ce(L,p,u):L.projectionMatrix.copy(p.projectionMatrix),He(Y,L,Le)};function He(Y,j,ge){ge===null?Y.matrix.copy(j.matrixWorld):(Y.matrix.copy(ge.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(j.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(j.projectionMatrix),Y.projectionMatrixInverse.copy(j.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Xr*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(S===null&&P===null))return T},this.setFoveation=function(Y){T=Y,S!==null&&(S.fixedFoveation=Y),P!==null&&P.fixedFoveation!==void 0&&(P.fixedFoveation=Y)},this.hasDepthSensing=function(){return l.texture!==null},this.getDepthSensingMesh=function(){return l.getMesh(L)},this.getCameraTexture=function(Y){return a[Y]};let je=null;function Qe(Y,j){if(w=j.getViewerPose(A||h),y=j,w!==null){const ge=w.views;P!==null&&(n.setRenderTargetFramebuffer(E,P.framebuffer),n.setRenderTarget(E));let Le=!1;ge.length!==L.cameras.length&&(L.cameras.length=0,Le=!0);for(let _=0;_<ge.length;_++){const Ye=ge[_];let ye=null;if(P!==null)ye=P.getViewport(Ye);else{const Se=M.getViewSubImage(S,Ye);ye=Se.viewport,_===0&&(n.setRenderTargetTextures(E,Se.colorTexture,Se.depthStencilTexture),n.setRenderTarget(E))}let Ue=m[_];Ue===void 0&&(Ue=new cn,Ue.layers.enable(_),Ue.viewport=new ft,m[_]=Ue),Ue.matrix.fromArray(Ye.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(Ye.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(ye.x,ye.y,ye.width,ye.height),_===0&&(L.matrix.copy(Ue.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Le===!0&&L.cameras.push(Ue)}const xe=f.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&f.depthUsage=="gpu-optimized"&&D){M=i.getBinding();const _=M.getDepthInformation(ge[0]);_&&_.isValid&&_.texture&&l.init(_,f.renderState)}if(xe&&xe.includes("camera-access")&&D){n.state.unbindTexture(),M=i.getBinding();for(let _=0;_<ge.length;_++){const Ye=ge[_].camera;if(Ye){let ye=a[Ye];ye||(ye=new gr,a[Ye]=ye);const Ue=M.getCameraImage(Ye);ye.sourceTexture=Ue}}}}for(let ge=0;ge<H.length;ge++){const Le=U[ge],xe=H[ge];Le!==null&&xe!==void 0&&xe.update(Le,j,A||h)}je&&je(Y,j),j.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:j}),y=null}const We=new Pr;We.setAnimationLoop(Qe),this.setAnimationLoop=function(Y){je=Y},this.dispose=function(){}}}const Pt=new Rr,Jf=new qt;function jf(e,n){function t(l,a){l.matrixAutoUpdate===!0&&l.updateMatrix(),a.value.copy(l.matrix)}function i(l,a){a.color.getRGB(l.fogColor.value,Ar(e)),a.isFog?(l.fogNear.value=a.near,l.fogFar.value=a.far):a.isFogExp2&&(l.fogDensity.value=a.density)}function f(l,a,I,x,E){a.isMeshBasicMaterial||a.isMeshLambertMaterial?s(l,a):a.isMeshToonMaterial?(s(l,a),M(l,a)):a.isMeshPhongMaterial?(s(l,a),w(l,a)):a.isMeshStandardMaterial?(s(l,a),S(l,a),a.isMeshPhysicalMaterial&&P(l,a,E)):a.isMeshMatcapMaterial?(s(l,a),y(l,a)):a.isMeshDepthMaterial?s(l,a):a.isMeshDistanceMaterial?(s(l,a),D(l,a)):a.isMeshNormalMaterial?s(l,a):a.isLineBasicMaterial?(h(l,a),a.isLineDashedMaterial&&o(l,a)):a.isPointsMaterial?T(l,a,I,x):a.isSpriteMaterial?A(l,a):a.isShadowMaterial?(l.color.value.copy(a.color),l.opacity.value=a.opacity):a.isShaderMaterial&&(a.uniformsNeedUpdate=!1)}function s(l,a){l.opacity.value=a.opacity,a.color&&l.diffuse.value.copy(a.color),a.emissive&&l.emissive.value.copy(a.emissive).multiplyScalar(a.emissiveIntensity),a.map&&(l.map.value=a.map,t(a.map,l.mapTransform)),a.alphaMap&&(l.alphaMap.value=a.alphaMap,t(a.alphaMap,l.alphaMapTransform)),a.bumpMap&&(l.bumpMap.value=a.bumpMap,t(a.bumpMap,l.bumpMapTransform),l.bumpScale.value=a.bumpScale,a.side===_t&&(l.bumpScale.value*=-1)),a.normalMap&&(l.normalMap.value=a.normalMap,t(a.normalMap,l.normalMapTransform),l.normalScale.value.copy(a.normalScale),a.side===_t&&l.normalScale.value.negate()),a.displacementMap&&(l.displacementMap.value=a.displacementMap,t(a.displacementMap,l.displacementMapTransform),l.displacementScale.value=a.displacementScale,l.displacementBias.value=a.displacementBias),a.emissiveMap&&(l.emissiveMap.value=a.emissiveMap,t(a.emissiveMap,l.emissiveMapTransform)),a.specularMap&&(l.specularMap.value=a.specularMap,t(a.specularMap,l.specularMapTransform)),a.alphaTest>0&&(l.alphaTest.value=a.alphaTest);const I=n.get(a),x=I.envMap,E=I.envMapRotation;x&&(l.envMap.value=x,Pt.copy(E),Pt.x*=-1,Pt.y*=-1,Pt.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Pt.y*=-1,Pt.z*=-1),l.envMapRotation.value.setFromMatrix4(Jf.makeRotationFromEuler(Pt)),l.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,l.reflectivity.value=a.reflectivity,l.ior.value=a.ior,l.refractionRatio.value=a.refractionRatio),a.lightMap&&(l.lightMap.value=a.lightMap,l.lightMapIntensity.value=a.lightMapIntensity,t(a.lightMap,l.lightMapTransform)),a.aoMap&&(l.aoMap.value=a.aoMap,l.aoMapIntensity.value=a.aoMapIntensity,t(a.aoMap,l.aoMapTransform))}function h(l,a){l.diffuse.value.copy(a.color),l.opacity.value=a.opacity,a.map&&(l.map.value=a.map,t(a.map,l.mapTransform))}function o(l,a){l.dashSize.value=a.dashSize,l.totalSize.value=a.dashSize+a.gapSize,l.scale.value=a.scale}function T(l,a,I,x){l.diffuse.value.copy(a.color),l.opacity.value=a.opacity,l.size.value=a.size*I,l.scale.value=x*.5,a.map&&(l.map.value=a.map,t(a.map,l.uvTransform)),a.alphaMap&&(l.alphaMap.value=a.alphaMap,t(a.alphaMap,l.alphaMapTransform)),a.alphaTest>0&&(l.alphaTest.value=a.alphaTest)}function A(l,a){l.diffuse.value.copy(a.color),l.opacity.value=a.opacity,l.rotation.value=a.rotation,a.map&&(l.map.value=a.map,t(a.map,l.mapTransform)),a.alphaMap&&(l.alphaMap.value=a.alphaMap,t(a.alphaMap,l.alphaMapTransform)),a.alphaTest>0&&(l.alphaTest.value=a.alphaTest)}function w(l,a){l.specular.value.copy(a.specular),l.shininess.value=Math.max(a.shininess,1e-4)}function M(l,a){a.gradientMap&&(l.gradientMap.value=a.gradientMap)}function S(l,a){l.metalness.value=a.metalness,a.metalnessMap&&(l.metalnessMap.value=a.metalnessMap,t(a.metalnessMap,l.metalnessMapTransform)),l.roughness.value=a.roughness,a.roughnessMap&&(l.roughnessMap.value=a.roughnessMap,t(a.roughnessMap,l.roughnessMapTransform)),a.envMap&&(l.envMapIntensity.value=a.envMapIntensity)}function P(l,a,I){l.ior.value=a.ior,a.sheen>0&&(l.sheenColor.value.copy(a.sheenColor).multiplyScalar(a.sheen),l.sheenRoughness.value=a.sheenRoughness,a.sheenColorMap&&(l.sheenColorMap.value=a.sheenColorMap,t(a.sheenColorMap,l.sheenColorMapTransform)),a.sheenRoughnessMap&&(l.sheenRoughnessMap.value=a.sheenRoughnessMap,t(a.sheenRoughnessMap,l.sheenRoughnessMapTransform))),a.clearcoat>0&&(l.clearcoat.value=a.clearcoat,l.clearcoatRoughness.value=a.clearcoatRoughness,a.clearcoatMap&&(l.clearcoatMap.value=a.clearcoatMap,t(a.clearcoatMap,l.clearcoatMapTransform)),a.clearcoatRoughnessMap&&(l.clearcoatRoughnessMap.value=a.clearcoatRoughnessMap,t(a.clearcoatRoughnessMap,l.clearcoatRoughnessMapTransform)),a.clearcoatNormalMap&&(l.clearcoatNormalMap.value=a.clearcoatNormalMap,t(a.clearcoatNormalMap,l.clearcoatNormalMapTransform),l.clearcoatNormalScale.value.copy(a.clearcoatNormalScale),a.side===_t&&l.clearcoatNormalScale.value.negate())),a.dispersion>0&&(l.dispersion.value=a.dispersion),a.iridescence>0&&(l.iridescence.value=a.iridescence,l.iridescenceIOR.value=a.iridescenceIOR,l.iridescenceThicknessMinimum.value=a.iridescenceThicknessRange[0],l.iridescenceThicknessMaximum.value=a.iridescenceThicknessRange[1],a.iridescenceMap&&(l.iridescenceMap.value=a.iridescenceMap,t(a.iridescenceMap,l.iridescenceMapTransform)),a.iridescenceThicknessMap&&(l.iridescenceThicknessMap.value=a.iridescenceThicknessMap,t(a.iridescenceThicknessMap,l.iridescenceThicknessMapTransform))),a.transmission>0&&(l.transmission.value=a.transmission,l.transmissionSamplerMap.value=I.texture,l.transmissionSamplerSize.value.set(I.width,I.height),a.transmissionMap&&(l.transmissionMap.value=a.transmissionMap,t(a.transmissionMap,l.transmissionMapTransform)),l.thickness.value=a.thickness,a.thicknessMap&&(l.thicknessMap.value=a.thicknessMap,t(a.thicknessMap,l.thicknessMapTransform)),l.attenuationDistance.value=a.attenuationDistance,l.attenuationColor.value.copy(a.attenuationColor)),a.anisotropy>0&&(l.anisotropyVector.value.set(a.anisotropy*Math.cos(a.anisotropyRotation),a.anisotropy*Math.sin(a.anisotropyRotation)),a.anisotropyMap&&(l.anisotropyMap.value=a.anisotropyMap,t(a.anisotropyMap,l.anisotropyMapTransform))),l.specularIntensity.value=a.specularIntensity,l.specularColor.value.copy(a.specularColor),a.specularColorMap&&(l.specularColorMap.value=a.specularColorMap,t(a.specularColorMap,l.specularColorMapTransform)),a.specularIntensityMap&&(l.specularIntensityMap.value=a.specularIntensityMap,t(a.specularIntensityMap,l.specularIntensityMapTransform))}function y(l,a){a.matcap&&(l.matcap.value=a.matcap)}function D(l,a){const I=n.get(a).light;l.referencePosition.value.setFromMatrixPosition(I.matrixWorld),l.nearDistance.value=I.shadow.camera.near,l.farDistance.value=I.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:f}}function ed(e,n,t,i){let f={},s={},h=[];const o=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function T(I,x){const E=x.program;i.uniformBlockBinding(I,E)}function A(I,x){let E=f[I.id];E===void 0&&(y(I),E=w(I),f[I.id]=E,I.addEventListener("dispose",l));const H=x.program;i.updateUBOMapping(I,H);const U=n.render.frame;s[I.id]!==U&&(S(I),s[I.id]=U)}function w(I){const x=M();I.__bindingPointIndex=x;const E=e.createBuffer(),H=I.__size,U=I.usage;return e.bindBuffer(e.UNIFORM_BUFFER,E),e.bufferData(e.UNIFORM_BUFFER,H,U),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,x,E),E}function M(){for(let I=0;I<o;I++)if(h.indexOf(I)===-1)return h.push(I),I;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function S(I){const x=f[I.id],E=I.uniforms,H=I.__cache;e.bindBuffer(e.UNIFORM_BUFFER,x);for(let U=0,G=E.length;U<G;U++){const V=Array.isArray(E[U])?E[U]:[E[U]];for(let p=0,u=V.length;p<u;p++){const m=V[p];if(P(m,U,p,H)===!0){const L=m.__offset,K=Array.isArray(m.value)?m.value:[m.value];let q=0;for(let ee=0;ee<K.length;ee++){const $=K[ee],ce=D($);typeof $=="number"||typeof $=="boolean"?(m.__data[0]=$,e.bufferSubData(e.UNIFORM_BUFFER,L+q,m.__data)):$.isMatrix3?(m.__data[0]=$.elements[0],m.__data[1]=$.elements[1],m.__data[2]=$.elements[2],m.__data[3]=0,m.__data[4]=$.elements[3],m.__data[5]=$.elements[4],m.__data[6]=$.elements[5],m.__data[7]=0,m.__data[8]=$.elements[6],m.__data[9]=$.elements[7],m.__data[10]=$.elements[8],m.__data[11]=0):($.toArray(m.__data,q),q+=ce.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,L,m.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function P(I,x,E,H){const U=I.value,G=x+"_"+E;if(H[G]===void 0)return typeof U=="number"||typeof U=="boolean"?H[G]=U:H[G]=U.clone(),!0;{const V=H[G];if(typeof U=="number"||typeof U=="boolean"){if(V!==U)return H[G]=U,!0}else if(V.equals(U)===!1)return V.copy(U),!0}return!1}function y(I){const x=I.uniforms;let E=0;const H=16;for(let G=0,V=x.length;G<V;G++){const p=Array.isArray(x[G])?x[G]:[x[G]];for(let u=0,m=p.length;u<m;u++){const L=p[u],K=Array.isArray(L.value)?L.value:[L.value];for(let q=0,ee=K.length;q<ee;q++){const $=K[q],ce=D($),z=E%H,Ae=z%ce.boundary,Ce=z+Ae;E+=Ae,Ce!==0&&H-Ce<ce.storage&&(E+=H-Ce),L.__data=new Float32Array(ce.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=E,E+=ce.storage}}}const U=E%H;return U>0&&(E+=H-U),I.__size=E,I.__cache={},this}function D(I){const x={boundary:0,storage:0};return typeof I=="number"||typeof I=="boolean"?(x.boundary=4,x.storage=4):I.isVector2?(x.boundary=8,x.storage=8):I.isVector3||I.isColor?(x.boundary=16,x.storage=12):I.isVector4?(x.boundary=16,x.storage=16):I.isMatrix3?(x.boundary=48,x.storage=48):I.isMatrix4?(x.boundary=64,x.storage=64):I.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",I),x}function l(I){const x=I.target;x.removeEventListener("dispose",l);const E=h.indexOf(x.__bindingPointIndex);h.splice(E,1),e.deleteBuffer(f[x.id]),delete f[x.id],delete s[x.id]}function a(){for(const I in f)e.deleteBuffer(f[I]);h=[],f={},s={}}return{bind:T,update:A,dispose:a}}class td{constructor(n={}){const{canvas:t=Gr(),context:i=null,depth:f=!0,stencil:s=!1,alpha:h=!1,antialias:o=!1,premultipliedAlpha:T=!0,preserveDrawingBuffer:A=!1,powerPreference:w="default",failIfMajorPerformanceCaveat:M=!1,reversedDepthBuffer:S=!1}=n;this.isWebGLRenderer=!0;let P;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");P=i.getContextAttributes().alpha}else P=h;const y=new Uint32Array(4),D=new Int32Array(4);let l=null,a=null;const I=[],x=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=At,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const E=this;let H=!1;this._outputColorSpace=Hr;let U=0,G=0,V=null,p=-1,u=null;const m=new ft,L=new ft;let K=null;const q=new Je(0);let ee=0,$=t.width,ce=t.height,z=1,Ae=null,Ce=null;const Ne=new ft(0,0,$,ce),He=new ft(0,0,$,ce);let je=!1;const Qe=new ur;let We=!1,Y=!1;const j=new qt,ge=new Ge,Le=new ft,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Fe=!1;function rt(){return V===null?z:1}let _=i;function Ye(c,R){return t.getContext(c,R)}try{const c={alpha:!0,depth:f,stencil:s,antialias:o,premultipliedAlpha:T,preserveDrawingBuffer:A,powerPreference:w,failIfMajorPerformanceCaveat:M};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Vr}`),t.addEventListener("webglcontextlost",se,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",re,!1),_===null){const R="webgl2";if(_=Ye(R,c),_===null)throw Ye(R)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(c){throw console.error("THREE.WebGLRenderer: "+c.message),c}let ye,Ue,Se,X,C,k,pe,le,d,r,v,N,W,B,fe,ne,me,Me,ae,de,Q,te,J,be;function g(){ye=new fl(_),ye.init(),te=new Kf(_,ye),Ue=new il(_,ye,n,te),Se=new Xf(_,ye),Ue.reversedDepthBuffer&&S&&Se.buffers.depth.setReversed(!0),X=new pl(_),C=new wf,k=new Yf(_,ye,Se,C,Ue,te,X),pe=new al(E),le=new ll(E),d=new Eo(_),J=new tl(_,d),r=new dl(_,d,X,J),v=new ml(_,r,d,X),ae=new hl(_,Ue,k),ne=new rl(C),N=new Df(E,pe,le,ye,Ue,J,ne),W=new jf(E,C),B=new yf,fe=new Hf(ye),Me=new el(E,pe,le,Se,v,P,T),me=new zf(E,v,Ue),be=new ed(_,X,Ue,Se),de=new nl(_,ye,X),Q=new ul(_,ye,X),X.programs=N.programs,E.capabilities=Ue,E.extensions=ye,E.properties=C,E.renderLists=B,E.shadowMap=me,E.state=Se,E.info=X}g();const ie=new Qf(E,_);this.xr=ie,this.getContext=function(){return _},this.getContextAttributes=function(){return _.getContextAttributes()},this.forceContextLoss=function(){const c=ye.get("WEBGL_lose_context");c&&c.loseContext()},this.forceContextRestore=function(){const c=ye.get("WEBGL_lose_context");c&&c.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(c){c!==void 0&&(z=c,this.setSize($,ce,!1))},this.getSize=function(c){return c.set($,ce)},this.setSize=function(c,R,O=!0){if(ie.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}$=c,ce=R,t.width=Math.floor(c*z),t.height=Math.floor(R*z),O===!0&&(t.style.width=c+"px",t.style.height=R+"px"),this.setViewport(0,0,c,R)},this.getDrawingBufferSize=function(c){return c.set($*z,ce*z).floor()},this.setDrawingBufferSize=function(c,R,O){$=c,ce=R,z=O,t.width=Math.floor(c*O),t.height=Math.floor(R*O),this.setViewport(0,0,c,R)},this.getCurrentViewport=function(c){return c.copy(m)},this.getViewport=function(c){return c.copy(Ne)},this.setViewport=function(c,R,O,F){c.isVector4?Ne.set(c.x,c.y,c.z,c.w):Ne.set(c,R,O,F),Se.viewport(m.copy(Ne).multiplyScalar(z).round())},this.getScissor=function(c){return c.copy(He)},this.setScissor=function(c,R,O,F){c.isVector4?He.set(c.x,c.y,c.z,c.w):He.set(c,R,O,F),Se.scissor(L.copy(He).multiplyScalar(z).round())},this.getScissorTest=function(){return je},this.setScissorTest=function(c){Se.setScissorTest(je=c)},this.setOpaqueSort=function(c){Ae=c},this.setTransparentSort=function(c){Ce=c},this.getClearColor=function(c){return c.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(c=!0,R=!0,O=!0){let F=0;if(c){let b=!1;if(V!==null){const oe=V.texture.format;b=oe===Tr||oe===Mr||oe===Sr}if(b){const oe=V.texture.type,he=oe===It||oe===Qt||oe===hn||oe===$t||oe===_r||oe===vr,Te=Me.getClearColor(),ve=Me.getClearAlpha(),De=Te.r,Ie=Te.g,Re=Te.b;he?(y[0]=De,y[1]=Ie,y[2]=Re,y[3]=ve,_.clearBufferuiv(_.COLOR,0,y)):(D[0]=De,D[1]=Ie,D[2]=Re,D[3]=ve,_.clearBufferiv(_.COLOR,0,D))}else F|=_.COLOR_BUFFER_BIT}R&&(F|=_.DEPTH_BUFFER_BIT),O&&(F|=_.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),_.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",se,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",re,!1),Me.dispose(),B.dispose(),fe.dispose(),C.dispose(),pe.dispose(),le.dispose(),v.dispose(),J.dispose(),be.dispose(),N.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",vt),ie.removeEventListener("sessionend",$n),Rt.stop()};function se(c){c.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),H=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),H=!1;const c=X.autoReset,R=me.enabled,O=me.autoUpdate,F=me.needsUpdate,b=me.type;g(),X.autoReset=c,me.enabled=R,me.autoUpdate=O,me.needsUpdate=F,me.type=b}function re(c){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",c.statusMessage)}function Z(c){const R=c.target;R.removeEventListener("dispose",Z),Ee(R)}function Ee(c){we(c),C.remove(c)}function we(c){const R=C.get(c).programs;R!==void 0&&(R.forEach(function(O){N.releaseProgram(O)}),c.isShaderMaterial&&N.releaseShaderCache(c))}this.renderBufferDirect=function(c,R,O,F,b,oe){R===null&&(R=xe);const he=b.isMesh&&b.matrixWorld.determinant()<0,Te=Ir(c,R,O,F,b);Se.setMaterial(F,he);let ve=O.index,De=1;if(F.wireframe===!0){if(ve=r.getWireframeAttribute(O),ve===void 0)return;De=2}const Ie=O.drawRange,Re=O.attributes.position;let Be=Ie.start*De,Xe=(Ie.start+Ie.count)*De;oe!==null&&(Be=Math.max(Be,oe.start*De),Xe=Math.min(Xe,(oe.start+oe.count)*De)),ve!==null?(Be=Math.max(Be,0),Xe=Math.min(Xe,ve.count)):Re!=null&&(Be=Math.max(Be,0),Xe=Math.min(Xe,Re.count));const nt=Xe-Be;if(nt<0||nt===1/0)return;J.setup(b,F,Te,O,ve);let Ze,Ke=de;if(ve!==null&&(Ze=d.get(ve),Ke=Q,Ke.setIndex(Ze)),b.isMesh)F.wireframe===!0?(Se.setLineWidth(F.wireframeLinewidth*rt()),Ke.setMode(_.LINES)):Ke.setMode(_.TRIANGLES);else if(b.isLine){let Pe=F.linewidth;Pe===void 0&&(Pe=1),Se.setLineWidth(Pe*rt()),b.isLineSegments?Ke.setMode(_.LINES):b.isLineLoop?Ke.setMode(_.LINE_LOOP):Ke.setMode(_.LINE_STRIP)}else b.isPoints?Ke.setMode(_.POINTS):b.isSprite&&Ke.setMode(_.TRIANGLES);if(b.isBatchedMesh)if(b._multiDrawInstances!==null)Nn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ke.renderMultiDrawInstances(b._multiDrawStarts,b._multiDrawCounts,b._multiDrawCount,b._multiDrawInstances);else if(ye.get("WEBGL_multi_draw"))Ke.renderMultiDraw(b._multiDrawStarts,b._multiDrawCounts,b._multiDrawCount);else{const Pe=b._multiDrawStarts,et=b._multiDrawCounts,Ve=b._multiDrawCount,ut=ve?d.get(ve).bytesPerElement:1,Nt=C.get(F).currentProgram.getUniforms();for(let pt=0;pt<Ve;pt++)Nt.setValue(_,"_gl_DrawID",pt),Ke.render(Pe[pt]/ut,et[pt])}else if(b.isInstancedMesh)Ke.renderInstances(Be,nt,b.count);else if(O.isInstancedBufferGeometry){const Pe=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,et=Math.min(O.instanceCount,Pe);Ke.renderInstances(Be,nt,et)}else Ke.render(Be,nt)};function qe(c,R,O){c.transparent===!0&&c.side===Et&&c.forceSinglePass===!1?(c.side=_t,c.needsUpdate=!0,en(c,R,O),c.side=Zt,c.needsUpdate=!0,en(c,R,O),c.side=Et):en(c,R,O)}this.compile=function(c,R,O=null){O===null&&(O=c),a=fe.get(O),a.init(R),x.push(a),O.traverseVisible(function(b){b.isLight&&b.layers.test(R.layers)&&(a.pushLight(b),b.castShadow&&a.pushShadow(b))}),c!==O&&c.traverseVisible(function(b){b.isLight&&b.layers.test(R.layers)&&(a.pushLight(b),b.castShadow&&a.pushShadow(b))}),a.setupLights();const F=new Set;return c.traverse(function(b){if(!(b.isMesh||b.isPoints||b.isLine||b.isSprite))return;const oe=b.material;if(oe)if(Array.isArray(oe))for(let he=0;he<oe.length;he++){const Te=oe[he];qe(Te,O,b),F.add(Te)}else qe(oe,O,b),F.add(oe)}),a=x.pop(),F},this.compileAsync=function(c,R,O=null){const F=this.compile(c,R,O);return new Promise(b=>{function oe(){if(F.forEach(function(he){C.get(he).currentProgram.isReady()&&F.delete(he)}),F.size===0){b(c);return}setTimeout(oe,10)}ye.get("KHR_parallel_shader_compile")!==null?oe():setTimeout(oe,10)})};let ze=null;function Mt(c){ze&&ze(c)}function vt(){Rt.stop()}function $n(){Rt.start()}const Rt=new Pr;Rt.setAnimationLoop(Mt),typeof self<"u"&&Rt.setContext(self),this.setAnimationLoop=function(c){ze=c,ie.setAnimationLoop(c),c===null?Rt.stop():Rt.start()},ie.addEventListener("sessionstart",vt),ie.addEventListener("sessionend",$n),this.render=function(c,R){if(R!==void 0&&R.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(H===!0)return;if(c.matrixWorldAutoUpdate===!0&&c.updateMatrixWorld(),R.parent===null&&R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(R),R=ie.getCamera()),c.isScene===!0&&c.onBeforeRender(E,c,R,V),a=fe.get(c,x.length),a.init(R),x.push(a),j.multiplyMatrices(R.projectionMatrix,R.matrixWorldInverse),Qe.setFromProjectionMatrix(j,ni,R.reversedDepth),Y=this.localClippingEnabled,We=ne.init(this.clippingPlanes,Y),l=B.get(c,I.length),l.init(),I.push(l),ie.enabled===!0&&ie.isPresenting===!0){const oe=E.xr.getDepthSensingMesh();oe!==null&&Sn(oe,R,-1/0,E.sortObjects)}Sn(c,R,0,E.sortObjects),l.finish(),E.sortObjects===!0&&l.sort(Ae,Ce),Fe=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Fe&&Me.addToRenderList(l,c),this.info.render.frame++,We===!0&&ne.beginShadows();const O=a.state.shadowsArray;me.render(O,c,R),We===!0&&ne.endShadows(),this.info.autoReset===!0&&this.info.reset();const F=l.opaque,b=l.transmissive;if(a.setupLights(),R.isArrayCamera){const oe=R.cameras;if(b.length>0)for(let he=0,Te=oe.length;he<Te;he++){const ve=oe[he];Jn(F,b,c,ve)}Fe&&Me.render(c);for(let he=0,Te=oe.length;he<Te;he++){const ve=oe[he];Qn(l,c,ve,ve.viewport)}}else b.length>0&&Jn(F,b,c,R),Fe&&Me.render(c),Qn(l,c,R);V!==null&&G===0&&(k.updateMultisampleRenderTarget(V),k.updateRenderTargetMipmap(V)),c.isScene===!0&&c.onAfterRender(E,c,R),J.resetDefaultState(),p=-1,u=null,x.pop(),x.length>0?(a=x[x.length-1],We===!0&&ne.setGlobalState(E.clippingPlanes,a.state.camera)):a=null,I.pop(),I.length>0?l=I[I.length-1]:l=null};function Sn(c,R,O,F){if(c.visible===!1)return;if(c.layers.test(R.layers)){if(c.isGroup)O=c.renderOrder;else if(c.isLOD)c.autoUpdate===!0&&c.update(R);else if(c.isLight)a.pushLight(c),c.castShadow&&a.pushShadow(c);else if(c.isSprite){if(!c.frustumCulled||Qe.intersectsSprite(c)){F&&Le.setFromMatrixPosition(c.matrixWorld).applyMatrix4(j);const he=v.update(c),Te=c.material;Te.visible&&l.push(c,he,Te,O,Le.z,null)}}else if((c.isMesh||c.isLine||c.isPoints)&&(!c.frustumCulled||Qe.intersectsObject(c))){const he=v.update(c),Te=c.material;if(F&&(c.boundingSphere!==void 0?(c.boundingSphere===null&&c.computeBoundingSphere(),Le.copy(c.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),Le.copy(he.boundingSphere.center)),Le.applyMatrix4(c.matrixWorld).applyMatrix4(j)),Array.isArray(Te)){const ve=he.groups;for(let De=0,Ie=ve.length;De<Ie;De++){const Re=ve[De],Be=Te[Re.materialIndex];Be&&Be.visible&&l.push(c,he,Be,O,Le.z,Re)}}else Te.visible&&l.push(c,he,Te,O,Le.z,null)}}const oe=c.children;for(let he=0,Te=oe.length;he<Te;he++)Sn(oe[he],R,O,F)}function Qn(c,R,O,F){const b=c.opaque,oe=c.transmissive,he=c.transparent;a.setupLightsView(O),We===!0&&ne.setGlobalState(E.clippingPlanes,O),F&&Se.viewport(m.copy(F)),b.length>0&&jt(b,R,O),oe.length>0&&jt(oe,R,O),he.length>0&&jt(he,R,O),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function Jn(c,R,O,F){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;a.state.transmissionRenderTarget[F.id]===void 0&&(a.state.transmissionRenderTarget[F.id]=new Ht(1,1,{generateMipmaps:!0,type:ye.has("EXT_color_buffer_half_float")||ye.has("EXT_color_buffer_float")?_n:It,minFilter:Xt,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:it.workingColorSpace}));const oe=a.state.transmissionRenderTarget[F.id],he=F.viewport||m;oe.setSize(he.z*E.transmissionResolutionScale,he.w*E.transmissionResolutionScale);const Te=E.getRenderTarget(),ve=E.getActiveCubeFace(),De=E.getActiveMipmapLevel();E.setRenderTarget(oe),E.getClearColor(q),ee=E.getClearAlpha(),ee<1&&E.setClearColor(16777215,.5),E.clear(),Fe&&Me.render(O);const Ie=E.toneMapping;E.toneMapping=At;const Re=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),a.setupLightsView(F),We===!0&&ne.setGlobalState(E.clippingPlanes,F),jt(c,O,F),k.updateMultisampleRenderTarget(oe),k.updateRenderTargetMipmap(oe),ye.has("WEBGL_multisampled_render_to_texture")===!1){let Be=!1;for(let Xe=0,nt=R.length;Xe<nt;Xe++){const Ze=R[Xe],Ke=Ze.object,Pe=Ze.geometry,et=Ze.material,Ve=Ze.group;if(et.side===Et&&Ke.layers.test(F.layers)){const ut=et.side;et.side=_t,et.needsUpdate=!0,jn(Ke,O,F,Pe,et,Ve),et.side=ut,et.needsUpdate=!0,Be=!0}}Be===!0&&(k.updateMultisampleRenderTarget(oe),k.updateRenderTargetMipmap(oe))}E.setRenderTarget(Te,ve,De),E.setClearColor(q,ee),Re!==void 0&&(F.viewport=Re),E.toneMapping=Ie}function jt(c,R,O){const F=R.isScene===!0?R.overrideMaterial:null;for(let b=0,oe=c.length;b<oe;b++){const he=c[b],Te=he.object,ve=he.geometry,De=he.group;let Ie=he.material;Ie.allowOverride===!0&&F!==null&&(Ie=F),Te.layers.test(O.layers)&&jn(Te,R,O,ve,Ie,De)}}function jn(c,R,O,F,b,oe){c.onBeforeRender(E,R,O,F,b,oe),c.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,c.matrixWorld),c.normalMatrix.getNormalMatrix(c.modelViewMatrix),b.onBeforeRender(E,R,O,F,c,oe),b.transparent===!0&&b.side===Et&&b.forceSinglePass===!1?(b.side=_t,b.needsUpdate=!0,E.renderBufferDirect(O,R,F,b,c,oe),b.side=Zt,b.needsUpdate=!0,E.renderBufferDirect(O,R,F,b,c,oe),b.side=Et):E.renderBufferDirect(O,R,F,b,c,oe),c.onAfterRender(E,R,O,F,b,oe)}function en(c,R,O){R.isScene!==!0&&(R=xe);const F=C.get(c),b=a.state.lights,oe=a.state.shadowsArray,he=b.state.version,Te=N.getParameters(c,b.state,oe,R,O),ve=N.getProgramCacheKey(Te);let De=F.programs;F.environment=c.isMeshStandardMaterial?R.environment:null,F.fog=R.fog,F.envMap=(c.isMeshStandardMaterial?le:pe).get(c.envMap||F.environment),F.envMapRotation=F.environment!==null&&c.envMap===null?R.environmentRotation:c.envMapRotation,De===void 0&&(c.addEventListener("dispose",Z),De=new Map,F.programs=De);let Ie=De.get(ve);if(Ie!==void 0){if(F.currentProgram===Ie&&F.lightsStateVersion===he)return ti(c,Te),Ie}else Te.uniforms=N.getUniforms(c),c.onBeforeCompile(Te,E),Ie=N.acquireProgram(Te,ve),De.set(ve,Ie),F.uniforms=Te.uniforms;const Re=F.uniforms;return(!c.isShaderMaterial&&!c.isRawShaderMaterial||c.clipping===!0)&&(Re.clippingPlanes=ne.uniform),ti(c,Te),F.needsLights=Nr(c),F.lightsStateVersion=he,F.needsLights&&(Re.ambientLightColor.value=b.state.ambient,Re.lightProbe.value=b.state.probe,Re.directionalLights.value=b.state.directional,Re.directionalLightShadows.value=b.state.directionalShadow,Re.spotLights.value=b.state.spot,Re.spotLightShadows.value=b.state.spotShadow,Re.rectAreaLights.value=b.state.rectArea,Re.ltc_1.value=b.state.rectAreaLTC1,Re.ltc_2.value=b.state.rectAreaLTC2,Re.pointLights.value=b.state.point,Re.pointLightShadows.value=b.state.pointShadow,Re.hemisphereLights.value=b.state.hemi,Re.directionalShadowMap.value=b.state.directionalShadowMap,Re.directionalShadowMatrix.value=b.state.directionalShadowMatrix,Re.spotShadowMap.value=b.state.spotShadowMap,Re.spotLightMatrix.value=b.state.spotLightMatrix,Re.spotLightMap.value=b.state.spotLightMap,Re.pointShadowMap.value=b.state.pointShadowMap,Re.pointShadowMatrix.value=b.state.pointShadowMatrix),F.currentProgram=Ie,F.uniformsList=null,Ie}function ei(c){if(c.uniformsList===null){const R=c.currentProgram.getUniforms();c.uniformsList=dn.seqWithValue(R.seq,c.uniforms)}return c.uniformsList}function ti(c,R){const O=C.get(c);O.outputColorSpace=R.outputColorSpace,O.batching=R.batching,O.batchingColor=R.batchingColor,O.instancing=R.instancing,O.instancingColor=R.instancingColor,O.instancingMorph=R.instancingMorph,O.skinning=R.skinning,O.morphTargets=R.morphTargets,O.morphNormals=R.morphNormals,O.morphColors=R.morphColors,O.morphTargetsCount=R.morphTargetsCount,O.numClippingPlanes=R.numClippingPlanes,O.numIntersection=R.numClipIntersection,O.vertexAlphas=R.vertexAlphas,O.vertexTangents=R.vertexTangents,O.toneMapping=R.toneMapping}function Ir(c,R,O,F,b){R.isScene!==!0&&(R=xe),k.resetTextureUnits();const oe=R.fog,he=F.isMeshStandardMaterial?R.environment:null,Te=V===null?E.outputColorSpace:V.isXRRenderTarget===!0?V.texture.colorSpace:vn,ve=(F.isMeshStandardMaterial?le:pe).get(F.envMap||he),De=F.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Ie=!!O.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),Re=!!O.morphAttributes.position,Be=!!O.morphAttributes.normal,Xe=!!O.morphAttributes.color;let nt=At;F.toneMapped&&(V===null||V.isXRRenderTarget===!0)&&(nt=E.toneMapping);const Ze=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Ke=Ze!==void 0?Ze.length:0,Pe=C.get(F),et=a.state.lights;if(We===!0&&(Y===!0||c!==u)){const st=c===u&&F.id===p;ne.setState(F,c,st)}let Ve=!1;F.version===Pe.__version?(Pe.needsLights&&Pe.lightsStateVersion!==et.state.version||Pe.outputColorSpace!==Te||b.isBatchedMesh&&Pe.batching===!1||!b.isBatchedMesh&&Pe.batching===!0||b.isBatchedMesh&&Pe.batchingColor===!0&&b.colorTexture===null||b.isBatchedMesh&&Pe.batchingColor===!1&&b.colorTexture!==null||b.isInstancedMesh&&Pe.instancing===!1||!b.isInstancedMesh&&Pe.instancing===!0||b.isSkinnedMesh&&Pe.skinning===!1||!b.isSkinnedMesh&&Pe.skinning===!0||b.isInstancedMesh&&Pe.instancingColor===!0&&b.instanceColor===null||b.isInstancedMesh&&Pe.instancingColor===!1&&b.instanceColor!==null||b.isInstancedMesh&&Pe.instancingMorph===!0&&b.morphTexture===null||b.isInstancedMesh&&Pe.instancingMorph===!1&&b.morphTexture!==null||Pe.envMap!==ve||F.fog===!0&&Pe.fog!==oe||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==ne.numPlanes||Pe.numIntersection!==ne.numIntersection)||Pe.vertexAlphas!==De||Pe.vertexTangents!==Ie||Pe.morphTargets!==Re||Pe.morphNormals!==Be||Pe.morphColors!==Xe||Pe.toneMapping!==nt||Pe.morphTargetsCount!==Ke)&&(Ve=!0):(Ve=!0,Pe.__version=F.version);let ut=Pe.currentProgram;Ve===!0&&(ut=en(F,R,b));let Nt=!1,pt=!1,zt=!1;const tt=ut.getUniforms(),ht=Pe.uniforms;if(Se.useProgram(ut.program)&&(Nt=!0,pt=!0,zt=!0),F.id!==p&&(p=F.id,pt=!0),Nt||u!==c){Se.buffers.depth.getReversed()&&c.reversedDepth!==!0&&(c._reversedDepth=!0,c.updateProjectionMatrix()),tt.setValue(_,"projectionMatrix",c.projectionMatrix),tt.setValue(_,"viewMatrix",c.matrixWorldInverse);const ct=tt.map.cameraPosition;ct!==void 0&&ct.setValue(_,ge.setFromMatrixPosition(c.matrixWorld)),Ue.logarithmicDepthBuffer&&tt.setValue(_,"logDepthBufFC",2/(Math.log(c.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&tt.setValue(_,"isOrthographic",c.isOrthographicCamera===!0),u!==c&&(u=c,pt=!0,zt=!0)}if(b.isSkinnedMesh){tt.setOptional(_,b,"bindMatrix"),tt.setOptional(_,b,"bindMatrixInverse");const st=b.skeleton;st&&(st.boneTexture===null&&st.computeBoneTexture(),tt.setValue(_,"boneTexture",st.boneTexture,k))}b.isBatchedMesh&&(tt.setOptional(_,b,"batchingTexture"),tt.setValue(_,"batchingTexture",b._matricesTexture,k),tt.setOptional(_,b,"batchingIdTexture"),tt.setValue(_,"batchingIdTexture",b._indirectTexture,k),tt.setOptional(_,b,"batchingColorTexture"),b._colorsTexture!==null&&tt.setValue(_,"batchingColorTexture",b._colorsTexture,k));const mt=O.morphAttributes;if((mt.position!==void 0||mt.normal!==void 0||mt.color!==void 0)&&ae.update(b,O,ut),(pt||Pe.receiveShadow!==b.receiveShadow)&&(Pe.receiveShadow=b.receiveShadow,tt.setValue(_,"receiveShadow",b.receiveShadow)),F.isMeshGouraudMaterial&&F.envMap!==null&&(ht.envMap.value=ve,ht.flipEnvMap.value=ve.isCubeTexture&&ve.isRenderTargetTexture===!1?-1:1),F.isMeshStandardMaterial&&F.envMap===null&&R.environment!==null&&(ht.envMapIntensity.value=R.environmentIntensity),pt&&(tt.setValue(_,"toneMappingExposure",E.toneMappingExposure),Pe.needsLights&&yr(ht,zt),oe&&F.fog===!0&&W.refreshFogUniforms(ht,oe),W.refreshMaterialUniforms(ht,F,z,ce,a.state.transmissionRenderTarget[c.id]),dn.upload(_,ei(Pe),ht,k)),F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(dn.upload(_,ei(Pe),ht,k),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&tt.setValue(_,"center",b.center),tt.setValue(_,"modelViewMatrix",b.modelViewMatrix),tt.setValue(_,"normalMatrix",b.normalMatrix),tt.setValue(_,"modelMatrix",b.matrixWorld),F.isShaderMaterial||F.isRawShaderMaterial){const st=F.uniformsGroups;for(let ct=0,Mn=st.length;ct<Mn;ct++){const Ct=st[ct];be.update(Ct,ut),be.bind(Ct,ut)}}return ut}function yr(c,R){c.ambientLightColor.needsUpdate=R,c.lightProbe.needsUpdate=R,c.directionalLights.needsUpdate=R,c.directionalLightShadows.needsUpdate=R,c.pointLights.needsUpdate=R,c.pointLightShadows.needsUpdate=R,c.spotLights.needsUpdate=R,c.spotLightShadows.needsUpdate=R,c.rectAreaLights.needsUpdate=R,c.hemisphereLights.needsUpdate=R}function Nr(c){return c.isMeshLambertMaterial||c.isMeshToonMaterial||c.isMeshPhongMaterial||c.isMeshStandardMaterial||c.isShadowMaterial||c.isShaderMaterial&&c.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return V},this.setRenderTargetTextures=function(c,R,O){const F=C.get(c);F.__autoAllocateDepthBuffer=c.resolveDepthBuffer===!1,F.__autoAllocateDepthBuffer===!1&&(F.__useRenderToTexture=!1),C.get(c.texture).__webglTexture=R,C.get(c.depthTexture).__webglTexture=F.__autoAllocateDepthBuffer?void 0:O,F.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(c,R){const O=C.get(c);O.__webglFramebuffer=R,O.__useDefaultFramebuffer=R===void 0};const Or=_.createFramebuffer();this.setRenderTarget=function(c,R=0,O=0){V=c,U=R,G=O;let F=!0,b=null,oe=!1,he=!1;if(c){const ve=C.get(c);if(ve.__useDefaultFramebuffer!==void 0)Se.bindFramebuffer(_.FRAMEBUFFER,null),F=!1;else if(ve.__webglFramebuffer===void 0)k.setupRenderTarget(c);else if(ve.__hasExternalTextures)k.rebindTextures(c,C.get(c.texture).__webglTexture,C.get(c.depthTexture).__webglTexture);else if(c.depthBuffer){const Re=c.depthTexture;if(ve.__boundDepthTexture!==Re){if(Re!==null&&C.has(Re)&&(c.width!==Re.image.width||c.height!==Re.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");k.setupDepthRenderbuffer(c)}}const De=c.texture;(De.isData3DTexture||De.isDataArrayTexture||De.isCompressedArrayTexture)&&(he=!0);const Ie=C.get(c).__webglFramebuffer;c.isWebGLCubeRenderTarget?(Array.isArray(Ie[R])?b=Ie[R][O]:b=Ie[R],oe=!0):c.samples>0&&k.useMultisampledRTT(c)===!1?b=C.get(c).__webglMultisampledFramebuffer:Array.isArray(Ie)?b=Ie[O]:b=Ie,m.copy(c.viewport),L.copy(c.scissor),K=c.scissorTest}else m.copy(Ne).multiplyScalar(z).floor(),L.copy(He).multiplyScalar(z).floor(),K=je;if(O!==0&&(b=Or),Se.bindFramebuffer(_.FRAMEBUFFER,b)&&F&&Se.drawBuffers(c,b),Se.viewport(m),Se.scissor(L),Se.setScissorTest(K),oe){const ve=C.get(c.texture);_.framebufferTexture2D(_.FRAMEBUFFER,_.COLOR_ATTACHMENT0,_.TEXTURE_CUBE_MAP_POSITIVE_X+R,ve.__webglTexture,O)}else if(he){const ve=R;for(let De=0;De<c.textures.length;De++){const Ie=C.get(c.textures[De]);_.framebufferTextureLayer(_.FRAMEBUFFER,_.COLOR_ATTACHMENT0+De,Ie.__webglTexture,O,ve)}}else if(c!==null&&O!==0){const ve=C.get(c.texture);_.framebufferTexture2D(_.FRAMEBUFFER,_.COLOR_ATTACHMENT0,_.TEXTURE_2D,ve.__webglTexture,O)}p=-1},this.readRenderTargetPixels=function(c,R,O,F,b,oe,he,Te=0){if(!(c&&c.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=C.get(c).__webglFramebuffer;if(c.isWebGLCubeRenderTarget&&he!==void 0&&(ve=ve[he]),ve){Se.bindFramebuffer(_.FRAMEBUFFER,ve);try{const De=c.textures[Te],Ie=De.format,Re=De.type;if(!Ue.textureFormatReadable(Ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ue.textureTypeReadable(Re)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}R>=0&&R<=c.width-F&&O>=0&&O<=c.height-b&&(c.textures.length>1&&_.readBuffer(_.COLOR_ATTACHMENT0+Te),_.readPixels(R,O,F,b,te.convert(Ie),te.convert(Re),oe))}finally{const De=V!==null?C.get(V).__webglFramebuffer:null;Se.bindFramebuffer(_.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(c,R,O,F,b,oe,he,Te=0){if(!(c&&c.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=C.get(c).__webglFramebuffer;if(c.isWebGLCubeRenderTarget&&he!==void 0&&(ve=ve[he]),ve)if(R>=0&&R<=c.width-F&&O>=0&&O<=c.height-b){Se.bindFramebuffer(_.FRAMEBUFFER,ve);const De=c.textures[Te],Ie=De.format,Re=De.type;if(!Ue.textureFormatReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ue.textureTypeReadable(Re))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Be=_.createBuffer();_.bindBuffer(_.PIXEL_PACK_BUFFER,Be),_.bufferData(_.PIXEL_PACK_BUFFER,oe.byteLength,_.STREAM_READ),c.textures.length>1&&_.readBuffer(_.COLOR_ATTACHMENT0+Te),_.readPixels(R,O,F,b,te.convert(Ie),te.convert(Re),0);const Xe=V!==null?C.get(V).__webglFramebuffer:null;Se.bindFramebuffer(_.FRAMEBUFFER,Xe);const nt=_.fenceSync(_.SYNC_GPU_COMMANDS_COMPLETE,0);return _.flush(),await kr(_,nt,4),_.bindBuffer(_.PIXEL_PACK_BUFFER,Be),_.getBufferSubData(_.PIXEL_PACK_BUFFER,0,oe),_.deleteBuffer(Be),_.deleteSync(nt),oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(c,R=null,O=0){const F=Math.pow(2,-O),b=Math.floor(c.image.width*F),oe=Math.floor(c.image.height*F),he=R!==null?R.x:0,Te=R!==null?R.y:0;k.setTexture2D(c,0),_.copyTexSubImage2D(_.TEXTURE_2D,O,0,0,he,Te,b,oe),Se.unbindTexture()};const Fr=_.createFramebuffer(),Br=_.createFramebuffer();this.copyTextureToTexture=function(c,R,O=null,F=null,b=0,oe=null){oe===null&&(b!==0?(Nn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),oe=b,b=0):oe=0);let he,Te,ve,De,Ie,Re,Be,Xe,nt;const Ze=c.isCompressedTexture?c.mipmaps[oe]:c.image;if(O!==null)he=O.max.x-O.min.x,Te=O.max.y-O.min.y,ve=O.isBox3?O.max.z-O.min.z:1,De=O.min.x,Ie=O.min.y,Re=O.isBox3?O.min.z:0;else{const mt=Math.pow(2,-b);he=Math.floor(Ze.width*mt),Te=Math.floor(Ze.height*mt),c.isDataArrayTexture?ve=Ze.depth:c.isData3DTexture?ve=Math.floor(Ze.depth*mt):ve=1,De=0,Ie=0,Re=0}F!==null?(Be=F.x,Xe=F.y,nt=F.z):(Be=0,Xe=0,nt=0);const Ke=te.convert(R.format),Pe=te.convert(R.type);let et;R.isData3DTexture?(k.setTexture3D(R,0),et=_.TEXTURE_3D):R.isDataArrayTexture||R.isCompressedArrayTexture?(k.setTexture2DArray(R,0),et=_.TEXTURE_2D_ARRAY):(k.setTexture2D(R,0),et=_.TEXTURE_2D),_.pixelStorei(_.UNPACK_FLIP_Y_WEBGL,R.flipY),_.pixelStorei(_.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),_.pixelStorei(_.UNPACK_ALIGNMENT,R.unpackAlignment);const Ve=_.getParameter(_.UNPACK_ROW_LENGTH),ut=_.getParameter(_.UNPACK_IMAGE_HEIGHT),Nt=_.getParameter(_.UNPACK_SKIP_PIXELS),pt=_.getParameter(_.UNPACK_SKIP_ROWS),zt=_.getParameter(_.UNPACK_SKIP_IMAGES);_.pixelStorei(_.UNPACK_ROW_LENGTH,Ze.width),_.pixelStorei(_.UNPACK_IMAGE_HEIGHT,Ze.height),_.pixelStorei(_.UNPACK_SKIP_PIXELS,De),_.pixelStorei(_.UNPACK_SKIP_ROWS,Ie),_.pixelStorei(_.UNPACK_SKIP_IMAGES,Re);const tt=c.isDataArrayTexture||c.isData3DTexture,ht=R.isDataArrayTexture||R.isData3DTexture;if(c.isDepthTexture){const mt=C.get(c),st=C.get(R),ct=C.get(mt.__renderTarget),Mn=C.get(st.__renderTarget);Se.bindFramebuffer(_.READ_FRAMEBUFFER,ct.__webglFramebuffer),Se.bindFramebuffer(_.DRAW_FRAMEBUFFER,Mn.__webglFramebuffer);for(let Ct=0;Ct<ve;Ct++)tt&&(_.framebufferTextureLayer(_.READ_FRAMEBUFFER,_.COLOR_ATTACHMENT0,C.get(c).__webglTexture,b,Re+Ct),_.framebufferTextureLayer(_.DRAW_FRAMEBUFFER,_.COLOR_ATTACHMENT0,C.get(R).__webglTexture,oe,nt+Ct)),_.blitFramebuffer(De,Ie,he,Te,Be,Xe,he,Te,_.DEPTH_BUFFER_BIT,_.NEAREST);Se.bindFramebuffer(_.READ_FRAMEBUFFER,null),Se.bindFramebuffer(_.DRAW_FRAMEBUFFER,null)}else if(b!==0||c.isRenderTargetTexture||C.has(c)){const mt=C.get(c),st=C.get(R);Se.bindFramebuffer(_.READ_FRAMEBUFFER,Fr),Se.bindFramebuffer(_.DRAW_FRAMEBUFFER,Br);for(let ct=0;ct<ve;ct++)tt?_.framebufferTextureLayer(_.READ_FRAMEBUFFER,_.COLOR_ATTACHMENT0,mt.__webglTexture,b,Re+ct):_.framebufferTexture2D(_.READ_FRAMEBUFFER,_.COLOR_ATTACHMENT0,_.TEXTURE_2D,mt.__webglTexture,b),ht?_.framebufferTextureLayer(_.DRAW_FRAMEBUFFER,_.COLOR_ATTACHMENT0,st.__webglTexture,oe,nt+ct):_.framebufferTexture2D(_.DRAW_FRAMEBUFFER,_.COLOR_ATTACHMENT0,_.TEXTURE_2D,st.__webglTexture,oe),b!==0?_.blitFramebuffer(De,Ie,he,Te,Be,Xe,he,Te,_.COLOR_BUFFER_BIT,_.NEAREST):ht?_.copyTexSubImage3D(et,oe,Be,Xe,nt+ct,De,Ie,he,Te):_.copyTexSubImage2D(et,oe,Be,Xe,De,Ie,he,Te);Se.bindFramebuffer(_.READ_FRAMEBUFFER,null),Se.bindFramebuffer(_.DRAW_FRAMEBUFFER,null)}else ht?c.isDataTexture||c.isData3DTexture?_.texSubImage3D(et,oe,Be,Xe,nt,he,Te,ve,Ke,Pe,Ze.data):R.isCompressedArrayTexture?_.compressedTexSubImage3D(et,oe,Be,Xe,nt,he,Te,ve,Ke,Ze.data):_.texSubImage3D(et,oe,Be,Xe,nt,he,Te,ve,Ke,Pe,Ze):c.isDataTexture?_.texSubImage2D(_.TEXTURE_2D,oe,Be,Xe,he,Te,Ke,Pe,Ze.data):c.isCompressedTexture?_.compressedTexSubImage2D(_.TEXTURE_2D,oe,Be,Xe,Ze.width,Ze.height,Ke,Ze.data):_.texSubImage2D(_.TEXTURE_2D,oe,Be,Xe,he,Te,Ke,Pe,Ze);_.pixelStorei(_.UNPACK_ROW_LENGTH,Ve),_.pixelStorei(_.UNPACK_IMAGE_HEIGHT,ut),_.pixelStorei(_.UNPACK_SKIP_PIXELS,Nt),_.pixelStorei(_.UNPACK_SKIP_ROWS,pt),_.pixelStorei(_.UNPACK_SKIP_IMAGES,zt),oe===0&&R.generateMipmaps&&_.generateMipmap(et),Se.unbindTexture()},this.initRenderTarget=function(c){C.get(c).__webglFramebuffer===void 0&&k.setupRenderTarget(c)},this.initTexture=function(c){c.isCubeTexture?k.setTextureCube(c,0):c.isData3DTexture?k.setTexture3D(c,0):c.isDataArrayTexture||c.isCompressedArrayTexture?k.setTexture2DArray(c,0):k.setTexture2D(c,0),Se.unbindTexture()},this.resetState=function(){U=0,G=0,V=null,Se.reset(),J.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ni}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(n),t.unpackColorSpace=it._getUnpackColorSpace()}}function id(e,n){const t=new td({canvas:e,alpha:!0,antialias:!0}),i=n==="line",f=i?6.85:n==="offline"?5.85:4.2,s=new so,h=new br(-f,f,f/1.4,-f/1.4,.1,80),o=new nn;s.add(o);const T=15988473,A=11919087,w=1531532,M=1193826,S=45806,P=4680072,y=8887730,D=2111829,l=14016488,a=5408684,I=new Map,x=[],E=new Bi({color:1059667,transparent:!0,opacity:.83}),H=new co({color:a,dashSize:.085,gapSize:.065,transparent:!0,opacity:.72}),U=new Bi({color:a,transparent:!0,opacity:.54}),G=new nn;o.add(G);function V(X,C=!1,k=G){const pe=new Kn().setFromPoints(X.map(d=>new Ge(...d))),le=new Pn(pe,C?H:U);C&&le.computeLineDistances(),k.add(le)}function p(X,C,k){V([[-X-.55,0,C],[X+.55,0,C]]),V([[X,0,-C-.55],[X,0,C+.55]]),V([[-X,0,-C-.45],[-X,0,C+.48]],!0),V([[-X-.45,0,-C],[X+.45,0,-C]],!0);for(const pe of[-1,1])for(const le of[-1,1]){const d=pe*X,r=le*C;V([[d,-.25,r],[d,k,r]],!0),V([[d-.09,0,r-.09],[d+.09,0,r+.09]])}}function u(X,C,k,pe,le,d,r=!0){let v=I.get(k);v||(v=new rn({color:k,roughness:.82,metalness:0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1}),I.set(k,v));const N=new St(C,v);return N.position.set(pe,le,d),r&&N.add(new Hi(new Vi(C,24),E)),X.add(N),N}function m(X,C,k,pe,le,d,r,v){return u(X,new mn(d,r,v),C,k,pe,le,Math.max(d,r,v)>.16)}function L(X,C,k,pe,le,d,r,v=48){return u(X,new Gi(d,d,r,v),C,k,pe,le,d>.068)}function K(X,C,k,pe=o){const le=new nn;return le.position.set(X,C,k),pe.add(le),le}function q(X,C,k,pe,le=.07){const d=L(X,D,C,k,pe,le,.055,6);return d.rotation.x=Math.PI/2,d}function ee(X,C,k,pe){m(X,T,C,pe/2,k,.17,pe,.17),m(X,y,C,pe/2,k+.086,.04,pe,.012),m(X,l,C,.115,k,.32,.13,.32),L(X,D,C,.03,k,.15,.06)}function $(){V([[-5.7,2,0],[5.7,2,0]],!0);for(const X of[-1,1]){let C=function(v,N,W,B,fe=56){const ne=L(k,B,v,0,0,N,W,fe);ne.rotation.z=Math.PI/2};const k=K(0,2,0);X===1&&(k.rotation.y=Math.PI);const pe=new po([new Ge(-3.1,0,0),new Ge(-3.75,0,0),new Ge(-4.4,.12,.08),new Ge(-5.1,.36,.78),new Ge(-5.95,.44,1.3)]);u(k,new ho(pe,48,.215,24,!1),P,0,0,0,!1);for(let v=0;v<7;v++)C(-3.36+v*.105,.278+v*.023,.086,v%2?y:l);C(-2.51,.56,.45,T,6),C(-2.21,.56,.14,S),C(-1.72,.69,.88,T);for(let v=0;v<26;v++){const N=v*2*Math.PI/26;m(k,l,-1.73,.69*Math.cos(N),.69*Math.sin(N),.64,.045,.055).rotation.x=N}C(-1.16,.71,.24,w),C(-.92,.8,.25,l,12),C(-.69,.75,.19,T),C(-.37,.59,.5,y);for(let v=0;v<5;v++)C(-.54+.09*v,.65,.045,l);C(-.087,.62,.086,T),C(-.02,.52,.06,D);const le=X<0;for(let v=0;v<6;v++){const N=v*Math.PI*.4,W=v===5?0:Math.cos(N)*.335,B=v===5?0:Math.sin(N)*.335;L(k,l,le?.245:.032,W,B,le?.07:.097,le?.49:.06).rotation.z=Math.PI/2,le||(L(k,D,.067,W,B,.066,.015).rotation.z=Math.PI/2)}x.push(v=>{k.position.x=X*(1.01+.23*Math.cos(.92*v))});const d=X*1.1;V([[d,-.08,0],[d,4.08,0]],!0),V([[d-.09,-.09,0],[d+.09,.09,0]]);const r=[];for(let v=0;v<=80;v++)r.push([X*.73,2+1.02*Math.cos(v*Math.PI/40),1.02*Math.sin(v*Math.PI/40)]);V(r,!0)}V([[-3.4,0,0],[3.4,0,0]]),V([[-1.28,3.8,0],[1.28,3.8,0]])}const ce=.32,z=.27;function Ae(X,C){const k=K(0,X,C);m(k,T,0,0,0,1.31,1.1,1.28),m(k,A,0,.01,0,.29,1.11,1.295);const pe=new nn;k.add(pe),m(pe,T,ce,.56,z,.39,.025,.47);for(let le=0;le<6;le++)m(pe,y,ce,.579,z+(le-2.5)*.047,.26,.01,le%2?.014:.03);m(k,T,.66,.03,0,.025,.54,.67);for(let le=0;le<8;le++)m(k,D,.68,.04,-.22+le*.064,.01,.32,le%3?.025:.043);return{parcel:k,label:pe}}function Ce(){const pe=Q=>{const te=go.clamp(Q,0,1);return te*te*(3-2*te)},le=Q=>(Q+.4)%3.6/3.6,r=Q=>pe(le(Q)/.59);p(5.35,2.52,4.35);for(const Q of[-2.2,1.98]){for(const te of[-4.8,-1.6,1.6,4.8])ee(o,te,Q,1.04);m(o,l,0,.39,Q,9.67,.09,.11),m(o,T,0,.98,Q,10.22,.19,.15)}for(const Q of[-4.8,-1.6,1.6,4.8])m(o,y,Q,.94,-.1,.18,.16,4.3);m(o,T,0,.99,-1.45,9.8,.12,1.8),m(o,D,0,1.115,.66,9.45,.35,1.98);for(const Q of[-1,1])m(o,y,0,1.27,.66+Q,9.36,.41,.16);for(let Q=-9;Q<=9;Q++){const te=Q*.34,J=L(o,l,te,1.37,.66,.16,1.89);J.rotation.x=Math.PI/2;const be=q(o,te,1.29,.66+1.09,.088);m(be,y,0,.028,0,.113,.009,.026),x.push(g=>{be.rotation.y=J.rotation.y=-1.7*(Math.floor((g+.4)/3.6)+r(g))/.16})}for(const Q of[-1,1]){const te=Q*4.25;m(o,l,te,1.13,.66,1.72,.4,2.6);for(const J of[-1,1])m(o,T,te,2.04,.66+J*1.14,1.72,1.94,.34);m(o,M,te+Q*.77,2.14,.66,.19,1.94,2.31),m(o,T,te,3.12,.66,1.8,.38,2.7),m(o,y,te,2.27,1.98,1.22,.84,.09),m(o,A,te,2.43,2.032,.94,.26,.04);for(let J=-1;J<=1;J++)q(o,te+J*.32,2.07,2.04,.068);for(let J=0;J<6;J++)m(o,y,te,3.314,.48+J*.166,.96,.022,.084);L(o,D,te,3.49,-.21,.044,.36),L(o,S,te,3.77,-.21,.104,.26),L(o,T,te,3.94,-.21,.104,.075);for(const J of[-.74,.74])ee(o,te+J,2.09,3.18)}for(let Q=0;Q<5;Q++){const{parcel:te,label:J}=Ae(2.08,.66);x.push(be=>{const g=(Q-2.5+r(be))*1.7;te.position.x=g,J.visible=Q>=3||Q===2&&le(be)>=.77})}for(const Q of[.66-1.11,.66+1.11])m(o,w,-1.7,2.12,Q,.36,2.32,.29),m(o,A,-1.7,1.25,Q,.58,.64,.45);m(o,w,-1.7,3.22,.66,.42,.33,2.5);const v=m(o,A,-1.7,3.02,.66,.19,.09,1.83);v.material=new rn({color:A,emissive:S});const N=m(o,A,-1.7,2.27,.66,.024,1.44,1.75);N.material=new rn({color:S,transparent:!0,opacity:.2,depthWrite:!1});for(const Q of N.children)Q instanceof Pn&&Q.geometry.dispose();N.clear(),x.push(Q=>{const te=Math.exp(-100*(le(Q)-.295)**2);N.material.opacity=.035+.23*te,v.material.emissiveIntensity=.1+1.3*te}),m(o,l,-3.22,1.78,-1.55,2.45,1.7,1.46),m(o,T,-3.22,2.67,-1.55,2.5,.22,1.51);for(const Q of[-3.76,-2.69]){L(o,y,Q,2.8,-1.55,.47,.085);const te=L(o,D,Q,2.86,-1.55,.4,.06);for(let J=0;J<3;J++)m(te,l,0,.05,0,.72,.036,.1).rotation.y=J*Math.PI/3;L(o,S,Q,2.94,-1.55,.12,.06),x.push(J=>{te.rotation.y=-J*1.9})}for(const Q of[-4,-2,0,2,4])L(o,w,Q,1.34,-2.38,.044,.8);for(const Q of[1.32,1.73])m(o,w,0,Q,-2.38,8.08,.08,.08);const W=1.7/2+ce;L(o,y,W,1.12,-1.46,.89,.34),L(o,M,W,1.52,-1.46,.68,.5),L(o,D,W,1.81,-1.46,.58,.12),m(o,w,W,2.06,-1.46,.78,.56,.78);function B(Q){const te=K(W,0,0);L(te,M,0,0,0,Q,.79).rotation.z=Math.PI/2,L(te,y,.415,0,0,Q*.73,.1).rotation.z=Math.PI/2,L(te,S,.481,0,0,Q*.38,.042).rotation.z=Math.PI/2;for(let J=0;J<6;J++){const be=J*Math.PI/3;L(te,T,.475,Q*.57*Math.cos(be),Q*.57*Math.sin(be),.035,.04,6).rotation.z=Math.PI/2}return te}const fe=1.86,ne=[0,1].map(()=>{const Q=K(W,0,0);return m(Q,w,0,0,0,.61,fe,.55),m(Q,y,.311,0,0,.035,.83,.17),Q}),me=B(.48),Me=B(.42),ae=B(.32);me.position.set(W,2.32,-1.46);const de=K(W,0,0);L(de,l,0,-.325,0,.142,.5),m(de,y,0,-.59,0,.55,.17,.61),m(de,A,0,-.71,0,.46,.075,.53),x.push(Q=>{const te=le(Q),J=pe((te-.35)/.29)-pe((te-.88)/.22)+1-pe((te+.12)/.22),g=1.6-.5085*(pe((te-.6)/(.77-.6))-pe((te-.8)/.16)),ie=1.21+(.66+z+.25)*J,se=Math.sqrt(fe**2/(g*g+ie*ie)-.25);Me.position.set(W,2.32+g/2+ie*se,-1.46+ie/2-g*se),ae.position.set(W,2.32+g,-1.46+ie),de.position.copy(ae.position);const _e=[me,Me,ae];ne.forEach((re,Z)=>{const Ee=_e[Z].position,we=_e[Z+1].position;re.position.lerpVectors(Ee,we,.5),re.rotation.x=Math.atan2(we.z-Ee.z,we.y-Ee.y)})})}function Ne(){p(2.6,1.42,3.8);for(const X of[-1.12,1.12]){for(const C of[-1.95,1.95])ee(o,C,X,1.23);m(o,l,0,1.17,X,5.25,.33,.13),m(o,T,0,.39,X,4,.1,.1)}for(let X=-7;X<=7;X++){const C=X*.34;L(o,T,C,1.22,0,.16,2.14).rotation.x=Math.PI/2,q(o,C,1.21,1.2,.06)}for(const X of[-1.28,1.28]){m(o,T,-.56,2.25,X,.58,2.42,.24),m(o,w,-.56,2.17,X+.13,.34,1.95,.05);for(const C of[1.32,3.17])q(o,-.56,C,X+.17)}m(o,l,-.56,3.53,0,.72,.24,2.92);for(let X=-4;X<=4;X++)m(o,D,-.56,3.665,X*.22,.44,.03,.046);if(n==="404"){const X=K(-.56,3.27,0);m(X,D,0,0,0,.5,.24,.68),L(X,S,0,-.17,0,.2,.16);const C=H.clone();C.color.setHex(27543),C.opacity=1;const k=new Hi(new Vi(new mn(1.46,1.24,1.36)),C);k.computeLineDistances(),k.position.set(.9,2,0),o.add(k);for(const le of[-.24,.24])m(o,l,.41,3.37,le,2.56,.12,.09);const pe=u(X,new qn(1.34,1.63),w,0,-1.075,0,!1);pe.rotation.y=Math.PI/2,pe.material=new rn({color:S,side:Et,transparent:!0,opacity:.23,depthWrite:!1});for(const le of[-1,1])V([[0,-.26,0],[0,-1.89,le*.67]],!1,X),V([[.17,2.62,le*.12],[1.63,2.62,le*.12]],!0);x.push(le=>{X.position.x=.9+.65*Math.sin(le*.85)})}else{const X=K(-.56,0,0);m(X,w,0,2.76,0,.16,.22,2.34);for(let C=-5;C<=5;C++)m(X,l,0,2.13,C*.197,.09,1.17,.084);m(X,M,0,1.56,0,.21,.17,2.32);for(let C=-2;C<=2;C++)m(X,T,.086,2.76,C*.39,.01,.205,.135).rotation.x=.4;for(const C of[-.95,.95])L(o,y,-.56,3.91,C,.115,.54);x.push(C=>{X.position.y=.12*(1+Math.sin(C*1.2))})}}function He(){p(1.67,1.55,4.14);for(const C of[-1.36,1.36])for(const k of[-1.42,1.42])ee(o,C,k,3.52);for(const C of[-1.42,1.42]){m(o,l,0,3.42,C,2.95,.18,.2);for(const k of[-1.34,1.34])q(o,k,3.42,C+.12);for(const k of[-.55,.55])m(o,y,k,3.32,C*.85,.14,.22,.52)}L(o,T,0,3.48,0,1.24,1.05);for(const C of[2.98,3.92,4.06])L(o,C===3.92?S:l,0,C,0,1.31,.11);L(o,T,0,4.16,0,.73,.11),L(o,y,0,4.27,0,.27,.12),u(o,new Gi(1.23,.27,.99,48),l,0,2.45,0),L(o,M,0,1.81,0,.31,.32),L(o,T,0,1.59,0,.18,.2);for(let C=0;C<16;C++){const k=C*Math.PI/8;L(o,D,Math.cos(k)*1.15,4.13,Math.sin(k)*1.15,.048,.045,6)}const X=m(o,D,0,1.81,0,1.68,.112,.29);x.push(C=>{X.position.x=.31*Math.sin(C*2)}),L(o,l,0,.14,0,1.2,.24),L(o,w,0,.47,0,.68,.46),L(o,T,0,.7,0,.74,.09),L(o,D,0,.75,0,.61,.022);for(let C=0;C<14;C++){const k=u(o,new uo(.037,10,8),y,Math.sin(C)*.1,1,Math.cos(C)*.08,!1);x.push(pe=>{const le=(pe*1.42+C/14)%1;k.position.y=1.5-.82*le**2})}}function je(){p(2.07,1.91,3.55);for(const X of[-1.88,1.88]){for(const C of[.5,3.19])m(o,l,X,C,-.55,.18,.2,2.4);m(o,T,X,1.85,-1.64,.18,2.78,.18)}m(o,D,0,1.84,-1.57,3.76,2.52,.17);for(let X=0;X<5;X++){const C=K((X-2)*.73,1.85,0);if(m(C,l,0,0,-.48,.57,2.19,1.97),X>=3){for(let k=0;k<10;k++)m(C,y,.286,.48,.15-k*.14,.015,.76,.045);m(C,y,.293,-.51,-.52,.02,.56,1.46);for(let k=0;k<5;k++)m(C,T,.313,-.51,-.02-k*.25,.05,.32,.16)}for(let k=0;k<7;k++)m(C,l,0,1.11,-1.24+k*.245,.52,.06,.12);m(C,X===3?w:T,0,0,.58,.68,2.72,.18);for(const k of[-1.17,1.17])q(C,0,k,.682);for(let k=0;k<6;k++)m(C,D,0,.92-k*.129,.68,.35,.038,.03);for(let k=0;k<2;k++)m(C,l,0,-.14-k*.58,.71,.42,.48,.12),m(C,X===3?S:M,0,-.14-k*.58,.78,.28,.26,.04);if(X===3){x.push(k=>{C.position.z=1.48+.38*Math.cos(k*.8)});for(const k of[.6,3.1])V([[.73,k,-1.4],[.73,k,3]],!0)}}}function Qe(){p(2.42,1.68,3.95),m(o,T,0,1.95,-1.03,4.24,3.08,.24);for(const pe of[-1.92,1.92])for(const le of[.61,3.29])q(o,pe,le,-.87,.102),V([[pe,le,-1.68],[pe,le,1.67]],!0);for(const pe of[-1.82,1.82])m(o,l,pe,.22,-1.03,.28,.44,.28),m(o,y,pe,.06,-1.03,.64,.12,1.22),q(o,pe,.21,-.86);function X(pe,le,d,r){for(const[fe,ne,me,Me]of[[.72,.19,-.84,l],[.54,.18,-.68,M],[.36,.18,-.54,T]])L(o,Me,pe,le,me,fe,ne).rotation.x=Math.PI/2;for(let fe=0;fe<8;fe++){const ne=fe*Math.PI/4;q(o,pe+.63*Math.cos(ne),le+.63*Math.sin(ne),-.716,.056)}const v=K(pe,le,-.08),N=new mo,W=d*.064;for(let fe=0;fe<d*4;fe++){const ne=fe*Math.PI/(2*d),me=W+(fe%4<2?.093:-.093);fe?N.lineTo(me*Math.cos(ne),me*Math.sin(ne)):N.moveTo(me,0)}N.closePath();for(let fe=0;fe<6;fe++){const ne=fe*Math.PI/3,me=new _o;me.absarc(.59*W*Math.cos(ne),.59*W*Math.sin(ne),.155*W,0,2*Math.PI,!0),N.holes.push(me)}u(v,new vo(N,{depth:.42,bevelEnabled:!1,curveSegments:8}),r,0,0,0),L(v,l,0,0,.45,.28,.21).rotation.x=Math.PI/2,L(v,y,0,0,-.08,.19,2.52).rotation.x=Math.PI/2;const B=K(pe,le,1.45);return L(B,T,0,0,0,.39,.18).rotation.x=Math.PI/2,L(B,S,0,0,.12,.25,.135,6).rotation.x=Math.PI/2,q(B,0,0,.19,.12),V([[pe,le,-1.8],[pe,le,2.6]],!0),x.push(fe=>{B.position.z=1.55+.21*Math.cos(fe)}),v}const C=X(-.79,1.86,18,w),k=X(1.13,1.86,12,T);x.push(pe=>{C.rotation.z=pe*.18,k.rotation.z=-C.rotation.z*1.5+Math.PI/24})}switch(n){case"line":Ce();break;case"offline":$();break;case"404":case"403":Ne();break;case"429":He();break;case"500":Qe();break;case"503":je();break}const We=new lo(16777215,14673907,1.99),Y=new fo(16777215,1.86);Y.position.set(-5,8,4),s.add(We,Y);const j=n==="offline"?.72:i?.56:n==="500"?.49:.65,ge=i?2.16:n==="429"?2.18:1.9;h.position.set(12*Math.sin(j),ge+(i?7:6.7),12*Math.cos(j)),h.lookAt(0,ge,0);let Le=0,xe=0,Fe=0,rt=!1;function _(){x.forEach(X=>X(Fe)),t.render(s,h)}function Ye(X){Le=requestAnimationFrame(Ye),!(X-xe<32)&&(Fe+=Math.min(.08,(X-xe)/1e3),xe=X,_())}function ye(){cancelAnimationFrame(Le),rt&&!document.hidden&&(xe=performance.now(),Le=requestAnimationFrame(Ye))}function Ue(){const X=Math.max(1,Math.min(1500,Math.round(e.clientWidth*Math.max(1.5,devicePixelRatio))));t.setSize(X,Math.round(X/1.4),!1),_()}const Se=new ResizeObserver(Ue);return Se.observe(e),document.addEventListener("visibilitychange",ye),Ue(),{play(X){rt=X,ye()},dispose(){cancelAnimationFrame(Le),Se.disconnect(),document.removeEventListener("visibilitychange",ye);const X=new Set([...I.values(),U,H,E]);s.traverse(C=>{(C instanceof St||C instanceof Pn)&&(C.geometry.dispose(),X.add(C.material))}),X.forEach(C=>C.dispose()),t.dispose()}}}export{id as mountMachine};
