$gwx3_XC_2=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_2 || [];
function gz$gwx3_XC_2_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_2=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_2=true;
var x=['./meta/index/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_2_1()
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_2";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_2();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/index/index.wxml'] = [$gwx3_XC_2, './meta/index/index.wxml'];else __wxAppCode__['meta/index/index.wxml'] = $gwx3_XC_2( './meta/index/index.wxml' );
	;__wxRoute = "meta/index/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/index/index.js";define("meta/index/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/index/index"],{"03ac":function(e,n,t){},1813:function(e,n,t){"use strict";(function(e){Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0,n.default={data:function(){return{viewLink:""}},onLoad:function(n){wx.showShareMenu({withShareTicket:!0,menus:["shareAppMessage"]});var t=e.getStorageSync("userId"),o="";console.log("options----",n),null!=n&&n.fxCode&&(console.log("------来自卡片收集页",null==n?void 0:n.fxCode),o="&fxCode=".concat(null==n?void 0:n.fxCode));var c="";if(null!=n&&n.q){var u=decodeURIComponent(n.q),a=this.getQueryString(u,"sceneType");c="&sceneType=".concat(a)}null!=n&&n.sceneType&&(c="&sceneType=".concat(null==n?void 0:n.sceneType)),this.viewLink="https://op-h5.vanke.com/cloud-game-niushou-mountain-v2/?r=".concat((new Date).getTime(),"&userId=").concat(t).concat(o).concat(c,"#/"),console.log(this.viewLink)},created:function(){console.log(e.getStorageSync("token"));var n=e.getStorageSync("token");console.log("data",n);var t="nss_".concat(n.userId);console.log("meta userId",t),t||(console.log("没有userID"),e.switchTab({url:"/pages/artToy/index",success:function(e){console.log("success",e)},fail:function(e){console.log("fail",e)}}))},methods:{getQueryString:function(e,n){var t=RegExp("(^|&|/?)"+n+"=([^&|/?]*)(&|/?|$)","i"),o=e.substr(1).match(t);return null!=o?o[2]:null}}}}).call(this,t("543d").default)},5429:function(e,n,t){"use strict";t.r(n);var o,c=t("766c"),u=t("959b");for(var a in u)0>["default"].indexOf(a)&&function(e){t.d(n,e,function(){return u[e]})}(a);t("be14"),n.default=Object(t("f0c5").a)(u.default,c.b,c.c,!1,null,null,null,!1,c.a,o).exports},"766c":function(e,n,t){"use strict";t.d(n,"b",function(){return c}),t.d(n,"c",function(){return u}),t.d(n,"a",function(){return o});var o,c=function(){this.$createElement,this._self._c},u=[]},"959b":function(e,n,t){"use strict";t.r(n);var o=t("1813"),c=t.n(o);for(var u in o)0>["default"].indexOf(u)&&function(e){t.d(n,e,function(){return o[e]})}(u);n.default=c.a},ac7d:function(e,n,t){"use strict";(function(e){t("6cdc"),o(t("66fd"));var n=o(t("5429"));function o(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=t,e(n.default)}).call(this,t("543d").createPage)},be14:function(e,n,t){"use strict";var o=t("03ac");t.n(o).a}},[["ac7d","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/index/index.js'});require("meta/index/index.js");