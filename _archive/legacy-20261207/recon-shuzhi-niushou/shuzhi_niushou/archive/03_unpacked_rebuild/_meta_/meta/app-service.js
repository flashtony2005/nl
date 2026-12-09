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
	;var __WXML_DEP__=__WXML_DEP__||{};;var __LAZY_CODE_LOADING_CHUNK_MAP__=__LAZY_CODE_LOADING_CHUNK_MAP__||{};[['meta/chunk_0',['meta/collectResults/index','meta/components/complete/index','meta/components/repeat/index','meta/components/specialHeader/header','meta/components/success/index',]],['meta/chunk_1',['meta/components/header/header',]],['meta/chunk_2',['meta/index/index',]],['meta/chunk_3',['meta/mallTransfer/index',]],['meta/chunk_4',['meta/packsackPicture/index',]],['meta/chunk_5',['meta/picture/index',]],['meta/chunk_6',['meta/takePhotoPicture/index',]],].forEach(function(a){(a[1]||[]).forEach(function(b){__LAZY_CODE_LOADING_CHUNK_MAP__[b]=__LAZY_CODE_LOADING_CHUNK_MAP__[b]||a[0]||''});});/*v0.5vv_20211229_syb_scopedata*/global.__wcc_version__='v0.5vv_20211229_syb_scopedata';global.__wcc_version_info__={"customComponents":true,"fixZeroRpx":true,"propValueDeepCopy":false};
var $gwxc
var $gaic={}
$gwx3=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||true)$gwx3();$gwx3_XC_0=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'main-btn'])
Z(z[7])
Z(z[11])
Z(z[15])
Z(z[15])
Z(z[19])
Z(z[19])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_1
}
function gz$gwx3_XC_0_2(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'index'])
Z([3,'val'])
Z([[6],[[7],[3,'fxData']],[3,'zodiac']])
Z(z[0])
Z([[2,'<'],[[2,'+'],[[7],[3,'index']],[1,1]],[[6],[[6],[[7],[3,'fxData']],[3,'zodiac']],[3,'length']]])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_2
}
function gz$gwx3_XC_0_3(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_3
}
function gz$gwx3_XC_0_4(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'navigation-l data-v-5ae5b6c2'])
Z([3,'__l'])
Z([3,'__e'])
Z([3,'data-v-5ae5b6c2'])
Z([3,'#ffffff'])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toBack']]]]]]]]])
Z([3,'arrow-left'])
Z([3,'18'])
Z([3,'288227f3-1'])
Z(z[1])
Z(z[2])
Z(z[3])
Z(z[4])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toHome']]]]]]]]])
Z([3,'home'])
Z([3,'20'])
Z([3,'288227f3-2'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_4
}
function gz$gwx3_XC_0_5(){
if( __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5)return __WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5
__WXML_GLOBAL__.ops_cached.$gwx3_XC_0_5=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'index'])
Z([3,'val'])
Z([[6],[[7],[3,'fxData']],[3,'zodiac']])
Z(z[0])
Z([[2,'<'],[[2,'+'],[[7],[3,'index']],[1,1]],[[6],[[6],[[7],[3,'fxData']],[3,'zodiac']],[3,'length']]])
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
}
cF.wxXCkey=1
cF.wxXCkey=3
hG.wxXCkey=1
hG.wxXCkey=3
oH.wxXCkey=1
oH.wxXCkey=3
cI.wxXCkey=1
_(oD,fE)
var tM=_n('view')
_rz(z,tM,'class',20,e,s,gg)
var eN=_v()
_(tM,eN)
if(_oz(z,21,e,s,gg)){eN.wxVkey=1
}
var bO=_v()
_(tM,bO)
if(_oz(z,22,e,s,gg)){bO.wxVkey=1
}
var oP=_v()
_(tM,oP)
if(_oz(z,23,e,s,gg)){oP.wxVkey=1
}
var xQ=_v()
_(tM,xQ)
if(_oz(z,24,e,s,gg)){xQ.wxVkey=1
}
var oR=_v()
_(tM,oR)
if(_oz(z,25,e,s,gg)){oR.wxVkey=1
}
var fS=_v()
_(tM,fS)
if(_oz(z,26,e,s,gg)){fS.wxVkey=1
}
eN.wxXCkey=1
bO.wxXCkey=1
oP.wxXCkey=1
xQ.wxXCkey=1
oR.wxXCkey=1
fS.wxXCkey=1
_(oD,tM)
_(oB,oD)
_(r,oB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
d_[x[1]]={}
var m1=function(e,s,r,gg){
var z=gz$gwx3_XC_0_2()
var hU=_v()
_(r,hU)
var oV=function(oX,cW,lY,gg){
var t1=_v()
_(lY,t1)
if(_oz(z,4,oX,cW,gg)){t1.wxVkey=1
}
t1.wxXCkey=1
return lY
}
hU.wxXCkey=2
_2z(z,2,oV,e,s,gg,hU,'val','index','index')
return r
}
e_[x[1]]={f:m1,j:[],i:[],ti:[],ic:[]}
d_[x[2]]={}
var m2=function(e,s,r,gg){
var z=gz$gwx3_XC_0_3()
return r
}
e_[x[2]]={f:m2,j:[],i:[],ti:[],ic:[]}
d_[x[3]]={}
var m3=function(e,s,r,gg){
var z=gz$gwx3_XC_0_4()
var o4=_n('view')
_rz(z,o4,'class',0,e,s,gg)
var x5=_mz(z,'u-icon',['bind:__l',1,'bind:click',1,'class',2,'color',3,'data-event-opts',4,'name',5,'size',6,'vueId',7],[],e,s,gg)
_(o4,x5)
var o6=_mz(z,'u-icon',['bind:__l',9,'bind:click',1,'class',2,'color',3,'data-event-opts',4,'name',5,'size',6,'vueId',7],[],e,s,gg)
_(o4,o6)
_(r,o4)
return r
}
e_[x[3]]={f:m3,j:[],i:[],ti:[],ic:[]}
d_[x[4]]={}
var m4=function(e,s,r,gg){
var z=gz$gwx3_XC_0_5()
var c8=_v()
_(r,c8)
var h9=function(cAB,o0,oBB,gg){
var aDB=_v()
_(oBB,aDB)
if(_oz(z,4,cAB,o0,gg)){aDB.wxVkey=1
}
aDB.wxXCkey=1
return oBB
}
c8.wxXCkey=2
_2z(z,2,h9,e,s,gg,c8,'val','index','index')
return r
}
e_[x[4]]={f:m4,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_0";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_0();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/collectResults/index.wxml'] = [$gwx3_XC_0, './meta/collectResults/index.wxml'];else __wxAppCode__['meta/collectResults/index.wxml'] = $gwx3_XC_0( './meta/collectResults/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/complete/index.wxml'] = [$gwx3_XC_0, './meta/components/complete/index.wxml'];else __wxAppCode__['meta/components/complete/index.wxml'] = $gwx3_XC_0( './meta/components/complete/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/repeat/index.wxml'] = [$gwx3_XC_0, './meta/components/repeat/index.wxml'];else __wxAppCode__['meta/components/repeat/index.wxml'] = $gwx3_XC_0( './meta/components/repeat/index.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/specialHeader/header.wxml'] = [$gwx3_XC_0, './meta/components/specialHeader/header.wxml'];else __wxAppCode__['meta/components/specialHeader/header.wxml'] = $gwx3_XC_0( './meta/components/specialHeader/header.wxml' );
		if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/success/index.wxml'] = [$gwx3_XC_0, './meta/components/success/index.wxml'];else __wxAppCode__['meta/components/success/index.wxml'] = $gwx3_XC_0( './meta/components/success/index.wxml' );
	;__wxRoute = "meta/components/complete/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/components/complete/index.js";define("meta/components/complete/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/components/complete/index"],{"4e95":function(n,t,e){"use strict";e.r(t);var o=e("cd6f"),c=e.n(o);for(var u in o)0>["default"].indexOf(u)&&function(n){e.d(t,n,function(){return o[n]})}(u);t.default=c.a},5621:function(n,t,e){"use strict";var o=e("cf00");e.n(o).a},6161:function(n,t,e){"use strict";e.r(t);var o,c=e("f999"),u=e("4e95");for(var a in u)0>["default"].indexOf(a)&&function(n){e.d(t,n,function(){return u[n]})}(a);e("5621"),t.default=Object(e("f0c5").a)(u.default,c.b,c.c,!1,null,null,null,!1,c.a,o).exports},cd6f:function(n,t,e){"use strict";Object.defineProperty(t,"__esModule",{value:!0}),t.default=void 0,t.default={props:{fxData:{type:Object,default:function(){}}},data:function(){return{}},onLoad:function(){},mounted:function(){}}},cf00:function(n,t,e){},f999:function(n,t,e){"use strict";e.d(t,"b",function(){return c}),e.d(t,"c",function(){return u}),e.d(t,"a",function(){return o});var o,c=function(){this.$createElement,this._self._c},u=[]}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["meta/components/complete/index-create-component",{"meta/components/complete/index-create-component":function(n,t,e){e("543d").createComponent(e("6161"))}},[["meta/components/complete/index-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'meta/components/complete/index.js'});require("meta/components/complete/index.js");;__wxRoute = "meta/components/repeat/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/components/repeat/index.js";define("meta/components/repeat/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/components/repeat/index"],{"56e1":function(n,t,e){"use strict";e.r(t);var c,o=e("5b58"),u=e("c9d1");for(var a in u)0>["default"].indexOf(a)&&function(n){e.d(t,n,function(){return u[n]})}(a);e("8cc0"),t.default=Object(e("f0c5").a)(u.default,o.b,o.c,!1,null,null,null,!1,o.a,c).exports},"5b58":function(n,t,e){"use strict";e.d(t,"b",function(){return o}),e.d(t,"c",function(){return u}),e.d(t,"a",function(){return c});var c,o=function(){this.$createElement,this._self._c},u=[]},7457:function(n,t,e){"use strict";Object.defineProperty(t,"__esModule",{value:!0}),t.default=void 0,t.default={props:{fxData:{type:Object,default:function(){}}},data:function(){return{}},onLoad:function(){},mounted:function(){}}},"8cc0":function(n,t,e){"use strict";var c=e("db97");e.n(c).a},c9d1:function(n,t,e){"use strict";e.r(t);var c=e("7457"),o=e.n(c);for(var u in c)0>["default"].indexOf(u)&&function(n){e.d(t,n,function(){return c[n]})}(u);t.default=o.a},db97:function(n,t,e){}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["meta/components/repeat/index-create-component",{"meta/components/repeat/index-create-component":function(n,t,e){e("543d").createComponent(e("56e1"))}},[["meta/components/repeat/index-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'meta/components/repeat/index.js'});require("meta/components/repeat/index.js");;__wxRoute = "meta/components/specialHeader/header";__wxRouteBegin = true;__wxAppCurrentFile__="meta/components/specialHeader/header.js";define("meta/components/specialHeader/header.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/components/specialHeader/header"],{"0b83":function(e,t,n){"use strict";var a=n("7df5");n.n(a).a},"2ef8":function(e,t,n){"use strict";n.r(t);var a,o=n("f55e"),c=n("e7ed");for(var i in c)0>["default"].indexOf(i)&&function(e){n.d(t,e,function(){return c[e]})}(i);n("0b83"),t.default=Object(n("f0c5").a)(c.default,o.b,o.c,!1,null,"5ae5b6c2",null,!1,o.a,a).exports},"670c":function(e,t,n){"use strict";(function(e){Object.defineProperty(t,"__esModule",{value:!0}),t.default=void 0;var a=n("cf45");t.default={props:{title:{type:String,default:""},leftIconFn:{type:Function,default:function(){}}},data:function(){return{navigationHeight:(0,a.getSystemData)().navigationHeight+"rpx",ktxStatusHeight:(0,a.getSystemData)().ktxStatusHeight+"rpx"}},methods:{toBack:function(){this.leftIconFn?this.leftIconFn():e.navigateBack({delta:1})},toHome:function(){e.switchTab({url:"/pages/artToy/index"})}}}}).call(this,n("543d").default)},"7df5":function(e,t,n){},e7ed:function(e,t,n){"use strict";n.r(t);var a=n("670c"),o=n.n(a);for(var c in a)0>["default"].indexOf(c)&&function(e){n.d(t,e,function(){return a[e]})}(c);t.default=o.a},f55e:function(e,t,n){"use strict";n.d(t,"b",function(){return o}),n.d(t,"c",function(){return c}),n.d(t,"a",function(){return a});var a={uIcon:function(){return Promise.all([n.e("common/vendor"),n.e("node-modules/uview-ui/components/u-icon/u-icon")]).then(n.bind(null,"f86b"))}},o=function(){this.$createElement,this._self._c},c=[]}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["meta/components/specialHeader/header-create-component",{"meta/components/specialHeader/header-create-component":function(e,t,n){n("543d").createComponent(n("2ef8"))}},[["meta/components/specialHeader/header-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'meta/components/specialHeader/header.js'});require("meta/components/specialHeader/header.js");;__wxRoute = "meta/components/success/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/components/success/index.js";define("meta/components/success/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/components/success/index"],{"138f":function(n,e,t){"use strict";t.d(e,"b",function(){return o}),t.d(e,"c",function(){return u}),t.d(e,"a",function(){return c});var c,o=function(){this.$createElement,this._self._c},u=[]},"33a0":function(n,e,t){"use strict";t.r(e);var c,o=t("138f"),u=t("a722");for(var a in u)0>["default"].indexOf(a)&&function(n){t.d(e,n,function(){return u[n]})}(a);t("6ed3"),e.default=Object(t("f0c5").a)(u.default,o.b,o.c,!1,null,null,null,!1,o.a,c).exports},"3efd":function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0,e.default={props:{fxData:{type:Object,default:function(){}}},data:function(){return{}},onLoad:function(){},mounted:function(){}}},"6ed3":function(n,e,t){"use strict";var c=t("a09c");t.n(c).a},a09c:function(n,e,t){},a722:function(n,e,t){"use strict";t.r(e);var c=t("3efd"),o=t.n(c);for(var u in c)0>["default"].indexOf(u)&&function(n){t.d(e,n,function(){return c[n]})}(u);e.default=o.a}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["meta/components/success/index-create-component",{"meta/components/success/index-create-component":function(n,e,t){t("543d").createComponent(t("33a0"))}},[["meta/components/success/index-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'meta/components/success/index.js'});require("meta/components/success/index.js");;__wxRoute = "meta/collectResults/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/collectResults/index.js";define("meta/collectResults/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/collectResults/index"],{"048c":function(e,n,t){"use strict";var o=t("cc1f");t.n(o).a},"802b":function(e,n,t){"use strict";t.r(n);var o=t("c1ae"),a=t.n(o);for(var c in o)0>["default"].indexOf(c)&&function(e){t.d(n,e,function(){return o[e]})}(c);n.default=a.a},"90cb":function(e,n,t){"use strict";(function(e){t("6cdc"),o(t("66fd"));var n=o(t("fde0"));function o(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=t,e(n.default)}).call(this,t("543d").createPage)},c1ae:function(e,n,t){"use strict";(function(e){Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var o=t("cf45"),a=t("231d"),c={avalokitesvara:{name:"千手千眼观世音菩萨",zodiac:["子鼠"]},akasagarbha:{name:"虚空藏菩萨",zodiac:["丑牛","寅虎"]},manjusri:{name:"文殊菩萨",zodiac:["卯兔"]},samantabhadra:{name:"普贤菩萨",zodiac:["辰龙","巳蛇"]},mahasthamaprapta:{name:"大势至菩萨",zodiac:["午马"]},mahavairocana:{name:"大日如来",zodiac:["未羊","申猴"]},vidya_raja:{name:"不动明王",zodiac:["酉鸡"]},amitabha:{name:"阿弥陀佛",zodiac:["戌狗","亥猪"]}};n.default={data:function(){return{collectResults:"",bgPic:"https://3d.vanke.com/api/vbim-file-server/file/downLoadFileByName?fileHash=4583c4a63123361d556cb143e16af3ee&fileName=collectResultsBg.png",fxCode:"",fxData:{},userId:"",isHasUserInfo:!0,isFromWx:!1}},components:{Success:function(){t.e("meta/components/success/index").then((function(){return resolve(t("33a0"))}).bind(null,t)).catch(t.oe)},Repeat:function(){t.e("meta/components/repeat/index").then((function(){return resolve(t("56e1"))}).bind(null,t)).catch(t.oe)},Complete:function(){t.e("meta/components/complete/index").then((function(){return resolve(t("6161"))}).bind(null,t)).catch(t.oe)},Header:function(){t.e("meta/components/specialHeader/header").then((function(){return resolve(t("2ef8"))}).bind(null,t)).catch(t.oe)}},onLoad:function(n){if(this.isFromWx=!1,console.log("--------onLoad------000--:",n),n.q){var t=decodeURIComponent(n.q),o=this.getQueryString(t,"fxCode");this.fxCode=o,this.fxData=c[o],this.isFromWx=!0}e.vibrateShort({type:"medium"})},onShow:function(){this.checkoutLogin()},methods:{checkoutLogin:function(){var n,t,o,i=this,s=getCurrentPages(),r=s[s.length-1];null!=(n=r.options)&&n.fxCode&&(this.fxCode=null==(t=r.options)?void 0:t.fxCode,this.fxData=c[null==(o=r.options)?void 0:o.fxCode],console.log("page.option.fxCode",this.fxCode)),(0,a.wxLoginForMeta)().then(function(e){null!=e&&e.userId&&null!=e&&e.nickName&&null!=e&&e.headUrl?(i.userId="nss_".concat(e.userId),i.isHasUserInfo=!0,i.setUserinfoFn(e)):(console.log("用户未登录"),i.isHasUserInfo=!1)}).catch(function(){e.showToast({icon:"error",title:"获取微信code失败"})})},getQueryString:function(e,n){var t=RegExp("(^|&|/?)"+n+"=([^&|/?]*)(&|/?|$)","i"),o=e.substr(1).match(t);return null!=o?o[2]:null},backPage:function(){(console.log("backPage"),this.isHasUserInfo)?getCurrentPages().length>1?(console.log("uni.navigateBack"),e.navigateBack()):e.navigateTo({url:"/meta/index/index"}):(console.log("回到小程序首页"),e.switchTab({url:"/pages/artToy/index"}))},toMetaPage:function(){this.isFromWx?e.navigateTo({url:"/meta/index/index?userId=".concat(this.userId,"&fxCode=").concat(this.fxCode)}):e.navigateBack()},getCollectResults:function(n){var t=this;(0,o.https)("api/vbim-scene-server/metaTask/scanBuddha","post",{applicationId:535,userId:this.userId,buddhaStatueCode:n}).then(function(n){200===n.code&&n.value?t.collectResults=n.value:e.showToast({icon:"error",title:"暂无法获取数据，请稍后再试"})})},scancode:function(){var n=this;e.scanCode({onlyFromCamera:!0,scanType:["qrCode"],success:function(t){if(console.log("uni.scanCode.success",t),-1!==(null==t?void 0:t.result.indexOf("fxCode"))){var a=(0,o.getValFromStr)("fxCode",null==t?void 0:t.result);a===n.fxCode?e.showToast({title:"请勿重复扫同一个佛像二维码"}):(console.log("fxCode....",a,n.fxCode),n.fxCode=a,n.fxData=c[n.fxCode],n.getCollectResults(a))}},fail:function(e){console.log("uni.scanCode.fail",e)},complete:function(){console.log("complete")}})},setUserinfoFn:function(n){var t=this;console.log("---------",n.userId&&n.nickName&&n.headUrl),e.setStorageSync("userId","nss_".concat(n.userId));var a={applicationId:535,userId:"nss_".concat(n.userId),nickName:n.nickName,logoUrl:n.headUrl,firstFlag:null};(0,o.https)("api/vbim-scene-server/metaTask/saveUserData","post",a).then(function(e){t.getCollectResults(t.fxCode)}).catch(function(n){e.showToast({title:"账号绑定失败",duration:2e3,icon:"none"})})},getInfoByLogin:function(){var n=this;(0,a.wxLoginForMeta)().then(function(t){t.userId&&t.nickName&&t.headUrl?(n.userId="nss_".concat(t.userId),n.isHasUserInfo=!0,n.setUserinfoFn(t)):e.navigateTo({url:"/pages/my/info/index"})}).catch(function(){e.showToast({icon:"error",title:"获取微信code失败"})})},toHome:function(){e.switchTab({url:"/pages/artToy/index"})}}}}).call(this,t("543d").default)},cc1f:function(e,n,t){},cdca:function(e,n,t){"use strict";t.d(n,"b",function(){return a}),t.d(n,"c",function(){return c}),t.d(n,"a",function(){return o});var o,a=function(){this.$createElement,this._self._c},c=[]},fde0:function(e,n,t){"use strict";t.r(n);var o,a=t("cdca"),c=t("802b");for(var i in c)0>["default"].indexOf(i)&&function(e){t.d(n,e,function(){return c[e]})}(i);t("048c"),n.default=Object(t("f0c5").a)(c.default,a.b,a.c,!1,null,null,null,!1,a.a,o).exports}},[["90cb","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/collectResults/index.js'});require("meta/collectResults/index.js");$gwx3_XC_1=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'__l'])
Z([3,'__e'])
Z([3,'data-v-5f28af6e'])
Z([3,'#ffffff'])
Z([[4],[[5],[[4],[[5],[[5],[1,'^click']],[[4],[[5],[[4],[[5],[1,'toBack']]]]]]]]])
Z([3,'arrow-left'])
Z([3,'18'])
Z([3,'52a0ae04-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_1_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_1=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_1=true;
var x=['./meta/components/header/header.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_1_1()
var eFB=_mz(z,'u-icon',['bind:__l',0,'bind:click',1,'class',1,'color',2,'data-event-opts',3,'name',4,'size',5,'vueId',6],[],e,s,gg)
_(r,eFB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_1";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_1();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/components/header/header.wxml'] = [$gwx3_XC_1, './meta/components/header/header.wxml'];else __wxAppCode__['meta/components/header/header.wxml'] = $gwx3_XC_1( './meta/components/header/header.wxml' );
	;__wxRoute = "meta/components/header/header";__wxRouteBegin = true;__wxAppCurrentFile__="meta/components/header/header.js";define("meta/components/header/header.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/components/header/header"],{"0601":function(t,e,n){"use strict";n.r(e);var a,o=n("e30c"),c=n("a4d32");for(var u in c)0>["default"].indexOf(u)&&function(t){n.d(e,t,function(){return c[t]})}(u);n("945b"),e.default=Object(n("f0c5").a)(c.default,o.b,o.c,!1,null,"5f28af6e",null,!1,o.a,a).exports},"12d5":function(t,e,n){},"945b":function(t,e,n){"use strict";var a=n("12d5");n.n(a).a},a4d32:function(t,e,n){"use strict";n.r(e);var a=n("cb22"),o=n.n(a);for(var c in a)0>["default"].indexOf(c)&&function(t){n.d(e,t,function(){return a[t]})}(c);e.default=o.a},cb22:function(t,e,n){"use strict";(function(t){Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var a=n("cf45");e.default={props:{title:{type:String,default:""},leftIconFn:{type:Function,default:function(){}}},data:function(){return{navigationHeight:(0,a.getSystemData)().navigationHeight+"rpx",ktxStatusHeight:(0,a.getSystemData)().ktxStatusHeight+"rpx"}},methods:{toBack:function(){this.leftIconFn?this.leftIconFn():t.navigateBack({delta:1})}}}}).call(this,n("543d").default)},e30c:function(t,e,n){"use strict";n.d(e,"b",function(){return o}),n.d(e,"c",function(){return c}),n.d(e,"a",function(){return a});var a={uIcon:function(){return Promise.all([n.e("common/vendor"),n.e("node-modules/uview-ui/components/u-icon/u-icon")]).then(n.bind(null,"f86b"))}},o=function(){this.$createElement,this._self._c},c=[]}}]),(global.webpackJsonp=global.webpackJsonp||[]).push(["meta/components/header/header-create-component",{"meta/components/header/header-create-component":function(t,e,n){n("543d").createComponent(n("0601"))}},[["meta/components/header/header-create-component"]]]);
},{isPage:false,isComponent:true,currentFile:'meta/components/header/header.js'});require("meta/components/header/header.js");$gwx3_XC_2=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
},{isPage:true,isComponent:true,currentFile:'meta/index/index.js'});require("meta/index/index.js");$gwx3_XC_3=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'__l'])
Z([3,'进入商城'])
Z([3,'4e9b66b8-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_3_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_3=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_3=true;
var x=['./meta/mallTransfer/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_3_1()
var xIB=_mz(z,'header',['bind:__l',0,'title',1,'vueId',1],[],e,s,gg)
_(r,xIB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_3";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_3();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/mallTransfer/index.wxml'] = [$gwx3_XC_3, './meta/mallTransfer/index.wxml'];else __wxAppCode__['meta/mallTransfer/index.wxml'] = $gwx3_XC_3( './meta/mallTransfer/index.wxml' );
	;__wxRoute = "meta/mallTransfer/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/mallTransfer/index.js";define("meta/mallTransfer/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/mallTransfer/index"],{"0afb":function(n,e,o){"use strict";o.r(e);var t=o("b0ec"),c=o.n(t);for(var a in t)0>["default"].indexOf(a)&&function(n){o.d(e,n,function(){return t[n]})}(a);e.default=c.a},3083:function(n,e,o){},"4b40":function(n,e,o){"use strict";o.d(e,"b",function(){return c}),o.d(e,"c",function(){return a}),o.d(e,"a",function(){return t});var t,c=function(){this.$createElement,this._self._c},a=[]},"9e60":function(n,e,o){"use strict";(function(n){o("6cdc"),t(o("66fd"));var e=t(o("e63d"));function t(n){return n&&n.__esModule?n:{default:n}}wx.__webpack_require_UNI_MP_PLUGIN__=o,n(e.default)}).call(this,o("543d").createPage)},b0ec:function(n,e,o){"use strict";(function(n){Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0,e.default={components:{Header:function(){Promise.all([o.e("common/vendor"),o.e("meta/components/header/header")]).then((function(){return resolve(o("0601"))}).bind(null,o)).catch(o.oe)}},data:function(){return{bgImg:"url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/37ce93f0311b5334af0322fbcfdfebe9.png)"}},onShow:function(){},onLoad:function(n){console.log("option",null==n?void 0:n.from),"1"===(null==n?void 0:n.from)?(console.log("一期"),this.bgImg="url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/37ce93f0311b5334af0322fbcfdfebe9.png)"):"2"===(null==n?void 0:n.from)&&(console.log("二期"),this.bgImg="url(https://3d-platform-pro.obs.cn-south-1.myhuaweicloud.com/ded2a1e903ed0f1e112ab7e095271fd0.jpg)")},methods:{showModal:function(){this.show=!0},cancelFn:function(){this.show=!1,n.navigateBack({delta:1})},confirmFn:function(){console.log("-------"),this.show=!1,n.navigateToMiniProgram({appId:"wxcb2d4a8ac1df07c8",envVersion:"release",success:function(e){n.navigateBack({delta:1})},fail:function(e){n.navigateBack({delta:1})}})}}}}).call(this,o("543d").default)},c980:function(n,e,o){"use strict";var t=o("3083");o.n(t).a},e63d:function(n,e,o){"use strict";o.r(e);var t,c=o("4b40"),a=o("0afb");for(var u in a)0>["default"].indexOf(u)&&function(n){o.d(e,n,function(){return a[n]})}(u);o("c980"),e.default=Object(o("f0c5").a)(a.default,c.b,c.c,!1,null,null,null,!1,c.a,t).exports}},[["9e60","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/mallTransfer/index.js'});require("meta/mallTransfer/index.js");$gwx3_XC_4=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'__l'])
Z([3,'东风寻禅'])
Z([3,'d9207f60-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_4_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_4=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_4=true;
var x=['./meta/packsackPicture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_4_1()
var fKB=_mz(z,'header',['bind:__l',0,'title',1,'vueId',1],[],e,s,gg)
_(r,fKB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_4";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_4();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/packsackPicture/index.wxml'] = [$gwx3_XC_4, './meta/packsackPicture/index.wxml'];else __wxAppCode__['meta/packsackPicture/index.wxml'] = $gwx3_XC_4( './meta/packsackPicture/index.wxml' );
	;__wxRoute = "meta/packsackPicture/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/packsackPicture/index.js";define("meta/packsackPicture/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/packsackPicture/index"],{"1fed":function(e,n,t){"use strict";t.r(n);var o=t("c325"),c=t.n(o);for(var u in o)0>["default"].indexOf(u)&&function(e){t.d(n,e,function(){return o[e]})}(u);n.default=c.a},"55b9":function(e,n,t){},8663:function(e,n,t){"use strict";t.r(n);var o,c=t("f971"),u=t("1fed");for(var a in u)0>["default"].indexOf(a)&&function(e){t.d(n,e,function(){return u[e]})}(a);t("feed"),n.default=Object(t("f0c5").a)(u.default,c.b,c.c,!1,null,null,null,!1,c.a,o).exports},c325:function(e,n,t){"use strict";(function(e){Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var o=t("cf45"),c=t("ed08");n.default={components:{Header:function(){Promise.all([t.e("common/vendor"),t.e("meta/components/header/header")]).then((function(){return resolve(t("0601"))}).bind(null,t)).catch(t.oe)}},data:function(){return{bgPic:"",dlImg:"",gifPic:"",cardCode:""}},mounted:function(){var e,n=getCurrentPages(),t=(null==(e=n[n.length-1].options)?void 0:e.cardCode)||"soul_lamp";this.getCardInfo(t)},methods:{getCardInfo:function(n){var t=this;(0,o.https)("api/vbim-scene-server/eastWindMeta/queryPackageInfo","post",{applicationId:535,code:n,userId:e.getStorageSync("userId")}).then(function(e){var o,c;console.log("获取卡片信息:",e),200===e.code&&e.value&&(t.bgPic=null==(o=e.value)?void 0:o.showImgUrl,t.dlImg=null==(c=e.value)?void 0:c.downloadImgUrl,t.cardCode=n)})},downloadImg:function(){(0,c.downloadFile)(this.dlImg)}}}}).call(this,t("543d").default)},d927:function(e,n,t){"use strict";(function(e){t("6cdc"),o(t("66fd"));var n=o(t("8663"));function o(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=t,e(n.default)}).call(this,t("543d").createPage)},f971:function(e,n,t){"use strict";t.d(n,"b",function(){return c}),t.d(n,"c",function(){return u}),t.d(n,"a",function(){return o});var o,c=function(){this.$createElement,this._self._c},u=[]},feed:function(e,n,t){"use strict";var o=t("55b9");t.n(o).a}},[["d927","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/packsackPicture/index.js'});require("meta/packsackPicture/index.js");$gwx3_XC_5=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
},{isPage:true,isComponent:true,currentFile:'meta/picture/index.js'});require("meta/picture/index.js");$gwx3_XC_6=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
Z([3,'__l'])
Z([3,'东风寻禅'])
Z([3,'5344ddc4-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1);return __WXML_GLOBAL__.ops_cached.$gwx3_XC_6_1
}
__WXML_GLOBAL__.ops_set.$gwx3_XC_6=z;
__WXML_GLOBAL__.ops_init.$gwx3_XC_6=true;
var x=['./meta/takePhotoPicture/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx3_XC_6_1()
var lQB=_mz(z,'header',['bind:__l',0,'title',1,'vueId',1],[],e,s,gg)
_(r,lQB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx3_XC_6";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx3_XC_6();	if (__vd_version_info__.delayedGwx) __wxAppCode__['meta/takePhotoPicture/index.wxml'] = [$gwx3_XC_6, './meta/takePhotoPicture/index.wxml'];else __wxAppCode__['meta/takePhotoPicture/index.wxml'] = $gwx3_XC_6( './meta/takePhotoPicture/index.wxml' );
	;__wxRoute = "meta/takePhotoPicture/index";__wxRouteBegin = true;__wxAppCurrentFile__="meta/takePhotoPicture/index.js";define("meta/takePhotoPicture/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["meta/takePhotoPicture/index"],{"0c34":function(e,n,t){"use strict";(function(e){t("6cdc"),o(t("66fd"));var n=o(t("7ebf"));function o(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=t,e(n.default)}).call(this,t("543d").createPage)},"23b0":function(e,n,t){"use strict";t.d(n,"b",function(){return c}),t.d(n,"c",function(){return r}),t.d(n,"a",function(){return o});var o,c=function(){this.$createElement,this._self._c},r=[]},7688:function(e,n,t){"use strict";t.r(n);var o=t("95c0"),c=t.n(o);for(var r in o)0>["default"].indexOf(r)&&function(e){t.d(n,e,function(){return o[e]})}(r);n.default=c.a},"7ebf":function(e,n,t){"use strict";t.r(n);var o,c=t("23b0"),r=t("7688");for(var u in r)0>["default"].indexOf(u)&&function(e){t.d(n,e,function(){return r[e]})}(u);t("fa09"),n.default=Object(t("f0c5").a)(r.default,c.b,c.c,!1,null,null,null,!1,c.a,o).exports},"95c0":function(e,n,t){"use strict";(function(e){Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var o=t("cf45"),c=t("ed08");n.default={components:{Header:function(){Promise.all([t.e("common/vendor"),t.e("meta/components/header/header")]).then((function(){return resolve(t("0601"))}).bind(null,t)).catch(t.oe)}},data:function(){return{dlImg:"",cardCode:""}},mounted:function(){var e,n=getCurrentPages(),t=(null==(e=n[n.length-1].options)?void 0:e.cardCode)||5;this.getCardInfo(t)},methods:{getCardInfo:function(n){var t=this;(0,o.https)("api/vbim-scene-server/eastWindMeta/getScreenShotData","post",{applicationId:535,screenShotId:n,userId:e.getStorageSync("userId")}).then(function(e){var n;console.log("获取卡片信息:",e),200===e.code&&e.value&&(t.dlImg=null==(n=e.value)?void 0:n.compressImgUrl)})},downloadImg:function(){(0,c.downloadFile)(this.dlImg)}}}}).call(this,t("543d").default)},c039:function(e,n,t){},fa09:function(e,n,t){"use strict";var o=t("c039");t.n(o).a}},[["0c34","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'meta/takePhotoPicture/index.js'});require("meta/takePhotoPicture/index.js");