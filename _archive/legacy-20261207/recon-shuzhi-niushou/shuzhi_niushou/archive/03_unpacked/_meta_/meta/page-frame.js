var __wxAppData=__wxAppData||{};var __wxAppCode__=__wxAppCode__||{};var global=global||{};var __WXML_GLOBAL__=__WXML_GLOBAL__||{entrys:{},defines:{},modules:{},ops:[],wxs_nf_init:undefined,total_ops:0};var Component=Component||function(){};var definePlugin=definePlugin||function(){};var requirePlugin=requirePlugin||function(){};var Behavior=Behavior||function(){};var __vd_version_info__=__vd_version_info__||{};var __GWX_GLOBAL__=__GWX_GLOBAL__||{};if(this&&this.__g===undefined)Object.defineProperty(this,"__g",{configurable:false,enumerable:false,writable:false,value:function(){function D(e,t){if(typeof t!="undefined")e.children.push(t)}function S(e){if(typeof e!="undefined")return{tag:"virtual",wxKey:e,children:[]};return{tag:"virtual",children:[]}}function v(e){return{tag:"wx-"+e,attr:{},children:[],n:[],raw:{},generics:{}}}function e(e,t){t&&e.properities.push(t)}function t(e,t,r){return typeof e[r]!="undefined"?e[r]:t[r]}function u(e){console.warn("WXMLRT_"+g+":"+e)}function r(e,t){u(t+":-1:-1:-1: Template `"+e+"` is being called recursively, will be stop.")}var s=console.warn;var n=console.log;function o(){function e(){}e.prototype={hn:function(e,t){if(typeof e=="object"){var r=0;var n=false,o=false;for(var a in e){n=n|a==="__value__";o=o|a==="__wxspec__";r++;if(r>2)break}return r==2&&n&&o&&(t||e.__wxspec__!=="m"||this.hn(e.__value__)==="h")?"h":"n"}return"n"},nh:function(e,t){return{__value__:e,__wxspec__:t?t:true}},rv:function(e){return this.hn(e,true)==="n"?e:this.rv(e.__value__)},hm:function(e){if(typeof e=="object"){var t=0;var r=false,n=false;for(var o in e){r=r|o==="__value__";n=n|o==="__wxspec__";t++;if(t>2)break}return t==2&&r&&n&&(e.__wxspec__==="m"||this.hm(e.__value__))}return false}};return new e}var A=o();function T(e){var t=e.split("\n "+" "+" "+" ");for(var r=0;r<t.length;++r){if(0==r)continue;if(")"===t[r][t[r].length-1])t[r]=t[r].replace(/\s\(.*\)$/,"");else t[r]="at anonymous function"}return t.join("\n "+" "+" "+" ")}function a(M){function m(e,t,r,n,o){var a=false;var i=e[0][1];var p,u,l,f,v,c;switch(i){case"?:":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?x(e[2],t,r,n,o,a):x(e[3],t,r,n,o,a);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"&&":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?x(e[2],t,r,n,o,a):A.rv(p);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"||":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?A.rv(p):x(e[2],t,r,n,o,a);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"+":case"*":case"/":case"%":case"|":case"^":case"&":case"===":case"==":case"!=":case"!==":case">=":case"<=":case">":case"<":case"<<":case">>":p=x(e[1],t,r,n,o,a);u=x(e[2],t,r,n,o,a);l=M&&(A.hn(p)==="h"||A.hn(u)==="h");switch(i){case"+":f=A.rv(p)+A.rv(u);break;case"*":f=A.rv(p)*A.rv(u);break;case"/":f=A.rv(p)/A.rv(u);break;case"%":f=A.rv(p)%A.rv(u);break;case"|":f=A.rv(p)|A.rv(u);break;case"^":f=A.rv(p)^A.rv(u);break;case"&":f=A.rv(p)&A.rv(u);break;case"===":f=A.rv(p)===A.rv(u);break;case"==":f=A.rv(p)==A.rv(u);break;case"!=":f=A.rv(p)!=A.rv(u);break;case"!==":f=A.rv(p)!==A.rv(u);break;case">=":f=A.rv(p)>=A.rv(u);break;case"<=":f=A.rv(p)<=A.rv(u);break;case">":f=A.rv(p)>A.rv(u);break;case"<":f=A.rv(p)<A.rv(u);break;case"<<":f=A.rv(p)<<A.rv(u);break;case">>":f=A.rv(p)>>A.rv(u);break;default:break}return l?A.nh(f,"c"):f;break;case"-":p=e.length===3?x(e[1],t,r,n,o,a):0;u=e.length===3?x(e[2],t,r,n,o,a):x(e[1],t,r,n,o,a);l=M&&(A.hn(p)==="h"||A.hn(u)==="h");f=l?A.rv(p)-A.rv(u):p-u;return l?A.nh(f,"c"):f;break;case"!":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)=="h";f=!A.rv(p);return l?A.nh(f,"c"):f;case"~":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)=="h";f=~A.rv(p);return l?A.nh(f,"c"):f;default:s("unrecognized op"+i)}}function x(e,t,r,n,o,a){var i=e[0];var p=false;if(typeof a!=="undefined")o.ap=a;if(typeof i==="object"){var u=i[0];var l,f,v,c,s,y,b,d,h,_,g;switch(u){case 2:return m(e,t,r,n,o);break;case 4:return x(e[1],t,r,n,o,p);break;case 5:switch(e.length){case 2:l=x(e[1],t,r,n,o,p);return M?[l]:[A.rv(l)];return[l];break;case 1:return[];break;default:l=x(e[1],t,r,n,o,p);v=x(e[2],t,r,n,o,p);l.push(M?v:A.rv(v));return l;break}break;case 6:l=x(e[1],t,r,n,o);var w=o.ap;h=A.hn(l)==="h";f=h?A.rv(l):l;o.is_affected|=h;if(M){if(f===null||typeof f==="undefined"){return h?A.nh(undefined,"e"):undefined}v=x(e[2],t,r,n,o,p);_=A.hn(v)==="h";c=_?A.rv(v):v;o.ap=w;o.is_affected|=_;if(c===null||typeof c==="undefined"||c==="__proto__"||c==="prototype"||c==="caller"){return h||_?A.nh(undefined,"e"):undefined}y=f[c];if(typeof y==="function"&&!w)y=undefined;g=A.hn(y)==="h";o.is_affected|=g;return h||_?g?y:A.nh(y,"e"):y}else{if(f===null||typeof f==="undefined"){return undefined}v=x(e[2],t,r,n,o,p);_=A.hn(v)==="h";c=_?A.rv(v):v;o.ap=w;o.is_affected|=_;if(c===null||typeof c==="undefined"||c==="__proto__"||c==="prototype"||c==="caller"){return undefined}y=f[c];if(typeof y==="function"&&!w)y=undefined;g=A.hn(y)==="h";o.is_affected|=g;return g?A.rv(y):y}case 7:switch(e[1][0]){case 11:o.is_affected|=A.hn(n)==="h";return n;case 3:b=A.rv(r);d=A.rv(t);v=e[1][1];if(n&&n.f&&n.f.hasOwnProperty(v)){l=n.f;o.ap=true}else{l=b&&b.hasOwnProperty(v)?r:d&&d.hasOwnProperty(v)?t:undefined}if(M){if(l){h=A.hn(l)==="h";f=h?A.rv(l):l;y=f[v];g=A.hn(y)==="h";o.is_affected|=h||g;y=h&&!g?A.nh(y,"e"):y;return y}}else{if(l){h=A.hn(l)==="h";f=h?A.rv(l):l;y=f[v];g=A.hn(y)==="h";o.is_affected|=h||g;return A.rv(y)}}return undefined}break;case 8:l={};l[e[1]]=x(e[2],t,r,n,o,p);return l;break;case 9:l=x(e[1],t,r,n,o,p);v=x(e[2],t,r,n,o,p);function O(e,t,r){var n,o;h=A.hn(e)==="h";_=A.hn(t)==="h";f=A.rv(e);c=A.rv(t);for(var a in c){if(r||!f.hasOwnProperty(a)){f[a]=M?_?A.nh(c[a],"e"):c[a]:A.rv(c[a])}}return e}var s=l;var j=true;if(typeof e[1][0]==="object"&&e[1][0][0]===10){l=v;v=s;j=false}if(typeof e[1][0]==="object"&&e[1][0][0]===10){var P={};return O(O(P,l,j),v,j)}else return O(l,v,j);break;case 10:l=x(e[1],t,r,n,o,p);l=M?l:A.rv(l);return l;break;case 12:var P;l=x(e[1],t,r,n,o);if(!o.ap){return M&&A.hn(l)==="h"?A.nh(P,"f"):P}var w=o.ap;v=x(e[2],t,r,n,o,p);o.ap=w;h=A.hn(l)==="h";_=N(v);f=A.rv(l);c=A.rv(v);snap_bb=K(c,"nv_");try{P=typeof f==="function"?K(f.apply(null,snap_bb)):undefined}catch(t){t.message=t.message.replace(/nv_/g,"");t.stack=t.stack.substring(0,t.stack.indexOf("\n",t.stack.lastIndexOf("at nv_")));t.stack=t.stack.replace(/\snv_/g," ");t.stack=T(t.stack);if(n.debugInfo){t.stack+="\n "+" "+" "+" at "+n.debugInfo[0]+":"+n.debugInfo[1]+":"+n.debugInfo[2];console.error(t)}P=undefined}return M&&(_||h)?A.nh(P,"f"):P}}else{if(i===3||i===1)return e[1];else if(i===11){var l="";for(var D=1;D<e.length;D++){var S=A.rv(x(e[D],t,r,n,o,p));l+=typeof S==="undefined"?"":S}return l}}}function e(e,t,r,n,o,a){if(e[0]=="11182016"){n.debugInfo=e[2];return x(e[1],t,r,n,o,a)}else{n.debugInfo=null;return x(e,t,r,n,o,a)}}return e}var f=a(true);var c=a(false);function i(e,t,r,n,o,a,i,p){{var u={is_affected:false};var l=f(t,r,n,o,u);if(JSON.stringify(l)!=JSON.stringify(a)||u.is_affected!=p){console.warn("A. "+e+" get result "+JSON.stringify(l)+", "+u.is_affected+", but "+JSON.stringify(a)+", "+p+" is expected")}}{var u={is_affected:false};var l=c(t,r,n,o,u);if(JSON.stringify(l)!=JSON.stringify(i)||u.is_affected!=p){console.warn("B. "+e+" get result "+JSON.stringify(l)+", "+u.is_affected+", but "+JSON.stringify(i)+", "+p+" is expected")}}}function y(e,t,r,n,o,a,i,p,u){var l=A.hn(e)==="n";var f=A.rv(n);var v=f.hasOwnProperty(i);var c=f.hasOwnProperty(p);var s=f[i];var y=f[p];var b=Object.prototype.toString.call(A.rv(e));var d=b[8];if(d==="N"&&b[10]==="l")d="X";var h;if(l){if(d==="A"){var _;for(var g=0;g<e.length;g++){f[i]=e[g];f[p]=l?g:A.nh(g,"h");_=A.rv(e[g]);var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o)}}else if(d==="O"){var g=0;var _;for(var O in e){f[i]=e[O];f[p]=l?O:A.nh(O,"h");_=A.rv(e[O]);var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o);g++}}else if(d==="S"){for(var g=0;g<e.length;g++){f[i]=e[g];f[p]=l?g:A.nh(g,"h");h=S(e[g]+g);D(a,h);t(r,f,h,o)}}else if(d==="N"){for(var g=0;g<e;g++){f[i]=g;f[p]=l?g:A.nh(g,"h");h=S(g);D(a,h);t(r,f,h,o)}}else{}}else{var j=A.rv(e);var _,P;if(d==="A"){for(var g=0;g<j.length;g++){P=j[g];P=A.hn(P)==="n"?A.nh(P,"h"):P;_=A.rv(P);f[i]=P;f[p]=l?g:A.nh(g,"h");var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o)}}else if(d==="O"){var g=0;for(var O in j){P=j[O];P=A.hn(P)==="n"?A.nh(P,"h"):P;_=A.rv(P);f[i]=P;f[p]=l?O:A.nh(O,"h");var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o);g++}}else if(d==="S"){for(var g=0;g<j.length;g++){P=A.nh(j[g],"h");f[i]=P;f[p]=l?g:A.nh(g,"h");h=S(e[g]+g);D(a,h);t(r,f,h,o)}}else if(d==="N"){for(var g=0;g<j;g++){P=A.nh(g,"h");f[i]=P;f[p]=l?g:A.nh(g,"h");h=S(g);D(a,h);t(r,f,h,o)}}else{}}if(v){f[i]=s}else{delete f[i]}if(c){f[p]=y}else{delete f[p]}}function N(e){if(A.hn(e)=="h")return true;if(typeof e!=="object")return false;for(var t in e){if(e.hasOwnProperty(t)){if(N(e[t]))return true}}return false}function b(e,t,r,n,o){var a=false;var i=K(n,"",2);if(o.ap&&i&&i.constructor===Function){t="$wxs:"+t;e.attr["$gdc"]=K}if(o.is_affected||N(n)){e.n.push(t);e.raw[t]=n}e.attr[t]=i}function d(e,t,r,n,o,a){a.opindex=r;var i={},p;var u=c(z[r],n,o,a,i);b(e,t,r,u,i)}function h(e,t,r,n,o,a,i){i.opindex=n;var p={},u;var l=c(e[n],o,a,i,p);b(t,r,n,l,p)}function p(e,t,r,n){n.opindex=e;var o={};var a=c(z[e],t,r,n,o);return a&&a.constructor===Function?undefined:a}function l(e,t,r,n,o){o.opindex=t;var a={};var i=c(e[t],r,n,o,a);return i&&i.constructor===Function?undefined:i}function _(e,t,r,n,o){var o=o||{};n.opindex=e;return f(z[e],t,r,n,o)}function w(e,t,r,n,o,a){var a=a||{};o.opindex=t;return f(e[t],r,n,o,a)}function O(e,t,r,n,o,a,i,p,u){var l={};var f=_(e,r,n,o);y(f,t,r,n,o,a,i,p,u)}function j(e,t,r,n,o,a,i,p,u,l){var f={};var v=w(e,t,n,o,a);y(v,r,n,o,a,i,p,u,l)}function P(e,t,r,n,o,a){var i=v(e);var p=0;for(var u=0;u<t.length;u+=2){if(p+t[u+1]<0){i.attr[t[u]]=true}else{d(i,t[u],p+t[u+1],n,o,a);if(p===0)p=t[u+1]}}for(var u=0;u<r.length;u+=2){if(p+r[u+1]<0){i.generics[r[u]]=""}else{var l=c(z[p+r[u+1]],n,o,a);if(l!="")l="wx-"+l;i.generics[r[u]]=l;if(p===0)p=r[u+1]}}return i}function M(e,t,r,n,o,a,i){var p=v(t);var u=0;for(var l=0;l<r.length;l+=2){if(u+r[l+1]<0){p.attr[r[l]]=true}else{h(e,p,r[l],u+r[l+1],o,a,i);if(u===0)u=r[l+1]}}for(var l=0;l<n.length;l+=2){if(u+n[l+1]<0){p.generics[n[l]]=""}else{var f=c(e[u+n[l+1]],o,a,i);if(f!="")f="wx-"+f;p.generics[n[l]]=f;if(u===0)u=n[l+1]}}return p}var m=function(){if(typeof __WXML_GLOBAL__==="undefined"||undefined===__WXML_GLOBAL__.wxs_nf_init){x();C();k();U();I();L();E();R();F()}if(typeof __WXML_GLOBAL__!=="undefined")__WXML_GLOBAL__.wxs_nf_init=true};var x=function(){Object.defineProperty(Object.prototype,"nv_constructor",{writable:true,value:"Object"});Object.defineProperty(Object.prototype,"nv_toString",{writable:true,value:function(){return"[object Object]"}})};var C=function(){Object.defineProperty(Function.prototype,"nv_constructor",{writable:true,value:"Function"});Object.defineProperty(Function.prototype,"nv_length",{get:function(){return this.length},set:function(){}});Object.defineProperty(Function.prototype,"nv_toString",{writable:true,value:function(){return"[function Function]"}})};var k=function(){Object.defineProperty(Array.prototype,"nv_toString",{writable:true,value:function(){return this.nv_join()}});Object.defineProperty(Array.prototype,"nv_join",{writable:true,value:function(e){e=undefined==e?",":e;var t="";for(var r=0;r<this.length;++r){if(0!=r)t+=e;if(null==this[r]||undefined==this[r])t+="";else if(typeof this[r]=="function")t+=this[r].nv_toString();else if(typeof this[r]=="object"&&this[r].nv_constructor==="Array")t+=this[r].nv_join();else t+=this[r].toString()}return t}});Object.defineProperty(Array.prototype,"nv_constructor",{writable:true,value:"Array"});Object.defineProperty(Array.prototype,"nv_concat",{writable:true,value:Array.prototype.concat});Object.defineProperty(Array.prototype,"nv_pop",{writable:true,value:Array.prototype.pop});Object.defineProperty(Array.prototype,"nv_push",{writable:true,value:Array.prototype.push});Object.defineProperty(Array.prototype,"nv_reverse",{writable:true,value:Array.prototype.reverse});Object.defineProperty(Array.prototype,"nv_shift",{writable:true,value:Array.prototype.shift});Object.defineProperty(Array.prototype,"nv_slice",{writable:true,value:Array.prototype.slice});Object.defineProperty(Array.prototype,"nv_sort",{writable:true,value:Array.prototype.sort});Object.defineProperty(Array.prototype,"nv_splice",{writable:true,value:Array.prototype.splice});Object.defineProperty(Array.prototype,"nv_unshift",{writable:true,value:Array.prototype.unshift});Object.defineProperty(Array.prototype,"nv_indexOf",{writable:true,value:Array.prototype.indexOf});Object.defineProperty(Array.prototype,"nv_lastIndexOf",{writable:true,value:Array.prototype.lastIndexOf});Object.defineProperty(Array.prototype,"nv_every",{writable:true,value:Array.prototype.every});Object.defineProperty(Array.prototype,"nv_some",{writable:true,value:Array.prototype.some});Object.defineProperty(Array.prototype,"nv_forEach",{writable:true,value:Array.prototype.forEach});Object.defineProperty(Array.prototype,"nv_map",{writable:true,value:Array.prototype.map});Object.defineProperty(Array.prototype,"nv_filter",{writable:true,value:Array.prototype.filter});Object.defineProperty(Array.prototype,"nv_reduce",{writable:true,value:Array.prototype.reduce});Object.defineProperty(Array.prototype,"nv_reduceRight",{writable:true,value:Array.prototype.reduceRight});Object.defineProperty(Array.prototype,"nv_length",{get:function(){return this.length},set:function(e){this.length=e}})};var U=function(){Object.defineProperty(String.prototype,"nv_constructor",{writable:true,value:"String"});Object.defineProperty(String.prototype,"nv_toString",{writable:true,value:String.prototype.toString});Object.defineProperty(String.prototype,"nv_valueOf",{writable:true,value:String.prototype.valueOf});Object.defineProperty(String.prototype,"nv_charAt",{writable:true,value:String.prototype.charAt});Object.defineProperty(String.prototype,"nv_charCodeAt",{writable:true,value:String.prototype.charCodeAt});Object.defineProperty(String.prototype,"nv_concat",{writable:true,value:String.prototype.concat});Object.defineProperty(String.prototype,"nv_indexOf",{writable:true,value:String.prototype.indexOf});Object.defineProperty(String.prototype,"nv_lastIndexOf",{writable:true,value:String.prototype.lastIndexOf});Object.defineProperty(String.prototype,"nv_localeCompare",{writable:true,value:String.prototype.localeCompare});Object.defineProperty(String.prototype,"nv_match",{writable:true,value:String.prototype.match});Object.defineProperty(String.prototype,"nv_replace",{writable:true,value:String.prototype.replace});Object.defineProperty(String.prototype,"nv_search",{writable:true,value:String.prototype.search});Object.defineProperty(String.prototype,"nv_slice",{writable:true,value:String.prototype.slice});Object.defineProperty(String.prototype,"nv_split",{writable:true,value:String.prototype.split});Object.defineProperty(String.prototype,"nv_substring",{writable:true,value:String.prototype.substring});Object.defineProperty(String.prototype,"nv_toLowerCase",{writable:true,value:String.prototype.toLowerCase});Object.defineProperty(String.prototype,"nv_toLocaleLowerCase",{writable:true,value:String.prototype.toLocaleLowerCase});Object.defineProperty(String.prototype,"nv_toUpperCase",{writable:true,value:String.prototype.toUpperCase});Object.defineProperty(String.prototype,"nv_toLocaleUpperCase",{writable:true,value:String.prototype.toLocaleUpperCase});Object.defineProperty(String.prototype,"nv_trim",{writable:true,value:String.prototype.trim});Object.defineProperty(String.prototype,"nv_length",{get:function(){return this.length},set:function(e){this.length=e}})};var I=function(){Object.defineProperty(Boolean.prototype,"nv_constructor",{writable:true,value:"Boolean"});Object.defineProperty(Boolean.prototype,"nv_toString",{writable:true,value:Boolean.prototype.toString});Object.defineProperty(Boolean.prototype,"nv_valueOf",{writable:true,value:Boolean.prototype.valueOf})};var L=function(){Object.defineProperty(Number,"nv_MAX_VALUE",{writable:false,value:Number.MAX_VALUE});Object.defineProperty(Number,"nv_MIN_VALUE",{writable:false,value:Number.MIN_VALUE});Object.defineProperty(Number,"nv_NEGATIVE_INFINITY",{writable:false,value:Number.NEGATIVE_INFINITY});Object.defineProperty(Number,"nv_POSITIVE_INFINITY",{writable:false,value:Number.POSITIVE_INFINITY});Object.defineProperty(Number.prototype,"nv_constructor",{writable:true,value:"Number"});Object.defineProperty(Number.prototype,"nv_toString",{writable:true,value:Number.prototype.toString});Object.defineProperty(Number.prototype,"nv_toLocaleString",{writable:true,value:Number.prototype.toLocaleString});Object.defineProperty(Number.prototype,"nv_valueOf",{writable:true,value:Number.prototype.valueOf});Object.defineProperty(Number.prototype,"nv_toFixed",{writable:true,value:Number.prototype.toFixed});Object.defineProperty(Number.prototype,"nv_toExponential",{writable:true,value:Number.prototype.toExponential});Object.defineProperty(Number.prototype,"nv_toPrecision",{writable:true,value:Number.prototype.toPrecision})};var E=function(){Object.defineProperty(Math,"nv_E",{writable:false,value:Math.E});Object.defineProperty(Math,"nv_LN10",{writable:false,value:Math.LN10});Object.defineProperty(Math,"nv_LN2",{writable:false,value:Math.LN2});Object.defineProperty(Math,"nv_LOG2E",{writable:false,value:Math.LOG2E});Object.defineProperty(Math,"nv_LOG10E",{writable:false,value:Math.LOG10E});Object.defineProperty(Math,"nv_PI",{writable:false,value:Math.PI});Object.defineProperty(Math,"nv_SQRT1_2",{writable:false,value:Math.SQRT1_2});Object.defineProperty(Math,"nv_SQRT2",{writable:false,value:Math.SQRT2});Object.defineProperty(Math,"nv_abs",{writable:false,value:Math.abs});Object.defineProperty(Math,"nv_acos",{writable:false,value:Math.acos});Object.defineProperty(Math,"nv_asin",{writable:false,value:Math.asin});Object.defineProperty(Math,"nv_atan",{writable:false,value:Math.atan});Object.defineProperty(Math,"nv_atan2",{writable:false,value:Math.atan2});Object.defineProperty(Math,"nv_ceil",{writable:false,value:Math.ceil});Object.defineProperty(Math,"nv_cos",{writable:false,value:Math.cos});Object.defineProperty(Math,"nv_exp",{writable:false,value:Math.exp});Object.defineProperty(Math,"nv_floor",{writable:false,value:Math.floor});Object.defineProperty(Math,"nv_log",{writable:false,value:Math.log});Object.defineProperty(Math,"nv_max",{writable:false,value:Math.max});Object.defineProperty(Math,"nv_min",{writable:false,value:Math.min});Object.defineProperty(Math,"nv_pow",{writable:false,value:Math.pow});Object.defineProperty(Math,"nv_random",{writable:false,value:Math.random});Object.defineProperty(Math,"nv_round",{writable:false,value:Math.round});Object.defineProperty(Math,"nv_sin",{writable:false,value:Math.sin});Object.defineProperty(Math,"nv_sqrt",{writable:false,value:Math.sqrt});Object.defineProperty(Math,"nv_tan",{writable:false,value:Math.tan})};var R=function(){Object.defineProperty(Date.prototype,"nv_constructor",{writable:true,value:"Date"});Object.defineProperty(Date,"nv_parse",{writable:true,value:Date.parse});Object.defineProperty(Date,"nv_UTC",{writable:true,value:Date.UTC});Object.defineProperty(Date,"nv_now",{writable:true,value:Date.now});Object.defineProperty(Date.prototype,"nv_toString",{writable:true,value:Date.prototype.toString});Object.defineProperty(Date.prototype,"nv_toDateString",{writable:true,value:Date.prototype.toDateString});Object.defineProperty(Date.prototype,"nv_toTimeString",{writable:true,value:Date.prototype.toTimeString});Object.defineProperty(Date.prototype,"nv_toLocaleString",{writable:true,value:Date.prototype.toLocaleString});Object.defineProperty(Date.prototype,"nv_toLocaleDateString",{writable:true,value:Date.prototype.toLocaleDateString});Object.defineProperty(Date.prototype,"nv_toLocaleTimeString",{writable:true,value:Date.prototype.toLocaleTimeString});Object.defineProperty(Date.prototype,"nv_valueOf",{writable:true,value:Date.prototype.valueOf});Object.defineProperty(Date.prototype,"nv_getTime",{writable:true,value:Date.prototype.getTime});Object.defineProperty(Date.prototype,"nv_getFullYear",{writable:true,value:Date.prototype.getFullYear});Object.defineProperty(Date.prototype,"nv_getUTCFullYear",{writable:true,value:Date.prototype.getUTCFullYear});Object.defineProperty(Date.prototype,"nv_getMonth",{writable:true,value:Date.prototype.getMonth});Object.defineProperty(Date.prototype,"nv_getUTCMonth",{writable:true,value:Date.prototype.getUTCMonth});Object.defineProperty(Date.prototype,"nv_getDate",{writable:true,value:Date.prototype.getDate});Object.defineProperty(Date.prototype,"nv_getUTCDate",{writable:true,value:Date.prototype.getUTCDate});Object.defineProperty(Date.prototype,"nv_getDay",{writable:true,value:Date.prototype.getDay});Object.defineProperty(Date.prototype,"nv_getUTCDay",{writable:true,value:Date.prototype.getUTCDay});Object.defineProperty(Date.prototype,"nv_getHours",{writable:true,value:Date.prototype.getHours});Object.defineProperty(Date.prototype,"nv_getUTCHours",{writable:true,value:Date.prototype.getUTCHours});Object.defineProperty(Date.prototype,"nv_getMinutes",{writable:true,value:Date.prototype.getMinutes});Object.defineProperty(Date.prototype,"nv_getUTCMinutes",{writable:true,value:Date.prototype.getUTCMinutes});Object.defineProperty(Date.prototype,"nv_getSeconds",{writable:true,value:Date.prototype.getSeconds});Object.defineProperty(Date.prototype,"nv_getUTCSeconds",{writable:true,value:Date.prototype.getUTCSeconds});Object.defineProperty(Date.prototype,"nv_getMilliseconds",{writable:true,value:Date.prototype.getMilliseconds});Object.defineProperty(Date.prototype,"nv_getUTCMilliseconds",{writable:true,value:Date.prototype.getUTCMilliseconds});Object.defineProperty(Date.prototype,"nv_getTimezoneOffset",{writable:true,value:Date.prototype.getTimezoneOffset});Object.defineProperty(Date.prototype,"nv_setTime",{writable:true,value:Date.prototype.setTime});Object.defineProperty(Date.prototype,"nv_setMilliseconds",{writable:true,value:Date.prototype.setMilliseconds});Object.defineProperty(Date.prototype,"nv_setUTCMilliseconds",{writable:true,value:Date.prototype.setUTCMilliseconds});Object.defineProperty(Date.prototype,"nv_setSeconds",{writable:true,value:Date.prototype.setSeconds});Object.defineProperty(Date.prototype,"nv_setUTCSeconds",{writable:true,value:Date.prototype.setUTCSeconds});Object.defineProperty(Date.prototype,"nv_setMinutes",{writable:true,value:Date.prototype.setMinutes});Object.defineProperty(Date.prototype,"nv_setUTCMinutes",{writable:true,value:Date.prototype.setUTCMinutes});Object.defineProperty(Date.prototype,"nv_setHours",{writable:true,value:Date.prototype.setHours});Object.defineProperty(Date.prototype,"nv_setUTCHours",{writable:true,value:Date.prototype.setUTCHours});Object.defineProperty(Date.prototype,"nv_setDate",{writable:true,value:Date.prototype.setDate});Object.defineProperty(Date.prototype,"nv_setUTCDate",{writable:true,value:Date.prototype.setUTCDate});Object.defineProperty(Date.prototype,"nv_setMonth",{writable:true,value:Date.prototype.setMonth});Object.defineProperty(Date.prototype,"nv_setUTCMonth",{writable:true,value:Date.prototype.setUTCMonth});Object.defineProperty(Date.prototype,"nv_setFullYear",{writable:true,value:Date.prototype.setFullYear});Object.defineProperty(Date.prototype,"nv_setUTCFullYear",{writable:true,value:Date.prototype.setUTCFullYear});Object.defineProperty(Date.prototype,"nv_toUTCString",{writable:true,value:Date.prototype.toUTCString});Object.defineProperty(Date.prototype,"nv_toISOString",{writable:true,value:Date.prototype.toISOString});Object.defineProperty(Date.prototype,"nv_toJSON",{writable:true,value:Date.prototype.toJSON})};var F=function(){Object.defineProperty(RegExp.prototype,"nv_constructor",{writable:true,value:"RegExp"});Object.defineProperty(RegExp.prototype,"nv_exec",{writable:true,value:RegExp.prototype.exec});Object.defineProperty(RegExp.prototype,"nv_test",{writable:true,value:RegExp.prototype.test});Object.defineProperty(RegExp.prototype,"nv_toString",{writable:true,value:RegExp.prototype.toString});Object.defineProperty(RegExp.prototype,"nv_source",{get:function(){return this.source},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_global",{get:function(){return this.global},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_ignoreCase",{get:function(){return this.ignoreCase},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_multiline",{get:function(){return this.multiline},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_lastIndex",{get:function(){return this.lastIndex},set:function(e){this.lastIndex=e}})};m();var J=function(){var e=Array.prototype.slice.call(arguments);e.unshift(Date);return new(Function.prototype.bind.apply(Date,e))};var B=function(){var e=Array.prototype.slice.call(arguments);e.unshift(RegExp);return new(Function.prototype.bind.apply(RegExp,e))};var Y={};Y.nv_log=function(){var e="WXSRT:";for(var t=0;t<arguments.length;++t)e+=arguments[t]+" ";console.log(e)};var G=parseInt,X=parseFloat,H=isNaN,V=isFinite,$=decodeURI,W=decodeURIComponent,Q=encodeURI,q=encodeURIComponent;function K(e,t,r){e=A.rv(e);if(e===null||e===undefined)return e;if(typeof e==="string"||typeof e==="boolean"||typeof e==="number")return e;if(e.constructor===Object){var n={};for(var o in e)if(Object.prototype.hasOwnProperty.call(e,o))if(undefined===t)n[o.substring(3)]=K(e[o],t,r);else n[t+o]=K(e[o],t,r);return n}if(e.constructor===Array){var n=[];for(var a=0;a<e.length;a++)n.push(K(e[a],t,r));return n}if(e.constructor===Date){var n=new Date;n.setTime(e.getTime());return n}if(e.constructor===RegExp){var i="";if(e.global)i+="g";if(e.ignoreCase)i+="i";if(e.multiline)i+="m";return new RegExp(e.source,i)}if(r&&typeof e==="function"){if(r==1)return K(e(),undefined,2);if(r==2)return e}return null}var Z={};Z.nv_stringify=function(e){JSON.stringify(e);return JSON.stringify(K(e))};Z.nv_parse=function(e){if(e===undefined)return undefined;var t=JSON.parse(e);return K(t,"nv_")};function ee(e,t,r,n){e.extraAttr={t_action:t,t_rawid:r};if(typeof n!="undefined")e.extraAttr.t_cid=n}function te(){if(typeof __globalThis.__webview_engine_version__=="undefined")return 0;return __globalThis.__webview_engine_version__}function re(e,t,r,n,o,a){var i=ne(t,r,n);if(i)e.push(i);else{e.push("");u(n+":import:"+o+":"+a+": Path `"+t+"` not found from `"+n+"`.")}}function ne(e,t,r){if(e[0]!="/"){var n=r.split("/");n.pop();var o=e.split("/");for(var a=0;a<o.length;a++){if(o[a]=="..")n.pop();else if(!o[a]||o[a]==".")continue;else n.push(o[a])}e=n.join("/")}if(r[0]=="."&&e[0]=="/")e="."+e;if(t[e])return e;if(t[e+".wxml"])return e+".wxml"}function oe(e,t,r,n){if(!t)return;if(n[e][t])return n[e][t];for(var o=r[e].i.length-1;o>=0;o--){if(r[e].i[o]&&n[r[e].i[o]][t])return n[r[e].i[o]][t]}for(var o=r[e].ti.length-1;o>=0;o--){var a=ne(r[e].ti[o],r,e);if(a&&n[a][t])return n[a][t]}var i=ae(r,e);for(var o=0;o<i.length;o++){if(i[o]&&n[i[o]][t])return n[i[o]][t]}for(var p=r[e].j.length-1;p>=0;p--)if(r[e].j[p]){for(var a=r[r[e].j[p]].ti.length-1;a>=0;a--){var u=ne(r[r[e].j[p]].ti[a],r,e);if(u&&n[u][t]){return n[u][t]}}}}function ae(e,t){if(!t)return[];if($gaic[t]){return $gaic[t]}var r=[],n=[],o=0,a=0,i={},p={};n.push(t);p[t]=true;a++;while(o<a){var u=n[o++];for(var l=0;l<e[u].ic.length;l++){var f=e[u].ic[l];var v=ne(f,e,u);if(v&&!p[v]){p[v]=true;n.push(v);a++}}for(var l=0;u!=t&&l<e[u].ti.length;l++){var c=e[u].ti[l];var s=ne(c,e,u);if(s&&!i[s]){i[s]=true;r.push(s)}}}$gaic[t]=r;return r}var ie={};function pe(e,t,r,n,o,a,i){var p=ne(e,t,r);t[r].j.push(p);if(p){if(ie[p]){u("-1:include:-1:-1: `"+e+"` is being included in a loop, will be stop.");return}ie[p]=true;try{t[p].f(n,o,a,i)}catch(n){}ie[p]=false}else{u(r+":include:-1:-1: Included path `"+e+"` not found from `"+r+"`.")}}function ue(e,t,r,n){u(t+":template:"+r+":"+n+": Template `"+e+"` not found.")}function le(e){var t=false;delete e.properities;delete e.n;if(e.children){do{t=false;var r=[];for(var n=0;n<e.children.length;n++){var o=e.children[n];if(o.tag=="virtual"){t=true;for(var a=0;o.children&&a<o.children.length;a++){r.push(o.children[a])}}else{r.push(o)}}e.children=r}while(t);for(var n=0;n<e.children.length;n++){le(e.children[n])}}return e}function fe(e){if(e.tag=="wx-wx-scope"){e.tag="virtual";e.wxCkey="11";e["wxScopeData"]=e.attr["wx:scope-data"];delete e.n;delete e.raw;delete e.generics;delete e.attr}for(var t=0;e.children&&t<e.children.length;t++){fe(e.children[t])}return e}return{a:D,b:S,c:v,d:e,e:t,f:u,g:r,h:s,i:n,j:o,k:A,l:T,m:a,n:f,o:c,p:i,q:y,r:N,s:b,t:d,u:h,v:p,w:l,x:_,y:w,z:O,A:j,B:P,C:M,D:J,E:B,F:Y,G:G,H:X,I:H,J:V,K:$,L:W,M:Q,N:q,O:K,P:Z,Q:ee,R:te,S:re,T:ne,U:oe,V:ae,W:ie,X:pe,Y:ue,Z:le,aa:fe}}()});Object.freeze(__g);g="";	__wxAppCode__['meta/collectResults/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","usingComponents":{"success":"/meta/components/success/index","repeat":"/meta/components/repeat/index","complete":"/meta/components/complete/index","header":"/meta/components/specialHeader/header","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/components/complete/index.json'] = {"component":true,"usingComponents":{"ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/components/header/header.json'] = {"component":true,"usingComponents":{"u-icon":"/node-modules/uview-ui/components/u-icon/u-icon","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/components/repeat/index.json'] = {"component":true,"usingComponents":{"ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/components/specialHeader/header.json'] = {"component":true,"usingComponents":{"u-icon":"/node-modules/uview-ui/components/u-icon/u-icon","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/components/success/index.json'] = {"component":true,"usingComponents":{"ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/index/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","navigationStyle":"default","homeButton":true,"usingComponents":{"ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/mallTransfer/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","usingComponents":{"header":"/meta/components/header/header","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/packsackPicture/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","usingComponents":{"header":"/meta/components/header/header","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/picture/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","usingComponents":{"header":"/meta/components/header/header","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['meta/takePhotoPicture/index.json'] = {"navigationBarTitleText":"牛首山元宇宙","usingComponents":{"header":"/meta/components/header/header","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
	;var __WXML_DEP__=__WXML_DEP__||{};;var __LAZY_CODE_LOADING_CHUNK_MAP__=__LAZY_CODE_LOADING_CHUNK_MAP__||{};[['meta/chunk_0',['meta/collectResults/index','meta/components/complete/index','meta/components/repeat/index','meta/components/specialHeader/header','meta/components/success/index',]],['meta/chunk_1',['meta/components/header/header',]],['meta/chunk_2',['meta/index/index',]],['meta/chunk_3',['meta/mallTransfer/index',]],['meta/chunk_4',['meta/packsackPicture/index',]],['meta/chunk_5',['meta/picture/index',]],['meta/chunk_6',['meta/takePhotoPicture/index',]],].forEach(function(a){(a[1]||[]).forEach(function(b){__LAZY_CODE_LOADING_CHUNK_MAP__[b]=__LAZY_CODE_LOADING_CHUNK_MAP__[b]||a[0]||''});});var __globalThis=(typeof __vd_version_info__!=='undefined'&&typeof __vd_version_info__.globalThis!=='undefined')?__vd_version_info__.globalThis:window;var __webviewId__=__webviewId__;var __wxAppCode__= __wxAppCode__||{};var __subPageFrameReady__=__globalThis.__subPageFrameReady__||function(){};var __WXML_GLOBAL__=__WXML_GLOBAL__||{entrys:{},defines:{},modules:{},ops:[],wxs_nf_init:undefined,total_ops:0};var __subPageFrameStartTime__=Date.now();;/*v0.5vv_20211229_syb_scopedata*/__globalThis.__wcc_version__='v0.5vv_20211229_syb_scopedata';__globalThis.__wcc_version_info__={"customComponents":true,"fixZeroRpx":true,"propValueDeepCopy":false};
var $gwxc
var $gaic={}
var outerGlobal=typeof __globalThis==='undefined'?window:__globalThis;$gwx3=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
if(typeof global==='undefined'){if (typeof __GWX_GLOBAL__==='undefined')global={};else global=__GWX_GLOBAL__;}if(typeof __WXML_GLOBAL__ === 'undefined') {__WXML_GLOBAL__={};
}__WXML_GLOBAL__.modules = __WXML_GLOBAL__.modules || {};
if (typeof $gwx === 'function') $gwx('init', global);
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
var z=__WXML_GLOBAL__.ops_set.$gwx3 || [];
__WXML_GLOBAL__.ops_set.$gwx3=z;
__WXML_GLOBAL__.ops_init.$gwx3=true;
var nv_require=function(){var nnm={};var nom={};return function(n){if(n[0]==='p'&&n[1]==='_'&&f_[n.slice(2)])return f_[n.slice(2)];return function(){if(!nnm[n]) return undefined;try{if(!nom[n])nom[n]=nnm[n]();return nom[n];}catch(e){e.message=e.message.replace(/nv_/g,'');var tmp = e.stack.substring(0,e.stack.lastIndexOf(n));e.stack = tmp.substring(0,tmp.lastIndexOf('\n'));e.stack = e.stack.replace(/\snv_/g,' ');e.stack = $gstack(e.stack);e.stack += '\n    at ' + n.substring(2);console.error(e);}
}}}()
var x=[];if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||true)$gwx3();;var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){var BASE_DEVICE_WIDTH = 750;
var isIOS=navigator.userAgent.match("iPhone");
var deviceWidth = window.screen.width || 375;
var deviceDPR = window.devicePixelRatio || 2;
var checkDeviceWidth = window.__checkDeviceWidth__ || function() {
var newDeviceWidth = window.screen.width || 375
var newDeviceDPR = window.devicePixelRatio || 2
var newDeviceHeight = window.screen.height || 375
if (window.screen.orientation && /^landscape/.test(window.screen.orientation.type || '')) newDeviceWidth = newDeviceHeight
if (newDeviceWidth !== deviceWidth || newDeviceDPR !== deviceDPR) {
deviceWidth = newDeviceWidth
deviceDPR = newDeviceDPR
}
}
checkDeviceWidth()
var eps = 1e-4;
var transformRPX = window.__transformRpx__ || function(number, newDeviceWidth) {
if ( number === 0 ) return 0;
number = number / BASE_DEVICE_WIDTH * ( newDeviceWidth || deviceWidth );
number = Math.floor(number + eps);
if (number === 0) {
if (deviceDPR === 1 || !isIOS) {
return 1;
} else {
return 0.5;
}
}
return number;
}
window.__rpxRecalculatingFuncs__ = window.__rpxRecalculatingFuncs__ || [];
var __COMMON_STYLESHEETS__ = __COMMON_STYLESHEETS__||{}

var setCssToHead = function(file, _xcInvalid, info) {
var Ca = {};
var css_id;
var info = info || {};
var _C = __COMMON_STYLESHEETS__
function makeup(file, opt) {
var _n = typeof(file) === "string";
if ( _n && Ca.hasOwnProperty(file)) return "";
if ( _n ) Ca[file] = 1;
var ex = _n ? _C[file] : file;
var res="";
for (var i = ex.length - 1; i >= 0; i--) {
var content = ex[i];
if (typeof(content) === "object")
{
var op = content[0];
if ( op == 0 )
res = transformRPX(content[1], opt.deviceWidth) + (window.__convertRpxToVw__ ? "vw" : "px") + res;
else if ( op == 1)
res = opt.suffix + res;
else if ( op == 2 )
res = makeup(content[1], opt) + res;
}
else
res = content + res
}
return res;
}
var styleSheetManager = window.__styleSheetManager2__
var rewritor = function(suffix, opt, style){
opt = opt || {};
suffix = suffix || "";
opt.suffix = suffix;
if ( opt.allowIllegalSelector != undefined && _xcInvalid != undefined )
{
if ( opt.allowIllegalSelector )
console.warn( "For developer:" + _xcInvalid );
else
{
console.error( _xcInvalid );
}
}
Ca={};
css = makeup(file, opt);
if (styleSheetManager) {
var key = (info.path || Math.random()) + ':' + suffix
if (!style) {
styleSheetManager.addItem(key, info.path);
window.__rpxRecalculatingFuncs__.push(function(size){
opt.deviceWidth = size.width;
rewritor(suffix, opt, true);
});
}
styleSheetManager.setCss(key, css);
return;
}
if ( !style )
{
var head = document.head || document.getElementsByTagName('head')[0];
style = document.createElement('style');
style.type = 'text/css';
style.setAttribute( "wxss:path", info.path );
head.appendChild(style);
window.__rpxRecalculatingFuncs__.push(function(size){
opt.deviceWidth = size.width;
rewritor(suffix, opt, style);
});
}
if (style.styleSheet) {
style.styleSheet.cssText = css;
} else {
if ( style.childNodes.length == 0 )
style.appendChild(document.createTextNode(css));
else
style.childNodes[0].nodeValue = css;
}
}
return rewritor;
}
setCssToHead([])();setCssToHead([],undefined,{path:"./meta/app.wxss"})();;;}var __subPageFrameEndTime__=Date.now();__subPageFrameReady__('/meta/');$gwx3_XC_0=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_0 || [];
function gz$gwx3_XC_0_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'collect'])
Z([3,'__l'])
Z([[7],[3,'backPage']])
Z([3,'扫码收集生肖'])
Z([3,'43e5184b-1'])
Z([3,'main'])
Z([3,'main-result'])
Z([[2,'==='],[[7],[3,'collectResults']],[1,'1']])
Z(z[1])
Z([[7],[3,'fxData']])
Z([3,'43e5184b-2'])
Z([[2,'==='],[[7],[3,'collectResults']],[1,'2']])
Z(z[1])
Z(z[9])
Z([3,'43e5184b-3'])
Z([[2,'==='],[[7],[3,'collectResults']],[1,'3']])
Z(z[1])
Z(z[9])
Z([3,'43e5184b-4'])
Z([[2,'!'],[[7],[3,'isHasUserInfo']]])
Z([3,'nologin'])
Z([3,'main-btn'])
Z(z[7])
Z([3,'__e'])
Z([3,'btn1'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'toMetaPage']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[11])
Z(z[23])
Z([3,'btn2'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'scancode']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[15])
Z([3,'remark'])
Z([3,'线下扫码获取生肖已达上限'])
Z(z[15])
Z(z[23])
Z([3,'btn3'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'backPage']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[19])
Z(z[23])
Z([3,'login'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'getInfoByLogin']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[19])
Z(z[23])
Z([3,'to-nss-btn'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'toHome']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z([3,'main-logo'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1
}
function gz$gwx3_XC_0_2(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'result'])
Z([3,'result-icon'])
Z([3,'result-icon-bg'])
Z([3,'result-icon-image'])
Z([3,'scaleToFill'])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/b09326631888d11e72bf5eae13466aac.png'])
Z([3,'result-title'])
Z([3,'生肖本命佛'])
Z([3,'result-line'])
Z([3,'result-first-text'])
Z([3,'margin-top:30rpx;'])
Z([3,'color:#ffe672;font-weight:600;'])
Z([a,[[2,'+'],[[2,'+'],[1,''],[[6],[[7],[3,'fxData']],[3,'name']]],[1,'']]])
Z(z[9])
Z([3,'它守护的生肖是：'])
Z([3,'index'])
Z([3,'val'])
Z([[6],[[7],[3,'fxData']],[3,'zodiac']])
Z(z[15])
Z([3,'color:#ffe672;text-decoration:underline;font-weight:600;'])
Z([a,[[2,'+'],[[7],[3,'val']],[1,'']]])
Z([[2,'<'],[[2,'+'],[[7],[3,'index']],[1,1]],[[6],[[6],[[7],[3,'fxData']],[3,'zodiac']],[3,'length']]])
Z([3,'、'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2
}
function gz$gwx3_XC_0_3(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'result'])
Z([3,'result-icon'])
Z([3,'result-title'])
Z([3,'重复收集'])
Z([3,'result-line'])
Z([3,'result-first-text'])
Z([3,'margin-top:30rpx;'])
Z([3,'您已解锁'])
Z([3,'color:#ffe672;font-weight:600;padding:0 10rpx;'])
Z([a,[[2,'+'],[[2,'+'],[1,''],[[6],[[7],[3,'fxData']],[3,'name']]],[1,'']]])
Z([3,'守护的生肖了'])
Z(z[5])
Z([3,'换一个佛像试试吧'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3
}
function gz$gwx3_XC_0_4(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'header data-v-5ae5b6c2'])
Z([3,'statuView data-v-5ae5b6c2'])
Z([[2,'+'],[[2,'+'],[1,'height:'],[[7],[3,'ktxStatusHeight']]],[1,';']])
Z([3,'navigation data-v-5ae5b6c2'])
Z([[2,'+'],[[2,'+'],[1,'height:'],[[7],[3,'navigationHeight']]],[1,';']])
Z([3,'data-v-5ae5b6c2'])
Z([3,'flex:1;'])
Z([3,'navigation-l data-v-5ae5b6c2'])
Z([3,'__l'])
Z([3,'__e'])
Z(z[5])
Z([3,'#ffffff'])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toBack']]]]]]]]])
Z([3,'arrow-left'])
Z([3,'18'])
Z([3,'288227f3-1'])
Z(z[5])
Z([3,'color:#ffffff40;'])
Z([3,'|'])
Z(z[8])
Z(z[9])
Z(z[5])
Z(z[11])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toHome']]]]]]]]])
Z([3,'home'])
Z([3,'20'])
Z([3,'288227f3-2'])
Z([3,'navigation-title data-v-5ae5b6c2'])
Z([a,[[2,'+'],[[2,'+'],[1,''],[[7],[3,'title']]],[1,'']]])
Z([3,'navigation-right data-v-5ae5b6c2'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4
}
function gz$gwx3_XC_0_5(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'result'])
Z([3,'result-icon'])
Z([3,'result-title'])
Z([3,'收集成功'])
Z([3,'result-remark'])
Z([3,'恭喜您获得生肖守护'])
Z([3,'result-line'])
Z([3,'result-first-text'])
Z([3,'该佛像是'])
Z([3,'color:#ffe672;font-weight:600;padding:0 10rpx;'])
Z([a,[[2,'+'],[[2,'+'],[1,''],[[6],[[7],[3,'fxData']],[3,'name']]],[1,'']]])
Z([3,'，'])
Z(z[7])
Z([3,'它守护的生肖是：'])
Z([3,'index'])
Z([3,'val'])
Z([[6],[[7],[3,'fxData']],[3,'zodiac']])
Z(z[14])
Z([3,'color:#ffe672;font-weight:600;text-decoration:underline;'])
Z([a,[[2,'+'],[[7],[3,'val']],[1,'']]])
Z([[2,'<'],[[2,'+'],[[7],[3,'index']],[1,1]],[[6],[[6],[[7],[3,'fxData']],[3,'zodiac']],[3,'length']]])
Z([3,'、'])
Z(z[11])
Z(z[7])
Z([3,'都已经在场景内解锁啦！'])
Z([3,'result-second-text'])
Z([3,'margin-top:20rpx;'])
Z([3,'点击领取奖励，'])
Z(z[25])
Z([3,'进入【佛顶宫】元宇宙中领取'])
Z([3,'color:#ffe672;padding:0 10rpx;'])
Z([3,'生肖守护卡'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_0=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_0=true;
var x=['./meta/collectResults/index.wxml','./meta/components/complete/index.wxml','./meta/components/repeat/index.wxml','./meta/components/specialHeader/header.wxml','./meta/components/success/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_0_1()
var oB=_n('view')
_rz(z,oB,'class',0,e,s,gg)
var xC=_mz(z,'header',['bind:__l',1,'leftIconFn',1,'title',2,'vueId',3],[],e,s,gg)
_(oB,xC)
var oD=_n('view')
_rz(z,oD,'class',5,e,s,gg)
var fE=_n('view')
_rz(z,fE,'class',6,e,s,gg)
var cF=_v()
_(fE,cF)
if(_oz(z,7,e,s,gg)){cF.wxVkey=1
var oJ=_mz(z,'success',['bind:__l',8,'fxData',1,'vueId',2],[],e,s,gg)
_(cF,oJ)
}
var hG=_v()
_(fE,hG)
if(_oz(z,11,e,s,gg)){hG.wxVkey=1
var lK=_mz(z,'repeat',['bind:__l',12,'fxData',1,'vueId',2],[],e,s,gg)
_(hG,lK)
}
var oH=_v()
_(fE,oH)
if(_oz(z,15,e,s,gg)){oH.wxVkey=1
var aL=_mz(z,'complete',['bind:__l',16,'fxData',1,'vueId',2],[],e,s,gg)
_(oH,aL)
}
var cI=_v()
_(fE,cI)
if(_oz(z,19,e,s,gg)){cI.wxVkey=1
var tM=_n('view')
_rz(z,tM,'class',20,e,s,gg)
_(cI,tM)
}
cF.wxXCkey=1
cF.wxXCkey=3
hG.wxXCkey=1
hG.wxXCkey=3
oH.wxXCkey=1
oH.wxXCkey=3
cI.wxXCkey=1
_(oD,fE)
var eN=_n('view')
_rz(z,eN,'class',21,e,s,gg)
var bO=_v()
_(eN,bO)
if(_oz(z,22,e,s,gg)){bO.wxVkey=1
var hU=_mz(z,'button',['bindtap',23,'class',1,'data-event-opts',2],[],e,s,gg)
_(bO,hU)
}
var oP=_v()
_(eN,oP)
if(_oz(z,26,e,s,gg)){oP.wxVkey=1
var oV=_mz(z,'button',['bindtap',27,'class',1,'data-event-opts',2],[],e,s,gg)
_(oP,oV)
}
var xQ=_v()
_(eN,xQ)
if(_oz(z,30,e,s,gg)){xQ.wxVkey=1
var cW=_n('view')
_rz(z,cW,'class',31,e,s,gg)
var oX=_oz(z,32,e,s,gg)
_(cW,oX)
_(xQ,cW)
}
var oR=_v()
_(eN,oR)
if(_oz(z,33,e,s,gg)){oR.wxVkey=1
var lY=_mz(z,'button',['bindtap',34,'class',1,'data-event-opts',2],[],e,s,gg)
_(oR,lY)
}
var fS=_v()
_(eN,fS)
if(_oz(z,37,e,s,gg)){fS.wxVkey=1
var aZ=_mz(z,'button',['bindtap',38,'class',1,'data-event-opts',2],[],e,s,gg)
_(fS,aZ)
}
var cT=_v()
_(eN,cT)
if(_oz(z,41,e,s,gg)){cT.wxVkey=1
var t1=_mz(z,'button',['bindtap',42,'class',1,'data-event-opts',2],[],e,s,gg)
_(cT,t1)
}
bO.wxXCkey=1
oP.wxXCkey=1
xQ.wxXCkey=1
oR.wxXCkey=1
fS.wxXCkey=1
cT.wxXCkey=1
_(oD,eN)
var e2=_n('view')
_rz(z,e2,'class',45,e,s,gg)
_(oD,e2)
_(oB,oD)
_(r,oB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
d_[x[1]]={}
var m1=function(e,s,r,gg){
var z=gz$gwx3_XC_0_2()
var o4=_n('view')
_rz(z,o4,'class',0,e,s,gg)
var x5=_n('view')
_rz(z,x5,'class',1,e,s,gg)
var o6=_n('view')
_rz(z,o6,'class',2,e,s,gg)
_(x5,o6)
var f7=_mz(z,'image',['class',3,'mode',1,'src',2],[],e,s,gg)
_(x5,f7)
_(o4,x5)
var c8=_n('view')
_rz(z,c8,'class',6,e,s,gg)
var h9=_oz(z,7,e,s,gg)
_(c8,h9)
_(o4,c8)
var o0=_n('view')
_rz(z,o0,'class',8,e,s,gg)
var cAB=_mz(z,'view',['class',9,'style',1],[],e,s,gg)
var oBB=_n('text')
_rz(z,oBB,'style',11,e,s,gg)
var lCB=_oz(z,12,e,s,gg)
_(oBB,lCB)
_(cAB,oBB)
_(o0,cAB)
var aDB=_n('view')
_rz(z,aDB,'class',13,e,s,gg)
var tEB=_oz(z,14,e,s,gg)
_(aDB,tEB)
var eFB=_v()
_(aDB,eFB)
var bGB=function(xIB,oHB,oJB,gg){
var cLB=_n('text')
var oNB=_n('text')
_rz(z,oNB,'style',19,xIB,oHB,gg)
var cOB=_oz(z,20,xIB,oHB,gg)
_(oNB,cOB)
_(cLB,oNB)
var hMB=_v()
_(cLB,hMB)
if(_oz(z,21,xIB,oHB,gg)){hMB.wxVkey=1
var oPB=_n('text')
var lQB=_oz(z,22,xIB,oHB,gg)
_(oPB,lQB)
_(hMB,oPB)
}
hMB.wxXCkey=1
_(oJB,cLB)
return oJB
}
eFB.wxXCkey=2
_2z(z,17,bGB,e,s,gg,eFB,'val','index','index')
_(o0,aDB)
_(o4,o0)
_(r,o4)
return r
}
e_[x[1]]={f:m1,j:[],i:[],ti:[],ic:[]}
d_[x[2]]={}
var m2=function(e,s,r,gg){
var z=gz$gwx3_XC_0_3()
var tSB=_n('view')
_rz(z,tSB,'class',0,e,s,gg)
var eTB=_n('view')
_rz(z,eTB,'class',1,e,s,gg)
_(tSB,eTB)
var bUB=_n('view')
_rz(z,bUB,'class',2,e,s,gg)
var oVB=_oz(z,3,e,s,gg)
_(bUB,oVB)
_(tSB,bUB)
var xWB=_n('view')
_rz(z,xWB,'class',4,e,s,gg)
var oXB=_mz(z,'view',['class',5,'style',1],[],e,s,gg)
var fYB=_oz(z,7,e,s,gg)
_(oXB,fYB)
var cZB=_n('text')
_rz(z,cZB,'style',8,e,s,gg)
var h1B=_oz(z,9,e,s,gg)
_(cZB,h1B)
_(oXB,cZB)
var o2B=_oz(z,10,e,s,gg)
_(oXB,o2B)
_(xWB,oXB)
var c3B=_n('view')
_rz(z,c3B,'class',11,e,s,gg)
var o4B=_oz(z,12,e,s,gg)
_(c3B,o4B)
_(xWB,c3B)
_(tSB,xWB)
_(r,tSB)
return r
}
e_[x[2]]={f:m2,j:[],i:[],ti:[],ic:[]}
d_[x[3]]={}
var m3=function(e,s,r,gg){
var z=gz$gwx3_XC_0_4()
var a6B=_n('view')
_rz(z,a6B,'class',0,e,s,gg)
var t7B=_mz(z,'view',['class',1,'style',1],[],e,s,gg)
_(a6B,t7B)
var e8B=_mz(z,'view',['class',3,'style',1],[],e,s,gg)
var b9B=_mz(z,'view',['class',5,'style',1],[],e,s,gg)
var o0B=_n('view')
_rz(z,o0B,'class',7,e,s,gg)
var xAC=_mz(z,'u-icon',['bind:__l',8,'bind:click',1,'class',2,'color',3,'data-event-opts',4,'name',5,'size',6,'vueId',7],[],e,s,gg)
_(o0B,xAC)
var oBC=_mz(z,'text',['class',16,'style',1],[],e,s,gg)
var fCC=_oz(z,18,e,s,gg)
_(oBC,fCC)
_(o0B,oBC)
var cDC=_mz(z,'u-icon',['bind:__l',19,'bind:click',1,'class',2,'color',3,'data-event-opts',4,'name',5,'size',6,'vueId',7],[],e,s,gg)
_(o0B,cDC)
_(b9B,o0B)
_(e8B,b9B)
var hEC=_n('view')
_rz(z,hEC,'class',27,e,s,gg)
var oFC=_oz(z,28,e,s,gg)
_(hEC,oFC)
_(e8B,hEC)
var cGC=_n('view')
_rz(z,cGC,'class',29,e,s,gg)
_(e8B,cGC)
_(a6B,e8B)
_(r,a6B)
return r
}
e_[x[3]]={f:m3,j:[],i:[],ti:[],ic:[]}
d_[x[4]]={}
var m4=function(e,s,r,gg){
var z=gz$gwx3_XC_0_5()
var lIC=_n('view')
_rz(z,lIC,'class',0,e,s,gg)
var aJC=_n('view')
_rz(z,aJC,'class',1,e,s,gg)
_(lIC,aJC)
var tKC=_n('view')
_rz(z,tKC,'class',2,e,s,gg)
var eLC=_oz(z,3,e,s,gg)
_(tKC,eLC)
_(lIC,tKC)
var bMC=_n('view')
_rz(z,bMC,'class',4,e,s,gg)
var oNC=_oz(z,5,e,s,gg)
_(bMC,oNC)
_(lIC,bMC)
var xOC=_n('view')
_rz(z,xOC,'class',6,e,s,gg)
var oPC=_n('view')
_rz(z,oPC,'class',7,e,s,gg)
var fQC=_oz(z,8,e,s,gg)
_(oPC,fQC)
var cRC=_n('text')
_rz(z,cRC,'style',9,e,s,gg)
var hSC=_oz(z,10,e,s,gg)
_(cRC,hSC)
_(oPC,cRC)
var oTC=_oz(z,11,e,s,gg)
_(oPC,oTC)
_(xOC,oPC)
var cUC=_n('view')
_rz(z,cUC,'class',12,e,s,gg)
var oVC=_oz(z,13,e,s,gg)
_(cUC,oVC)
var lWC=_v()
_(cUC,lWC)
var aXC=function(eZC,tYC,b1C,gg){
var x3C=_n('text')
var f5C=_n('text')
_rz(z,f5C,'style',18,eZC,tYC,gg)
var c6C=_oz(z,19,eZC,tYC,gg)
_(f5C,c6C)
_(x3C,f5C)
var o4C=_v()
_(x3C,o4C)
if(_oz(z,20,eZC,tYC,gg)){o4C.wxVkey=1
var h7C=_n('text')
var o8C=_oz(z,21,eZC,tYC,gg)
_(h7C,o8C)
_(o4C,h7C)
}
o4C.wxXCkey=1
_(b1C,x3C)
return b1C
}
lWC.wxXCkey=2
_2z(z,16,aXC,e,s,gg,lWC,'val','index','index')
var c9C=_oz(z,22,e,s,gg)
_(cUC,c9C)
_(xOC,cUC)
var o0C=_n('view')
_rz(z,o0C,'class',23,e,s,gg)
var lAD=_oz(z,24,e,s,gg)
_(o0C,lAD)
_(xOC,o0C)
var aBD=_mz(z,'view',['class',25,'style',1],[],e,s,gg)
var tCD=_oz(z,27,e,s,gg)
_(aBD,tCD)
_(xOC,aBD)
var eDD=_n('view')
_rz(z,eDD,'class',28,e,s,gg)
var bED=_oz(z,29,e,s,gg)
_(eDD,bED)
var oFD=_n('text')
_rz(z,oFD,'style',30,e,s,gg)
var xGD=_oz(z,31,e,s,gg)
_(oFD,xGD)
_(eDD,oFD)
_(xOC,eDD)
_(lIC,xOC)
_(r,lIC)
return r
}
e_[x[4]]={f:m4,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_0";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_0();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/collectResults/index.wxml'] = [$gwx3_XC_0, './meta/collectResults/index.wxml'];else __wxAppCode__['meta/collectResults/index.wxml'] = $gwx3_XC_0( './meta/collectResults/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/complete/index.wxml'] = [$gwx3_XC_0, './meta/components/complete/index.wxml'];else __wxAppCode__['meta/components/complete/index.wxml'] = $gwx3_XC_0( './meta/components/complete/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/repeat/index.wxml'] = [$gwx3_XC_0, './meta/components/repeat/index.wxml'];else __wxAppCode__['meta/components/repeat/index.wxml'] = $gwx3_XC_0( './meta/components/repeat/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/specialHeader/header.wxml'] = [$gwx3_XC_0, './meta/components/specialHeader/header.wxml'];else __wxAppCode__['meta/components/specialHeader/header.wxml'] = $gwx3_XC_0( './meta/components/specialHeader/header.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/success/index.wxml'] = [$gwx3_XC_0, './meta/components/success/index.wxml'];else __wxAppCode__['meta/components/success/index.wxml'] = $gwx3_XC_0( './meta/components/success/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/collectResults/index.wxss']=setCssToHead([".",[1],"collect{height:100vh}\n.",[1],"collect,.",[1],"collect .",[1],"main{display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column}\n.",[1],"collect .",[1],"main{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/37ce93f0311b5334af0322fbcfdfebe9.png);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;-webkit-flex:auto;flex:auto;height:0}\n.",[1],"collect .",[1],"main-result{width:100%}\n.",[1],"collect .",[1],"main-result .",[1],"nologin{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/16f6e56b02416a5b0a1a0b82fd6d27b5.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,180],";margin:",[0,300]," auto;width:",[0,600],"}\n.",[1],"collect .",[1],"main-btn{margin-top:",[0,60],"}\n.",[1],"collect .",[1],"main-btn .",[1],"btn1{background-color:hsla(0,0%,100%,0);background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/96bb10964285c74bb95c34e75aaf8875.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,80],";width:",[0,220],"}\n.",[1],"collect .",[1],"main-btn .",[1],"btn1::after{border:none}\n.",[1],"collect .",[1],"main-btn .",[1],"btn2{background-color:hsla(0,0%,100%,0);background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/2565792b9eda834b3e2aa34eccb0c054.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,170],";width:",[0,140],"}\n.",[1],"collect .",[1],"main-btn .",[1],"btn2::after{border:none}\n.",[1],"collect .",[1],"main-btn .",[1],"btn3{background-color:hsla(0,0%,100%,0);background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/4bd8bbd3fd7c6c5d654faf56717e3dd.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,88],";width:",[0,432],"}\n.",[1],"collect .",[1],"main-btn .",[1],"btn3::after{border:none}\n.",[1],"collect .",[1],"main-btn .",[1],"remark{color:#fff;font-family:ZCOOL XiaoWei;font-size:",[0,28],";font-style:normal;margin:",[0,30]," 0 ",[0,16],";text-align:center}\n.",[1],"collect .",[1],"main-btn .",[1],"login{background-color:hsla(0,0%,100%,0);background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/c0db2c42d1f991e5118044c78af1779.png);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;height:",[0,70],";margin-bottom:",[0,60],";width:",[0,260],"}\n.",[1],"collect .",[1],"main-btn .",[1],"login::after{border:none}\n.",[1],"collect .",[1],"main-btn .",[1],"to-nss-btn{background-color:hsla(0,0%,100%,0);background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/d68fce02e0dbb33fdc8703d4949ea634.png);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;height:",[0,150],";width:",[0,130],"}\n.",[1],"collect .",[1],"main-btn .",[1],"to-nss-btn::after{border:none}\n.",[1],"collect .",[1],"main-logo{-webkit-align-items:center;align-items:center;height:",[0,30],";-webkit-justify-content:center;justify-content:center;margin:auto auto ",[0,80],";width:",[0,220],"}\n",],undefined,{path:"./meta/collectResults/index.wxss"});__wxAppCode__['meta/components/complete/index.wxss']=setCssToHead([".",[1],"result{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;-webkit-justify-content:center;justify-content:center;margin-top:",[0,160],"}\n.",[1],"result-icon{height:",[0,240],";position:relative;width:",[0,240],"}\n.",[1],"result-icon-bg{-webkit-animation:rotation 8s linear infinite;animation:rotation 8s linear infinite;background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/73ba03cc88d7175fe7b88fc7e37a345.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:100%;width:100%}\n.",[1],"result-icon-image{height:",[0,120],";left:",[0,60],";position:absolute;top:",[0,60],";width:",[0,120],"}\n.",[1],"result-title{-webkit-text-fill-color:transparent;text-fill-color:transparent;background:linear-gradient(346.59deg,#debf84 3.48%,#f1e5c7 82.59%),#ffb800;-webkit-background-clip:text;background-clip:text;font-family:ZCOOL XiaoWei;font-size:",[0,36],";font-style:normal;font-weight:700;line-height:",[0,50],";margin-bottom:",[0,8],";margin-top:",[0,48],";text-align:center;text-shadow:0 0 ",[0,10]," #ffd002}\n.",[1],"result-line{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/3e5cd4bfa765a901d10202c01669937.png);background-position:50%;background-repeat:no-repeat;background-size:cover;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:",[0,220],";-webkit-justify-content:center;justify-content:center;margin-top:",[0,40],";width:100%}\n.",[1],"result-first-text,.",[1],"result-second-text{color:#fff;font-family:PingFang SC;font-size:",[0,28],";font-style:normal;line-height:",[0,48],";text-align:center}\n.",[1],"result-second-text{font-weight:400}\n@-webkit-keyframes rotation{from{-webkit-transform:rotate(0deg)}\nto{-webkit-transform:rotate(1turn)}\n}",],undefined,{path:"./meta/components/complete/index.wxss"});__wxAppCode__['meta/components/repeat/index.wxss']=setCssToHead([".",[1],"result{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;-webkit-justify-content:center;justify-content:center;margin-top:",[0,160],"}\n.",[1],"result-icon{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/7a8ee192ee58338d494d089ba9c0abe.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,240],";width:",[0,240],"}\n.",[1],"result-title{-webkit-text-fill-color:transparent;text-fill-color:transparent;background:linear-gradient(346.59deg,#debf84 3.48%,#f1e5c7 82.59%),#ffb800;-webkit-background-clip:text;background-clip:text;font-family:ZCOOL XiaoWei;font-size:",[0,36],";font-style:normal;font-weight:700;line-height:",[0,50],";margin-bottom:",[0,8],";margin-top:",[0,48],";text-align:center;text-shadow:0 0 ",[0,10]," #ffd002}\n.",[1],"result-line{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/3e5cd4bfa765a901d10202c01669937.png);background-position:50%;background-repeat:no-repeat;background-size:cover;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:",[0,220],";-webkit-justify-content:center;justify-content:center;margin-top:",[0,40],";width:100%}\n.",[1],"result-first-text,.",[1],"result-second-text{color:#fff;font-family:PingFang SC;font-size:",[0,28],";font-style:normal;line-height:",[0,48],";text-align:center}\n.",[1],"result-second-text{font-weight:400}\n",],undefined,{path:"./meta/components/repeat/index.wxss"});__wxAppCode__['meta/components/specialHeader/header.wxss']=setCssToHead([".",[1],"header .",[1],"navigation.",[1],"data-v-5ae5b6c2{background-color:#000;color:#000}\n.",[1],"header .",[1],"navigation-l.",[1],"data-v-5ae5b6c2,.",[1],"header .",[1],"navigation.",[1],"data-v-5ae5b6c2{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-justify-content:space-between;justify-content:space-between}\n.",[1],"header .",[1],"navigation-l.",[1],"data-v-5ae5b6c2{border:",[0,2]," solid hsla(0,0%,100%,.251);border-radius:",[0,30],";color:#fff;margin-left:",[0,20],";padding:",[0,6]," ",[0,20],";width:85px}\n.",[1],"header .",[1],"navigation-l-line.",[1],"data-v-5ae5b6c2{color:hsla(0,0%,100%,.25);margin-left:",[0,10],";margin-right:",[0,20],"}\n.",[1],"header .",[1],"navigation-title.",[1],"data-v-5ae5b6c2{color:#fff;-webkit-flex:2;flex:2;text-align:center}\n.",[1],"header .",[1],"navigation-right.",[1],"data-v-5ae5b6c2{-webkit-flex:1;flex:1}\n.",[1],"header .",[1],"statuView.",[1],"data-v-5ae5b6c2{background-color:#000}\n",],undefined,{path:"./meta/components/specialHeader/header.wxss"});__wxAppCode__['meta/components/success/index.wxss']=setCssToHead([".",[1],"result{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;-webkit-justify-content:center;justify-content:center;margin-top:",[0,160],"}\n.",[1],"result-icon{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/218af14efe0125691656a65aff7be180.png);background-position:50%;background-repeat:no-repeat;background-size:cover;height:",[0,240],";width:",[0,240],"}\n.",[1],"result-title{-webkit-text-fill-color:transparent;text-fill-color:transparent;font-family:ZCOOL XiaoWei;font-size:",[0,36],";line-height:",[0,50],";margin-bottom:",[0,8],";margin-top:",[0,48],";text-shadow:0 0 ",[0,10]," #ffd002}\n.",[1],"result-remark,.",[1],"result-title{background:linear-gradient(346.59deg,#debf84 3.48%,#f1e5c7 82.59%),#ffb800;-webkit-background-clip:text;background-clip:text;font-style:normal;font-weight:700;text-align:center}\n.",[1],"result-remark{-webkit-text-fill-color:transparent;text-fill-color:transparent;font-size:",[0,28],"}\n.",[1],"result-line{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/781c2a524fde8c576df352b1fcda3478.png);background-position:50%;background-repeat:no-repeat;background-size:cover;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:",[0,360],";-webkit-justify-content:center;justify-content:center;margin-top:",[0,40],";width:100%}\n.",[1],"result-first-text,.",[1],"result-second-text{color:#fff;font-family:PingFang SC;font-size:",[0,28],";font-style:normal;line-height:",[0,48],";text-align:center;text-shadow:0 ",[0,4]," ",[0,4]," rgba(0,0,0,.4)}\n.",[1],"result-second-text{font-weight:400}\n",],undefined,{path:"./meta/components/success/index.wxss"});
}$gwx3_XC_1=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_1 || [];
function gz$gwx3_XC_1_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'header data-v-5f28af6e'])
Z([3,'statuView data-v-5f28af6e'])
Z([[2,'+'],[[2,'+'],[1,'height:'],[[7],[3,'ktxStatusHeight']]],[1,';']])
Z([3,'navigation data-v-5f28af6e'])
Z([[2,'+'],[[2,'+'],[1,'height:'],[[7],[3,'navigationHeight']]],[1,';']])
Z([3,'data-v-5f28af6e'])
Z([3,'flex:1;'])
Z([3,'navigation-l data-v-5f28af6e'])
Z([3,'__l'])
Z([3,'__e'])
Z(z[5])
Z([3,'#ffffff'])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toBack']]]]]]]]])
Z([3,'arrow-left'])
Z([3,'18'])
Z([3,'52a0ae04-1'])
Z([3,'navigation-title data-v-5f28af6e'])
Z([a,[[2,'+'],[[2,'+'],[1,''],[[7],[3,'title']]],[1,'']]])
Z([3,'navigation-right data-v-5f28af6e'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_1=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_1=true;
var x=['./meta/components/header/header.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_1_1()
var fID=_n('view')
_rz(z,fID,'class',0,e,s,gg)
var cJD=_mz(z,'view',['class',1,'style',1],[],e,s,gg)
_(fID,cJD)
var hKD=_mz(z,'view',['class',3,'style',1],[],e,s,gg)
var oLD=_mz(z,'view',['class',5,'style',1],[],e,s,gg)
var cMD=_n('view')
_rz(z,cMD,'class',7,e,s,gg)
var oND=_mz(z,'u-icon',['bind:__l',8,'bind:click',1,'class',2,'color',3,'data-event-opts',4,'name',5,'size',6,'vueId',7],[],e,s,gg)
_(cMD,oND)
_(oLD,cMD)
_(hKD,oLD)
var lOD=_n('view')
_rz(z,lOD,'class',16,e,s,gg)
var aPD=_oz(z,17,e,s,gg)
_(lOD,aPD)
_(hKD,lOD)
var tQD=_n('view')
_rz(z,tQD,'class',18,e,s,gg)
_(hKD,tQD)
_(fID,hKD)
_(r,fID)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_1";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_1();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/header/header.wxml'] = [$gwx3_XC_1, './meta/components/header/header.wxml'];else __wxAppCode__['meta/components/header/header.wxml'] = $gwx3_XC_1( './meta/components/header/header.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/components/header/header.wxss']=setCssToHead([".",[1],"header .",[1],"navigation.",[1],"data-v-5f28af6e{background-color:#000;color:#000;-webkit-justify-content:space-between;justify-content:space-between}\n.",[1],"header .",[1],"navigation-l.",[1],"data-v-5f28af6e,.",[1],"header .",[1],"navigation.",[1],"data-v-5f28af6e{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex}\n.",[1],"header .",[1],"navigation-l.",[1],"data-v-5f28af6e{border-radius:",[0,30],";color:#fff;margin-left:",[0,20],";padding:",[0,6]," ",[0,20],";width:",[0,150],"}\n.",[1],"header .",[1],"navigation-l-line.",[1],"data-v-5f28af6e{color:hsla(0,0%,100%,.25);margin-left:",[0,10],";margin-right:",[0,20],"}\n.",[1],"header .",[1],"navigation-title.",[1],"data-v-5f28af6e{color:#fff;-webkit-flex:2;flex:2;text-align:center}\n.",[1],"header .",[1],"navigation-right.",[1],"data-v-5f28af6e{-webkit-flex:1;flex:1}\n.",[1],"header .",[1],"statuView.",[1],"data-v-5f28af6e{background-color:#000}\n",],undefined,{path:"./meta/components/header/header.wxss"});
}$gwx3_XC_2=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'content'])
Z([[7],[3,'viewLink']])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_2_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_2=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_2=true;
var x=['./meta/index/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_2_1()
var bSD=_n('view')
_rz(z,bSD,'class',0,e,s,gg)
var oTD=_n('web-view')
_rz(z,oTD,'src',1,e,s,gg)
_(bSD,oTD)
_(r,bSD)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_2";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_2();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/index/index.wxml'] = [$gwx3_XC_2, './meta/index/index.wxml'];else __wxAppCode__['meta/index/index.wxml'] = $gwx3_XC_2( './meta/index/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/index/index.wxss']=setCssToHead([".",[1],"content{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;-webkit-justify-content:center;justify-content:center}\n",],undefined,{path:"./meta/index/index.wxss"});
}$gwx3_XC_3=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_3 || [];
function gz$gwx3_XC_3_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'mall'])
Z([3,'__l'])
Z([3,'进入商城'])
Z([3,'4e9b66b8-1'])
Z([3,'main'])
Z([[2,'+'],[[2,'+'],[1,'background-image:'],[[7],[3,'bgImg']]],[1,';']])
Z([3,'main-contain'])
Z([3,'main-contain-img'])
Z([3,'scaleToFill'])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/ad90afea07d0789267e20a256b312e1.png'])
Z([3,'main-contain-text'])
Z(z[8])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/8285cbe7c658c8483fa49b4de69c2017.png'])
Z([3,'__e'])
Z([3,'main-contain-save'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'confirmFn']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[8])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/c0a10f2b2fe2d48b40dd66bf2e7c93f4.png'])
Z(z[13])
Z([3,'main-contain-cancle'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'cancelFn']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z(z[8])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/fb0285cd1e5518fda7608a5fa9ba442.png'])
Z([3,'main-logo'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_3=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_3=true;
var x=['./meta/mallTransfer/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_3_1()
var oVD=_n('view')
_rz(z,oVD,'class',0,e,s,gg)
var fWD=_mz(z,'header',['bind:__l',1,'title',1,'vueId',2],[],e,s,gg)
_(oVD,fWD)
var cXD=_mz(z,'view',['class',4,'style',1],[],e,s,gg)
var hYD=_n('view')
_(cXD,hYD)
var oZD=_n('view')
_rz(z,oZD,'class',6,e,s,gg)
var c1D=_mz(z,'image',['class',7,'mode',1,'src',2],[],e,s,gg)
_(oZD,c1D)
var o2D=_mz(z,'image',['class',10,'mode',1,'src',2],[],e,s,gg)
_(oZD,o2D)
var l3D=_mz(z,'image',['bindtap',13,'class',1,'data-event-opts',2,'mode',3,'src',4],[],e,s,gg)
_(oZD,l3D)
var a4D=_mz(z,'image',['bindtap',18,'class',1,'data-event-opts',2,'mode',3,'src',4],[],e,s,gg)
_(oZD,a4D)
_(cXD,oZD)
var t5D=_n('view')
_rz(z,t5D,'class',23,e,s,gg)
_(cXD,t5D)
_(oVD,cXD)
_(r,oVD)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_3";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_3();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/mallTransfer/index.wxml'] = [$gwx3_XC_3, './meta/mallTransfer/index.wxml'];else __wxAppCode__['meta/mallTransfer/index.wxml'] = $gwx3_XC_3( './meta/mallTransfer/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/mallTransfer/index.wxss']=setCssToHead([".",[1],"mall{display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:100vh}\n.",[1],"mall .",[1],"main{background-position:50%;background-repeat:no-repeat;background-size:100% 100%;-webkit-flex:auto;flex:auto;-webkit-flex-direction:column;flex-direction:column;height:0;-webkit-justify-content:space-between;justify-content:space-between}\n.",[1],"mall .",[1],"main,.",[1],"mall .",[1],"main-contain{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex}\n.",[1],"mall .",[1],"main-contain{-webkit-flex-direction:column;flex-direction:column}\n.",[1],"mall .",[1],"main-contain-img{height:",[0,240],";width:",[0,240],"}\n.",[1],"mall .",[1],"main-contain-text{height:",[0,100],";margin-top:",[0,20],";width:",[0,248],"}\n.",[1],"mall .",[1],"main-contain-save{height:",[0,86],";margin-top:",[0,66],";width:",[0,240],"}\n.",[1],"mall .",[1],"main-contain-cancle{height:",[0,86],";margin-top:",[0,20],";width:",[0,240],"}\n.",[1],"mall .",[1],"main-logo{height:",[0,30],";margin-bottom:",[0,80],";width:",[0,220],"}\n",],undefined,{path:"./meta/mallTransfer/index.wxss"});
}$gwx3_XC_4=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_4 || [];
function gz$gwx3_XC_4_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'pictrue'])
Z([3,'__l'])
Z([3,'东风寻禅'])
Z([3,'d9207f60-1'])
Z([3,'pictrue-bg'])
Z([[2,'+'],[[2,'+'],[1,'background-image:'],[[2,'+'],[[2,'+'],[1,'url('],[[7],[3,'bgPic']]],[1,')']]],[1,';']])
Z([3,'pictrue-footer'])
Z([3,'__e'])
Z([3,'pictrue-footer-upload'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'downloadImg']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z([3,'pictrue-footer-upload-image'])
Z([3,'scaleToFill'])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/485256e5a2a6398337d621fd6f87f574.png'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_4=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_4=true;
var x=['./meta/packsackPicture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_4_1()
var b7D=_n('view')
_rz(z,b7D,'class',0,e,s,gg)
var o8D=_mz(z,'header',['bind:__l',1,'title',1,'vueId',2],[],e,s,gg)
_(b7D,o8D)
var x9D=_mz(z,'view',['class',4,'style',1],[],e,s,gg)
var o0D=_n('view')
_rz(z,o0D,'class',6,e,s,gg)
var fAE=_mz(z,'view',['bindtap',7,'class',1,'data-event-opts',2],[],e,s,gg)
var cBE=_mz(z,'image',['class',10,'mode',1,'src',2],[],e,s,gg)
_(fAE,cBE)
_(o0D,fAE)
_(x9D,o0D)
_(b7D,x9D)
_(r,b7D)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_4";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_4();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/packsackPicture/index.wxml'] = [$gwx3_XC_4, './meta/packsackPicture/index.wxml'];else __wxAppCode__['meta/packsackPicture/index.wxml'] = $gwx3_XC_4( './meta/packsackPicture/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/packsackPicture/index.wxss']=setCssToHead([".",[1],"pictrue{-webkit-flex-direction:column;flex-direction:column;height:100vh}\n.",[1],"pictrue,.",[1],"pictrue-bg{display:-webkit-flex;display:flex}\n.",[1],"pictrue-bg{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/5734a769fbf0fb173d3d53b1556e3118.png);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;-webkit-flex:1;flex:1;-webkit-flex-direction:column;flex-direction:column;height:0}\n.",[1],"pictrue-footer{bottom:0;color:#fff;display:-webkit-flex;display:flex;font-size:",[0,56],";height:16%;-webkit-justify-content:center;justify-content:center;position:absolute;width:100%}\n.",[1],"pictrue-footer-upload{text-align:center;width:",[0,300],"}\n.",[1],"pictrue-footer-upload-image{height:",[0,72],";width:",[0,256],"}\n",],undefined,{path:"./meta/packsackPicture/index.wxss"});
}$gwx3_XC_5=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'pictrue-bg'])
Z([[2,'+'],[[2,'+'],[1,'background-image:'],[[2,'+'],[[2,'+'],[1,'url('],[[7],[3,'bgPic']]],[1,')']]],[1,';']])
Z([3,'pictrue-main'])
Z([[2,'!=='],[[7],[3,'cardCode']],[1,'zodiac_give_one_gc']])
Z([3,'pictrue-main-image'])
Z([3,'scaleToFill'])
Z([[7],[3,'gifPic']])
Z([3,'pictrue-footer'])
Z([3,'__e'])
Z([3,'pictrue-footer-upload'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'downloadImg']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z([3,'pictrue-footer-upload-image'])
Z(z[9])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/485256e5a2a6398337d621fd6f87f574.png'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_5_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_5=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_5=true;
var x=['./meta/picture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_5_1()
var oDE=_n('view')
_rz(z,oDE,'class',0,e,s,gg)
var cEE=_mz(z,'header',['bind:__l',1,'title',1,'vueId',2],[],e,s,gg)
_(oDE,cEE)
var oFE=_mz(z,'view',['class',4,'style',1],[],e,s,gg)
var lGE=_n('view')
_rz(z,lGE,'class',6,e,s,gg)
var aHE=_v()
_(lGE,aHE)
if(_oz(z,7,e,s,gg)){aHE.wxVkey=1
var tIE=_mz(z,'image',['class',8,'mode',1,'src',2],[],e,s,gg)
_(aHE,tIE)
}
aHE.wxXCkey=1
_(oFE,lGE)
var eJE=_n('view')
_rz(z,eJE,'class',11,e,s,gg)
var bKE=_mz(z,'view',['bindtap',12,'class',1,'data-event-opts',2],[],e,s,gg)
var oLE=_mz(z,'image',['class',15,'mode',1,'src',2],[],e,s,gg)
_(bKE,oLE)
_(eJE,bKE)
_(oFE,eJE)
_(oDE,oFE)
_(r,oDE)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_5";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_5();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/picture/index.wxml'] = [$gwx3_XC_5, './meta/picture/index.wxml'];else __wxAppCode__['meta/picture/index.wxml'] = $gwx3_XC_5( './meta/picture/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/picture/index.wxss']=setCssToHead([".",[1],"pictrue{-webkit-flex-direction:column;flex-direction:column;height:100vh}\n.",[1],"pictrue,.",[1],"pictrue-bg{display:-webkit-flex;display:flex}\n.",[1],"pictrue-bg{background-image:url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/5734a769fbf0fb173d3d53b1556e3118.png);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;-webkit-flex:1;flex:1;-webkit-flex-direction:column;flex-direction:column;height:0}\n.",[1],"pictrue-main{border-radius:",[0,30],";-webkit-flex:1;flex:1;overflow:hidden;padding:10.7% 10.7% 0}\n.",[1],"pictrue-main-image{height:87%;width:100%}\n.",[1],"pictrue-footer{-webkit-align-items:center;align-items:center;color:#fff;display:-webkit-flex;display:flex;font-size:",[0,56],";height:18%;-webkit-justify-content:center;justify-content:center}\n.",[1],"pictrue-footer-upload{text-align:center;width:",[0,300],"}\n.",[1],"pictrue-footer-upload-image{height:",[0,72],";width:",[0,256],"}\n",],undefined,{path:"./meta/picture/index.wxss"});
}$gwx3_XC_6=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx3_XC_6 || [];
function gz$gwx3_XC_6_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1
__WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'pictrue'])
Z([3,'__l'])
Z([3,'东风寻禅'])
Z([3,'5344ddc4-1'])
Z([3,'pictrue-bg'])
Z([3,'pictrue-box'])
Z([3,'pictrue-main'])
Z([3,'pictrue-main-image'])
Z([3,'scaleToFill'])
Z([[7],[3,'dlImg']])
Z([3,'pictrue-footer'])
Z([3,'__e'])
Z([3,'pictrue-footer-upload'])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'downloadImg']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z([3,'pictrue-footer-upload-image'])
Z(z[8])
Z([3,'https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/485256e5a2a6398337d621fd6f87f574.png'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_6=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_6=true;
var x=['./meta/takePhotoPicture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_6_1()
var oNE=_n('view')
_rz(z,oNE,'class',0,e,s,gg)
var fOE=_mz(z,'header',['bind:__l',1,'title',1,'vueId',2],[],e,s,gg)
_(oNE,fOE)
var cPE=_n('view')
_rz(z,cPE,'class',4,e,s,gg)
var hQE=_n('view')
_rz(z,hQE,'class',5,e,s,gg)
var oRE=_n('view')
_rz(z,oRE,'class',6,e,s,gg)
var cSE=_mz(z,'image',['class',7,'mode',1,'src',2],[],e,s,gg)
_(oRE,cSE)
_(hQE,oRE)
var oTE=_n('view')
_rz(z,oTE,'class',10,e,s,gg)
var lUE=_mz(z,'view',['bindtap',11,'class',1,'data-event-opts',2],[],e,s,gg)
var aVE=_mz(z,'image',['class',14,'mode',1,'src',2],[],e,s,gg)
_(lUE,aVE)
_(oTE,lUE)
_(hQE,oTE)
_(cPE,hQE)
_(oNE,cPE)
_(r,oNE)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
outerGlobal.__wxml_comp_version__=0.02
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_6";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_6();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/takePhotoPicture/index.wxml'] = [$gwx3_XC_6, './meta/takePhotoPicture/index.wxml'];else __wxAppCode__['meta/takePhotoPicture/index.wxml'] = $gwx3_XC_6( './meta/takePhotoPicture/index.wxml' );
	
var noCss=typeof __vd_version_info__!=='undefined'&&__vd_version_info__.noCss===true;if(!noCss){__wxAppCode__['meta/takePhotoPicture/index.wxss']=setCssToHead([".",[1],"pictrue{display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:100vh}\n.",[1],"pictrue-bg{background-image:url(https://3d-platform-test.obs.cn-south-1.myhuaweicloud.com/6d9f436de6ac81e5033aac457eff11bb.jpg);background-position:50%;background-repeat:no-repeat;background-size:100% 100%;-webkit-flex:1;flex:1;height:0}\n.",[1],"pictrue-box{background:#fff;display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column;height:299.4px;margin:calc((100vh - 450px + 64px) / 2) calc((100vw - 299.4px) / -2);-webkit-transform:rotate(90deg);transform:rotate(90deg);width:450px}\n.",[1],"pictrue .",[1],"pictrue-main{margin:6px auto}\n.",[1],"pictrue .",[1],"pictrue-main,.",[1],"pictrue .",[1],"pictrue-main-image{height:242px;width:438px}\n.",[1],"pictrue-footer{-webkit-align-items:center;align-items:center;display:-webkit-flex;display:flex;-webkit-justify-content:center;justify-content:center}\n.",[1],"pictrue-footer-upload{text-align:center;width:150px}\n.",[1],"pictrue-footer-upload-image{height:36px;width:118px}\n",],undefined,{path:"./meta/takePhotoPicture/index.wxss"});
}