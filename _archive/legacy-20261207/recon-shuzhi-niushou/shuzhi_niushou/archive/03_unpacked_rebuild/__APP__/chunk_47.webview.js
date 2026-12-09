$gwx_XC_42=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
if(typeof global==='undefined'){if (typeof __GWX_GLOBAL__==='undefined')global={};else global=__GWX_GLOBAL__;}if(typeof __WXML_GLOBAL__ === 'undefined') {__WXML_GLOBAL__={};
}__WXML_GLOBAL__.modules = __WXML_GLOBAL__.modules || {};
var e_={}
if(typeof(global.entrys)==='undefined')global.entrys={};e_=global.entrys;
var d_={}
if(typeof(global.defines)==='undefined')global.defines={};d_=global.defines;
var f_={}
if(typeof(global.modules)==='undefined')global.modules={};f_=global.modules || {};
var p_={}
__WXML_GLOBAL__.ops_cached = __WXML_GLOBAL__.ops_cached || {}
__WXML_GLOBAL__.ops_set = __WXML_GLOBAL__.ops_set || {};
__WXML_GLOBAL__.ops_init = __WXML_GLOBAL__.ops_init || {};
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_42 || [];
function gz$gwx_XC_42_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_42_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_42_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_42_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'modes:Marker'])
Z([3,'handleARReady'])
Z([3,'handleReady'])
Z([3,'xr-scene'])
Z([3,'handleAssetsLoaded'])
Z([3,'handleAssetsProgress'])
Z([3,'gltf'])
Z([3,'https://mmbizwxaminiprogram-1258344707.cos.ap-guangzhou.myqcloud.com/xr-frame/demo/butterfly/index.glb'])
Z(z[6])
Z([3,'xr-frame-team-workspace-day'])
Z([[7],[3,'arReady']])
Z([3,'Marker'])
Z([[7],[3,'markerImg']])
Z(z[6])
Z([3,'0.2 0 -0.2'])
Z([3,'0 -50 0'])
Z([3,'0.6 0.6 0.6'])
Z(z[6])
Z([3,'0.4 0 0.3'])
Z(z[15])
Z([3,'0.5 0.5 0.5'])
Z(z[6])
Z([3,'-0.3 0 0.3'])
Z(z[15])
Z([3,'0.4 0.4 0.4'])
Z([3,'cube'])
Z([3,'mesh-x'])
Z([3,'1 0 0'])
Z([3,'2 0.02 0.02'])
Z([3,'u_baseColorFactor:0.7 0.3 0.3 1'])
Z(z[25])
Z([3,'mesh-y'])
Z([3,'0 1 0'])
Z([3,'0.02 2 0.02'])
Z([3,'u_baseColorFactor:0.3 0.7 0.3 1'])
Z(z[25])
Z([3,'mesh-z'])
Z([3,'0 0 1'])
Z([3,'0.02 0.02 2'])
Z([3,'u_baseColorFactor:0.3 0.3 0.7 1'])
Z([3,'ar'])
Z([3,'0.925 0.925 0.925 1'])
Z([3,'camera'])
Z(z[42])
Z([3,'0.8 2.2 -5'])
Z([3,'lights'])
Z([3,'1 1 1'])
Z([3,'1'])
Z([3,'ambient'])
Z(z[46])
Z([3,'3'])
Z([3,'180 0 0'])
Z([3,'directional'])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_42_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_42_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_42=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_42=true;
var x=['./wxcomponents/xr-ar-2dmarker/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_42_1()
var bC8=_mz(z,'xr-scene',['arSystem',0,'bind:ar-ready',1,'bind:ready',1,'id',2],[],e,s,gg)
var xE8=_mz(z,'xr-assets',['bind:loaded',4,'bind:progress',1],[],e,s,gg)
var oF8=_mz(z,'xr-asset-load',['assetId',6,'src',1,'type',2],[],e,s,gg)
_(xE8,oF8)
_(bC8,xE8)
var fG8=_n('xr-env')
_rz(z,fG8,'envData',9,e,s,gg)
_(bC8,fG8)
var oD8=_v()
_(bC8,oD8)
if(_oz(z,10,e,s,gg)){oD8.wxVkey=1
var cH8=_n('xr-node')
var hI8=_mz(z,'xr-ar-tracker',['mode',11,'src',1],[],e,s,gg)
var oJ8=_mz(z,'xr-gltf',['animAutoplay',-1,'model',13,'position',1,'rotation',2,'scale',3],[],e,s,gg)
_(hI8,oJ8)
var cK8=_mz(z,'xr-gltf',['animAutoplay',-1,'model',17,'position',1,'rotation',2,'scale',3],[],e,s,gg)
_(hI8,cK8)
var oL8=_mz(z,'xr-gltf',['animAutoplay',-1,'model',21,'position',1,'rotation',2,'scale',3],[],e,s,gg)
_(hI8,oL8)
var lM8=_mz(z,'xr-mesh',['geometry',25,'nodeId',1,'position',2,'scale',3,'uniforms',4],[],e,s,gg)
_(hI8,lM8)
var aN8=_mz(z,'xr-mesh',['geometry',30,'nodeId',1,'position',2,'scale',3,'uniforms',4],[],e,s,gg)
_(hI8,aN8)
var tO8=_mz(z,'xr-mesh',['geometry',35,'nodeId',1,'position',2,'scale',3,'uniforms',4],[],e,s,gg)
_(hI8,tO8)
_(cH8,hI8)
var eP8=_mz(z,'xr-camera',['isArCamera',-1,'background',40,'clearColor',1,'id',2,'nodeId',3,'position',4],[],e,s,gg)
_(cH8,eP8)
_(oD8,cH8)
}
var bQ8=_n('xr-node')
_rz(z,bQ8,'nodeId',45,e,s,gg)
var oR8=_mz(z,'xr-light',['color',46,'intensity',1,'type',2],[],e,s,gg)
_(bQ8,oR8)
var xS8=_mz(z,'xr-light',['color',49,'intensity',1,'rotation',2,'type',3],[],e,s,gg)
_(bQ8,xS8)
_(bC8,bQ8)
oD8.wxXCkey=1
_(r,bC8)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_42";var main=e_[path].f
if (typeof global==="undefined")global={};global.f=$gdc(f_[path],"",1);
if(typeof(outerGlobal.__webview_engine_version__)!='undefined'&&outerGlobal.__webview_engine_version__+1e-6>=0.02+1e-6&&outerGlobal.__mergeData__)
{
env=outerGlobal.__mergeData__(env,dd);
}
try{
main(env,{},root,global);
_tsd(root)
if(typeof(outerGlobal.__webview_engine_version__)=='undefined'|| outerGlobal.__webview_engine_version__+1e-6<0.01+1e-6){return _ev(root);}
}catch(err){
console.log(err)
}
;g="";
return root;
}
}
}
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_42();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/xr-ar-2dmarker/index.wxml'] = [$gwx_XC_42, './wxcomponents/xr-ar-2dmarker/index.wxml'];else __wxAppCode__['wxcomponents/xr-ar-2dmarker/index.wxml'] = $gwx_XC_42( './wxcomponents/xr-ar-2dmarker/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['wxcomponents/xr-ar-2dmarker/index.wxss']=setCssToHead([],undefined,{path:"./wxcomponents/xr-ar-2dmarker/index.wxss"});
}