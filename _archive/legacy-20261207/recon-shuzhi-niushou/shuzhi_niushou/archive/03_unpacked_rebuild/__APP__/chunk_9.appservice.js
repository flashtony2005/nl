$gwx_XC_47=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx_XC_47 || [];
function gz$gwx_XC_47_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx_XC_47_1)return __WXML_GLOBAL__.ops_cached.$gwx_XC_47_1
__WXML_GLOBAL__.ops_cached.$gwx_XC_47_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
})(__WXML_GLOBAL__.ops_cached.$gwx_XC_47_1);return __WXML_GLOBAL__.ops_cached.$gwx_XC_47_1
}
__WXML_GLOBAL__.ops_set.$gwx_XC_47=z;
__WXML_GLOBAL__.ops_init.$gwx_XC_47=true;
var x=['./components/WordCloud.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx_XC_47_1()
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx_XC_47";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx_XC_47();	if (__vd_version_info__.delayedGwx) __wxAppCode__['components/WordCloud.wxml'] = [$gwx_XC_47, './components/WordCloud.wxml'];else __wxAppCode__['components/WordCloud.wxml'] = $gwx_XC_47( './components/WordCloud.wxml' );
	;__wxRoute = "components/WordCloud";__wxRouteBegin = true;__wxAppCurrentFile__="components/WordCloud.js";define("components/WordCloud.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["components/WordCloud"],{"1f12":function(t,n,e){"use strict";e.r(n);var a=e("8173"),i=e.n(a);for(var o in a)0>["default"].indexOf(o)&&function(t){e.d(n,t,function(){return a[t]})}(o);n.default=i.a},"67a9":function(t,n,e){"use strict";var a=e("efa4");e.n(a).a},"77bf":function(t,n,e){"use strict";e.d(n,"b",function(){return i}),e.d(n,"c",function(){return o}),e.d(n,"a",function(){return a});var a,i=function(){var t=this,n=(t.$createElement,t._self._c,t.__map(t.tagEle,function(n,e){return{$orig:t.__get_orig(n),s0:t.__get_style([n.style])}}));t.$mp.data=Object.assign({},{$root:{l0:n}})},o=[]},8173:function(t,n,e){"use strict";Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0,n.default={name:"",components:{},data:function(){return{tagEle:"",paper:"",fallLength:500,tags:[],angleX:Math.PI/500,angleY:Math.PI/500,CX:"",CY:"",EX:"",EY:"",timing:null,flag:!1}},props:{width:{type:Number,default:0},height:{type:Number,default:0},data:{type:Array,default:function(){return[]}}},computed:{RADIUS:function(){return this.width<360?90:120}},watch:{data:{handler:function(t){var n=this;t.length&&(clearInterval(this.timing),this.flag=!1,this.$nextTick(function(){n.load()}))},deep:!0}},mounted:function(){this.load()},methods:{load:function(){this.tagEle=JSON.parse(JSON.stringify(this.data)),this.paper=this.$refs.tagBall,this.CX=this.width/2,this.CY=this.height/2,this.innit(),this.animate()},innit:function(){for(var t=0;t<this.tagEle.length;t++){var n,e,a=(e=Math.acos((2*(t+1)-1)/this.tagEle.length-1))*Math.sqrt(this.tagEle.length*Math.PI),i=this.RADIUS*Math.sin(e)*Math.cos(a),o=this.RADIUS*Math.sin(e)*Math.sin(a),s=this.RADIUS*Math.cos(e),l=null!=(n=this.tagEle[t].color)?n:"#cf9e53";this.$set(this.tagEle[t],"style",{color:l}),this.tags.push({ele:this.tagEle[t],x:i,y:o,z:s})}},tag:function(t){var n=t.ele,e=t.x,a=t.y,i=t.z,o=this.fallLength/(this.fallLength-i),s=(i+this.RADIUS)/(2*this.RADIUS);n.style.fontSize=12*o+"px",n.style.opacity=s+.5,n.style.filter="alpha(opacity = "+100*(s+.5)+")",n.style.zIndex=parseInt(100*o),n.style.left=e+this.CX-12*o*n.name.length/2+"px",n.style.top=a+this.CY-12*o/2*n.name.length/2+"px",this.flag=!0},animate:function(){var t=this;this.timing=setInterval(function(){t.rotateX(),t.rotateY(),t.tags.forEach(function(n){t.tag(n)})},30)},rotateX:function(){var t=Math.cos(this.angleX),n=Math.sin(this.angleX);this.tags.forEach(function(e){var a=e.y*t-e.z*n,i=e.z*t+e.y*n;e.y=a,e.z=i})},rotateY:function(){var t=Math.cos(this.angleY),n=Math.sin(this.angleY);this.tags.forEach(function(e){var a=e.x*t-e.z*n,i=e.z*t+e.x*n;e.x=a,e.z=i})},mouseOver:function(t){},mouseLeave:function(){},cheMouseOver:function(){clearInterval(this.timing),this.timing=null},handleTagEle:function(t){this.$emit("clickWord",t)}},beforeDestroy:function(){clearInterval(this.timing),this.timing=null}}},ea6f:function(t,n,e){"use strict";e.r(n);var a,i=e("77bf"),o=e("1f12");for(var s in o)0>["default"].indexOf(s)&&function(t){e.d(n,t,function(){return o[t]})}(s);e("67a9"),n.default=Object(e("f0c5").a)(o.default,i.b,i.c,!1,null,"54734c58",null,!1,i.a,a).exports},efa4:function(t,n,e){}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["components/WordCloud-create-component",{"components/WordCloud-create-component":function(t,n,e){e("543d").createComponent(e("ea6f"))}},[["components/WordCloud-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'components/WordCloud.js'});require("components/WordCloud.js");