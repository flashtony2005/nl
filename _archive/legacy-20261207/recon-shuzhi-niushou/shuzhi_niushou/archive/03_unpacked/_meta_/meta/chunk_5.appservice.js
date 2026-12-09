$gwx3_XC_5=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_5 || [];
function gz$gwx3_XC_5_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'pictrue'])
Z([3,'__l'])
Z([3,'守护卡'])
Z([3,'736b6121-1'])
Z([[2,'!=='],[[7],[3,'cardCode']],[1,'zodiac_give_one_gc']])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_5=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_5=true;
var x=['./meta/picture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_5_1()
var hMB=_n('view')
_rz(z,hMB,'class',0,e,s,gg)
var cOB=_mz(z,'header',['bind:__l',1,'title',1,'vueId',2],[],e,s,gg)
_(hMB,cOB)
var oNB=_v()
_(hMB,oNB)
if(_oz(z,4,e,s,gg)){oNB.wxVkey=1
}
oNB.wxXCkey=1
_(r,hMB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_5";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_5();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/picture/index.wxml'] = [$gwx3_XC_5, './meta/picture/index.wxml'];else __wxAppCode__['meta/picture/index.wxml'] = $gwx3_XC_5( './meta/picture/index.wxml' );
	;__wxRoute = "meta/picture/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/picture/index.js";define("meta/picture/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/picture/index"],{"041b":function(e,n,t){"use strict";(function(e){t("6cdc"),o(t("66fd"));var n=o(t("a4d3"));function o(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=t,e(n.default)}).call(this,t("543d").createPage)},"14a6":function(e,n,t){"use strict";Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var o=t("cf45"),a=t("ed08");n.default={components:{Header:function(){Promise.all([t.e("common/vendor"),t.e("meta/components/header/header")]).then((function(){return resolve(t("0601"))}).bind(null,t)).catch(t.oe)}},data:function(){return{bgPic:"",dlImg:"",gifPic:"",cardCode:""}},mounted:function(){var e,n=getCurrentPages(),t=null==(e=n[n.length-1].options)?void 0:e.cardCode;this.getCardInfo(t)},methods:{getCardInfo:function(e){var n=this;(0,o.https)("api/vbim-scene-server/metaTask/queryUserCardInfo","post",{applicationId:535,cardCode:e}).then(function(t){if(console.log("获取卡片信息:",t),200===t.code&&t.value){n.bgPic=null==(o=t.value)?void 0:o.cardUrl,n.dlImg=null==(a=t.value)?void 0:a.cardDownloadUrl,n.cardCode=e;var o,a,r=setTimeout(function(){var e;n.gifPic=null==(e=t.value)?void 0:e.cardKineticUrl,clearTimeout(r)},1e3)}})},downloadImg:function(){(0,a.downloadFile)(this.dlImg)}}}},"5eb6":function(e,n,t){"use strict";t.d(n,"b",function(){return a}),t.d(n,"c",function(){return r}),t.d(n,"a",function(){return o});var o,a=function(){this.$createElement,this._self._c},r=[]},"8ad8":function(e,n,t){"use strict";t.r(n);var o=t("14a6"),a=t.n(o);for(var r in o)0>["default"].indexOf(r)&&function(e){t.d(n,e,function(){return o[e]})}(r);n.default=a.a},a4d3:function(e,n,t){"use strict";t.r(n);var o,a=t("5eb6"),r=t("8ad8");for(var u in r)0>["default"].indexOf(u)&&function(e){t.d(n,e,function(){return r[e]})}(u);t("bd23"),n.default=Object(t("f0c5").a)(r.default,a.b,a.c,!1,null,null,null,!1,a.a,o).exports},b182:function(e,n,t){},bd23:function(e,n,t){"use strict";var o=t("b182");t.n(o).a}},[["041b","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/picture/index.js'});require("meta/picture/index.js");