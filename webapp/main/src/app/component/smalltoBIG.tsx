import React from 'react';

export const smalltoBIG = n => {
  let unit = '京亿万仟佰拾兆万仟佰拾亿仟佰拾万仟佰拾元角分',
    str = '';
  const head = n < 0 ? '负' : '';
  n = Math.abs(n);
  n += '00';
  const p = n.indexOf('.');
  if (p >= 0) n = n.substring(0, p) + n.substr(p + 1, 2);
  unit = unit.substr(unit.length - n.length);
  for (let i = 0; i < n.length; i++) str += '零壹贰叁肆伍陆柒捌玖'.charAt(n.charAt(i)) + unit.charAt(i);
  const str1 =
    head +
    str
      .replace(/零(仟|佰|拾|角)/g, '零')
      .replace(/(零)+/g, '零')
      .replace(/零(兆|万|亿|元)/g, '$1')
      .replace(/(兆|亿)万/g, '$1')
      .replace(/(京|兆)亿/g, '$1')
      .replace(/(京)兆/g, '$1')
      .replace(/(京|兆|亿|仟|佰|拾)(万?)(.)仟/g, '$1$2$3仟')
      .replace(/^元零?|零分/g, '')
      .replace(/(元|角)$/g, '$1整');
  return str1 === '分' ? '' : str1;
};

export const SmalltoBIG = ({ num }: { num: number }) => {
  return <span>{smalltoBIG(num)}</span>;
};

export default SmalltoBIG;
