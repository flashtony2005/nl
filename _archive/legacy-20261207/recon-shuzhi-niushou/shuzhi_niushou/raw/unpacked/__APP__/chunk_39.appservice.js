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
Z([[2,'&&'],[[7],[3,'loaded']],[[2,'>='],[[7],[3,'progress']],[1,99]]])
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_33_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_33_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_33=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_33=true;
var x=['./wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_33_1()
var oTL=_mz(z,'xr-scene',['arSystem',0,'bind:ready',1],[],e,s,gg)
var lUL=_v()
_(oTL,lUL)
if(_oz(z,2,e,s,gg)){lUL.wxVkey=1
}
lUL.wxXCkey=1
_(r,oTL)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_33";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_33();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'] = [$gwx_XC_33, './wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'];else __wxAppCode__['wxcomponents/ArImageRecognition2/arconentTwo/index.wxml'] = $gwx_XC_33( './wxcomponents/ArImageRecognition2/arconentTwo/index.wxml' );
	;__wxRoute = "wxcomponents/ArImageRecognition2/arconentTwo/index";__wxRouteBegin = true;__wxAppCurrentFile__="wxcomponents/ArImageRecognition2/arconentTwo/index.js";define("wxcomponents/ArImageRecognition2/arconentTwo/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var e=require("../../../@swc/runtime/_async_to_generator"),t=require("../../../@swc/runtime/_ts_generator");require("../effect/effect-rb"),Component({properties:{videoUrl:{type:String},imageUrl:{type:String}},data:{loaded:!1,progress:0,markerList:[]},lifetimes:{attached:function(){},detached:function(){var e=this.scene.assets.getAsset("video-texture","video1");e&&this.scene.assets.releaseAsset(e)}},methods:{getMarker:function(){var e=[{id:"markerimg1",markerImg:this.properties.imageUrl},{id:"markerimg2",markerImg:"https://xmenaicdn.bdbdigital.com/ARNiuShouShan/fuyunlianmian-huang.png"}];this.setData({markerList:e})},animAutoplay:function(e,t){var s=e.getComponent("animator"),a=null;try{s._clips.forEach(function(e){a=e[1]}),"gltf-3"===t||"gltf-4"===t?s.play(a,{loop:0,speed:1}):s.play(a,{loop:-1,speed:1})}catch(e){}},loadVideoSingle:function(s){return e._(function(){var e,a,r,i;return t._(this,function(t){switch(t.label){case 0:return e=this,a="removeBlack2",[4,this.scene.assets.loadAsset({type:"video-texture",assetId:"video-"+s.id,src:s.src,options:{loop:!0,autoPlay:!0}})];case 1:r=t.sent(),i=this.scene.createMaterial(this.scene.assets.getAsset("effect",a),{u_videoMap:r.value.texture});try{this.scene.assets.addAsset("material","video-mat-".concat(s.id),i)}catch(t){setTimeout(function(){e.scene.assets.addAsset("material","video-mat-".concat(s.id),i)},1e3)}return this.setData({videoId:s.id}),this.setData({videoLoaded:!0}),[2]}})}).call(this)},videoloader:function(){var e=this.data.videoList,t="";this.setData({videoLoaded:!1});for(var s=0;s<e.length;s++){t=e[s],this.releaseVideo(t.id);try{this.loadVideoSingle(t)}catch(e){console.log("[video load] error: ",e)}}},releaseVideo:function(e){var t=this;try{this.scene.assets.releaseAsset("video-texture","video-".concat(e)),this.scene.assets.releaseAsset("material","video-mat-".concat(e))}catch(s){setTimeout(function(){t.scene.assets.releaseAsset("video-texture","video-".concat(e)),t.scene.assets.releaseAsset("material","video-mat-".concat(e))},1e3)}this.setData({videoId:-1})},addjinshudu:function(){var e=null;this.data.ishl?e=this.scene.getElementById("video").getComponent(xrFrameSystem.XRGLTF):this.data.isjl&&(e=this.scene.getElementById("video").getComponent(xrFrameSystem.XRGLTF));var t=!0,s=!1,a=void 0;try{for(var r,i=e.meshes[Symbol.iterator]();!(t=(r=i.next()).done);t=!0){var o=r.value;o.material.setVector("u_specularFactor",xrFrameSystem.Vector3.createFromNumber(1,1,1));var n=xrFrameSystem.Vector2.createFromNumber(.1,.5);o.material.setVector("u_metallicRoughnessValues",n)}}catch(e){s=!0,a=e}finally{try{t||null==i.return||i.return()}finally{if(s)throw a}}},handleReady:function(e){var t=e.detail;this.scene=t.value,this.getMarker()},handleAssetsLoaded:function(e){var t=this,s=e.detail;setTimeout(function(){t.setData({loaded:!0}),t.triggerEvent("handleLoaded",s.value)},1e3)},handleAssetsProgress:function(e){var t=e.detail;console.log("assetsProgress:",t.value),this.setData({progress:parseInt(100*t.value.progress)}),this.triggerEvent("assetsProgress",t.value)},handleTrackerSwitch:function(e){var t=e.detail.value,s=this.scene.assets.getAsset("video-texture","video1");s&&(t?s.play():s.stop())}}});
},{isPage:false,isComponent:true,currentFile:'wxcomponents/ArImageRecognition2/arconentTwo/index.js'});require("wxcomponents/ArImageRecognition2/arconentTwo/index.js");