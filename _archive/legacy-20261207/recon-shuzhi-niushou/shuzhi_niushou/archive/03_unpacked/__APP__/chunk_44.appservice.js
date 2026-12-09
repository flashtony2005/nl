$gwx_XC_39=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_39 || [];
function gz$gwx_XC_39_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_39_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_39_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_39_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_39_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_39_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_39=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_39=true;
var x=['./wxcomponents/scan/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_39_1()
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_39";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_39();	if (__vd_version_info__.delayedGwx) __wxAppCode__['wxcomponents/scan/index.wxml'] = [$gwx_XC_39, './wxcomponents/scan/index.wxml'];else __wxAppCode__['wxcomponents/scan/index.wxml'] = $gwx_XC_39( './wxcomponents/scan/index.wxml' );
	;__wxRoute = "wxcomponents/scan/index";__wxRouteBegin = true;__wxAppCurrentFile__="wxcomponents/scan/index.js";define("wxcomponents/scan/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Component({properties:{url:{type:String,value:""},name:{type:String,value:""}},data:{timer:null,cn_name:""},lifetimes:{attached:function(){["data","bingxiangtie1","bingxiangtie2","bingxiangtie3"].includes(this.properties.name)?this.setData({cn_name:"冰箱贴"}):this.setData({cn_name:{rili:"福藻到台历",fu:"福字卷轴",budongmingwang:"生肖守护金卡-酉鸡",darirulai:"生肖守护金卡-未羊、申猴",dashizhi:"生肖守护金卡-午马",emituofo:"生肖守护金卡-戌狗、亥猪",lianhua:"生肖守护金卡-珍藏版",puxian:"生肖守护金卡-辰龙、已蛇",qianshou:"生肖守护金卡-子鼠",wenshu:"生肖守护金卡-卯兔",xukongzang:"生肖守护金卡-丑牛、寅虎"}[this.properties.name]})},ready:function(){this.Start()}},methods:{clickStart:function(){this.triggerEvent("scanComplete",{isScan:!0})},Start:function(){var t=this,n=5;this.setData({countdown:n}),this.data.timer=setInterval(function(){n--,t.setData({countdown:n}),n<=0&&(clearInterval(t.data.timer),t.triggerEvent("scanComplete",{isScan:!0}))},1e3)}}});
},{isPage:false,isComponent:true,currentFile:'wxcomponents/scan/index.js'});require("wxcomponents/scan/index.js");