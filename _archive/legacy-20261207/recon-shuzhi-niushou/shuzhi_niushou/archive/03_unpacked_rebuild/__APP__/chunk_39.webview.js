$gwx_XC_33=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_33 || [];
function gz$gwx_XC_33_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_33_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_33_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_33_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'modes:Marker'])
Z([3,'handleReady'])
Z([3,'handleAssetsLoaded'])
Z([3,'handleAssetsProgress'])
Z([3,'video1'])
Z([3,'loop:true'])
Z([[7],[3,'videoUrl']])
Z([3,'video-texture'])
Z([3,'removeBlack-mat'])
Z([3,'rb'])
Z([[2,'&&'],[[7],[3,'loaded']],[[2,'>='],[[7],[3,'progress']],[1,99]]])
Z([3,'markerItem'])
Z([[7],[3,'markerList']])
Z([3,'handleTrackerSwitch'])
Z([a,[3,'marker-'],[[6],[[7],[3,'markerItem']],[3,'id']]])
Z([3,'Marker'])
Z([[6],[[7],[3,'markerItem']],[3,'markerImg']])
Z([3,'plane'])
Z(z[8])
Z([3,'mesh-plane'])
Z([3,'0 0 0'])
Z(z[20])
Z([3,'1.45 1 0.9'])
Z([3,'renderQueue:2500'])
Z([3,'u_videoMap: video-video1'])
Z([3,'ar'])
Z([3,'0.4 0.8 0.6 1'])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_33_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_33_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_33=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_33=true;
var x=['./wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_33_1()
var oLZ=_mz(z,'xr-scene',['arSystem',0,'bind:ready',1],[],e,s,gg)
var oNZ=_mz(z,'xr-assets',['bind:loaded',2,'bind:progress',1],[],e,s,gg)
var fOZ=_mz(z,'xr-asset-load',['assetId',4,'options',1,'src',2,'type',3],[],e,s,gg)
_(oNZ,fOZ)
var cPZ=_mz(z,'xr-asset-material',['assetId',8,'effect',1],[],e,s,gg)
_(oNZ,cPZ)
_(oLZ,oNZ)
var xMZ=_v()
_(oLZ,xMZ)
if(_oz(z,10,e,s,gg)){xMZ.wxVkey=1
var hQZ=_n('xr-node')
var oRZ=_v()
_(hQZ,oRZ)
var cSZ=function(lUZ,oTZ,aVZ,gg){
var eXZ=_mz(z,'xr-ar-tracker',['bind:ar-tracker-switch',13,'data-markerid',1,'mode',2,'src',3],[],lUZ,oTZ,gg)
var bYZ=_mz(z,'xr-mesh',['geometry',17,'material',1,'nodeId',2,'position',3,'rotation',4,'scale',5,'states',6,'uniforms',7],[],lUZ,oTZ,gg)
_(eXZ,bYZ)
_(aVZ,eXZ)
return aVZ
}
oRZ.wxXCkey=2
_2z(z,12,cSZ,e,s,gg,oRZ,'markerItem','index','')
_(xMZ,hQZ)
}
var oZZ=_mz(z,'xr-camera',['isArCamera',-1,'background',25,'clearColor',1],[],e,s,gg)
_(oLZ,oZZ)
xMZ.wxXCkey=1
_(r,oLZ)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_33";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_33();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'] = [$gwx_XC_33, './wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'];else __wxAppCode__['wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'] = $gwx_XC_33( './wxcomponents/ArImageRecognition2/arconentTwo/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['wxcomponents/ArImageRecognition2/arconentTwo/index.wxss']=setCssToHead([],undefined,{path:"./wxcomponents/ArImageRecognition2/arconentTwo/index.wxss"});
}