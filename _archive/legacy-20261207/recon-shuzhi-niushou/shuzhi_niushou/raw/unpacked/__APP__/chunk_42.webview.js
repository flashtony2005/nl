$gwx_XC_37=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_37 || [];
function gz$gwx_XC_37_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_37_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_37_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_37_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'modes:Plane;'])
Z([3,'handleARReady'])
Z([3,'handleReady'])
Z([3,'xr-scene'])
Z([3,'xr-frame-team-workspace-day'])
Z([3,'handleAssetsLoaded'])
Z([3,'handleAssetsProgress'])
Z([3,'leaf'])
Z([a,[[7],[3,'url']],[3,'leaf.mp4']])
Z([3,'video-texture'])
Z([3,'fo'])
Z([a,[[2,'+'],[[7],[3,'url']],[[7],[3,'name']]],[3,'.mp4']])
Z(z[9])
Z([3,'video-mat'])
Z([3,'video-tsbs'])
Z([3,'u_baseColorMap:video-leaf'])
Z([3,'video-mat2'])
Z(z[14])
Z([3,'u_baseColorMap:video-fo'])
Z([3,'leafbg'])
Z([a,z[8][1],[3,'leaf/leaf_budong.png']])
Z([3,'texture'])
Z([3,'standard-mat'])
Z([3,'standard'])
Z([3,'alphaMode:BLEND'])
Z([3,'u_baseColorMap:leafbg'])
Z([[7],[3,'arReady']])
Z([3,'Plane'])
Z([3,'0.075 0.075 0.075'])
Z([3,'plane'])
Z(z[22])
Z([3,'0 -0.02 0'])
Z([3,'0 0 0'])
Z([3,'1 1 1'])
Z([[7],[3,'showleafVideo']])
Z(z[29])
Z(z[13])
Z([3,'0.015 0.01 0.06'])
Z([3,'0 -2.8 0'])
Z([3,'1.7 1 1.7'])
Z([3,'r'])
Z([3,'0 0.5 0'])
Z([[7],[3,'showfoVideo']])
Z(z[29])
Z([3,'fo-plane'])
Z(z[16])
Z(z[32])
Z([3,'-90 0 0'])
Z([3,'1.8 1 1.8'])
Z([3,'ar'])
Z([3,'0.925 0.925 0.925 1'])
Z([3,'camera'])
Z(z[51])
Z(z[32])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_37_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_37_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_37=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_37=true;
var x=['./wxcomponents/leafplane/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_37_1()
var oV6=_mz(z,'xr-scene',['arSystem',0,'bind:ar-ready',1,'bind:ready',1,'id',2],[],e,s,gg)
var cX6=_n('xr-env')
_rz(z,cX6,'envData',4,e,s,gg)
_(oV6,cX6)
var hY6=_mz(z,'xr-assets',['bind:loaded',5,'bind:progress',1],[],e,s,gg)
var oZ6=_mz(z,'xr-asset-load',['assetId',7,'src',1,'type',2],[],e,s,gg)
_(hY6,oZ6)
var c16=_mz(z,'xr-asset-load',['assetId',10,'src',1,'type',2],[],e,s,gg)
_(hY6,c16)
var o26=_mz(z,'xr-asset-material',['assetId',13,'effect',1,'uniforms',2],[],e,s,gg)
_(hY6,o26)
var l36=_mz(z,'xr-asset-material',['assetId',16,'effect',1,'uniforms',2],[],e,s,gg)
_(hY6,l36)
var a46=_mz(z,'xr-asset-load',['assetId',19,'src',1,'type',2],[],e,s,gg)
_(hY6,a46)
var t56=_mz(z,'xr-asset-material',['assetId',22,'effect',1,'states',2,'uniforms',3],[],e,s,gg)
_(hY6,t56)
_(oV6,hY6)
var fW6=_v()
_(oV6,fW6)
if(_oz(z,26,e,s,gg)){fW6.wxVkey=1
var e66=_n('xr-node')
var b76=_n('xr-ar-tracker')
_rz(z,b76,'mode',27,e,s,gg)
var o86=_n('xr-node')
_rz(z,o86,'scale',28,e,s,gg)
var o06=_mz(z,'xr-mesh',['geometry',29,'material',1,'position',2,'rotation',3,'scale',4],[],e,s,gg)
_(o86,o06)
var x96=_v()
_(o86,x96)
if(_oz(z,34,e,s,gg)){x96.wxVkey=1
var fA7=_mz(z,'xr-mesh',['geometry',35,'material',1,'position',2,'rotation',3,'scale',4],[],e,s,gg)
_(x96,fA7)
}
var cB7=_mz(z,'xr-node',['id',40,'position',1],[],e,s,gg)
var hC7=_v()
_(cB7,hC7)
if(_oz(z,42,e,s,gg)){hC7.wxVkey=1
var oD7=_mz(z,'xr-mesh',['geometry',43,'id',1,'material',2,'position',3,'rotation',4,'scale',5],[],e,s,gg)
_(hC7,oD7)
}
hC7.wxXCkey=1
_(o86,cB7)
x96.wxXCkey=1
_(b76,o86)
_(e66,b76)
var cE7=_mz(z,'xr-camera',['isArCamera',-1,'background',49,'clearColor',1,'id',2,'nodeId',3,'position',4],[],e,s,gg)
_(e66,cE7)
_(fW6,e66)
}
fW6.wxXCkey=1
_(r,oV6)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_37";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_37();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/leafplane/index.wxml'] = [$gwx_XC_37, './wxcomponents/leafplane/index.wxml'];else __wxAppCode__['wxcomponents/leafplane/index.wxml'] = $gwx_XC_37( './wxcomponents/leafplane/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['wxcomponents/leafplane/index.wxss']=setCssToHead([],undefined,{path:"./wxcomponents/leafplane/index.wxss"});
}