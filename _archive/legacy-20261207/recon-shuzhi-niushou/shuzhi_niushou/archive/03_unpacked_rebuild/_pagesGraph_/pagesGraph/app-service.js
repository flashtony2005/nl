var __wxAppData=__wxAppData||{};var __wxAppCode__=__wxAppCode__||{};var global=global||{};var __WXML_GLOBAL__=__WXML_GLOBAL__||{entrys:{},defines:{},modules:{},ops:[],wxs_nf_init:undefined,total_ops:0};var Component=Component||function(){};var definePlugin=definePlugin||function(){};var requirePlugin=requirePlugin||function(){};var Behavior=Behavior||function(){};var __vd_version_info__=__vd_version_info__||{};var __GWX_GLOBAL__=__GWX_GLOBAL__||{};if(this&&this.__g===undefined)Object.defineProperty(this,"__g",{configurable:false,enumerable:false,writable:false,value:function(){function D(e,t){if(typeof t!="undefined")e.children.push(t)}function S(e){if(typeof e!="undefined")return{tag:"virtual",wxKey:e,children:[]};return{tag:"virtual",children:[]}}function v(e){return{tag:"wx-"+e,attr:{},children:[],n:[],raw:{},generics:{}}}function e(e,t){t&&e.properities.push(t)}function t(e,t,r){return typeof e[r]!="undefined"?e[r]:t[r]}function u(e){console.warn("WXMLRT_"+g+":"+e)}function r(e,t){u(t+":-1:-1:-1: Template `"+e+"` is being called recursively, will be stop.")}var s=console.warn;var n=console.log;function o(){function e(){}e.prototype={hn:function(e,t){if(typeof e=="object"){var r=0;var n=false,o=false;for(var a in e){n=n|a==="__value__";o=o|a==="__wxspec__";r++;if(r>2)break}return r==2&&n&&o&&(t||e.__wxspec__!=="m"||this.hn(e.__value__)==="h")?"h":"n"}return"n"},nh:function(e,t){return{__value__:e,__wxspec__:t?t:true}},rv:function(e){return this.hn(e,true)==="n"?e:this.rv(e.__value__)},hm:function(e){if(typeof e=="object"){var t=0;var r=false,n=false;for(var o in e){r=r|o==="__value__";n=n|o==="__wxspec__";t++;if(t>2)break}return t==2&&r&&n&&(e.__wxspec__==="m"||this.hm(e.__value__))}return false}};return new e}var A=o();function T(e){var t=e.split("\n "+" "+" "+" ");for(var r=0;r<t.length;++r){if(0==r)continue;if(")"===t[r][t[r].length-1])t[r]=t[r].replace(/\s\(.*\)$/,"");else t[r]="at anonymous function"}return t.join("\n "+" "+" "+" ")}function a(M){function m(e,t,r,n,o){var a=false;var i=e[0][1];var p,u,l,f,v,c;switch(i){case"?:":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?x(e[2],t,r,n,o,a):x(e[3],t,r,n,o,a);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"&&":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?x(e[2],t,r,n,o,a):A.rv(p);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"||":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)==="h";f=A.rv(p)?A.rv(p):x(e[2],t,r,n,o,a);f=l&&A.hn(f)==="n"?A.nh(f,"c"):f;return f;break;case"+":case"*":case"/":case"%":case"|":case"^":case"&":case"===":case"==":case"!=":case"!==":case">=":case"<=":case">":case"<":case"<<":case">>":p=x(e[1],t,r,n,o,a);u=x(e[2],t,r,n,o,a);l=M&&(A.hn(p)==="h"||A.hn(u)==="h");switch(i){case"+":f=A.rv(p)+A.rv(u);break;case"*":f=A.rv(p)*A.rv(u);break;case"/":f=A.rv(p)/A.rv(u);break;case"%":f=A.rv(p)%A.rv(u);break;case"|":f=A.rv(p)|A.rv(u);break;case"^":f=A.rv(p)^A.rv(u);break;case"&":f=A.rv(p)&A.rv(u);break;case"===":f=A.rv(p)===A.rv(u);break;case"==":f=A.rv(p)==A.rv(u);break;case"!=":f=A.rv(p)!=A.rv(u);break;case"!==":f=A.rv(p)!==A.rv(u);break;case">=":f=A.rv(p)>=A.rv(u);break;case"<=":f=A.rv(p)<=A.rv(u);break;case">":f=A.rv(p)>A.rv(u);break;case"<":f=A.rv(p)<A.rv(u);break;case"<<":f=A.rv(p)<<A.rv(u);break;case">>":f=A.rv(p)>>A.rv(u);break;default:break}return l?A.nh(f,"c"):f;break;case"-":p=e.length===3?x(e[1],t,r,n,o,a):0;u=e.length===3?x(e[2],t,r,n,o,a):x(e[1],t,r,n,o,a);l=M&&(A.hn(p)==="h"||A.hn(u)==="h");f=l?A.rv(p)-A.rv(u):p-u;return l?A.nh(f,"c"):f;break;case"!":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)=="h";f=!A.rv(p);return l?A.nh(f,"c"):f;case"~":p=x(e[1],t,r,n,o,a);l=M&&A.hn(p)=="h";f=~A.rv(p);return l?A.nh(f,"c"):f;default:s("unrecognized op"+i)}}function x(e,t,r,n,o,a){var i=e[0];var p=false;if(typeof a!=="undefined")o.ap=a;if(typeof i==="object"){var u=i[0];var l,f,v,c,s,y,b,d,h,_,g;switch(u){case 2:return m(e,t,r,n,o);break;case 4:return x(e[1],t,r,n,o,p);break;case 5:switch(e.length){case 2:l=x(e[1],t,r,n,o,p);return M?[l]:[A.rv(l)];return[l];break;case 1:return[];break;default:l=x(e[1],t,r,n,o,p);v=x(e[2],t,r,n,o,p);l.push(M?v:A.rv(v));return l;break}break;case 6:l=x(e[1],t,r,n,o);var w=o.ap;h=A.hn(l)==="h";f=h?A.rv(l):l;o.is_affected|=h;if(M){if(f===null||typeof f==="undefined"){return h?A.nh(undefined,"e"):undefined}v=x(e[2],t,r,n,o,p);_=A.hn(v)==="h";c=_?A.rv(v):v;o.ap=w;o.is_affected|=_;if(c===null||typeof c==="undefined"||c==="__proto__"||c==="prototype"||c==="caller"){return h||_?A.nh(undefined,"e"):undefined}y=f[c];if(typeof y==="function"&&!w)y=undefined;g=A.hn(y)==="h";o.is_affected|=g;return h||_?g?y:A.nh(y,"e"):y}else{if(f===null||typeof f==="undefined"){return undefined}v=x(e[2],t,r,n,o,p);_=A.hn(v)==="h";c=_?A.rv(v):v;o.ap=w;o.is_affected|=_;if(c===null||typeof c==="undefined"||c==="__proto__"||c==="prototype"||c==="caller"){return undefined}y=f[c];if(typeof y==="function"&&!w)y=undefined;g=A.hn(y)==="h";o.is_affected|=g;return g?A.rv(y):y}case 7:switch(e[1][0]){case 11:o.is_affected|=A.hn(n)==="h";return n;case 3:b=A.rv(r);d=A.rv(t);v=e[1][1];if(n&&n.f&&n.f.hasOwnProperty(v)){l=n.f;o.ap=true}else{l=b&&b.hasOwnProperty(v)?r:d&&d.hasOwnProperty(v)?t:undefined}if(M){if(l){h=A.hn(l)==="h";f=h?A.rv(l):l;y=f[v];g=A.hn(y)==="h";o.is_affected|=h||g;y=h&&!g?A.nh(y,"e"):y;return y}}else{if(l){h=A.hn(l)==="h";f=h?A.rv(l):l;y=f[v];g=A.hn(y)==="h";o.is_affected|=h||g;return A.rv(y)}}return undefined}break;case 8:l={};l[e[1]]=x(e[2],t,r,n,o,p);return l;break;case 9:l=x(e[1],t,r,n,o,p);v=x(e[2],t,r,n,o,p);function O(e,t,r){var n,o;h=A.hn(e)==="h";_=A.hn(t)==="h";f=A.rv(e);c=A.rv(t);for(var a in c){if(r||!f.hasOwnProperty(a)){f[a]=M?_?A.nh(c[a],"e"):c[a]:A.rv(c[a])}}return e}var s=l;var j=true;if(typeof e[1][0]==="object"&&e[1][0][0]===10){l=v;v=s;j=false}if(typeof e[1][0]==="object"&&e[1][0][0]===10){var P={};return O(O(P,l,j),v,j)}else return O(l,v,j);break;case 10:l=x(e[1],t,r,n,o,p);l=M?l:A.rv(l);return l;break;case 12:var P;l=x(e[1],t,r,n,o);if(!o.ap){return M&&A.hn(l)==="h"?A.nh(P,"f"):P}var w=o.ap;v=x(e[2],t,r,n,o,p);o.ap=w;h=A.hn(l)==="h";_=N(v);f=A.rv(l);c=A.rv(v);snap_bb=K(c,"nv_");try{P=typeof f==="function"?K(f.apply(null,snap_bb)):undefined}catch(t){t.message=t.message.replace(/nv_/g,"");t.stack=t.stack.substring(0,t.stack.indexOf("\n",t.stack.lastIndexOf("at nv_")));t.stack=t.stack.replace(/\snv_/g," ");t.stack=T(t.stack);if(n.debugInfo){t.stack+="\n "+" "+" "+" at "+n.debugInfo[0]+":"+n.debugInfo[1]+":"+n.debugInfo[2];console.error(t)}P=undefined}return M&&(_||h)?A.nh(P,"f"):P}}else{if(i===3||i===1)return e[1];else if(i===11){var l="";for(var D=1;D<e.length;D++){var S=A.rv(x(e[D],t,r,n,o,p));l+=typeof S==="undefined"?"":S}return l}}}function e(e,t,r,n,o,a){if(e[0]=="11182016"){n.debugInfo=e[2];return x(e[1],t,r,n,o,a)}else{n.debugInfo=null;return x(e,t,r,n,o,a)}}return e}var f=a(true);var c=a(false);function i(e,t,r,n,o,a,i,p){{var u={is_affected:false};var l=f(t,r,n,o,u);if(JSON.stringify(l)!=JSON.stringify(a)||u.is_affected!=p){console.warn("A. "+e+" get result "+JSON.stringify(l)+", "+u.is_affected+", but "+JSON.stringify(a)+", "+p+" is expected")}}{var u={is_affected:false};var l=c(t,r,n,o,u);if(JSON.stringify(l)!=JSON.stringify(i)||u.is_affected!=p){console.warn("B. "+e+" get result "+JSON.stringify(l)+", "+u.is_affected+", but "+JSON.stringify(i)+", "+p+" is expected")}}}function y(e,t,r,n,o,a,i,p,u){var l=A.hn(e)==="n";var f=A.rv(n);var v=f.hasOwnProperty(i);var c=f.hasOwnProperty(p);var s=f[i];var y=f[p];var b=Object.prototype.toString.call(A.rv(e));var d=b[8];if(d==="N"&&b[10]==="l")d="X";var h;if(l){if(d==="A"){var _;for(var g=0;g<e.length;g++){f[i]=e[g];f[p]=l?g:A.nh(g,"h");_=A.rv(e[g]);var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o)}}else if(d==="O"){var g=0;var _;for(var O in e){f[i]=e[O];f[p]=l?O:A.nh(O,"h");_=A.rv(e[O]);var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o);g++}}else if(d==="S"){for(var g=0;g<e.length;g++){f[i]=e[g];f[p]=l?g:A.nh(g,"h");h=S(e[g]+g);D(a,h);t(r,f,h,o)}}else if(d==="N"){for(var g=0;g<e;g++){f[i]=g;f[p]=l?g:A.nh(g,"h");h=S(g);D(a,h);t(r,f,h,o)}}else{}}else{var j=A.rv(e);var _,P;if(d==="A"){for(var g=0;g<j.length;g++){P=j[g];P=A.hn(P)==="n"?A.nh(P,"h"):P;_=A.rv(P);f[i]=P;f[p]=l?g:A.nh(g,"h");var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o)}}else if(d==="O"){var g=0;for(var O in j){P=j[O];P=A.hn(P)==="n"?A.nh(P,"h"):P;_=A.rv(P);f[i]=P;f[p]=l?O:A.nh(O,"h");var w=u&&_?u==="*this"?_:A.rv(_[u]):undefined;h=S(w);D(a,h);t(r,f,h,o);g++}}else if(d==="S"){for(var g=0;g<j.length;g++){P=A.nh(j[g],"h");f[i]=P;f[p]=l?g:A.nh(g,"h");h=S(e[g]+g);D(a,h);t(r,f,h,o)}}else if(d==="N"){for(var g=0;g<j;g++){P=A.nh(g,"h");f[i]=P;f[p]=l?g:A.nh(g,"h");h=S(g);D(a,h);t(r,f,h,o)}}else{}}if(v){f[i]=s}else{delete f[i]}if(c){f[p]=y}else{delete f[p]}}function N(e){if(A.hn(e)=="h")return true;if(typeof e!=="object")return false;for(var t in e){if(e.hasOwnProperty(t)){if(N(e[t]))return true}}return false}function b(e,t,r,n,o){var a=false;var i=K(n,"",2);if(o.ap&&i&&i.constructor===Function){t="$wxs:"+t;e.attr["$gdc"]=K}if(o.is_affected||N(n)){e.n.push(t);e.raw[t]=n}e.attr[t]=i}function d(e,t,r,n,o,a){a.opindex=r;var i={},p;var u=c(z[r],n,o,a,i);b(e,t,r,u,i)}function h(e,t,r,n,o,a,i){i.opindex=n;var p={},u;var l=c(e[n],o,a,i,p);b(t,r,n,l,p)}function p(e,t,r,n){n.opindex=e;var o={};var a=c(z[e],t,r,n,o);return a&&a.constructor===Function?undefined:a}function l(e,t,r,n,o){o.opindex=t;var a={};var i=c(e[t],r,n,o,a);return i&&i.constructor===Function?undefined:i}function _(e,t,r,n,o){var o=o||{};n.opindex=e;return f(z[e],t,r,n,o)}function w(e,t,r,n,o,a){var a=a||{};o.opindex=t;return f(e[t],r,n,o,a)}function O(e,t,r,n,o,a,i,p,u){var l={};var f=_(e,r,n,o);y(f,t,r,n,o,a,i,p,u)}function j(e,t,r,n,o,a,i,p,u,l){var f={};var v=w(e,t,n,o,a);y(v,r,n,o,a,i,p,u,l)}function P(e,t,r,n,o,a){var i=v(e);var p=0;for(var u=0;u<t.length;u+=2){if(p+t[u+1]<0){i.attr[t[u]]=true}else{d(i,t[u],p+t[u+1],n,o,a);if(p===0)p=t[u+1]}}for(var u=0;u<r.length;u+=2){if(p+r[u+1]<0){i.generics[r[u]]=""}else{var l=c(z[p+r[u+1]],n,o,a);if(l!="")l="wx-"+l;i.generics[r[u]]=l;if(p===0)p=r[u+1]}}return i}function M(e,t,r,n,o,a,i){var p=v(t);var u=0;for(var l=0;l<r.length;l+=2){if(u+r[l+1]<0){p.attr[r[l]]=true}else{h(e,p,r[l],u+r[l+1],o,a,i);if(u===0)u=r[l+1]}}for(var l=0;l<n.length;l+=2){if(u+n[l+1]<0){p.generics[n[l]]=""}else{var f=c(e[u+n[l+1]],o,a,i);if(f!="")f="wx-"+f;p.generics[n[l]]=f;if(u===0)u=n[l+1]}}return p}var m=function(){if(typeof __WXML_GLOBAL__==="undefined"||undefined===__WXML_GLOBAL__.wxs_nf_init){x();C();k();U();I();L();E();R();F()}if(typeof __WXML_GLOBAL__!=="undefined")__WXML_GLOBAL__.wxs_nf_init=true};var x=function(){Object.defineProperty(Object.prototype,"nv_constructor",{writable:true,value:"Object"});Object.defineProperty(Object.prototype,"nv_toString",{writable:true,value:function(){return"[object Object]"}})};var C=function(){Object.defineProperty(Function.prototype,"nv_constructor",{writable:true,value:"Function"});Object.defineProperty(Function.prototype,"nv_length",{get:function(){return this.length},set:function(){}});Object.defineProperty(Function.prototype,"nv_toString",{writable:true,value:function(){return"[function Function]"}})};var k=function(){Object.defineProperty(Array.prototype,"nv_toString",{writable:true,value:function(){return this.nv_join()}});Object.defineProperty(Array.prototype,"nv_join",{writable:true,value:function(e){e=undefined==e?",":e;var t="";for(var r=0;r<this.length;++r){if(0!=r)t+=e;if(null==this[r]||undefined==this[r])t+="";else if(typeof this[r]=="function")t+=this[r].nv_toString();else if(typeof this[r]=="object"&&this[r].nv_constructor==="Array")t+=this[r].nv_join();else t+=this[r].toString()}return t}});Object.defineProperty(Array.prototype,"nv_constructor",{writable:true,value:"Array"});Object.defineProperty(Array.prototype,"nv_concat",{writable:true,value:Array.prototype.concat});Object.defineProperty(Array.prototype,"nv_pop",{writable:true,value:Array.prototype.pop});Object.defineProperty(Array.prototype,"nv_push",{writable:true,value:Array.prototype.push});Object.defineProperty(Array.prototype,"nv_reverse",{writable:true,value:Array.prototype.reverse});Object.defineProperty(Array.prototype,"nv_shift",{writable:true,value:Array.prototype.shift});Object.defineProperty(Array.prototype,"nv_slice",{writable:true,value:Array.prototype.slice});Object.defineProperty(Array.prototype,"nv_sort",{writable:true,value:Array.prototype.sort});Object.defineProperty(Array.prototype,"nv_splice",{writable:true,value:Array.prototype.splice});Object.defineProperty(Array.prototype,"nv_unshift",{writable:true,value:Array.prototype.unshift});Object.defineProperty(Array.prototype,"nv_indexOf",{writable:true,value:Array.prototype.indexOf});Object.defineProperty(Array.prototype,"nv_lastIndexOf",{writable:true,value:Array.prototype.lastIndexOf});Object.defineProperty(Array.prototype,"nv_every",{writable:true,value:Array.prototype.every});Object.defineProperty(Array.prototype,"nv_some",{writable:true,value:Array.prototype.some});Object.defineProperty(Array.prototype,"nv_forEach",{writable:true,value:Array.prototype.forEach});Object.defineProperty(Array.prototype,"nv_map",{writable:true,value:Array.prototype.map});Object.defineProperty(Array.prototype,"nv_filter",{writable:true,value:Array.prototype.filter});Object.defineProperty(Array.prototype,"nv_reduce",{writable:true,value:Array.prototype.reduce});Object.defineProperty(Array.prototype,"nv_reduceRight",{writable:true,value:Array.prototype.reduceRight});Object.defineProperty(Array.prototype,"nv_length",{get:function(){return this.length},set:function(e){this.length=e}})};var U=function(){Object.defineProperty(String.prototype,"nv_constructor",{writable:true,value:"String"});Object.defineProperty(String.prototype,"nv_toString",{writable:true,value:String.prototype.toString});Object.defineProperty(String.prototype,"nv_valueOf",{writable:true,value:String.prototype.valueOf});Object.defineProperty(String.prototype,"nv_charAt",{writable:true,value:String.prototype.charAt});Object.defineProperty(String.prototype,"nv_charCodeAt",{writable:true,value:String.prototype.charCodeAt});Object.defineProperty(String.prototype,"nv_concat",{writable:true,value:String.prototype.concat});Object.defineProperty(String.prototype,"nv_indexOf",{writable:true,value:String.prototype.indexOf});Object.defineProperty(String.prototype,"nv_lastIndexOf",{writable:true,value:String.prototype.lastIndexOf});Object.defineProperty(String.prototype,"nv_localeCompare",{writable:true,value:String.prototype.localeCompare});Object.defineProperty(String.prototype,"nv_match",{writable:true,value:String.prototype.match});Object.defineProperty(String.prototype,"nv_replace",{writable:true,value:String.prototype.replace});Object.defineProperty(String.prototype,"nv_search",{writable:true,value:String.prototype.search});Object.defineProperty(String.prototype,"nv_slice",{writable:true,value:String.prototype.slice});Object.defineProperty(String.prototype,"nv_split",{writable:true,value:String.prototype.split});Object.defineProperty(String.prototype,"nv_substring",{writable:true,value:String.prototype.substring});Object.defineProperty(String.prototype,"nv_toLowerCase",{writable:true,value:String.prototype.toLowerCase});Object.defineProperty(String.prototype,"nv_toLocaleLowerCase",{writable:true,value:String.prototype.toLocaleLowerCase});Object.defineProperty(String.prototype,"nv_toUpperCase",{writable:true,value:String.prototype.toUpperCase});Object.defineProperty(String.prototype,"nv_toLocaleUpperCase",{writable:true,value:String.prototype.toLocaleUpperCase});Object.defineProperty(String.prototype,"nv_trim",{writable:true,value:String.prototype.trim});Object.defineProperty(String.prototype,"nv_length",{get:function(){return this.length},set:function(e){this.length=e}})};var I=function(){Object.defineProperty(Boolean.prototype,"nv_constructor",{writable:true,value:"Boolean"});Object.defineProperty(Boolean.prototype,"nv_toString",{writable:true,value:Boolean.prototype.toString});Object.defineProperty(Boolean.prototype,"nv_valueOf",{writable:true,value:Boolean.prototype.valueOf})};var L=function(){Object.defineProperty(Number,"nv_MAX_VALUE",{writable:false,value:Number.MAX_VALUE});Object.defineProperty(Number,"nv_MIN_VALUE",{writable:false,value:Number.MIN_VALUE});Object.defineProperty(Number,"nv_NEGATIVE_INFINITY",{writable:false,value:Number.NEGATIVE_INFINITY});Object.defineProperty(Number,"nv_POSITIVE_INFINITY",{writable:false,value:Number.POSITIVE_INFINITY});Object.defineProperty(Number.prototype,"nv_constructor",{writable:true,value:"Number"});Object.defineProperty(Number.prototype,"nv_toString",{writable:true,value:Number.prototype.toString});Object.defineProperty(Number.prototype,"nv_toLocaleString",{writable:true,value:Number.prototype.toLocaleString});Object.defineProperty(Number.prototype,"nv_valueOf",{writable:true,value:Number.prototype.valueOf});Object.defineProperty(Number.prototype,"nv_toFixed",{writable:true,value:Number.prototype.toFixed});Object.defineProperty(Number.prototype,"nv_toExponential",{writable:true,value:Number.prototype.toExponential});Object.defineProperty(Number.prototype,"nv_toPrecision",{writable:true,value:Number.prototype.toPrecision})};var E=function(){Object.defineProperty(Math,"nv_E",{writable:false,value:Math.E});Object.defineProperty(Math,"nv_LN10",{writable:false,value:Math.LN10});Object.defineProperty(Math,"nv_LN2",{writable:false,value:Math.LN2});Object.defineProperty(Math,"nv_LOG2E",{writable:false,value:Math.LOG2E});Object.defineProperty(Math,"nv_LOG10E",{writable:false,value:Math.LOG10E});Object.defineProperty(Math,"nv_PI",{writable:false,value:Math.PI});Object.defineProperty(Math,"nv_SQRT1_2",{writable:false,value:Math.SQRT1_2});Object.defineProperty(Math,"nv_SQRT2",{writable:false,value:Math.SQRT2});Object.defineProperty(Math,"nv_abs",{writable:false,value:Math.abs});Object.defineProperty(Math,"nv_acos",{writable:false,value:Math.acos});Object.defineProperty(Math,"nv_asin",{writable:false,value:Math.asin});Object.defineProperty(Math,"nv_atan",{writable:false,value:Math.atan});Object.defineProperty(Math,"nv_atan2",{writable:false,value:Math.atan2});Object.defineProperty(Math,"nv_ceil",{writable:false,value:Math.ceil});Object.defineProperty(Math,"nv_cos",{writable:false,value:Math.cos});Object.defineProperty(Math,"nv_exp",{writable:false,value:Math.exp});Object.defineProperty(Math,"nv_floor",{writable:false,value:Math.floor});Object.defineProperty(Math,"nv_log",{writable:false,value:Math.log});Object.defineProperty(Math,"nv_max",{writable:false,value:Math.max});Object.defineProperty(Math,"nv_min",{writable:false,value:Math.min});Object.defineProperty(Math,"nv_pow",{writable:false,value:Math.pow});Object.defineProperty(Math,"nv_random",{writable:false,value:Math.random});Object.defineProperty(Math,"nv_round",{writable:false,value:Math.round});Object.defineProperty(Math,"nv_sin",{writable:false,value:Math.sin});Object.defineProperty(Math,"nv_sqrt",{writable:false,value:Math.sqrt});Object.defineProperty(Math,"nv_tan",{writable:false,value:Math.tan})};var R=function(){Object.defineProperty(Date.prototype,"nv_constructor",{writable:true,value:"Date"});Object.defineProperty(Date,"nv_parse",{writable:true,value:Date.parse});Object.defineProperty(Date,"nv_UTC",{writable:true,value:Date.UTC});Object.defineProperty(Date,"nv_now",{writable:true,value:Date.now});Object.defineProperty(Date.prototype,"nv_toString",{writable:true,value:Date.prototype.toString});Object.defineProperty(Date.prototype,"nv_toDateString",{writable:true,value:Date.prototype.toDateString});Object.defineProperty(Date.prototype,"nv_toTimeString",{writable:true,value:Date.prototype.toTimeString});Object.defineProperty(Date.prototype,"nv_toLocaleString",{writable:true,value:Date.prototype.toLocaleString});Object.defineProperty(Date.prototype,"nv_toLocaleDateString",{writable:true,value:Date.prototype.toLocaleDateString});Object.defineProperty(Date.prototype,"nv_toLocaleTimeString",{writable:true,value:Date.prototype.toLocaleTimeString});Object.defineProperty(Date.prototype,"nv_valueOf",{writable:true,value:Date.prototype.valueOf});Object.defineProperty(Date.prototype,"nv_getTime",{writable:true,value:Date.prototype.getTime});Object.defineProperty(Date.prototype,"nv_getFullYear",{writable:true,value:Date.prototype.getFullYear});Object.defineProperty(Date.prototype,"nv_getUTCFullYear",{writable:true,value:Date.prototype.getUTCFullYear});Object.defineProperty(Date.prototype,"nv_getMonth",{writable:true,value:Date.prototype.getMonth});Object.defineProperty(Date.prototype,"nv_getUTCMonth",{writable:true,value:Date.prototype.getUTCMonth});Object.defineProperty(Date.prototype,"nv_getDate",{writable:true,value:Date.prototype.getDate});Object.defineProperty(Date.prototype,"nv_getUTCDate",{writable:true,value:Date.prototype.getUTCDate});Object.defineProperty(Date.prototype,"nv_getDay",{writable:true,value:Date.prototype.getDay});Object.defineProperty(Date.prototype,"nv_getUTCDay",{writable:true,value:Date.prototype.getUTCDay});Object.defineProperty(Date.prototype,"nv_getHours",{writable:true,value:Date.prototype.getHours});Object.defineProperty(Date.prototype,"nv_getUTCHours",{writable:true,value:Date.prototype.getUTCHours});Object.defineProperty(Date.prototype,"nv_getMinutes",{writable:true,value:Date.prototype.getMinutes});Object.defineProperty(Date.prototype,"nv_getUTCMinutes",{writable:true,value:Date.prototype.getUTCMinutes});Object.defineProperty(Date.prototype,"nv_getSeconds",{writable:true,value:Date.prototype.getSeconds});Object.defineProperty(Date.prototype,"nv_getUTCSeconds",{writable:true,value:Date.prototype.getUTCSeconds});Object.defineProperty(Date.prototype,"nv_getMilliseconds",{writable:true,value:Date.prototype.getMilliseconds});Object.defineProperty(Date.prototype,"nv_getUTCMilliseconds",{writable:true,value:Date.prototype.getUTCMilliseconds});Object.defineProperty(Date.prototype,"nv_getTimezoneOffset",{writable:true,value:Date.prototype.getTimezoneOffset});Object.defineProperty(Date.prototype,"nv_setTime",{writable:true,value:Date.prototype.setTime});Object.defineProperty(Date.prototype,"nv_setMilliseconds",{writable:true,value:Date.prototype.setMilliseconds});Object.defineProperty(Date.prototype,"nv_setUTCMilliseconds",{writable:true,value:Date.prototype.setUTCMilliseconds});Object.defineProperty(Date.prototype,"nv_setSeconds",{writable:true,value:Date.prototype.setSeconds});Object.defineProperty(Date.prototype,"nv_setUTCSeconds",{writable:true,value:Date.prototype.setUTCSeconds});Object.defineProperty(Date.prototype,"nv_setMinutes",{writable:true,value:Date.prototype.setMinutes});Object.defineProperty(Date.prototype,"nv_setUTCMinutes",{writable:true,value:Date.prototype.setUTCMinutes});Object.defineProperty(Date.prototype,"nv_setHours",{writable:true,value:Date.prototype.setHours});Object.defineProperty(Date.prototype,"nv_setUTCHours",{writable:true,value:Date.prototype.setUTCHours});Object.defineProperty(Date.prototype,"nv_setDate",{writable:true,value:Date.prototype.setDate});Object.defineProperty(Date.prototype,"nv_setUTCDate",{writable:true,value:Date.prototype.setUTCDate});Object.defineProperty(Date.prototype,"nv_setMonth",{writable:true,value:Date.prototype.setMonth});Object.defineProperty(Date.prototype,"nv_setUTCMonth",{writable:true,value:Date.prototype.setUTCMonth});Object.defineProperty(Date.prototype,"nv_setFullYear",{writable:true,value:Date.prototype.setFullYear});Object.defineProperty(Date.prototype,"nv_setUTCFullYear",{writable:true,value:Date.prototype.setUTCFullYear});Object.defineProperty(Date.prototype,"nv_toUTCString",{writable:true,value:Date.prototype.toUTCString});Object.defineProperty(Date.prototype,"nv_toISOString",{writable:true,value:Date.prototype.toISOString});Object.defineProperty(Date.prototype,"nv_toJSON",{writable:true,value:Date.prototype.toJSON})};var F=function(){Object.defineProperty(RegExp.prototype,"nv_constructor",{writable:true,value:"RegExp"});Object.defineProperty(RegExp.prototype,"nv_exec",{writable:true,value:RegExp.prototype.exec});Object.defineProperty(RegExp.prototype,"nv_test",{writable:true,value:RegExp.prototype.test});Object.defineProperty(RegExp.prototype,"nv_toString",{writable:true,value:RegExp.prototype.toString});Object.defineProperty(RegExp.prototype,"nv_source",{get:function(){return this.source},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_global",{get:function(){return this.global},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_ignoreCase",{get:function(){return this.ignoreCase},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_multiline",{get:function(){return this.multiline},set:function(){}});Object.defineProperty(RegExp.prototype,"nv_lastIndex",{get:function(){return this.lastIndex},set:function(e){this.lastIndex=e}})};m();var J=function(){var e=Array.prototype.slice.call(arguments);e.unshift(Date);return new(Function.prototype.bind.apply(Date,e))};var B=function(){var e=Array.prototype.slice.call(arguments);e.unshift(RegExp);return new(Function.prototype.bind.apply(RegExp,e))};var Y={};Y.nv_log=function(){var e="WXSRT:";for(var t=0;t<arguments.length;++t)e+=arguments[t]+" ";console.log(e)};var G=parseInt,X=parseFloat,H=isNaN,V=isFinite,$=decodeURI,W=decodeURIComponent,Q=encodeURI,q=encodeURIComponent;function K(e,t,r){e=A.rv(e);if(e===null||e===undefined)return e;if(typeof e==="string"||typeof e==="boolean"||typeof e==="number")return e;if(e.constructor===Object){var n={};for(var o in e)if(Object.prototype.hasOwnProperty.call(e,o))if(undefined===t)n[o.substring(3)]=K(e[o],t,r);else n[t+o]=K(e[o],t,r);return n}if(e.constructor===Array){var n=[];for(var a=0;a<e.length;a++)n.push(K(e[a],t,r));return n}if(e.constructor===Date){var n=new Date;n.setTime(e.getTime());return n}if(e.constructor===RegExp){var i="";if(e.global)i+="g";if(e.ignoreCase)i+="i";if(e.multiline)i+="m";return new RegExp(e.source,i)}if(r&&typeof e==="function"){if(r==1)return K(e(),undefined,2);if(r==2)return e}return null}var Z={};Z.nv_stringify=function(e){JSON.stringify(e);return JSON.stringify(K(e))};Z.nv_parse=function(e){if(e===undefined)return undefined;var t=JSON.parse(e);return K(t,"nv_")};function ee(e,t,r,n){e.extraAttr={t_action:t,t_rawid:r};if(typeof n!="undefined")e.extraAttr.t_cid=n}function te(){if(typeof __globalThis.__webview_engine_version__=="undefined")return 0;return __globalThis.__webview_engine_version__}function re(e,t,r,n,o,a){var i=ne(t,r,n);if(i)e.push(i);else{e.push("");u(n+":import:"+o+":"+a+": Path `"+t+"` not found from `"+n+"`.")}}function ne(e,t,r){if(e[0]!="/"){var n=r.split("/");n.pop();var o=e.split("/");for(var a=0;a<o.length;a++){if(o[a]=="..")n.pop();else if(!o[a]||o[a]==".")continue;else n.push(o[a])}e=n.join("/")}if(r[0]=="."&&e[0]=="/")e="."+e;if(t[e])return e;if(t[e+".wxml"])return e+".wxml"}function oe(e,t,r,n){if(!t)return;if(n[e][t])return n[e][t];for(var o=r[e].i.length-1;o>=0;o--){if(r[e].i[o]&&n[r[e].i[o]][t])return n[r[e].i[o]][t]}for(var o=r[e].ti.length-1;o>=0;o--){var a=ne(r[e].ti[o],r,e);if(a&&n[a][t])return n[a][t]}var i=ae(r,e);for(var o=0;o<i.length;o++){if(i[o]&&n[i[o]][t])return n[i[o]][t]}for(var p=r[e].j.length-1;p>=0;p--)if(r[e].j[p]){for(var a=r[r[e].j[p]].ti.length-1;a>=0;a--){var u=ne(r[r[e].j[p]].ti[a],r,e);if(u&&n[u][t]){return n[u][t]}}}}function ae(e,t){if(!t)return[];if($gaic[t]){return $gaic[t]}var r=[],n=[],o=0,a=0,i={},p={};n.push(t);p[t]=true;a++;while(o<a){var u=n[o++];for(var l=0;l<e[u].ic.length;l++){var f=e[u].ic[l];var v=ne(f,e,u);if(v&&!p[v]){p[v]=true;n.push(v);a++}}for(var l=0;u!=t&&l<e[u].ti.length;l++){var c=e[u].ti[l];var s=ne(c,e,u);if(s&&!i[s]){i[s]=true;r.push(s)}}}$gaic[t]=r;return r}var ie={};function pe(e,t,r,n,o,a,i){var p=ne(e,t,r);t[r].j.push(p);if(p){if(ie[p]){u("-1:include:-1:-1: `"+e+"` is being included in a loop, will be stop.");return}ie[p]=true;try{t[p].f(n,o,a,i)}catch(n){}ie[p]=false}else{u(r+":include:-1:-1: Included path `"+e+"` not found from `"+r+"`.")}}function ue(e,t,r,n){u(t+":template:"+r+":"+n+": Template `"+e+"` not found.")}function le(e){var t=false;delete e.properities;delete e.n;if(e.children){do{t=false;var r=[];for(var n=0;n<e.children.length;n++){var o=e.children[n];if(o.tag=="virtual"){t=true;for(var a=0;o.children&&a<o.children.length;a++){r.push(o.children[a])}}else{r.push(o)}}e.children=r}while(t);for(var n=0;n<e.children.length;n++){le(e.children[n])}}return e}function fe(e){if(e.tag=="wx-wx-scope"){e.tag="virtual";e.wxCkey="11";e["wxScopeData"]=e.attr["wx:scope-data"];delete e.n;delete e.raw;delete e.generics;delete e.attr}for(var t=0;e.children&&t<e.children.length;t++){fe(e.children[t])}return e}return{a:D,b:S,c:v,d:e,e:t,f:u,g:r,h:s,i:n,j:o,k:A,l:T,m:a,n:f,o:c,p:i,q:y,r:N,s:b,t:d,u:h,v:p,w:l,x:_,y:w,z:O,A:j,B:P,C:M,D:J,E:B,F:Y,G:G,H:X,I:H,J:V,K:$,L:W,M:Q,N:q,O:K,P:Z,Q:ee,R:te,S:re,T:ne,U:oe,V:ae,W:ie,X:pe,Y:ue,Z:le,aa:fe}}()});Object.freeze(__g);g="";	__wxAppCode__['pagesGraph/index.json'] = {"navigationBarTitleText":"知识图谱","usingComponents":{"nav-bar":"/components/Navbar","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/relation.json'] = {"navigationBarTitleText":"关系图谱","usingComponents":{"nav-bar":"/components/Navbar","word-cloud":"/components/WordCloud","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/theme.json'] = {"navigationBarTitleText":"主题图谱","usingComponents":{"nav-bar":"/components/Navbar","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/theme/detail.json'] = {"navigationBarTitleText":"主题图谱详情","usingComponents":{"nav-bar":"/components/Navbar","inset-circle":"/components/InsetCircle","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/theme/index.json'] = {"navigationBarTitleText":"主题图谱","usingComponents":{"nav-bar":"/components/Navbar","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/yingXing.json'] = {"navigationBarTitleText":"工艺质料   ","usingComponents":{"nav-bar":"/components/Navbar","inset-circle":"/components/InsetCircle","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
		__wxAppCode__['pagesGraph/yxDetail.json'] = {"navigationBarTitleText":"工艺质料   ","usingComponents":{"u-parse":"/node-modules/uview-ui/components/u-parse/u-parse","nav-bar":"/components/Navbar","banner-swiper":"/components/BannerSwiper","border-box":"/components/BorderBox","operate-btn":"/components/OperateBtn","introduce-head":"/components/IntroduceHead","voice":"/components/Voice","ar-start":"/wxcomponents/ArImageRecognition2/arconent/index","ar-start-four":"/wxcomponents/ArImageRecognition2/arconentFour/index","ar-start-three":"/wxcomponents/ArImageRecognition2/arconentThree/index","ar-start-two":"/wxcomponents/ArImageRecognition2/arconentTwo/index","official":"/components/Official","scan":"/wxcomponents/scan/index","scan-frame":"/wxcomponents/scanFrame/index","wxml-to-canvas":"/wxcomponents/wxml-to-canvas/index","xr-ar-2dmarker":"/wxcomponents/xr-ar-2dmarker/index","xr-bfx":"/wxcomponents/rili/index","xr-fu":"/wxcomponents/fu/index","xr-leaf":"/wxcomponents/leaf/index","xr-plane":"/wxcomponents/leafplane/index"}};
	;var __WXML_DEP__=__WXML_DEP__||{};;var __LAZY_CODE_LOADING_CHUNK_MAP__=__LAZY_CODE_LOADING_CHUNK_MAP__||{};[['pagesGraph/chunk_0',['pagesGraph/index',]],['pagesGraph/chunk_1',['pagesGraph/relation',]],['pagesGraph/chunk_2',['pagesGraph/theme',]],['pagesGraph/chunk_3',['pagesGraph/theme/detail',]],['pagesGraph/chunk_4',['pagesGraph/theme/index',]],['pagesGraph/chunk_5',['pagesGraph/yingXing',]],['pagesGraph/chunk_6',['pagesGraph/yxDetail',]],].forEach(function(a){(a[1]||[]).forEach(function(b){__LAZY_CODE_LOADING_CHUNK_MAP__[b]=__LAZY_CODE_LOADING_CHUNK_MAP__[b]||a[0]||''});});/*v0.5vv_20211229_syb_scopedata*/global.__wcc_version__='v0.5vv_20211229_syb_scopedata';global.__wcc_version_info__={"customComponents":true,"fixZeroRpx":true,"propValueDeepCopy":false};
var $gwxc
var $gaic={}
$gwx6=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6 || [];
__WXML_GLOBAL__.ops_set.$gwx6=z;
__WXML_GLOBAL__.ops_init.$gwx6=true;
var nv_require=function(){var nnm={};var nom={};return function(n){if(n[0]==='p'&&n[1]==='_'&&f_[n.slice(2)])return f_[n.slice(2)];return function(){if(!nnm[n]) return undefined;try{if(!nom[n])nom[n]=nnm[n]();return nom[n];}catch(e){e.message=e.message.replace(/nv_/g,'');var tmp = e.stack.substring(0,e.stack.lastIndexOf(n));e.stack = tmp.substring(0,tmp.lastIndexOf('\n'));e.stack = e.stack.replace(/\snv_/g,' ');e.stack = $gstack(e.stack);e.stack += '\n    at ' + n.substring(2);console.error(e);}
}}}()
var x=[];if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||true)$gwx6();;__wxRoute = undefined;__wxRouteBegin = undefined;__wxAppCurrentFile__=undefined;define("pagesGraph/common/vendor.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/common/vendor"],{"4aa8":function(t,e,i){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var p=i("ed08");e.default={jd:[{title:"牛首山",position:["207rpx","260rpx"],img:(0,p.loadImg)("theme/jd/11.JPG"),text:"  牛首山位于南京市南郊风景区江宁区境内，因山顶突出的双峰相对峙恰似牛头双角而得名，民间又称为牛头山。东晋宰相王导曾劝谏初创政权的晋元帝司马睿打消在皇宫外兴建象征皇权的双阙的念头，请晋元帝乘舆出宣阳门，南眺牛首，两峰对峙，十分壮观，趁机劝喻元帝：“此天阙也，岂烦改作！”，故得名“天阙山”。\n  牛首山文化旅游区规划总面积31.93平方公里，以“补天阙、修圣道、藏地宫、现双塔、兴佛寺、弘文化”为核心设计理念，全面保护牛首山历史文化遗存，修复牛首山自然生态景观，2012年9月16日，牛首山项目正式开工建设。2015年10月27日，释迦牟尼佛顶骨舍利正式供奉至牛首山佛顶宫内，牛首山文化旅游区正式开园。现有佛顶寺、佛顶塔、佛顶宫、岳飞抗金故垒、摩崖石刻、弘觉寺塔、郑和文化园等景点。",transform:"scale(1.2)"},{title:"佛顶宫",position:["126rpx","-39rpx"],img:(0,p.loadImg)("theme/jd/2.JPG"),text:"  牛首山最核心的建筑——佛顶宫。佛顶宫属于深坑建筑，是佛顶骨舍利长期供奉之所，总体高度89.3米，单体建筑面积约13.6万平米，相当于19个足球场的面积，占地面积59200平米。其外部空间分为大穹顶、小穹顶和佛顶摩崖三大部分；内部空间共九层，地上三层、地下六层，由禅境大观、舍利大殿和舍利藏宫三大空间构成。整个佛顶宫不仅是珍藏佛祖顶骨舍利、接受信众瞻礼参拜的主要场所，还是将舍利文化、世界佛禅文化以各种艺术手法集中呈现的文化展陈场所。"},{title:"金陵小城",position:["90rpx","870rpx"],img:(0,p.loadImg)("theme/jd/7.JPG"),text:"  金陵小城的项目整体于2018年10月奠基，2019年开始施工，2020年完成一期样板段燕集里的建设。\n  整体项目规划面积为778亩地。金陵小城燕集里紧邻南京绕城高速牛首山出口。规划面积3.85平方公里，是南京市特色小城，江宁区的重大项目。可满足游客吃喝玩娱、观光旅游、休闲度假等综合需求。",transform:"scale(1.2)"},{title:"佛顶塔",position:["386rpx","100rpx"],img:(0,p.loadImg)("theme/jd/5.jpg"),text:"  佛顶塔，塔高88米，面积约4677平方米，采用唐代建筑风格。屋面形式为九层四角攒尖顶筒瓦屋面，其中筒瓦的直径达到240毫米，是国内最大的铜质筒瓦，塔的1层到7层主要是各种经藏的不同展示，塔的第8层安置了一口全铜铸的金刚钟，钟上刻有隆相法师书写的《金刚经》全文，第9层如来殿供奉了一尊毗卢遮那坐佛。登高远眺，可以俯瞰牛首山全景。"},{title:"佛顶寺",position:["85rpx","165rpx"],img:(0,p.loadImg)("theme/jd/4.JPG"),text:"  牛首山有寺院肇始于南朝初年。唐朝贞观时期，寺院规模宏大，名为佛窟寺，为禅宗之前“牛头禅”发祥地。北宋后易名宏觉寺。南宋毁于战乱，明代复兴。时至1856年，寺院毁于洪杨之乱，香火中断百年。\n  恭逢盛世，为继承传统文化，江宁区重建文化胜地。2012年开山，2015年全面竣工。征得文化界知名人士和佛教界高僧建议，以供奉于牛首山地宫的佛顶舍利命名，取名佛顶寺。\n  佛顶寺为牛首山主要建筑之一，占地面积六十八亩，建筑面积近四十亩，仿唐风格，传统中轴线格局。共有殿堂七座，外围有僧竂、斋堂等建筑。"},{title:"牛头禅文化园",position:["66rpx","574rpx"],img:(0,p.loadImg)("theme/jd/12.jpg"),text:"  牛头禅文化园在宏觉寺遗址上建造。宏觉寺是牛头宗的发源地，初建于南朝梁武帝天监二年(503年)，原名佛窟寺，又称弘觉寺，清代为避乾隆帝弘历名讳，改称宏觉寺。抗日战争时期，宏觉寺遭日军焚毁。\n  牛头禅文化园核心景点弘觉寺塔，塔高45米，七级八面，是南京地区现存最古老的一座仿木结构的砖塔。1956年在弘觉寺塔的地宫里出土的鎏金喇嘛塔是南京博物院的镇院之宝之一，塔高0.35米，须弥座高0.16米，塔底刻有“金陵牛首山弘觉禅寺永充供养”和“佛弟子御用监太监李福善奉施”题记。同时出土的还有玉瓶、金睡佛、青瓷罐等文物，现均收藏于南京博物院。而后，南京市文物保管委员会派人对砖塔塔壁上题记进行了调查，发现了七十余条明清两代游人题记。1957年弘觉寺塔被列为江苏省文物保护单位。"},{title:"弘觉寺塔",position:["240rpx","105rpx"],img:(0,p.loadImg)("theme/jd/6.jpg"),text:"  弘觉寺塔塔高45米，七级八面，每面正中有一壶门、小窗两扇，每层均挑出雕木飞据，造型典雅古朴，具有鲜明的江南风格，是南京地区现存最古老的一座仿木结构的砖塔。弘觉寺塔在建筑构造上和古代南京大报恩寺塔、苏州双塔和杭州雷峰塔很相似，都是外八角、内四方的楼阁式塔。\n  1997年按原有风貌修复，千年古塔得以重现雄姿。1982年被列为南京市文物保护单位，2002年被列为江苏省文物保护单位。\n  据《唐书》记载，唐代宗李豫感梦辟支佛，醒来之后就让太子李适修建了弘觉寺塔，因为始建于唐代，所以又称为唐塔。但目前我们看到的弘觉寺塔是经过后期修缮的一座明代风格的佛塔。"},{title:"佛顶前苑",position:["350rpx","-79rpx"],img:(0,p.loadImg)("theme/jd/3.JPG"),text:"  佛顶前苑是通向佛顶寺、佛顶宫的重要通道。景色秀丽幽谧，前方水体顺着山势形成跌水景观，与远处的山、寺、林共同构成一幅优美的山林水墨画卷，尽显牛首山“隐秀”的环境气质。\n  整个佛顶前苑占地面积约10万平方米（其中水域面积有16000平方米，园路铺装面积8000平方米），共设置15处观景节点，包括天阙揽胜文化景墙、集贤桥、停心湖、十牛图塑石假山、心铭墙、法融广场、心莲广场等。"},{title:"桃花溪",position:["364rpx","483rpx"],img:(0,p.loadImg)("theme/jd/14.JPG"),text:"  桃花溪是牛首山景区打造的一处新景观，一条小溪自吟龙湖蜿蜒而下，溪水潺潺，两侧种满了桃花，春季里花苞渐次盛开，一片花海令人陶醉。\n  桃花溪位于牛首山景区东南角，因该片区桃树种类众多、面积较大，与多道溪流瀑布相映成景而得名。桃花溪总占地面积约16万平方米，其中水域面积达3万平方米，栽植了30多个品种约2000余株桃树。桃花溪最佳观赏花期在3-5月份，待春来竞相开放，可谓百般红粉斗芳菲。"},{title:"郑和文化园",position:["296rpx","840rpx"],img:(0,p.loadImg)("theme/jd/16.JPG"),text:"  郑和文化园位于郑和湖畔，是明代著名航海家郑和的墓冢。从永乐3年到宣德8年，郑和7下西洋，历尽艰险，与沿岸各国进行文化交流，缔结邦交，促进友谊。死后被赐葬于此。据同治《上江两县》记载：牛首山有太监郑和墓，永乐年命下西洋，宣德初覆命，卒于古里，赐葬山麓。当地村民称之为“马回回墓”。"},{title:"明代摩崖石刻",position:["465rpx","244rpx"],img:(0,p.loadImg)("theme/jd/8.JPG"),text:"  明代摩崖石刻，位于牛首山东峰兜率岩北崖，距弘觉寺塔约一百米。崖壁上共开凿5个佛龛，北壁3个，东壁2个，共有133 尊雕像。\n  石刻整体呈“几”字形，三面岩石南北长11.5米，东西宽5.8-8米，中间围合成约77平方米的平地空间，正窟面对祖堂山主峰献花岩。石刻包括佛像、题刻。5座佛龛内每座佛龛所雕数目不等。在龛外左右两壁上刻有记载牛首山“敕赐弘觉禅寺”所属范围的文字。距该龛东西两侧约3米处各有一龛，东龛上下九层共75尊。西龛则雕凿在“几”字形的侧壁上，其内容、风格与东龛相同。龛外石壁右侧刻有“大明成化元年岁次乙酉五月五日口口真定成造弥勒佛一尊永远供养”的题记。\n  摩崖石刻于1992年被列入南京市级文物保护单位，2002年被列入江苏省文物保护单位。"},{title:"禅境大观",position:["342rpx","324rpx"],img:(0,p.loadImg)("theme/jd/1.JPG"),text:"  禅境大观，南北长112米，东西宽62米，内部净高约41.2米，涵盖了地上三层。整个空间面积超过6000平米，呈椭圆形，以黄、白、灰三色为基调，布置出人间山水，从而让人们在行走之际领略禅意。由佛陀出生、成道的禅境花园及中间的如莲剧场三个部分组成，展现了佛祖一生的行迹。\n  禅境大观的顶部是娑罗穹顶，图案来源于佛陀涅槃时的娑罗树杈。穹顶采用了全覆盖的透光膜和灯光，可以营造出清晨的第一缕晨曦、正午热烈的日光、傍晚的彩霞和入夜的月光。\n  在禅境大观正中央，释迦牟尼涅槃像静卧于镜湖之中。卧佛全长7.5米，采用不锈钢铸造，表皮仿以汉白玉材质。卧佛的造型借鉴于敦煌莫高窟158号窟中的卧佛塑像及其比例，面容庄严而慈祥，同时卧佛还能360度缓慢地旋转，象征佛陀的目光遍照无余。\n  剧场的南北两侧是两个禅境花园。南侧是象征佛陀出生的禅境花园，整体造型像一朵莲花，中间是一棵生生不息的无忧树。北侧是表现佛陀成道的禅境花园，中间是一棵永不凋零的菩提树，地上用黑白两色的砂石暗喻人世的混沌和佛光的纯洁。"},{title:"千佛殿",position:["244rpx","650rpx"],img:(0,p.loadImg)("theme/jd/13.JPG"),text:"  千佛殿以红色、黄色和暗金色为主，平面为椭圆形，整个空间呈穹窿状，总高度是28米。纵贯地下3、4、5层三层，这里供奉了1343尊佛菩萨，所以称为千佛殿 。\n  千佛殿依照金刚界曼荼罗第四供养会设计而成，再现了佛与菩萨相互供养的神圣场景。其中，大殿正中为象征大日如来的舍利大塔，大塔的东南西北四个方向为四方佛（东方阿閦佛、南方宝生佛、西方阿弥陀佛、北方不空成就佛），大殿墙壁上为慧门十六尊、八内外供养等菩萨。"},{title:"无忧广场",position:["118rpx","720rpx"],img:(0,p.loadImg)("theme/jd/15.jpg"),text:"  “无忧”二字取自于“无忧无虑”，又因佛祖是在无忧树下出生而得名，愿众生走过无忧广场，感悟佛法，消除烦恼,达到“无忧”的状态。\n  广场核心为无忧门，依据佛祖出生于无忧树下的形象而设计。门上方汉白玉雕刻的人物便是刚出生的悉达多太子。\n  无忧门后是一条密道——佛顶尊胜道,佛顶尊胜道全长240米，高18米，宽20米，间高度近40米，利用山中原有的矿道扩建而成。"},{title:"南唐二陵",position:["428rpx","748rpx"],img:(0,p.loadImg)("theme/jd/9.jpg"),text:"  南唐二陵位于牛首山南麓，为五代南唐先主李昪及其妻宋氏的“钦陵”和中主李璟及其妻钟氏的“顺陵”，1950年由南京博物院正式发掘，1988年被列入第三批全国重点文物保护单位。\n  钦陵规模较为宏大，陵墓上部有一圆形土墩，长约21.5米，宽10.5米，高5.3米。墓道长19米，墓室分前、中、后三个主室和十个侧室。前室和中室为砖筑，后室为石砌，均为仿木结构。墓门和墓室的壁面上砌凿有柱、枋和斗拱，其上有彩绘图案。后室的顶部绘有天象，铺地的青石板上雕凿山岳江河，象征地理。顺陵全长21.9米，宽10.1米，高5.4米，也分前、中、后三个主室和八个侧室，全部为砖结构，其建筑形制与钦陵大致相仿，但规模略小。\n  南唐二陵共出土遗物近600件，其中以刻字填金的玉质“哀册”最为珍贵，它记录了封建帝后的祭文，也是判定墓主身份的主要依据。南唐二陵的发现，为研究五代十国时期的帝王丧葬制度提供了重要的实物资料。",transform:"scale(1.2)"},{title:"牛首广场",position:["180rpx","444rpx"],img:(0,p.loadImg)("theme/jd/10.jpg"),text:"  牛首广场位于景区东入口，总占地面积约7万平方米，由东南大学的王建国院士设计。广场的设计理念来源于星空和宇宙，星空浩淼，象征佛光无限普照，把真正的觉悟和智慧传向世界。\n  广场上有七个大小不一的同心圆，夜晚配合着灯光，象征着夜空中的北斗七星，从广场指向山上的佛顶宫，引导人们渐渐从凡俗走向佛门。最引人注目的是风铃塔，塔高28米，塔身上“牛首胜景”四个字由我国著名的书法家言恭达先生书写。塔上共有400只风铃，风吹铃响，目击耳闻，让人自主其心，自净其意，从而获得幸福和自由。塔下为碧莲池，池中种植莲花。莲花“出淤泥而不染”为佛教重要元素，佛祖诞生时七步生莲，宝座也是莲花座。"}],rw:[{title:"郑和",position:["120rpx","-39rpx"],img:(0,p.loadImg)("theme/rw/13.jpg"),text:"  郑和本名马和、小名三保，出生于云南一个穆斯林家庭，洪武14年，年仅12岁的马三保被朱元璋派往云南的征讨大军掳掠到南京，成为燕王朱棣的侍童。郑和跟随朱棣“靖难”，战功卓著，被晋封为“内官监太监”，赐姓郑。从永乐3年到宣德8年，郑和7下西洋，历尽艰险，与沿岸各国进行文化交流，缔结邦交，促进友谊。\n  郑和文化园位于郑和湖畔，是明代著名航海家郑和的墓冢。郑和死后被赐葬于此。据同治《上江两县》记载：牛首山有太监郑和墓，永乐年命下西洋，宣德初复命，卒于古里，赐葬山麓。当地村民称之为“马回回墓”。在牛首山西门，经过三宝路可以到达郑和文化园。"},{title:"李瑞清",position:["220rpx","490rpx"],img:(0,p.loadImg)("theme/rw/7.JPG"),text:"  李瑞清是清末民初著名学者、教育家、书法家和字画鉴赏家。李瑞清原籍江西临川，光绪年间中进士，并授翰林院庶吉士（是中国明、清两朝时翰林院内的短期职位。由通过科举考试中进士的人当中选择有潜质者担任，为皇帝近臣，负责起草诏书，有为皇帝讲解经籍等责，是为明内阁辅臣的重要来源之一。），两年后任江宁提学兼两江师范学堂（原中央大学今南京大学前身）监督（校长）。在李瑞清的悉心主持下，两江师范学堂成为名副其实的江南第一学府。声誉卓著，学生成绩为江南各高校之冠。\n  李瑞清先生对书法艺术有独到见解，真、草、隶、篆诸字体皆精，还善画山水人物，尤擅长古画鉴赏，一时名声大作，甚至远扬海外。1920年初，日本书法界特邀请清道人书写碑帖展出，因之被日本朝野誉为“中国书法家五百年来第一人”。\n  先生一生育人不诲，门下桃李芬芳，著名学者秉忠、胡小石，国画大师张大千均出其门下。1920年8月初，李瑞清逝世，享年54岁。康有为曾致挽联，弟子胡小石、张大千等治丧，将他葬在牛首山东麓现址。因先生生前最喜欢梅花，胡小石曾在墓的周边种植了300多棵梅花，形成了一片雪梅岭。现在李瑞清墓的周边也遍植梅花，梅花象征坚韧不拔，自强不息的精神，契合先生提出的“嚼得菜根，做得大事”的办学理念。\n  1992年3月李瑞清被列为市级文物保护单位。2002年4月，值南京大学百年校庆之际，由该校和江宁区文化局共同对墓园进行修整，墓包为块石和混凝土砌筑，周长20米，墓底径2.1米、高1.3米。在墓包周围加砌回廊，墓前竖立《李瑞清生平记》花岗岩碑。南京大学领导、江宁区区政府和区文化局领导、南大校友及李瑞清后裔在此举行了揭碑仪式。"},{title:"乔达摩悉达多",position:["264rpx","660rpx"],img:(0,p.loadImg)("theme/rw/9.jpg"),text:"  乔达摩\xb7悉达多(SiddhatthaGotama，约生于公元前五世纪)，音译又译作悉达罗他、悉达、悉多、悉陀，意译则作一切义(事)成。为佛教创始者释迦牟尼(Sākyamuni)，尚未觉悟前身为释迦族太子时之名。在牛首山佛顶宫禅境大观正中央，有座释迦牟尼涅槃像静卧于镜湖之中。\n  相传释迦牟尼是古印度北部迦毗罗卫国（在今尼泊尔南部提罗拉科特附近）净饭王的太子，属刹帝利种姓。母亲摩耶夫人是邻国拘利族天臂国王之女。摩耶夫人在回父国途中，于蓝毗尼分娩后7天去世，太子因此由姨母摩诃波阇波提抚养成人。\n  关于释迦牟尼生卒年代，南传和北传的佛教有不同说法。据汉译《善见律毗婆沙》“出律记”，推断为公元前565年至公元前485年。南传佛教或认为是公元前623年至公元前544年，一说是公元前622至公元前543年。\n  释迦牟尼幼时受传统的婆罗门教育，29岁（一说是19岁）时有感于人世生、老、病、死各种苦恼，加上释迦族姓面临灭族的战争威胁，对当时的婆罗门教不满，舍弃王族生活，出家修道。开始在摩揭陀国王舍城附近跟随“数论”先驱阿罗逻迦罗摩和乌陀迦罗摩子学习禅定。后到尼连禅河附近树木中单独修苦行6年。认为苦行不是达到解脱的道路，转而到伽耶（菩提伽耶）毕波罗树下静坐思维四谛、十二因缘之理，最后达到觉悟。时年35（一说30）岁。先在波罗奈城鹿野苑向其侍从阿若憍陈如等5人说法，此后一直在印度北部、中部恒河流域进行传教，并组成传教的僧团，奠定原始佛教的基本教义。在王舍城先后受到摩揭陀国频婆娑罗王及其子阿阇世王的皈依，在舍卫城受到拘萨罗国波斯匿王的皈依。弟子很多，传有500人，其中著名者有10人，被称为十大弟子。80岁时于拘尸那迦城逝世。"},{title:"法融",position:["227rpx","260rpx"],img:(0,p.loadImg)("theme/rw/5.jpg"),text:"  牛头宗的创始人，俗姓韦，润州延陵(江苏丹阳县延陵镇)人。十九岁即尽通经史，因阅《般若经》，遂皈信佛法。后入茅山，依炅法师出家，二十年中专精匪懈，入大妙门。唐太宗贞观十七年(643)，法融于牛头山幽栖寺北岩下别立禅室，潜修禅观，净侣四至，百有余人。禅宗四祖道信大师闻之，往付顿教法门。以牛头山为中心之法系遂称为牛头宗，自法融至慧忠，称为牛头六祖，盛极一时，入宋以后渐衰。贞观二十一年，法融在幽栖寺开讲《法华》。高宗永徽三年，应请至建业讲《大品般若》，后又讲《大集经》。显庆元年，应请住建初寺，次年正月二十三日示寂，寿六十四，腊四十一。\n  在牛首山佛顶前苑的法融广场和牛首山东峰下的牛头禅文化园里各竖立着一座法融禅师的石像。"},{title:"岳飞",position:["95rpx","820rpx"],img:(0,p.loadImg)("theme/rw/12.jpg"),text:"  南宋军事家，中国历史上著名的抗金将领、战略家、华夏杰出先烈、民族英雄。岳飞作为中国历史上的一员名将，其精忠报国的精神深受中国各族人民的敬佩，其率领的军队被称为“岳家军”，人们流传着“撼山易，撼岳家军难”的名句，表示对“岳家军”的最高赞誉。岳飞抗金是在女真贵族对南宋的战争中掳掠残杀，对地方经济造成严重破坏的情况下进行的。他一生坚持抗金，身经大小战役百余场，未尝一败，保卫了南宋人民的生命财产，因此受到历代人民的尊敬。有人问他：“什么时候天下才能太平?”，岳飞说：“文臣不爱钱，武臣不怕死，天下便可太平!”\n  根据《宋史•岳飞传》记载：南宋建炎四年（1130年）四月，金兀术率领军队逼临建康（今南京），岳飞在牛首山设下埋伏等待他，趁着黑夜派百名将士混进金军的营帐作战，金兵受到了惊吓，互相残杀。这就是描述的牛首山的著名战役——牛头山大捷。我们牛首山的东峰上面还保留着岳飞抗金故垒。"},{title:"王导",position:["200rpx","105rpx"],img:(0,p.loadImg)("theme/rw/3.jpg"),text:"  王导(276年~339年)，字茂弘，小字赤龙，琅琊郡临沂县(今山东省临沂市)人。东晋开国元勋，政治家、书法家，镇军司马王裁的儿子。相传东晋时期，元帝司马睿渡江初建东晋王朝时，想在都城建康的正南门宣阳门外建立双阙，以示皇权的至尊。丞相王导不同意，他清醒地知道，东晋政权初创，财力不足，便遥指牛首山双峰说：“此天阙也。”晋元帝明白他的苦心，就听从他的意见，取消建立双阙的计划，称牛首山为天阙山。于是赋予了牛首山新的名字——天阙山。"},{title:"谢安",position:["350rpx","-79rpx"],img:(0,p.loadImg)("theme/rw/10.jpg"),text:"  谢安（320年－385年10月12日），字安石。陈郡阳夏（今河南省太康县）人。东晋时期政治家、名士，太常谢裒第三子、镇西将军谢尚堂弟。六朝时，王侯将相外，墓葬地点要么在石子岗，要么在幕府山南麓，要么便在牛首山。而我们熟知的谢安一族，自六世起也葬在牛首山。"},{title:"李昪",position:["359rpx","490rpx"],img:(0,p.loadImg)("theme/rw/8.jpg"),text:"  李昪(889年1月7日-943年3月30日)，字正伦，小字彭奴，徐州彭城县(今江苏省徐州市)人，南唐开国皇帝。葬于牛首山南面的祖堂山（明代以前它属于牛首山脉）上的南唐二陵中的钦陵。"},{title:"李璟",position:["470rpx","244rpx"],img:(0,p.loadImg)("theme/rw/6.jpg"),text:"  李璟(916年-961年9月12日)，初名徐景通、徐瑶(李瑶)，字伯玉，徐州彭城县(今江苏省徐州市)人，生于升州(今江苏省南京市)，唐烈祖李昪长子，南唐第二位皇帝，于943年嗣位。后因受到后周威胁，削去帝号，改称国主，史称南唐中主。葬于牛首山南面的祖堂山（明代以前它属于牛首山脉）上的南唐二陵中的顺陵。"}],wh:[{title:"佛顶骨舍利",position:["200rpx","105rpx"],img:(0,p.loadImg)("theme/wh/3.jpg"),text:"  佛顶骨舍利是佛头顶隆起之肉髻下的骨骼，为佛三十二相之一。“高显周圆”的形状，“无见顶相”作为佛至尊至贵之象征，它承载着佛陀的慈悲和伟大的智慧，被当今佛教界认定是“当世仅存，世间唯一”。\n  据佛教经典《长阿含经》记载：2500年前释迦牟尼涅槃后，遗体火化留下了一块头顶骨、两块肩胛骨、四颗牙齿、一节中指指骨，以及八万四千颗珠状真身舍利子。而我们这里供奉的，就是极为殊胜的释迦牟尼佛的顶骨舍利。北宋时期（公元980年），印度高僧施护尊者带着佛顶骨舍利从斯里兰卡乘商船抵达广州，北上金陵，供奉在金陵长干寺；公元1010年，宋真宗敕詔将佛顶骨舍利安奉于金棺银椁之中，又将金棺银椁放置于七宝打造而成的阿育王塔中，复将阿育王塔置于铁函内，瘗藏于塔内地宫中永久保护，并勒石记载。\n  2008年8月，南京明代大报恩寺遗址考古发掘中出土了释迦牟尼佛顶骨舍利。释迦牟尼佛顶骨舍利是国家宗教局、国家文物局、中国佛教协会认定的中国佛教三大圣物之一、国家一级文物，也是世界佛教尊崇仰止的至高圣物。佛顶骨舍利于2010年6月12日在南京栖霞寺盛世重光，2012年4—5月赴港澳地区供奉瞻礼，在国内外产生了重大影响。佛顶骨舍利在南京发现，遵从属地化管理原则，将其安奉好是南京的重大责任和神圣使命。为科学保护佛顶骨舍利，发挥其积极作用，彰显佛顶骨舍利神圣地位，南京市决定规划建设舍利安奉殿堂，长期安奉佛顶骨舍利。\n  2011年上半年，南京市委、市政府根据多方专家意见和建议，考虑到秦淮、栖霞、江宁三区佛教文化渊源均较为深厚，本着慎重、科学决策的原则，决定由三区各自提出创意策划方案，由市政协牵头组织方案比选，为安奉殿堂项目决策提供坚实基础。经市政协组织宗教、文化、文物主管部门及相关专家学者综合比选，江宁区提报的牛首山项目创意方案—《天阙藏地宫、双塔出五禅——牛首胜境》获得认可并最终胜出。当年9月底，文化部党组成员、国家文物局局长单霁翔听取了牛首山项目创意策划方案汇报。\n  2012年2月至8月期间，江苏省政协张连珍主席，国家宗教局王作安局长、蒋坚永副局长及中佛协相关负责人，江苏省宗教局莫宗通局长，南京市四套班子及相关领导，南京市民宗局、南京市佛教协会及南京佛教界人士等，相继听取了牛首山遗址公园方案汇报。根据各方提出的意见建议，遗址公园方案得到了进一步完善和认可。\n  在综合考虑宗教、文化行政主管部门，以及佛教界和文物界意见的基础上，经2012年9月5日南京市人民政府常务会议、9月10日中共南京市委常委会议研究，决定建设牛首山遗址公园（牛首山文化旅游区），长期安奉佛顶骨舍利。在矿坑内建立地宫，既不破坏生态环境，还能有效将矿坑变废为宝；也考虑到牛首山良好的自然生态环境、深厚的佛教渊源以及良好的交通通达度，因缘际会，牛首山与佛顶骨舍利结缘。"},{title:"禅宗",position:["350rpx","-79rpx"],img:(0,p.loadImg)("theme/wh/2.JPG"),text:"  禅宗，又名佛心宗，起源于印度，传至中国后，与中国道家思想和儒家伦理广泛交涉，得到显著发展，形成具有中国民族特性的禅宗。禅宗创始人为菩提达摩，下传慧可、僧璨、道信，至五祖弘忍下分为南宗慧能，北宗神秀。随着禅宗不断发展，慧能内部又分成“五家七宗”：沩仰宗、临济宗、曹洞宗、云门宗、法眼宗，临济宗后来又形成黄龙、杨岐两派。唐代时，被誉为“东夏之达摩”的法融禅师在牛首山创立了牛头禅宗，牛头禅在理论上强调“一切皆空”、“本来无事”；修行上重视禅坐，希望通过禅定能达到“丧己忘情”的境界，而牛头禅的思想融合了玄学、老庄学说等思想，是中国化了的禅宗。因此，近代著名高僧印顺法师说“牛头禅是印度禅真正中国化的开始”，牛首山也成为中国禅宗的重要起源地之一。\n  禅宗思想在中国佛教各宗派至今仍延绵不绝，并先后传入朝鲜和日本。禅宗除了是中国佛教各宗派中流传时间最长外，对中国哲学思想上也有着重要的影响。宋、明理学的代表人物如周敦颐、朱熹、王守仁都从禅宗中汲取营养。禅宗思想也是近代资产阶级思想家如谭嗣同、章太炎建立他们思想体系的渊源之一。"},{title:"牛头宗",position:["225rpx","490rpx"],img:(0,p.loadImg)("theme/wh/6.jpg"),text:"  牛头宗，又称牛头禅，以牛头法融禅师为祖之禅宗派系，是四祖道信门下旁出之禅宗。相传法融禅师入金陵牛头山幽栖寺北岩之石室枯坐，有百鸟衔花之祥瑞。太宗贞观年间，四祖道信前往寻访，并付法于法融，自是法席大盛，自成一派，此即禅宗分派之始，后世以其与五祖弘忍东山宗对称，特称为牛头宗。法融之下，智岩、慧方、法持、智威、慧忠六世相传，合称牛头六祖。\n  禅宗的第四位祖师是道信，他是隋唐时期的高僧，唐太宗李世民曾经仰慕他的美名，多次派使者接他入宫，都被道信大师拒绝了，因此唐太宗赐他为紫衣。道信大师将衣钵传给大弟子后云游四方，来到了牛首山，见到了正在牛首山修行的法融禅师，两人越谈越投机，道信大师觉得法融才是传承禅宗的理想人选，但是已经有了传承人，于是向法融禅师传达了达摩祖师的秘传法要，允许法融自立一宗，就是后来的牛头禅宗。所以牛首山是牛头禅宗的发源地，牛头禅宗是印度禅真正中国化的开始，法融禅师也被誉为“东夏之达摩”。"},{title:"郑和墓",position:["269rpx","660rpx"],img:(0,p.loadImg)("theme/wh/9.JPG"),text:"  明代著名航海家郑和的墓冢，位于牛首山西门郑和文化园内。郑和墓是1959年发掘的（考古学家王引具体负责），确认郑和墓是因为当年在附近村子里的一户人家用了这里的一块石碑作了篱笆墙，经过反复确认，郑和墓正是牛首山下。1984年，我国开始发展航海事业，全国掀起了航海热，而郑和7下西洋的丰功伟绩，无论是对外贸易、造船，航海技术等，影响都非常大，所以郑和墓也得到重视，并被修缮一新。全国各地，包括福建、云南、广州、南京（静海寺、天妃宫小学、渤泥国王墓）也大规模的重新维修和规划。郑和墓在1985年正式修建完成，这年也正好是郑和下西洋580周年。每年清明节前后，郑和墓都会有祭扫活动。因为郑和是回民，所葬之处也称为回回山。甘肃、兰州的很多回民，都会来这里祭拜。与郑和墓远处相对的一座山是龟山、山下的村庄叫郑家村，郑家村的祖辈都是郑和下西洋时的随从，世世代代留在这里为郑和守墓，之后也都改为郑姓。"},{title:"李瑞清墓",position:["470rpx","244rpx"],img:(0,p.loadImg)("theme/wh/5.JPG"),text:"  李瑞清墓位于牛首山雪梅岭西侧。李瑞清是清末民初著名学者、教育家、书法家和字画鉴赏家。李瑞清原籍江西临川，光绪年间中进士，并授翰林院庶吉士，两年后任江宁提学兼两江师范学堂（原中央大学今南京大学前身）监督（校长）。在李瑞清的悉心主持下，两江师范学堂成为名副其实的江南第一学府。先生一生育人不诲，门下桃李芬芳，著名学者秉忠、胡小石，国画大师张大千均出其门下。1920年8月初，李瑞清逝世，享年54岁。康有为曾致挽联，弟子胡小石、张大千等治丧，将他葬在牛首山东麓现址。因先生生前最喜欢梅花，胡小石曾在墓的周边种植了300多棵梅花，形成了一片雪梅岭。现在李瑞清墓的周边也遍植梅花，梅花象征坚韧不拔，自强不息的精神，契合先生提出的“嚼得菜根，做得大事”的办学理念。\n  1992年3月李瑞清被列为市级文物保护单位。2002年4月，值南京大学百年校庆之际，由该校和江宁区文化局共同对墓园进行修整，墓包为块石和混凝土砌筑，周长20米，墓底径2.1米、高1.3米。在墓包周围加砌回廊，墓前竖立《李瑞清生平记》花岗岩碑。南京大学领导、江宁区区政府和区文化局领导、南大校友及李瑞清后裔在此举行了揭碑仪式。"},{title:"岳飞抗金故垒",position:["66rpx","574rpx"],img:(0,p.loadImg)("theme/wh/8.jpg"),text:"  南宋建炎四年（1130）四月，金兀术率金军逼近建康，岳飞在牛首山设伏，构筑石垒，大败金兀术大军，至此岳飞顺利收复健康，稳定了南宋偏安江南的政局。岳飞抗金故垒，就是岳飞大战牛首山时用赤褐色石块垒成的围墙，围墙底宽0.5米，高约1.5米，蜿蜒起伏，高低错落。目前牛首山上还保留有一段200米长的石垒遗址。"},{title:"郑和下西洋",position:["365rpx","495rpx"],img:(0,p.loadImg)("theme/wh/7.jpg"),text:"  郑和7下西洋，200多艘船分批，正、副史分别带领船只前往。郑和在下西洋的过程中，打过两次仗，情况类似。1409年（永乐七年）秋，郑和重新成为总指挥，统领总人数达3万人的舰队进行第三次远航。在这次远航里，终于爆发了所有航行中规模最大，也是今天史学界争议最大的一场战争。郑和在抵达锡兰国（今斯里兰卡）时，带了一块事先刻有汉、泰米尔及波斯三种文字的石碑，准备立在该岛，但此时该岛正分为三个敌对政权，最强大的是刚率领本地居民打败了泰米尔人的英雄亚烈苦奈儿。对中国格外警惕的亚烈苦奈儿断然拒绝了郑和立碑的要求，并拒绝接受与明帝国的朝贡关系，他认为，郑和的舰队抵达锡兰，很可能是冲着该国的圣物“佛牙”（释迦牟尼牙齿的遗骨）来的，此外，元朝船队带来的阴影在当地人脑海中还没来得及消逝。双方第一次冲突以郑和军队被赶回船上而告终，郑和舰队亦未在附近海面停留，而是扬帆印度去完成其贸易任务。很快，从印度满载宝物归航的郑和舰队再次出现在锡兰海岸并登陆设置据点，显然，郑和是为惩罚亚烈苦奈儿对天朝不敬而来。但《明实录》奇怪地称，亚烈苦奈儿向郑和索取宝物不成，先引郑和入城遂派5万军队攻击郑和舰队。此后的战事记载非常简略：郑和看到锡兰军队蜂拥而出，说“贼大众既出，国中必虚”，于是带领2000明军绕道进入锡兰王城，俘虏了亚烈苦奈儿全家，锡兰军队瓦解。两年后，亚烈苦奈儿被押解进京，永乐帝命礼部商议，选其国人中贤者为王，并怜悯亚烈苦奈儿无知，释放遣返亚烈苦奈儿和妻子，给予衣食。"},{title:"《金陵梵刹志》",position:["120rpx","-39rpx"],img:(0,p.loadImg)("theme/wh/1.jpg"),text:"  明朝万历年间，葛寅亮编写了一部《金陵梵刹志》。《金陵梵刹志》是一部开启南京辉煌佛史的万能钥匙。葛寅亮为了便于管理，将寺庙按照“就近”原则，分为大、次大、中、小四种类型，以大寺统次大寺、中寺，次大寺、中寺统小寺。金陵佛寺，无论大小，都被记录其中。其中，大寺3所（天界寺、大报恩寺及灵谷寺）、次大寺5所（栖霞寺、鸡鸣寺、静海寺、能仁寺及弘觉寺）、中寺38所、小寺130所，计176所。牛首山的弘觉寺在明代属于次大寺，是大报恩寺的下院，也是明代的八大国寺之一。"},{title:"感应舍利",position:["227rpx","255rpx"],img:(0,p.loadImg)("theme/wh/4.jpg"),text:"  舍利是梵文音译，本来是遗骨的意思，通常指佛陀的遗骨，称佛舍利，其后亦指高僧圆寂后焚化的遗骨。“感应舍利”，则是因为人心至诚，感应舍利应现而来，故名感应，不是佛陀与高僧圆寂后火化而得的遗骨。根据《金陵梵刹志》的记载，早在三国东吴孙权在位的时候，佛教尚未兴盛；赤乌十年(247)，有一位天竺高僧康僧会大师来到了当时的南京城——建业，搭建茅屋以供奉佛像，当街随机说法。孙权便召见康僧会，他献上舍利，说道：如果真有你所说的舍利，就为你建寺造塔，如果是虚妄之词，没有舍利，就要治康僧会的罪。康僧会请求给他七天的时间，于是洁斋于清静之室，将一个铜瓶供奉在香案之上，日夜烧香礼拜迎请舍利降临。经过三七之期二十一日，日夜虔诚祈求，感得舍利凭空而降，应现在铜瓶之中，大显威神，这便是感应舍利的由来。\n  2008年，在长干寺的地宫发现了一个石函，里面珍藏的阿育王塔，2010年打开阿育王塔中的金棺银椁，发现里面有三种舍利：佛顶骨舍利、诸圣舍利、感应舍利。"},{title:"诸圣舍利",position:["100rpx","820rpx"],img:(0,p.loadImg)("theme/wh/10.jpg"),text:"  诸圣舍利指高僧大德的舍利。2008年同佛顶骨舍利、感应舍利一起出土于北宋长干寺地宫。后世的高僧舍利都供奉在佛祖舍利附近的地宫中，同处一室的很少见，诸圣舍利共9份，每份数量不等，规则不一，长0.03—4.5毫米，透明或半透明，主要呈白、黑、黄、红等色，现已迎请出3000余颗。2016年2月4日，迎请其中的36颗供奉于牛首山佛顶宫内的舍利大塔内。"},{title:"工艺质料   ",position:["344rpx","116rpx"],img:(0,p.loadImg)("theme/wh/11.jpg"),text:"  诸圣舍利指高僧大德的舍利。2008年同佛顶骨舍利、感应舍利一起出土于北宋长干寺地宫。后世的高僧舍利都供奉在佛祖舍利附近的地宫中，同处一室的很少见，诸圣舍利共9份，每份数量不等，规则不一，长0.03—4.5毫米，透明或半透明，主要呈白、黑、黄、红等色，现已迎请出3000余颗。2016年2月4日，迎请其中的36颗供奉于牛首山佛顶宫内的舍利大塔内。"}],st:[{title:"隐龙湖",position:["230rpx","727rpx"],img:(0,p.loadImg)("theme/st/10.JPG"),text:"  牛首山下三大湖之一的隐龙湖。原名八亩塘。在民间隐龙湖还是自然的天气预报员，据说每当湖面上起雾，就预示着要下雨。"},{title:"中华虎凤蝶",position:["97rpx","810rpx"],img:(0,p.loadImg)("theme/st/11.JPG"),text:"  中华虎凤蝶是二级保护动物，也是中国独有的一种野生蝶，由于其独特性像大熊猫一样珍贵，被昆虫专家誉为“国宝”。其主要分布在长江流域中下游地区，其中，南京是中华虎凤蝶数量最多的地区。\n  1982年，在牛首山上发现南京第一只虎凤蝶。2005年在牛首山东峰脚下建立国内首个中华虎凤蝶保护基地。"},{title:"停心湖",position:["364rpx","490rpx"],img:(0,p.loadImg)("theme/st/4.jpg"),text:"  停心湖位于佛顶前苑，湖水面积约16000平方米（湖水周长约787米），与隐龙湖湖水相连，贯穿于整个佛顶前苑中心。\n  湖岸分三层：法融广场至拱桥：以湖中小岛与木栈道结合，错落有致、迂回曲折；跌水区域：以龟纹石配合高低错落的乔灌木，流水以瀑布、跌水、涧溪相结合；跌水至入口广场：此河岸线以圆润、平缓为主，让人由广场远眺，有空旷之感。"},{title:"罗汉泉",position:["350rpx","-79rpx"],img:(0,p.loadImg)("theme/st/2.jpg"),text:"  罗汉泉位于兜率岩下，泉自石坎中出，清冽甘甜，深二尺许，色味具又名地涌泉、感应泉绝，涓而长盈。罗汉泉是汲水煮茶的上品水，古往今来，牛首山寺内僧人说法论经后，常常煮开了这泉水，冲泡牛首特产云雾茶，据说是有助于开悟得道。岩壁上刻有《感应泉诗》（明朝景泰年间）“牛首重兴古佛场，给孤有感应非常。天开太补琼浆美，银汉瑶池玉液香。”罗汉泉是牛首山六宗宝之一。"},{title:"菩提树",position:["260rpx","290rpx"],img:(0,p.loadImg)("theme/st/5.jpg"),text:"  “菩提”在梵语中为“大彻大悟”之意。据佛经中记载：佛祖是在菩提树下成道的，所以菩提树也别名思维树。菩提树在我国的广东、广西、云南等地区有栽培，在印度、马来西亚、尼泊尔等地区也有分布。菩提树喜欢光、喜欢高温高湿，25℃时生长迅速，抗污染能力强，对土壤要求不严，但以肥沃、疏松的微酸性砂壤土为好；菩提树不耐霜冻，越冬时气温要求在12℃左右，所以在南京地区很难存活下来。而在佛顶宫的禅境花园中有一棵铜质菩提树（安徽佛光制作），铜制的树叶不蚀不腐代表着佛祖虽然涅槃，但他的精神却在世间与我们共同长存。"},{title:"天阙茶",position:["220rpx","490rpx"],img:(0,p.loadImg)("theme/st/8.JPG"),text:"  牛首山盛产天阙茶，原产地在牛首东峰脚下。天阙茶色泽翠绿中带黄，两叶挺直削尖，匀齐对称，香气清醇如甘。“天阙茶”的鼎盛时期在东晋至唐代的数百年间，南朝佛教盛行,佛教的兴盛促进了茶叶的发展,古人认为茶能去邪存精、清心陶情，具有“三德”：一是坐禅时可提神驱睡，二是饱腹时可消食通气，三是心烦时右去杂平性。"},{title:"杜衡",position:["120rpx","-39rpx"],img:(0,p.loadImg)("theme/st/1.JPG"),text:"  是马兜铃科、细辛属的多年生草本植物；根状茎短，根丛生，稍肉质，叶片阔心形至肾心形，先端钝或圆，基部心形，叶面深绿色，中脉两旁有白色云斑，叶背浅绿色；芽苞叶肾心形或倒卵形，边缘有睫毛。花暗紫色，花被管钟状或圆筒状，喉部不缢缩，内壁具明显格状网眼，花被裂片直立，卵形，平滑、无乳突皱褶；药隔稍伸出；子房半下位，花柱离生，柱头卵状，侧生。4-5月开花。\n  杜衡分布于南京牛首山虎凤蝶繁殖基地附近，是中华虎凤蝶幼虫主要的食物。\n  以南京牛首山生态环境为例，大约3月15日，杜衡的棕色叶芽破土而出，3天后，中华虎凤蝶便羽化出现；4月初，杜衡的绿叶开始挥发出香气，招来中华虎凤蝶产卵；3月30日前后，杜衡长势正茂，中华虎凤蝶幼虫纷纷孵出卵壳，开始取食；5月20日前后，幼虫化蛹，未被取食的杜衡于九月初枯萎。随后，中华虎凤蝶进入长达300天左右的蛹期。来年3月初，它们从蛹壳内爬出，展翅成蝶，四处飞舞并计划着新一轮繁衍。"},{title:"南京椴",position:["200rpx","105rpx"],img:(0,p.loadImg)("theme/st/3.jpg"),text:"  南京椴也被称为“菩提椴”，医书中将它的树皮和花称为“菩提树皮”和“菩提树花”。当年，佛祖在菩提树下悟得正道，南京椴跟菩提树一样，是佛教中启示觉悟的树种。\n  位于南京南郊的牛首山林场，堪称南京最大的南京椴基因库。2005年，由104棵南京椴连接而成的群落在牛首山林场内的祖堂山北部山坡中部被发现，树龄多为180年到200年。如今，通过人工采种、育苗、种植等方式，牛首山林场的南京椴数量已达400棵左右。"},{title:"石榴苑",position:["470rpx","244rpx"],img:(0,p.loadImg)("theme/st/6.jpg"),text:"  石榴苑位于幽栖路、禅林路、隐龙路三条景区道路的交界处，是贯穿牛首山东西部与北部的重要节点。石榴苑内种植了2300余棵老桩石榴树，所有树种都是从山东枣庄移植而来，树干丰满、形态优美。这里种植的石榴花色有红色、白色、花边色，花期长达数月，每年五、六月间繁花怒放，增加牛首山的色彩感。到了秋季是石榴成熟的时期，可供游人观赏采摘，可谓集食用与观赏于一体。打造石榴园，也是为了通过植物的软化，防止水土流失，增加护坡的美观。"}],fy:[{title:"丝毯画",position:["275rpx","376rpx"],img:(0,p.loadImg)("theme/fy/5.jpg"),text:"  丝毯艺术作为我国传统工艺，从西汉至今已绵延了2000多年的历史，而江苏如皋丝毯更是由于工艺精湛、造型独特、色彩丰富，曾多次作为“国礼”进入联合国、人民大会堂、国内外著名博物馆等重要场所，并被邓小平、克林顿等名人收藏。\n  《金陵梵刹妙染》丝毯画长度28.8米，宽度3.45米，总面积达到1500平方英尺。丝毯画中包含了诗词10首;寺院34座;地名38处;佛教术语27条。画面描绘的是南京旅游胜地牛首山风景区山树相伴、寺庙井然的场景，加之飞天壁画栩栩如生的形象，精美中处处透露出佛教圣地独有的宗教色彩。整幅丝毯画由中国工艺美术大师黄培中设计，如皋丝毯博物馆进行手工制作。它是世界上面积最大的一幅手工丝毯，并作为南京牛首山的镇馆之宝之一，挂置于佛顶宫内。"},{title:"德化白瓷",position:["120rpx","-36rpx"],img:(0,p.loadImg)("theme/fy/1.jpg"),text:"  德化白瓷，也叫“中国白”，被誉为“世界白瓷之母”。这种材质经过1310度的高温烧制而成，瓷质细腻温润，色泽柔和，质感通透。德化是中国陶瓷文化发祥地之一、民窑的代表，与江西景德镇、湖南醺陵并称为三大古瓷都。德化瓷以白见长，以雕塑著称，是“中国白的故乡、瓷艺术的摇篮”。\n  目前牛首山文化旅游区内采用德化白瓷制作工艺的艺术品有：位于佛顶宫舍利藏宫里的四大菩萨、位于佛顶宫万佛廊的千手千眼观音以及四摄菩萨（作者：福建工艺美术大师连紫华、著名造像专家吴立波）。"},{title:"南京金箔锻造技艺",position:["335rpx","-85rpx"],img:(0,p.loadImg)("theme/fy/2.jpg"),text:"  中国金箔是中华民族传统的工艺品，相传至今已有近1700年历史。据世界考古研究证明，世界金箔最早产生于公元前1200多年前的古埃及尼罗河一带。我国在殷墟中有金箔文物出土。有史料可考中国的金箔发源地是在南京江宁一带。相传道家魏晋时期道家祖师葛玄到方山修道，在炼丹过程中发明了金箔，从此，金箔锻制技艺在这一带广为流传并逐渐扩散到全国乃至亚洲等地。如今南京是世界最大的金箔生产中心。在2006年4月，经国务院授权，中国黄金协会批准江宁区命名为“中国金箔城”。同年5月，南京金箔锻制技艺被国务院列为第一批国家级非物质文化遗产名录。\n  目前牛首山文化旅游区内采用南京金箔锻制工艺的艺术品有：位于佛顶寺大雄宝殿的释迦牟尼佛、文殊菩萨、普贤菩萨三尊佛像。（表面金箔由南京金陵金箔集团负责现场贴制）。"},{title:"清刀木雕",position:["450rpx","170rpx"],img:(0,p.loadImg)("theme/fy/4.jpg"),text:"  清刀木雕有着悠久的历史，早在西晋太康年间，就有很高成就的作品远传日本，一度成为日本佛像雕刻的模本。这项技艺的传承采用“口传身教，心手相应”的传统方式，即以师徒关系传承或因父子关系传承，且“传男不传女”，这也是这门古老技艺传承者很少的重要原因之一。而且清刀技艺传承了中国从汉唐以来“三十二相”“八十种好”的佛教诰像仪规。清刀木雕是我国古老的民间手工技艺，在2011年被列为浙江省的非物质文化遗产。\n  目前牛首山文化旅游区内采用清刀木雕工艺的艺术品有：位于佛顶寺大雄宝殿内的水月观音雕像、位于千佛殿的八供养菩萨雕像以及位于万佛廊的生肖本命佛木雕（作者：著名雕刻大师徐晓镛）。"},{title:"莆田传统木雕",position:["200rpx","130rpx"],img:(0,p.loadImg)("theme/fy/3.jpg"),text:"  莆田木雕也是中国四大木雕之一。兴于唐宋，盛于明清，素以‘精微透雕”著称。2003年6月12日是我国第五个文化遗产日，《莆田传统木雕》晋级为国家级非物质文化遗产名录。同年的10月，莆田市获中国轻工业联合会和中国工艺美术学会授予的“中国木雕之城”称号。\n  目前牛首山文化旅游区内采用莆田传统木雕工艺的艺术品有：位于佛顶寺大雄宝殿的“释迦三尊”──释迦牟尼佛、文殊菩萨、普贤菩萨；位于佛顶塔一层的四大天王雕像。（作者：福建工艺美术大师黄文寿）。"},{title:"献花清兴",position:["365rpx","510rpx"],img:(0,p.loadImg)("theme/fy/6.JPG"),text:"  传说唐代贞观年间，法融禅师在幽栖寺北岩的献花岩下讲《法华经》，冰天雪地中竟然生长出灿如金色的鲜花，天空中突然出现百鸟翔集，衔花来献的景象，这就是古金陵四十八景之一的“献花清兴”。2008年，这个传说被江宁区政府列入江宁区非物质文化遗产的名录。"},{title:"春牛首",position:["248rpx","700rpx"],img:(0,p.loadImg)("theme/fy/7.jpg"),text:"  牛首山踏春习俗滥觞于六朝，兴盛于明代，一直延续至今，已成为南京岁时民俗中具有代表性的项目。\n  牛首山得天独厚的地理环境，造就了牛首山踏春习俗。牛首山形成于距今1亿年前左右，其山体多为三叠系黄马组砂岩，山峦起伏，怪石崚峋，自然生态优越。这里气候湿润，四季分明，山上树木竹林茂密，杂花野草繁多，不仅是山雉野兔、飞鸟虫蛇等动物的家园，也是民众休闲赏景的最佳之地，牛首山盛产竹、茶、兰、菊、桔梗、明党参、山药、百花、何首乌等，其中“天阙茶”自古以来远近闻名。\n  牛首山生态环境优良，已经成为南京的天然氧吧和城市绿肺，是民众春日踏青“赏春”的首选之地。千百年来，牛首山的人文气息层层积淀，自东晋定都建康，丞相王导指牛首山为“天阙”后，牛首山便不断地吸引着世人的目光。\n  宋朝时期，牛首山一度成为岳飞抗击金兵的战场，至今在牛首山东北麓故垒犹存。另有明代的郑和墓,有 1950 年发现的，第三批全国重点文物保护单位“南唐二陵”等，是民众春日踏青“访古”之地。\n  到明代，春游牛首便演变成南京的一项岁时习俗。明朝盛时泰《牛首山志》写道：“缙绅先生凡宦游南都者，每于政暇，有丰芑之思焉。故于牛山，尤欲得一陟其址。”达官贵人竞相以一登牛首为乐事，时人甚至认为不到牛首山就不算在南京做过官。王世贞《游牛首诸山记略》云：“余耳建业牛首之胜者久矣。至谓不陟牛首，不为宦建业。”平民百姓也纷纷前往牛首山踏春礼佛。仅明朝盛时泰《牛首山志》一书中，就有相当多的春游牛首山的记载，如，“牛山每春杪秋初，及浴佛腊日，则都城缁素，担粇荷秫米者，动以百十。各投所经，爰以栖止”，同书又云：“由冬入春，则元日以后，便多游客。自试灯至清明，无一日无抵牛山者。”\n  到清代，产生“春牛首，秋栖霞”这一民谚。清光绪十五年（1889），汪锡祺《栖霞山揽胜记》写道：“俗有‘春牛首，秋栖霞’之谚。”这是我们目前所见到的最早的“春牛首，秋栖霞” 民谚的史料记载。民国以降，“春牛首，秋栖霞”民谚广为传播。南京籍文人卢前在1949--1951 年发表的《柴室小品\xb7何人能识旧牛头》中写道：“南京土谚叫做‘春牛首，秋栖霞’，游春的惟一去处……”牛首山也。今天的牛首山，又有新建的佛顶宫、佛顶寺、佛顶塔，是民众春日踏青“祈福”之地。\n  至当代，集登高、祈福、访古、朝山、庙会等五大文化系列活动于一体的牛首山踏春习俗，历经千年沧桑，百年嬗变，正以继往开来的博大姿态，耕植春天，踏青足下，传播牛首习俗文化。\n  2008年，“牛首山踏春习俗”正式被列入首批南京市非物质文化遗产代表性项目名录。2023年，“牛首山踏春习俗”已入选第五批江苏省非物质文化遗产代表性项目名录。"}]}}}]);
},{isPage:false,isComponent:false,currentFile:'pagesGraph/common/vendor.js'});$gwx6_XC_0=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_0 || [];
function gz$gwx6_XC_0_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_0_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_0_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_0_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'__l'])
Z([3,'data-v-759e28dd'])
Z([[7],[3,'navHeight']])
Z([3,'09c5562a-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_0_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_0_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_0=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_0=true;
var x=['./pagesGraph/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_0_1()
var oB=_mz(z,'nav-bar',['bind:__l',0,'class',1,'height',1,'vueId',2],[],e,s,gg)
_(r,oB)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_0";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_0();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/index.wxml'] = [$gwx6_XC_0, './pagesGraph/index.wxml'];else __wxAppCode__['pagesGraph/index.wxml'] = $gwx6_XC_0( './pagesGraph/index.wxml' );
	;__wxRoute = "pagesGraph/index";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/index.js";define("pagesGraph/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";require("./common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/index"],{"022c":function(t,n,e){"use strict";Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0,n.default={components:{"nav-bar":function(){e.e("components/Navbar").then((function(){return resolve(e("d178"))}).bind(null,e)).catch(e.oe)}},mixins:[e("2708").getTitleHeight],data:function(){return{goPath:function(t){this.$u.route(t)}}}}},"24c3":function(t,n,e){"use strict";e.d(n,"b",function(){return a}),e.d(n,"c",function(){return i}),e.d(n,"a",function(){return r});var r,a=function(){this.$createElement;var t=(this._self._c,this.$img("artToy/graph/graph_logo.png")),n=this.$img("artToy/graph/graph_open_2.png"),e=this.$img("artToy/graph/graph_open_1.png"),r=this.$img("artToy/graph/b_tower.png"),a=this.$img("artToy/graph/graph_icon_4.png"),i=this.$img("artToy/graph/graph_icon_4.png"),o=this.$img("artToy/graph/graph_pic_2.png");this.$mp.data=Object.assign({},{$root:{m0:t,m1:n,m2:e,m3:r,m4:a,m5:i,m6:o}})},i=[]},"2f2f":function(t,n,e){"use strict";(function(t){e("6cdc"),r(e("66fd"));var n=r(e("b1af"));function r(t){return t&&t.__esModule?t:{default:t}}wx.__webpack_require_UNI_MP_PLUGIN__=e,t(n.default)}).call(this,e("543d").createPage)},6401:function(t,n,e){},"756d":function(t,n,e){"use strict";e.r(n);var r=e("022c"),a=e.n(r);for(var i in r)0>["default"].indexOf(i)&&function(t){e.d(n,t,function(){return r[t]})}(i);n.default=a.a},"841e":function(t,n,e){"use strict";var r=e("6401");e.n(r).a},b1af:function(t,n,e){"use strict";e.r(n);var r,a=e("24c3"),i=e("756d");for(var o in i)0>["default"].indexOf(o)&&function(t){e.d(n,t,function(){return i[t]})}(o);e("841e"),n.default=Object(e("f0c5").a)(i.default,a.b,a.c,!1,null,"759e28dd",null,!1,a.a,r).exports}},[["2f2f","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/index.js'});require("pagesGraph/index.js");$gwx6_XC_1=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_1 || [];
function gz$gwx6_XC_1_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_1_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_1_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_1_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'safe-container data-v-2d655753'])
Z([[2,'+'],[[2,'+'],[1,'padding-top:'],[[2,'+'],[[7],[3,'titleHeight']],[1,'px']]],[1,';']])
Z([3,'__l'])
Z([3,'data-v-2d655753'])
Z([[7],[3,'navHeight']])
Z([3,'51d98d83-1'])
Z([[2,'&&'],[[7],[3,'canvasWidth']],[[6],[[7],[3,'wordList']],[3,'length']]])
Z(z[2])
Z([3,'__e'])
Z(z[3])
Z([[7],[3,'wordList']])
Z([[4],[[5],[[4],[[5],[[5],[1,'^clickWord']],[[4],[[5],[[4],[[5],[1,'handleToGraph']]]]]]]]])
Z([[7],[3,'canvasHeight']])
Z([3,'51d98d83-2'])
Z([[7],[3,'canvasWidth']])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_1_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_1_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_1=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_1=true;
var x=['./pagesGraph/relation.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_1_1()
var oD=_mz(z,'view',['class',0,'style',1],[],e,s,gg)
var cF=_mz(z,'nav-bar',['bind:__l',2,'class',1,'height',2,'vueId',3],[],e,s,gg)
_(oD,cF)
var fE=_v()
_(oD,fE)
if(_oz(z,6,e,s,gg)){fE.wxVkey=1
var hG=_mz(z,'word-cloud',['bind:__l',7,'bind:clickWord',1,'class',2,'data',3,'data-event-opts',4,'height',5,'vueId',6,'width',7],[],e,s,gg)
_(fE,hG)
}
fE.wxXCkey=1
fE.wxXCkey=3
_(r,oD)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_1";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_1();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/relation.wxml'] = [$gwx6_XC_1, './pagesGraph/relation.wxml'];else __wxAppCode__['pagesGraph/relation.wxml'] = $gwx6_XC_1( './pagesGraph/relation.wxml' );
	;__wxRoute = "pagesGraph/relation";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/relation.js";define("pagesGraph/relation.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var t=require("../@swc/runtime/_instanceof");require("./common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/relation"],{2306:function(n,e,r){"use strict";(function(n){Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var i=r("2708"),o=r("44ed");function a(){var n,e,r="function"==typeof Symbol?Symbol:{},i=r.iterator||"@@iterator",o=r.toStringTag||"@@toStringTag";function u(r,i,o,a){var u=Object.create((i&&t._(i.prototype,d)?i:d).prototype);return c(u,"_invoke",function(t,r,i){var o,a,c,u=0,d=i||[],s=!1,l={p:0,n:0,v:n,a:g,f:g.bind(n,4),d:function(t,e){return o=t,a=0,c=n,l.n=e,f}};function g(t,r){for(a=t,c=r,e=0;!s&&u&&!i&&e<d.length;e++){var i,o=d[e],g=l.p,h=o[2];t>3?(i=h===r)&&(c=o[(a=o[4])?5:(a=3,3)],o[4]=o[5]=n):o[0]<=g&&((i=t<2&&g<o[1])?(a=0,l.v=r,l.n=o[1]):g<h&&(i=t<3||o[0]>r||r>h)&&(o[4]=t,o[5]=r,l.n=h,a=0))}if(i||t>1)return f;throw s=!0,r}return function(i,d,h){if(u>1)throw TypeError("Generator is already running");for(s&&1===d&&g(d,h),a=d,c=h;(e=a<2?n:c)||!s;){o||(a?a<3?(a>1&&(l.n=-1),g(a,c)):l.n=c:l.v=c);try{if(u=2,o){if(a||(i="next"),e=o[i]){if(!(e=e.call(o,c)))throw TypeError("iterator result is not an object");if(!e.done)return e;c=e.value,a<2&&(a=0)}else 1===a&&(e=o.return)&&e.call(o),a<2&&(c=TypeError("The iterator does not provide a '"+i+"' method"),a=1);o=n}else if((e=(s=l.n<0)?c:t.call(r,l))!==f)break}catch(t){o=n,a=1,c=t}finally{u=1}}return{value:e,done:s}}}(r,o,a),!0),u}var f={};function d(){}function s(){}function l(){}e=Object.getPrototypeOf;var g=l.prototype=d.prototype=Object.create([][i]?e(e([][i]())):(c(e={},i,function(){return this}),e));function h(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,l):(t.__proto__=l,c(t,o,"GeneratorFunction")),t.prototype=Object.create(g),t}return s.prototype=l,c(g,"constructor",l),c(l,"constructor",s),s.displayName="GeneratorFunction",c(l,o,"GeneratorFunction"),c(g),c(g,o,"Generator"),c(g,i,function(){return this}),c(g,"toString",function(){return"[object Generator]"}),(a=function(){return{w:u,m:h}})()}function c(t,n,e,r){var i=Object.defineProperty;try{i({},"",{})}catch(t){i=0}(c=function(t,n,e,r){function o(n,e){c(t,n,function(t){return this._invoke(n,e,t)})}n?i?i(t,n,{value:e,enumerable:!r,configurable:!r,writable:!r}):t[n]=e:(o("next",0),o("throw",1),o("return",2))})(t,n,e,r)}function u(t,n,e,r,i,o,a){try{var c=t[o](a),u=c.value}catch(t){return void e(t)}c.done?n(u):Promise.resolve(u).then(r,i)}e.default={components:{"nav-bar":function(){r.e("components/Navbar").then((function(){return resolve(r("d178"))}).bind(null,r)).catch(r.oe)},"word-cloud":function(){r.e("components/WordCloud").then((function(){return resolve(r("ea6f"))}).bind(null,r)).catch(r.oe)}},mixins:[i.getTitleHeight],data:function(){return{canvasWidth:0,canvasHeight:0,wordList:[{id:1,name:"法融",tag:"bt_fojierenwu"},{id:2,name:"千佛殿",tag:"bt_diantang"},{id:3,name:"佛顶骨舍利",tag:"bt_sheli"},{id:4,name:"释迦牟尼佛",tag:"bt_fojierenwu"},{id:5,name:"佛顶寺",tag:"bt_jingdian"},{id:6,name:"隐龙湖",tag:"bt_jingdian"},{id:7,name:"牛头禅文化园",tag:"bt_jingdian"},{id:8,name:"弘觉寺塔",tag:"bt_jingdian"},{id:9,name:"佛顶前苑",tag:"bt_jingdian"},{id:10,name:"桃花溪",tag:"bt_jingdian"},{id:11,name:"郑和文化园",tag:"bt_jingdian"},{id:12,name:"明代摩崖石刻",tag:"bt_yishupin"},{id:13,name:"岳飞抗金故垒",tag:"bt_jianzhuwu"},{id:14,name:"金陵小城",tag:"bt_jingdian",color:"#ffc100"},{id:15,name:"佛顶宫",tag:"bt_jingdian",color:"#ffe79d"},{id:16,name:"牛首山文化旅游区",tag:"bt_wenhualvyouqu",color:"#ffffff"},{id:17,name:"禅境大观",tag:"bt_jingdian"},{id:18,name:"佛顶塔",tag:"bt_jingdian",color:"#ff7800"}]}},mounted:function(){this.handleGraphBox()},methods:{goSearch:function(){n.setStorageSync("webViewUrl","Graph https://nssmini-import.ruiy-tech.com/kg/"),n.$u.route("businessPage/webView")},handleToGraph:function(t){var e;return(e=a().m(function e(){var r,i,c;return a().w(function(e){for(;;)switch(e.n){case 0:t.vid?(r="https://nssmini-import.ruiy-tech.com/kg/#/home?vid=".concat(t.vid),n.setStorageSync("webViewUrl","Graph ".concat(r)),n.$u.route("businessPage/webView")):(i=t.name,c=t.tag,(0,o.searchVid)({name:i,tag:c}).catch(function(t){var e="https://nssmini-import.ruiy-tech.com/kg/#/home"+(t||"number"==typeof t?"?vid=".concat(t):"");n.setStorageSync("webViewUrl","Graph ".concat(e)),n.$u.route("businessPage/webView")}));case 1:return e.a(2)}},e)}),function(){var t=this,n=arguments;return new Promise(function(r,i){var o=e.apply(t,n);function a(t){u(o,r,i,a,c,"next",t)}function c(t){u(o,r,i,a,c,"throw",t)}a(void 0)})})()},handleGraphBox:function(){var t=this;n.createSelectorQuery().in(t).select(".graph-box").boundingClientRect(function(n){t.canvasWidth=n.width,t.canvasHeight=n.height}).exec()}}}}).call(this,r("543d").default)},"2b22":function(t,n,e){"use strict";(function(t){e("6cdc"),r(e("66fd"));var n=r(e("62e2"));function r(t){return t&&t.__esModule?t:{default:t}}wx.__webpack_require_UNI_MP_PLUGIN__=e,t(n.default)}).call(this,e("543d").createPage)},"2deb":function(t,n,e){},"62e2":function(t,n,e){"use strict";e.r(n);var r,i=e("a12c"),o=e("dde1");for(var a in o)0>["default"].indexOf(a)&&function(t){e.d(n,t,function(){return o[t]})}(a);e("addf"),n.default=Object(e("f0c5").a)(o.default,i.b,i.c,!1,null,"2d655753",null,!1,i.a,r).exports},a12c:function(t,n,e){"use strict";e.d(n,"b",function(){return i}),e.d(n,"c",function(){return o}),e.d(n,"a",function(){return r});var r,i=function(){this.$createElement;var t=(this._self._c,this.$img("artToy/graph/b_tower.png")),n=this.$img("artToy/graph/graph_icon_4.png");this.$mp.data=Object.assign({},{$root:{m0:t,m1:n}})},o=[]},addf:function(t,n,e){"use strict";var r=e("2deb");e.n(r).a},dde1:function(t,n,e){"use strict";e.r(n);var r=e("2306"),i=e.n(r);for(var o in r)0>["default"].indexOf(o)&&function(t){e.d(n,t,function(){return r[t]})}(o);n.default=i.a}},[["2b22","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/relation.js'});require("pagesGraph/relation.js");$gwx6_XC_2=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_2 || [];
function gz$gwx6_XC_2_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_2_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_2_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_2_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'__l'])
Z([3,'data-v-c030df6e'])
Z([[7],[3,'navHeight']])
Z([3,'215ceb58-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_2_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_2_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_2=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_2=true;
var x=['./pagesGraph/theme.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_2_1()
var cI=_mz(z,'nav-bar',['bind:__l',0,'class',1,'height',1,'vueId',2],[],e,s,gg)
_(r,cI)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_2";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_2();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/theme.wxml'] = [$gwx6_XC_2, './pagesGraph/theme.wxml'];else __wxAppCode__['pagesGraph/theme.wxml'] = $gwx6_XC_2( './pagesGraph/theme.wxml' );
	;__wxRoute = "pagesGraph/theme";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/theme.js";define("pagesGraph/theme.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";require("./common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/theme"],{"1a96":function(t,r,n){"use strict";n.d(r,"b",function(){return a}),n.d(r,"c",function(){return i}),n.d(r,"a",function(){return e});var e,a=function(){this.$createElement;var t=(this._self._c,this.$img("artToy/graph/theme/t_border.png")),r=this.$img("artToy/graph/graph-jd.jpg"),n=this.$img("artToy/graph/graph-rw.jpg"),e=this.$img("artToy/graph/graph-wh.jpg"),a=this.$img("artToy/graph/graph-fy.jpg"),i=this.$img("artToy/graph/graph-st.jpg"),o=this.$img("artToy/graph/theme/butterfly.png"),u=this.$img("artToy/graph/theme/flowers_border.png"),c=this.$img("artToy/graph/b_tower.png"),g=this.$img("artToy/graph/graph_icon_4.png"),s=this.$img("artToy/graph/graph_icon_4.png");this.$mp.data=Object.assign({},{$root:{m0:t,m1:r,m2:n,m3:e,m4:a,m5:i,m6:o,m7:u,m8:c,m9:g,m10:s}})},i=[]},"75ac":function(t,r,n){},"7f03":function(t,r,n){"use strict";n.r(r);var e=n("8279"),a=n.n(e);for(var i in e)0>["default"].indexOf(i)&&function(t){n.d(r,t,function(){return e[t]})}(i);r.default=a.a},8279:function(t,r,n){"use strict";Object.defineProperty(r,"__esModule",{value:!0}),r.default=void 0,r.default={components:{"nav-bar":function(){n.e("components/Navbar").then((function(){return resolve(n("d178"))}).bind(null,n)).catch(n.oe)}},mixins:[n("2708").getTitleHeight],data:function(){return{}},methods:{goPath:function(t){var r=arguments.length>1&&void 0!==arguments[1]?arguments[1]:"";this.$u.route(t,{index:r})}}}},"856a":function(t,r,n){"use strict";n.r(r);var e,a=n("1a96"),i=n("7f03");for(var o in i)0>["default"].indexOf(o)&&function(t){n.d(r,t,function(){return i[t]})}(o);n("e015"),r.default=Object(n("f0c5").a)(i.default,a.b,a.c,!1,null,"c030df6e",null,!1,a.a,e).exports},e015:function(t,r,n){"use strict";var e=n("75ac");n.n(e).a},fc8d:function(t,r,n){"use strict";(function(t){n("6cdc"),e(n("66fd"));var r=e(n("856a"));function e(t){return t&&t.__esModule?t:{default:t}}wx.__webpack_require_UNI_MP_PLUGIN__=n,t(r.default)}).call(this,n("543d").createPage)}},[["fc8d","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/theme.js'});require("pagesGraph/theme.js");$gwx6_XC_3=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_3 || [];
function gz$gwx6_XC_3_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_3_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_3_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_3_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'safe-container data-v-1b0bc96f'])
Z([[2,'+'],[[2,'+'],[[2,'+'],[1,'padding-top:'],[[2,'+'],[[7],[3,'titleHeight']],[1,'px']]],[1,';']],[[2,'+'],[[2,'+'],[1,'--bg:'],[[6],[[6],[[7],[3,'info']],[[7],[3,'currentIndex']]],[3,'bg']]],[1,';']]])
Z([3,'__l'])
Z([3,'data-v-1b0bc96f'])
Z([[7],[3,'navHeight']])
Z([3,'8cda4ef0-1'])
Z(z[2])
Z(z[3])
Z([3,'32rpx'])
Z([3,'8cda4ef0-2'])
Z([[4],[[5],[1,'default']]])
Z([1,1])
Z([3,'page-box _div data-v-1b0bc96f'])
Z([[2,'+'],[[2,'+'],[1,'justify-content:'],[[2,'?:'],[[7],[3,'isEnd']],[1,'center'],[1,'space-between']]],[1,';']])
Z([[2,'!='],[[7],[3,'sunIndex']],[1,0]])
Z([[2,'<'],[[7],[3,'sunIndex']],[[2,'-'],[[6],[[6],[[6],[[7],[3,'info']],[[7],[3,'currentIndex']]],[3,'sun']],[3,'length']],[1,1]]])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_3_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_3_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_3=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_3=true;
var x=['./pagesGraph/theme/detail.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_3_1()
var lK=_mz(z,'view',['class',0,'style',1],[],e,s,gg)
var aL=_mz(z,'nav-bar',['bind:__l',2,'class',1,'height',2,'vueId',3],[],e,s,gg)
_(lK,aL)
var tM=_mz(z,'inset-circle',['bind:__l',6,'class',1,'radius',2,'vueId',3,'vueSlots',4,'zIndex',5],[],e,s,gg)
var eN=_mz(z,'view',['class',12,'style',1],[],e,s,gg)
var bO=_v()
_(eN,bO)
if(_oz(z,14,e,s,gg)){bO.wxVkey=1
}
var oP=_v()
_(eN,oP)
if(_oz(z,15,e,s,gg)){oP.wxVkey=1
}
bO.wxXCkey=1
oP.wxXCkey=1
_(tM,eN)
_(lK,tM)
_(r,lK)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_3";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_3();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/theme/detail.wxml'] = [$gwx6_XC_3, './pagesGraph/theme/detail.wxml'];else __wxAppCode__['pagesGraph/theme/detail.wxml'] = $gwx6_XC_3( './pagesGraph/theme/detail.wxml' );
	;__wxRoute = "pagesGraph/theme/detail";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/theme/detail.js";define("pagesGraph/theme/detail.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";require("../common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/theme/detail"],{"108f":function(n,e,t){"use strict";(function(n){t("6cdc"),u(t("66fd"));var e=u(t("50aa"));function u(n){return n&&n.__esModule?n:{default:n}}wx.__webpack_require_UNI_MP_PLUGIN__=t,n(e.default)}).call(this,t("543d").createPage)},"111e":function(n,e,t){"use strict";t.r(e);var u=t("f3e2"),r=t.n(u);for(var o in u)0>["default"].indexOf(o)&&function(n){t.d(e,n,function(){return u[n]})}(o);e.default=r.a},"39a6":function(n,e,t){"use strict";var u=t("ae69");t.n(u).a},"50aa":function(n,e,t){"use strict";t.r(e);var u,r=t("a85a"),o=t("111e");for(var i in o)0>["default"].indexOf(i)&&function(n){t.d(e,n,function(){return o[n]})}(i);t("39a6"),e.default=Object(t("f0c5").a)(o.default,r.b,r.c,!1,null,"1b0bc96f",null,!1,r.a,u).exports},a85a:function(n,e,t){"use strict";t.d(e,"b",function(){return r}),t.d(e,"c",function(){return o}),t.d(e,"a",function(){return u});var u,r=function(){var n=this,e=(n.$createElement,n._self._c,n.getTitle(n.info[n.currentIndex].sun[n.sunIndex].title)),t=n.getTitle(n.info[n.currentIndex].sun[n.sunIndex].title);n._isMounted||(n.e0=function(e){n.sunIndex--},n.e1=function(e){n.sunIndex++}),n.$mp.data=Object.assign({},{$root:{m0:e,l0:t}})},o=[]},ae69:function(n,e,t){},f3e2:function(n,e,t){"use strict";Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var u,r=t("2708"),o=(u=t("4aa8"))&&u.__esModule?u:{default:u};e.default={components:{"nav-bar":function(){t.e("components/Navbar").then((function(){return resolve(t("d178"))}).bind(null,t)).catch(t.oe)},InsetCircle:function(){t.e("components/InsetCircle").then((function(){return resolve(t("edee"))}).bind(null,t)).catch(t.oe)}},mixins:[r.getTitleHeight],data:function(){return{currentIndex:0,sunIndex:0,navArr:["景点","人物","文化","生态","非遗"],info:[{bg:"#ba8d1c",titleColor:"#f4c01b",color:"#AC7D05",title:"景点",sun:o.default.jd},{bg:"#BC670E",titleColor:"#E78117",color:"#C47119",title:"人物",sun:o.default.rw},{bg:"#AB0B0B",titleColor:"#D5341F",color:"#AB0B0B",title:"文化",sun:o.default.wh},{bg:"#175C43",titleColor:"#1E9056",color:"#276E54",title:"生态",sun:o.default.st},{bg:"#A5973F",titleColor:"#DEC420",color:"#A89833",title:"非遗",sun:o.default.fy}]}},computed:{isEnd:function(){return 0===this.sunIndex||this.sunIndex>=this.info[this.currentIndex].sun.length-1}},onLoad:function(n){this.currentIndex=+n.index,this.sunIndex=+n.sunIndex},methods:{getTitle:function(n){return n.length>5?[n.substring(0,5),n.substring(5)]:[n]},changeIndex:function(n){this.currentIndex!==n&&(this.currentIndex=n,this.sunIndex=0)}}}}},[["108f","common/runtime","common/vendor","pagesGraph/common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/theme/detail.js'});require("pagesGraph/theme/detail.js");$gwx6_XC_4=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_4 || [];
function gz$gwx6_XC_4_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_4_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_4_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_4_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'__l'])
Z([3,'data-v-09de21bf'])
Z([[7],[3,'navHeight']])
Z([3,'0a9121b1-1'])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_4_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_4_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_4=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_4=true;
var x=['./pagesGraph/theme/index.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_4_1()
var oR=_mz(z,'nav-bar',['bind:__l',0,'class',1,'height',1,'vueId',2],[],e,s,gg)
_(r,oR)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_4";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_4();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/theme/index.wxml'] = [$gwx6_XC_4, './pagesGraph/theme/index.wxml'];else __wxAppCode__['pagesGraph/theme/index.wxml'] = $gwx6_XC_4( './pagesGraph/theme/index.wxml' );
	;__wxRoute = "pagesGraph/theme/index";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/theme/index.js";define("pagesGraph/theme/index.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var e=require("../../@swc/runtime/_type_of");require("../common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/theme/index"],{"0e6f":function(e,t,n){"use strict";n.d(t,"b",function(){return o}),n.d(t,"c",function(){return i}),n.d(t,"a",function(){return r});var r,o=function(){this.$createElement;var e=(this._self._c,this.$img("artToy/graph/b_tower.png")),t=this.$img("artToy/graph/graph_icon_4.png");this.$mp.data=Object.assign({},{$root:{m0:e,m1:t}})},i=[]},"4e0f":function(e,t,n){"use strict";(function(e){n("6cdc"),r(n("66fd"));var t=r(n("b9bf"));function r(e){return e&&e.__esModule?e:{default:e}}wx.__webpack_require_UNI_MP_PLUGIN__=n,e(t.default)}).call(this,n("543d").createPage)},6637:function(e,t,n){"use strict";n.r(t);var r=n("87b6"),o=n.n(r);for(var i in r)0>["default"].indexOf(i)&&function(e){n.d(t,e,function(){return r[e]})}(i);t.default=o.a},"87b6":function(t,n,r){"use strict";Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var o,i=r("2708"),u=(o=r("4aa8"))&&o.__esModule?o:{default:o};function c(t){return(c="function"==typeof Symbol&&"symbol"==e._(Symbol.iterator)?function(t){return void 0===t?"undefined":e._(t)}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":void 0===t?"undefined":e._(t)})(t)}function a(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}n.default={components:{"nav-bar":function(){r.e("components/Navbar").then((function(){return resolve(r("d178"))}).bind(null,r)).catch(r.oe)}},mixins:[i.getTitleHeight],data:function(){return{currentIndex:0,navArr:["景点","人物","文化","生态","非遗"],info:[{line:this.$img("theme/jd/line.png"),border:"../static/theme/jd/border.png",center:{bg:"#C4872A",position:["-20rpx","310rpx"]},sun:u.default.jd},{line:this.$img("theme/rw/line.png"),border:"../static/theme/rw/border.png",center:{bg:"#D06D04",position:["-30rpx","320rpx"]},sun:u.default.rw},{line:this.$img("theme/wh/line2408202.png"),border:"../static/theme/wh/border.png",center:{bg:"#CF0707",position:["-30rpx","320rpx"]},sun:u.default.wh},{line:this.$img("theme/st/line.png"),border:"../static/theme/st/border.png",center:{bg:"#009860",position:["-30rpx","320rpx"]},sun:u.default.st},{line:this.$img("theme/fy/line2.png"),border:"../static/theme/fy/border.png",center:{bg:"#ca7e04",position:["-36rpx","338rpx"]},sun:u.default.fy}]}},onLoad:function(e){this.currentIndex=+(e.index||0)},computed:{handleSunStyle:function(){return function(e,t,n){return n?function(e){for(var t=1;t<arguments.length;t++){var n=null!=arguments[t]?arguments[t]:{};t%2?a(Object(n),!0).forEach(function(t){var r,o,i;r=e,o=t,i=n[t],(o=function(e){var t=function(e,t){if("object"!=c(e)||!e)return e;var n=e[Symbol.toPrimitive];if(void 0!==n){var r=n.call(e,t||"default");if("object"!=c(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===t?String:Number)(e)}(e,"string");return"symbol"==c(t)?t:t+""}(o))in r?Object.defineProperty(r,o,{value:i,enumerable:!0,configurable:!0,writable:!0}):r[o]=i}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):a(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}({left:e,top:t},n):{left:e,top:t}}}},methods:{goPath:function(e){var t=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{},n=arguments.length>2?arguments[2]:void 0;"工艺质料   "!=n?this.$u.route(e,t):this.$u.route("pagesGraph/yingXing")},changeIndex:function(e){this.currentIndex!==e&&(this.currentIndex=e)}}}},b9bf:function(e,t,n){"use strict";n.r(t);var r,o=n("0e6f"),i=n("6637");for(var u in i)0>["default"].indexOf(u)&&function(e){n.d(t,e,function(){return i[e]})}(u);n("ea08"),t.default=Object(n("f0c5").a)(i.default,o.b,o.c,!1,null,"09de21bf",null,!1,o.a,r).exports},ea08:function(e,t,n){"use strict";var r=n("ee77");n.n(r).a},ee77:function(e,t,n){}},[["4e0f","common/runtime","common/vendor","pagesGraph/common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/theme/index.js'});require("pagesGraph/theme/index.js");$gwx6_XC_5=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_5 || [];
function gz$gwx6_XC_5_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_5_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_5_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_5_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'safe-container data-v-1a09747c'])
Z([3,'__l'])
Z([3,'data-v-1a09747c'])
Z([[7],[3,'navHeight']])
Z([3,'6163110c-1'])
Z([3,'index'])
Z([3,'item'])
Z([[6],[[7],[3,'$root']],[3,'l0']])
Z(z[5])
Z([3,'__e'])
Z([[4],[[5],[[5],[1,'data-v-1a09747c']],[[2,'?:'],[[2,'||'],[[2,'=='],[[7],[3,'index']],[1,0]],[[2,'=='],[[7],[3,'index']],[1,7]]],[1,'row level'],[1,'row vertical']]]])
Z([[4],[[5],[[4],[[5],[[5],[1,'tap']],[[4],[[5],[[4],[[5],[[5],[1,'e0']],[[4],[[5],[1,'$event']]]]]]]]]]])
Z([[8],'item',[[6],[[7],[3,'item']],[3,'$orig']]])
Z(z[1])
Z(z[2])
Z([3,'13rpx'])
Z([[2,'+'],[1,'6163110c-2-'],[[7],[3,'index']]])
Z([[4],[[5],[1,'default']]])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_5_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_5_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_5=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_5=true;
var x=['./pagesGraph/yingXing.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_5_1()
var cT=_n('view')
_rz(z,cT,'class',0,e,s,gg)
var hU=_mz(z,'nav-bar',['bind:__l',1,'class',1,'height',2,'vueId',3],[],e,s,gg)
_(cT,hU)
var oV=_v()
_(cT,oV)
var cW=function(lY,oX,aZ,gg){
var e2=_mz(z,'view',['bindtap',9,'class',1,'data-event-opts',2,'data-event-params',3],[],lY,oX,gg)
var b3=_mz(z,'inset-circle',['bind:__l',13,'class',1,'radius',2,'vueId',3,'vueSlots',4],[],lY,oX,gg)
_(e2,b3)
_(aZ,e2)
return aZ
}
oV.wxXCkey=4
_2z(z,7,cW,e,s,gg,oV,'item','index','index')
_(r,cT)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_5";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_5();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/yingXing.wxml'] = [$gwx6_XC_5, './pagesGraph/yingXing.wxml'];else __wxAppCode__['pagesGraph/yingXing.wxml'] = $gwx6_XC_5( './pagesGraph/yingXing.wxml' );
	;__wxRoute = "pagesGraph/yingXing";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/yingXing.js";define("pagesGraph/yingXing.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var t=require("../@swc/runtime/_instanceof"),e=require("../@swc/runtime/_type_of");require("./common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/yingXing"],{"28f6":function(t,e,n){"use strict";var r=n("88e6");n.n(r).a},"4b05":function(t,e,n){"use strict";(function(t){n("6cdc"),r(n("66fd"));var e=r(n("93f7"));function r(t){return t&&t.__esModule?t:{default:t}}wx.__webpack_require_UNI_MP_PLUGIN__=n,t(e.default)}).call(this,n("543d").createPage)},"545f":function(t,e,n){"use strict";n.r(e);var r=n("a7e1"),o=n.n(r);for(var i in r)0>["default"].indexOf(i)&&function(t){n.d(e,t,function(){return r[t]})}(i);e.default=o.a},"79dd":function(t,e,n){"use strict";n.d(e,"b",function(){return o}),n.d(e,"c",function(){return i}),n.d(e,"a",function(){return r});var r,o=function(){var t=this,e=(t.$createElement,t._self._c,t.__map(t.lists,function(e,n){return{$orig:t.__get_orig(e),m0:t.$backImg(e.humanitiesUrl)}}));t._isMounted||(t.e0=function(e,n){var r=arguments[arguments.length-1].currentTarget.dataset;return n=(r.eventParams||r["event-params"]).item,t.$u.route("/pagesGraph/yxDetail",{id:n.humanitiesId})}),t.$mp.data=Object.assign({},{$root:{l0:e}})},i=[]},"88e6":function(t,e,n){},"93f7":function(t,e,n){"use strict";n.r(e);var r,o=n("79dd"),i=n("545f");for(var u in i)0>["default"].indexOf(u)&&function(t){n.d(e,t,function(){return i[t]})}(u);n("28f6"),e.default=Object(n("f0c5").a)(i.default,o.b,o.c,!1,null,"1a09747c",null,!1,o.a,r).exports},a7e1:function(n,r,o){"use strict";Object.defineProperty(r,"__esModule",{value:!0}),r.default=void 0;var i,u=o("2708"),c=o("109e"),a=(o("4fcf"),o("231d")),f=(o("7bf7"),(i=o("4360"))&&i.__esModule,o("cf45"),o("26cb"));function s(t){return(s="function"==typeof Symbol&&"symbol"==e._(Symbol.iterator)?function(t){return void 0===t?"undefined":e._(t)}:function(t){return t&&"function"==typeof Symbol&&t.constructor===Symbol&&t!==Symbol.prototype?"symbol":void 0===t?"undefined":e._(t)})(t)}function l(){var e,n,r="function"==typeof Symbol?Symbol:{},o=r.iterator||"@@iterator",i=r.toStringTag||"@@toStringTag";function u(r,o,i,u){var f=Object.create((o&&t._(o.prototype,a)?o:a).prototype);return d(f,"_invoke",function(t,r,o){var i,u,a,f=0,s=o||[],l=!1,d={p:0,n:0,v:e,a:p,f:p.bind(e,4),d:function(t,n){return i=t,u=0,a=e,d.n=n,c}};function p(t,r){for(u=t,a=r,n=0;!l&&f&&!o&&n<s.length;n++){var o,i=s[n],p=d.p,b=i[2];t>3?(o=b===r)&&(a=i[(u=i[4])?5:(u=3,3)],i[4]=i[5]=e):i[0]<=p&&((o=t<2&&p<i[1])?(u=0,d.v=r,d.n=i[1]):p<b&&(o=t<3||i[0]>r||r>b)&&(i[4]=t,i[5]=r,d.n=b,u=0))}if(o||t>1)return c;throw l=!0,r}return function(o,s,b){if(f>1)throw TypeError("Generator is already running");for(l&&1===s&&p(s,b),u=s,a=b;(n=u<2?e:a)||!l;){i||(u?u<3?(u>1&&(d.n=-1),p(u,a)):d.n=a:d.v=a);try{if(f=2,i){if(u||(o="next"),n=i[o]){if(!(n=n.call(i,a)))throw TypeError("iterator result is not an object");if(!n.done)return n;a=n.value,u<2&&(u=0)}else 1===u&&(n=i.return)&&n.call(i),u<2&&(a=TypeError("The iterator does not provide a '"+o+"' method"),u=1);i=e}else if((n=(l=d.n<0)?a:t.call(r,d))!==c)break}catch(t){i=e,u=1,a=t}finally{f=1}}return{value:n,done:l}}}(r,i,u),!0),f}var c={};function a(){}function f(){}function s(){}n=Object.getPrototypeOf;var p=s.prototype=a.prototype=Object.create([][o]?n(n([][o]())):(d(n={},o,function(){return this}),n));function b(t){return Object.setPrototypeOf?Object.setPrototypeOf(t,s):(t.__proto__=s,d(t,i,"GeneratorFunction")),t.prototype=Object.create(p),t}return f.prototype=s,d(p,"constructor",s),d(s,"constructor",f),f.displayName="GeneratorFunction",d(s,i,"GeneratorFunction"),d(p),d(p,i,"Generator"),d(p,o,function(){return this}),d(p,"toString",function(){return"[object Generator]"}),(l=function(){return{w:u,m:b}})()}function d(t,e,n,r){var o=Object.defineProperty;try{o({},"",{})}catch(t){o=0}(d=function(t,e,n,r){function i(e,n){d(t,e,function(t){return this._invoke(e,n,t)})}e?o?o(t,e,{value:n,enumerable:!r,configurable:!r,writable:!r}):t[e]=n:(i("next",0),i("throw",1),i("return",2))})(t,e,n,r)}function p(t,e,n,r,o,i,u){try{var c=t[i](u),a=c.value}catch(t){return void n(t)}c.done?e(a):Promise.resolve(a).then(r,o)}function b(t,e){var n=Object.keys(t);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(t);e&&(r=r.filter(function(e){return Object.getOwnPropertyDescriptor(t,e).enumerable})),n.push.apply(n,r)}return n}function v(t){for(var e=1;e<arguments.length;e++){var n=null!=arguments[e]?arguments[e]:{};e%2?b(Object(n),!0).forEach(function(e){var r,o,i;r=t,o=e,i=n[e],(o=function(t){var e=function(t,e){if("object"!=s(t)||!t)return t;var n=t[Symbol.toPrimitive];if(void 0!==n){var r=n.call(t,e||"default");if("object"!=s(r))return r;throw TypeError("@@toPrimitive must return a primitive value.")}return("string"===e?String:Number)(t)}(t,"string");return"symbol"==s(e)?e:e+""}(o))in r?Object.defineProperty(r,o,{value:i,enumerable:!0,configurable:!0,writable:!0}):r[o]=i}):Object.getOwnPropertyDescriptors?Object.defineProperties(t,Object.getOwnPropertyDescriptors(n)):b(Object(n)).forEach(function(e){Object.defineProperty(t,e,Object.getOwnPropertyDescriptor(n,e))})}return t}r.default={mixins:[u.getTitleHeight],components:{"nav-bar":function(){o.e("components/Navbar").then((function(){return resolve(o("d178"))}).bind(null,o)).catch(o.oe)},InsetCircle:function(){o.e("components/InsetCircle").then((function(){return resolve(o("edee"))}).bind(null,o)).catch(o.oe)}},computed:v(v({},(0,f.mapGetters)(["userInfo"])),{},{logined:function(){return!!this.userInfo&&!!this.userInfo.userId}}),data:function(){return{lists:[]}},onLoad:function(t){var e,n=this;return(e=l().m(function t(){return l().w(function(t){for(;;)switch(t.n){case 0:if(n.logined){t.n=1;break}return t.n=1,(0,a.wxLogin)();case 1:return t.n=2,(0,c.getHumanityDetail)(456);case 2:n.lists=t.v.data;case 3:return t.a(2)}},t)}),function(){var t=this,n=arguments;return new Promise(function(r,o){var i=e.apply(t,n);function u(t){p(i,r,o,u,c,"next",t)}function c(t){p(i,r,o,u,c,"throw",t)}u(void 0)})})()},methods:{}}}},[["4b05","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/yingXing.js'});require("pagesGraph/yingXing.js");$gwx6_XC_6=function(_,_v,_n,_p,_s,_wp,_wl,$gwn,$gwl,$gwh,wh,$gstack,$gwrt,gra,grb,TestTest,wfor,_ca,_da,_r,_rz,_o,_oz,_1,_1z,_2,_2z,_m,_mz,nv_getDate,nv_getRegExp,nv_console,nv_parseInt,nv_parseFloat,nv_isNaN,nv_isFinite,nv_decodeURI,nv_decodeURIComponent,nv_encodeURI,nv_encodeURIComponent,$gdc,nv_JSON,_af,_gv,_ai,_grp,_gd,_gapi,$ixc,_ic,_w,_ev,_tsd){return function(path,global){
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
var z=__WXML_GLOBAL__.ops_set.$gwx6_XC_6 || [];
function gz$gwx6_XC_6_1(){
if( __WXML_GLOBAL__.ops_cached.$gwx6_XC_6_1)return __WXML_GLOBAL__.ops_cached.$gwx6_XC_6_1
__WXML_GLOBAL__.ops_cached.$gwx6_XC_6_1=[];
(function(z){var a=11;function Z(ops){z.push(ops)}
Z([3,'safe-operate-container data-v-ae94f544'])
Z([3,'__l'])
Z([3,'data-v-ae94f544'])
Z([[7],[3,'navHeight']])
Z([3,'772f5baf-1'])
Z(z[1])
Z(z[2])
Z([[7],[3,'swiperList']])
Z([3,'772f5baf-2'])
Z([3,'info-box _div data-v-ae94f544'])
Z([[2,'&&'],[[6],[[7],[3,'info']],[3,'appId']],[[6],[[7],[3,'info']],[3,'path']]])
Z([3,'index'])
Z([3,'item'])
Z([[7],[3,'nameArr']])
Z([3,'*this'])
Z([[2,'!=='],[[7],[3,'index']],[[2,'-'],[[6],[[7],[3,'nameArr']],[3,'length']],[1,1]]])
Z(z[1])
Z(z[2])
Z([3,'772f5baf-3'])
Z([[4],[[5],[1,'default']]])
Z(z[1])
Z(z[2])
Z([[6],[[7],[3,'info']],[3,'styleTitle']])
Z([[6],[[7],[3,'info']],[3,'voiceDuration']])
Z([[6],[[7],[3,'info']],[3,'voiceFile']])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-4'],[1,',']],[1,'772f5baf-3']])
Z([3,'introduce _div data-v-ae94f544'])
Z(z[1])
Z(z[2])
Z([1,2])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-5'],[1,',']],[1,'772f5baf-3']])
Z(z[19])
Z([[2,'==='],[[6],[[7],[3,'tabs']],[3,'length']],[1,1]])
Z([[7],[3,'showLuckHead']])
Z(z[1])
Z(z[2])
Z([[6],[[7],[3,'luckyHead']],[3,'img']])
Z([[6],[[7],[3,'luckyHead']],[3,'title']])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-6'],[1,',']],[1,'772f5baf-5']])
Z(z[1])
Z(z[2])
Z([[6],[[6],[[7],[3,'tabs']],[1,0]],[3,'describes']])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-7'],[1,',']],[1,'772f5baf-5']])
Z(z[33])
Z(z[1])
Z(z[2])
Z(z[36])
Z(z[37])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-8'],[1,',']],[1,'772f5baf-5']])
Z(z[1])
Z(z[2])
Z([[6],[[6],[[7],[3,'tabs']],[[7],[3,'tabIndex']]],[3,'describes']])
Z([[2,'+'],[[2,'+'],[1,'772f5baf-9'],[1,',']],[1,'772f5baf-5']])
Z([[2,'!'],[[7],[3,'showLuckHead']]])
Z([[7],[3,'info']])
Z(z[1])
Z([3,'__e'])
Z(z[56])
Z(z[2])
Z([[4],[[5],[[5],[[4],[[5],[[5],[1,'^handleLike']],[[4],[[5],[[4],[[5],[1,'onLike']]]]]]]],[[4],[[5],[[5],[1,'^handleCollect']],[[4],[[5],[[4],[[5],[1,'onCollect']]]]]]]]])
Z(z[54])
Z([3,'772f5baf-10'])
})(__WXML_GLOBAL__.ops_cached.$gwx6_XC_6_1);return __WXML_GLOBAL__.ops_cached.$gwx6_XC_6_1
}
__WXML_GLOBAL__.ops_set.$gwx6_XC_6=z;
__WXML_GLOBAL__.ops_init.$gwx6_XC_6=true;
var x=['./pagesGraph/yxDetail.wxml'];d_[x[0]]={}
var m0=function(e,s,r,gg){
var z=gz$gwx6_XC_6_1()
var x5=_n('view')
_rz(z,x5,'class',0,e,s,gg)
var f7=_mz(z,'nav-bar',['bind:__l',1,'class',1,'height',2,'vueId',3],[],e,s,gg)
_(x5,f7)
var c8=_mz(z,'banner-swiper',['bind:__l',5,'class',1,'list',2,'vueId',3],[],e,s,gg)
_(x5,c8)
var h9=_n('view')
_rz(z,h9,'class',9,e,s,gg)
var o0=_v()
_(h9,o0)
if(_oz(z,10,e,s,gg)){o0.wxVkey=1
}
var cAB=_v()
_(h9,cAB)
var oBB=function(aDB,lCB,tEB,gg){
var bGB=_v()
_(tEB,bGB)
if(_oz(z,15,aDB,lCB,gg)){bGB.wxVkey=1
}
bGB.wxXCkey=1
return tEB
}
cAB.wxXCkey=2
_2z(z,13,oBB,e,s,gg,cAB,'item','index','*this')
var oHB=_mz(z,'border-box',['bind:__l',16,'class',1,'vueId',2,'vueSlots',3],[],e,s,gg)
var xIB=_mz(z,'voice',['bind:__l',20,'class',1,'des',2,'time',3,'voiceFile',4,'vueId',5],[],e,s,gg)
_(oHB,xIB)
var oJB=_n('view')
_rz(z,oJB,'class',26,e,s,gg)
var cLB=_mz(z,'border-box',['bind:__l',27,'class',1,'type',2,'vueId',3,'vueSlots',4],[],e,s,gg)
var hMB=_v()
_(cLB,hMB)
if(_oz(z,32,e,s,gg)){hMB.wxVkey=1
var oNB=_v()
_(hMB,oNB)
if(_oz(z,33,e,s,gg)){oNB.wxVkey=1
var cOB=_mz(z,'introduce-head',['bind:__l',34,'class',1,'img',2,'title',3,'vueId',4],[],e,s,gg)
_(oNB,cOB)
}
var oPB=_mz(z,'u-parse',['bind:__l',39,'class',1,'content',2,'vueId',3],[],e,s,gg)
_(hMB,oPB)
oNB.wxXCkey=1
oNB.wxXCkey=3
}
else{hMB.wxVkey=2
var lQB=_v()
_(hMB,lQB)
if(_oz(z,43,e,s,gg)){lQB.wxVkey=1
var aRB=_mz(z,'introduce-head',['bind:__l',44,'class',1,'img',2,'title',3,'vueId',4],[],e,s,gg)
_(lQB,aRB)
}
var tSB=_mz(z,'u-parse',['bind:__l',49,'class',1,'content',2,'vueId',3],[],e,s,gg)
_(hMB,tSB)
lQB.wxXCkey=1
lQB.wxXCkey=3
}
hMB.wxXCkey=1
hMB.wxXCkey=3
hMB.wxXCkey=3
_(oJB,cLB)
var fKB=_v()
_(oJB,fKB)
if(_oz(z,53,e,s,gg)){fKB.wxVkey=1
}
fKB.wxXCkey=1
_(oHB,oJB)
_(h9,oHB)
o0.wxXCkey=1
_(x5,h9)
var o6=_v()
_(x5,o6)
if(_oz(z,54,e,s,gg)){o6.wxVkey=1
var eTB=_mz(z,'operate-btn',['bind:__l',55,'bind:handleCollect',1,'bind:handleLike',2,'class',3,'data-event-opts',4,'operateData',5,'vueId',6],[],e,s,gg)
_(o6,eTB)
}
o6.wxXCkey=1
o6.wxXCkey=3
_(r,x5)
return r
}
e_[x[0]]={f:m0,j:[],i:[],ti:[],ic:[]}
if(path&&e_[path]){
return function(env,dd,global){$gwxc=0;var root={"tag":"wx-page"};root.children=[]
;g="$gwx6_XC_6";var main=e_[path].f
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
}(__g.a,__g.b,__g.c,__g.d,__g.e,__g.f,__g.g,__g.h,__g.i,__g.j,__g.k,__g.l,__g.m,__g.n,__g.o,__g.p,__g.q,__g.r,__g.s,__g.t,__g.u,__g.v,__g.w,__g.x,__g.y,__g.z,__g.A,__g.B,__g.C,__g.D,__g.E,__g.F,__g.G,__g.H,__g.I,__g.J,__g.K,__g.L,__g.M,__g.N,__g.O,__g.P,__g.Q,__g.R,__g.S,__g.T,__g.U,__g.V,__g.W,__g.X,__g.Y,__g.Z,__g.aa);if(__vd_version_info__.delayedGwx||false)$gwx6_XC_6();	if (__vd_version_info__.delayedGwx) __wxAppCode__['pagesGraph/yxDetail.wxml'] = [$gwx6_XC_6, './pagesGraph/yxDetail.wxml'];else __wxAppCode__['pagesGraph/yxDetail.wxml'] = $gwx6_XC_6( './pagesGraph/yxDetail.wxml' );
	;__wxRoute = "pagesGraph/yxDetail";__wxRouteBegin = true;__wxAppCurrentFile__="pagesGraph/yxDetail.js";define("pagesGraph/yxDetail.js",function(require,module,exports,window,document,frames,self,location,navigator,localStorage,history,Caches,screen,alert,confirm,prompt,XMLHttpRequest,WebSocket,Reporter,webkit,WeixinJSCore){
"use strict";Object.defineProperty(exports,"__esModule",{value:!0});var n=require("../@swc/runtime/_instanceof");require("./common/vendor.js"),(global.webpackJsonp=global.webpackJsonp||[]).push([["pagesGraph/yxDetail"],{"0096":function(n,t,e){"use strict";e.r(t);var r,o=e("9890"),i=e("e63b");for(var a in i)0>["default"].indexOf(a)&&function(n){e.d(t,n,function(){return i[n]})}(a);e("3ec8"),t.default=Object(e("f0c5").a)(i.default,o.b,o.c,!1,null,"ae94f544",null,!1,o.a,r).exports},"2fd6":function(n,t,e){},"3ec8":function(n,t,e){"use strict";var r=e("2fd6");e.n(r).a},9890:function(n,t,e){"use strict";e.d(t,"b",function(){return o}),e.d(t,"c",function(){return i}),e.d(t,"a",function(){return r});var r={uParse:function(){return Promise.all([e.e("common/vendor"),e.e("node-modules/uview-ui/components/u-parse/u-parse")]).then(e.bind(null,"98ef"))}},o=function(){this.$createElement;var n=(this._self._c,this.info.name.split("")),t=this.showLuckHead?null:this.$img("humanity/ruins/ruins-lucky-lines.png");this.$mp.data=Object.assign({},{$root:{g0:n,m0:t}})},i=[]},e0da:function(t,e,r){"use strict";(function(t){Object.defineProperty(e,"__esModule",{value:!0}),e.default=void 0;var o=r("2708"),i=r("109e"),a=r("4fcf");function u(){var t,e,r="function"==typeof Symbol?Symbol:{},o=r.iterator||"@@iterator",i=r.toStringTag||"@@toStringTag";function a(r,o,i,a){var u=Object.create((o&&n._(o.prototype,f)?o:f).prototype);return c(u,"_invoke",function(n,r,o){var i,a,u,c=0,f=o||[],l=!1,d={p:0,n:0,v:t,a:h,f:h.bind(t,4),d:function(n,e){return i=n,a=0,u=t,d.n=e,s}};function h(n,r){for(a=n,u=r,e=0;!l&&c&&!o&&e<f.length;e++){var o,i=f[e],h=d.p,p=i[2];n>3?(o=p===r)&&(u=i[(a=i[4])?5:(a=3,3)],i[4]=i[5]=t):i[0]<=h&&((o=n<2&&h<i[1])?(a=0,d.v=r,d.n=i[1]):h<p&&(o=n<3||i[0]>r||r>p)&&(i[4]=n,i[5]=r,d.n=p,a=0))}if(o||n>1)return s;throw l=!0,r}return function(o,f,p){if(c>1)throw TypeError("Generator is already running");for(l&&1===f&&h(f,p),a=f,u=p;(e=a<2?t:u)||!l;){i||(a?a<3?(a>1&&(d.n=-1),h(a,u)):d.n=u:d.v=u);try{if(c=2,i){if(a||(o="next"),e=i[o]){if(!(e=e.call(i,u)))throw TypeError("iterator result is not an object");if(!e.done)return e;u=e.value,a<2&&(a=0)}else 1===a&&(e=i.return)&&e.call(i),a<2&&(u=TypeError("The iterator does not provide a '"+o+"' method"),a=1);i=t}else if((e=(l=d.n<0)?u:n.call(r,d))!==s)break}catch(n){i=t,a=1,u=n}finally{c=1}}return{value:e,done:l}}}(r,i,a),!0),u}var s={};function f(){}function l(){}function d(){}e=Object.getPrototypeOf;var h=d.prototype=f.prototype=Object.create([][o]?e(e([][o]())):(c(e={},o,function(){return this}),e));function p(n){return Object.setPrototypeOf?Object.setPrototypeOf(n,d):(n.__proto__=d,c(n,i,"GeneratorFunction")),n.prototype=Object.create(h),n}return l.prototype=d,c(h,"constructor",d),c(d,"constructor",l),l.displayName="GeneratorFunction",c(d,i,"GeneratorFunction"),c(h),c(h,i,"Generator"),c(h,o,function(){return this}),c(h,"toString",function(){return"[object Generator]"}),(u=function(){return{w:a,m:p}})()}function c(n,t,e,r){var o=Object.defineProperty;try{o({},"",{})}catch(n){o=0}(c=function(n,t,e,r){function i(t,e){c(n,t,function(n){return this._invoke(t,e,n)})}t?o?o(n,t,{value:e,enumerable:!r,configurable:!r,writable:!r}):n[t]=e:(i("next",0),i("throw",1),i("return",2))})(n,t,e,r)}function s(n){return function(n){if(Array.isArray(n))return f(n)}(n)||function(n){if("u">typeof Symbol&&null!=n[Symbol.iterator]||null!=n["@@iterator"])return Array.from(n)}(n)||function(n){if(n){if("string"==typeof n)return f(n,void 0);var t=({}).toString.call(n).slice(8,-1);return"Object"===t&&n.constructor&&(t=n.constructor.name),"Map"===t||"Set"===t?Array.from(n):"Arguments"===t||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t)?f(n,void 0):void 0}}(n)||function(){throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.")}()}function f(n,t){(null==t||t>n.length)&&(t=n.length);for(var e=0,r=Array(t);e<t;e++)r[e]=n[e];return r}function l(n,t,e,r,o,i,a){try{var u=n[i](a),c=u.value}catch(n){return void e(n)}u.done?t(c):Promise.resolve(c).then(r,o)}function d(n){return function(){var t=this,e=arguments;return new Promise(function(r,o){var i=n.apply(t,e);function a(n){l(i,r,o,a,u,"next",n)}function u(n){l(i,r,o,a,u,"throw",n)}a(void 0)})}}e.default={mixins:[o.getTitleHeight],components:{"nav-bar":function(){r.e("components/Navbar").then((function(){return resolve(r("d178"))}).bind(null,r)).catch(r.oe)},"banner-swiper":function(){r.e("components/BannerSwiper").then((function(){return resolve(r("37c1"))}).bind(null,r)).catch(r.oe)},"border-box":function(){r.e("components/BorderBox").then((function(){return resolve(r("5a16"))}).bind(null,r)).catch(r.oe)},"operate-btn":function(){r.e("components/OperateBtn").then((function(){return resolve(r("0ff5"))}).bind(null,r)).catch(r.oe)},IntroduceHead:function(){r.e("components/IntroduceHead").then((function(){return resolve(r("e6aa"))}).bind(null,r)).catch(r.oe)},Voice:function(){Promise.all([r.e("common/vendor"),r.e("components/Voice")]).then((function(){return resolve(r("5e14"))}).bind(null,r)).catch(r.oe)}},data:function(){return{swiperList:[],info:{},tabIndex:0,showLuckHead:!1,luckyHead:{title:"",img:""},shareStatus:!1,showBy:null}},computed:{tabs:function(){var n;return(null==(n=this.info)?void 0:n.appStyleOneDetailsVoList)||[]},nameArr:function(){var n;return null!=(n=this.info)&&n.name?this.info.name.split(""):[]},titleBg:function(){return 0===this.nameArr.length?"":this.nameArr.length<=4?this.$img("humanity/zen/rect2.png"):this.$img("humanity/zen/rect1.png")}},onLoad:function(n){var t=this;return d(u().m(function e(){var r,o,c,f;return u().w(function(e){for(;;)switch(e.n){case 0:return n.luckyHead&&(t.luckyHead=JSON.parse(n.luckyHead||"{}"),t.showLuckHead=!0),e.n=1,(0,i.getDetailPage)(n.id);case 1:t.info=o=void 0===(r=e.v.data)?[]:r,c=[],c=((null==o?void 0:o.appStyleOneAlbumVoList)||[]).map(function(n){return t.$backImg(n.url)}),f=(f=null!=o&&o.videoFile?o.videoFile.split(","):[]).map(function(n){return{url:t.$backImg(n),"play-btn-position":"center","show-progress":!0,"show-fullscreen-btn":!0,"object-fit":"cover","show-center-play-btn":!1,controls:!1}}),c=[].concat(s(c),s(f)),t.swiperList=(0,a.cloneDeep)(c);case 2:return e.a(2)}},e)}))()},onShow:function(){var n=this;this.shareStatus&&this.$share().then(function(){n.shareStatus=!1})},methods:{goOut:function(){this.info.appId&&this.info.path&&wx.navigateToMiniProgram({appId:this.info.appId,path:this.info.path})},setIndex:function(n){this.tabIndex!==n&&(this.tabIndex=n)},onLike:function(){var n=this;return d(u().m(function e(){var r,o;return u().w(function(e){for(;;)switch(e.n){case 0:return r={styleOneId:n.info.styleOneId,likeAddress:"".concat(t.$u.page(),"?id=").concat(n.info.humanitiesId),type:n.info.likeOrNot?2:1},e.n=1,(0,i.likeHumanities)(r);case 1:o=e.v.data,n.info.likeCount=o,n.info.likeOrNot=!n.info.likeOrNot;case 2:return e.a(2)}},e)}))()},onCollect:function(){var n=this;return d(u().m(function e(){var r,o;return u().w(function(e){for(;;)switch(e.n){case 0:return r={collectionId:n.info.styleOneId,collectionUrl:"".concat(t.$u.page(),"?id=").concat(n.info.humanitiesId),type:n.info.collectOrNot?2:1},e.n=1,(0,i.collectHumanities)(r);case 1:o=e.v.data,n.info.collectionCount=o,n.info.collectOrNot=!n.info.collectOrNot;case 2:return e.a(2)}},e)}))()}},onShareAppMessage:function(){return(0,i.shareHumanities)({styleOneId:this.info.styleOneId}),this.shareStatus=!0,{title:this.info.name,path:"".concat(t.$u.page(),"?id=").concat(this.info.humanitiesId)}}}}).call(this,r("543d").default)},e63b:function(n,t,e){"use strict";e.r(t);var r=e("e0da"),o=e.n(r);for(var i in r)0>["default"].indexOf(i)&&function(n){e.d(t,n,function(){return r[n]})}(i);t.default=o.a},ef1f:function(n,t,e){"use strict";(function(n){e("6cdc"),r(e("66fd"));var t=r(e("0096"));function r(n){return n&&n.__esModule?n:{default:n}}wx.__webpack_require_UNI_MP_PLUGIN__=e,n(t.default)}).call(this,e("543d").createPage)}},[["ef1f","common/runtime","common/vendor"]]]);
},{isPage:true,isComponent:true,currentFile:'pagesGraph/yxDetail.js'});require("pagesGraph/yxDetail.js");