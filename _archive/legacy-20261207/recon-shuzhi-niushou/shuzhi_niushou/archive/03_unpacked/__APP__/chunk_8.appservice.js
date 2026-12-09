$gwx_XC_46=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_46 || [];
function gz$gwx_XC_46_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_46_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_46_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_46_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_46_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_46_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_46=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_46=true;
var x=['./components/Share.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_46_1()
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_46";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_46();	if (__vd_version_info__.delayedGwx) __wxAppCode__['components/Share.wxml'] = [$gwx_XC_46, './components/Share.wxml'];else __wxAppCode__['components/Share.wxml'] = $gwx_XC_46( './components/Share.wxml' );
	;__wxRoute = "components/Share";__wxRouteBegin = true;__wxAppCurrentFile__="components/Share.js";define("components/Share.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["components/Share"],{"17a4":function(n,e,t){"use strict";t.r(e);var a,o=t("6032"),r=t("a9ce");for(var s in r)0>["default"].indexOf(s)&&function(n){t.d(e,n,function(){return r[n]})}(s);t("49fd"),e.default=Object(t("f0c5").a)(r.default,o.b,o.c,!1,null,"1d698c76",null,!1,o.a,a).exports},"1ea6":function(n,e,t){},"49fd":function(n,e,t){"use strict";var a=t("1ea6");t.n(a).a},6032:function(n,e,t){"use strict";t.d(e,"b",function(){return o}),t.d(e,"c",function(){return r}),t.d(e,"a",function(){return a});var a,o=function(){this.$createElement;var n=(this._self._c,this.$img("humanity/season/seasons-icon-download.png")),e=this.$img("humanity/season/season-down.png"),t=this.$img("svg/details/share.svg");this.$mp.data=Object.assign({},{$root:{m0:n,m1:e,m2:t}})},r=[]},a3cf:function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var a=t("ed08"),o=t("109e");e.default={data:function(){return{}},methods:{handleParentId:function(){var n=this.$parent.$refs.coverSeason.current,e=this.$parent.swiper;this.$parent.$parent.detailsId=e[n].detailId},handleDownload:function(){var n=this.$parent.$refs.coverSeason.current,e=this.$parent.swiper;e&&e.length&&0!==e.length&&((0,a.downloadFile)(this.$backImg(e[n].url)),this.handleDownloadCount(e[n]))},handleDownloadCount:function(n){(0,o.downloadCount)({fourSeasonsId:n.detailId})},handleDown:function(){this.$parent.$parent.handleDown()}}}},a9ce:function(n,e,t){"use strict";t.r(e);var a=t("a3cf"),o=t.n(a);for(var r in a)0>["default"].indexOf(r)&&function(n){t.d(e,n,function(){return a[n]})}(r);e.default=o.a}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["components/Share-create-component",{"components/Share-create-component":function(n,e,t){t("543d").createComponent(t("17a4"))}},[["components/Share-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'components/Share.js'});require("components/Share.js");