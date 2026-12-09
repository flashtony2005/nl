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
Z([[7],[3,'arReady']])
Z([3,'0.075 0.075 0.075'])
Z([[7],[3,'showleafVideo']])
Z([[7],[3,'showfoVideo']])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_37_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_37_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_37=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_37=true;
var x=['./wxcomponents/leafplane/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_37_1()
var a2M=_mz(z,'xr-scene',['arSystem',0,'bind:ar-ready',1,'bind:ready',1,'id',2],[],e,s,gg)
var t3M=_v()
_(a2M,t3M)
if(_oz(z,4,e,s,gg)){t3M.wxVkey=1
var e4M=_n('xr-node')
_rz(z,e4M,'scale',5,e,s,gg)
var b5M=_v()
_(e4M,b5M)
if(_oz(z,6,e,s,gg)){b5M.wxVkey=1
}
var o6M=_v()
_(e4M,o6M)
if(_oz(z,7,e,s,gg)){o6M.wxVkey=1
}
b5M.wxXCkey=1
o6M.wxXCkey=1
_(t3M,e4M)
}
t3M.wxXCkey=1
_(r,a2M)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_37";var main=e_[path].f
if (typeof global==="undefined")global={};global.f=$gdc(f_[path],"",1);
try{
main(env,{},root,global);
_tsd(root)
}catch(err){
console.log(err)
}
;g="";
return root;
}
}
}
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_37();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/leafplane/index.wxml'] = [$gwx_XC_37, './wxcomponents/leafplane/index.wxml'];else __wxAppCode__['wxcomponents/leafplane/index.wxml'] = $gwx_XC_37( './wxcomponents/leafplane/index.wxml' );
	;__wxRoute = "wxcomponents/leafplane/index";__wxRouteBegin = true;__wxAppCurrentFile__="wxcomponents/leafplane/index.js";define("wxcomponents/leafplane/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Component({properties:{url:{type:String,value:""},name:{type:String,value:""}},data:{loaded:!1,arReady:!1,showleafVideo:!1,checkleafInterval:null,showfoVideo:!1,checkfoInterval:null,checkfoInterval2:null},methods:{handleReady:function(e){var t=e.detail;this.scene=t.value},handleARReady:function(e){e.detail,this.setData({arReady:!0});var t=this;setTimeout(function(){var e=t.xrSystem=wx.getXrFrameSystem();t.camera=t.scene.getElementById("camera").getComponent(e.Transform),t.fo=t.scene.getElementById("r").getComponent(e.Transform);var a=t.scene.assets.getAsset("video-texture","leaf"),n=t.scene.assets.getAsset("video-texture","fo");t.scene.event.add("tick",t.handleTick.bind(t)),a.play(),t.setData({checkleafInterval:setInterval(function(){clearInterval(t.data.checkleafInterval),t.setData({showleafVideo:!0,checkleafInterval:null})},400)}),t.setData({checkfoInterval:setInterval(function(){n.play(),t.setData({checkfoInterval2:setInterval(function(){clearInterval(t.data.checkfoInterval2),t.setData({showfoVideo:!0,checkfoInterval2:null})},400)}),clearInterval(t.data.checkfoInterval),t.setData({checkfoInterval:null})},12e3)})},1e3)},handleTick:function(){(!this.lastTickTime||Date.now()-this.lastTickTime>=30)&&(this.fo.rotation.x=this.camera.rotation.x,this.fo.rotation.y=this.camera.rotation.y,this.fo.rotation.z=this.camera.rotation.z,this.lastTickTime=Date.now())},handleTrackerSwitch:function(e){e.detail},handleAssetsProgress:function(e){console.log("assets progress",e.detail.value)},handleAssetsLoaded:function(e){console.log("assets loaded",e.detail.value),this.setData({loaded:!0})}}});
},{isPage:false,isComponent:true,currentFile:'wxcomponents/leafplane/index.js'});require("wxcomponents/leafplane/index.js");