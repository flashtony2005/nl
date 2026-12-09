$gwx_XC_36=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_36 || [];
function gz$gwx_XC_36_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_36_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_36_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_36_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'modes:Marker'])
Z([3,'handleARReady'])
Z([3,'handleReady'])
Z([3,'xr-scene'])
Z([[7],[3,'arReady']])
Z([[7],[3,'loaded']])
Z([3,'handleTrackerSwitch'])
Z([3,'Marker'])
Z([a,[[2,'+'],[[7],[3,'url']],[[7],[3,'name']]],[3,'.jpg']])
Z([[7],[3,'showleafVideo']])
Z([[7],[3,'showfoVideo']])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_36_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_36_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_36=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_36=true;
var x=['./wxcomponents/leaf/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_36_1()
var fUM=_mz(z,'xr-scene',['arSystem',0,'bind:ar-ready',1,'bind:ready',1,'id',2],[],e,s,gg)
var cVM=_v()
_(fUM,cVM)
if(_oz(z,4,e,s,gg)){cVM.wxVkey=1
var hWM=_v()
_(cVM,hWM)
if(_oz(z,5,e,s,gg)){hWM.wxVkey=1
var oXM=_mz(z,'xr-ar-tracker',['bind:ar-tracker-switch',6,'mode',1,'src',2],[],e,s,gg)
var cYM=_v()
_(oXM,cYM)
if(_oz(z,9,e,s,gg)){cYM.wxVkey=1
}
var oZM=_v()
_(oXM,oZM)
if(_oz(z,10,e,s,gg)){oZM.wxVkey=1
}
cYM.wxXCkey=1
oZM.wxXCkey=1
_(hWM,oXM)
}
hWM.wxXCkey=1
}
cVM.wxXCkey=1
_(r,fUM)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_36";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_36();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/leaf/index.wxml'] = [$gwx_XC_36, './wxcomponents/leaf/index.wxml'];else __wxAppCode__['wxcomponents/leaf/index.wxml'] = $gwx_XC_36( './wxcomponents/leaf/index.wxml' );
	;__wxRoute = "wxcomponents/leaf/index";__wxRouteBegin = true;__wxAppCurrentFile__="wxcomponents/leaf/index.js";define("wxcomponents/leaf/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Component({properties:{url:{type:String,value:""},name:{type:String,value:""}},data:{lianhua:"",loaded:!1,arReady:!1,showleafVideo:!1,checkleafInterval:null,showfoVideo:!1,checkfoInterval:null,checkfoInterval2:null},lifetimes:{attached:function(){"lianhua"==this.properties.name&&this.setData({lianhua:"_re"})}},methods:{handleReady:function(e){var t=e.detail;this.scene=t.value},handleARReady:function(e){e.detail,this.setData({arReady:!0})},handleTick:function(){(!this.lastTickTime||Date.now()-this.lastTickTime>=30)&&(this.fo.rotation.x=this.camera.rotation.x,this.fo.rotation.y=this.camera.rotation.y,this.fo.rotation.z=this.camera.rotation.z,this.lastTickTime=Date.now())},handleTrackerSwitch:function(e){var t=this,a=e.detail,s=this.xrSystem=wx.getXrFrameSystem();this.camera=this.scene.getElementById("camera").getComponent(s.Transform),this.fo=this.scene.getElementById("r").getComponent(s.Transform);var n=this.scene.assets.getAsset("video-texture","leaf"),l=this.scene.assets.getAsset("video-texture","fo");this.triggerEvent("scanTrue",{isShow:a.value}),a.value?(this.scene.event.add("tick",this.handleTick.bind(this)),n.play(),this.setData({checkleafInterval:setInterval(function(){clearInterval(t.data.checkleafInterval),t.setData({showleafVideo:!0,checkleafInterval:null})},400)}),this.setData({checkfoInterval:setInterval(function(){l.play(),t.setData({checkfoInterval2:setInterval(function(){clearInterval(t.data.checkfoInterval2),t.setData({showfoVideo:!0,checkfoInterval2:null})},400)}),clearInterval(t.data.checkfoInterval),t.setData({checkfoInterval:null})},12e3)})):(this.scene.event.remove("tick",this.handleTick.bind(this)),n.stop(),l.stop(),this.data.checkleafInterval&&clearInterval(this.data.checkleafInterval),this.data.checkfoInterval&&clearInterval(this.data.checkfoInterval),this.data.checkfoInterval2&&clearInterval(this.data.checkfoInterval2),this.setData({showleafVideo:!1,checkleafInterval:null,showfoVideo:!1,checkfoInterval:null,checkfoInterval2:null}))},handleAssetsProgress:function(e){console.log("assets progress",e.detail.value)},handleAssetsLoaded:function(e){console.log("assets loaded",e.detail.value),this.setData({loaded:!0})}}});
},{isPage:false,isComponent:true,currentFile:'wxcomponents/leaf/index.js'});require("wxcomponents/leaf/index.js");