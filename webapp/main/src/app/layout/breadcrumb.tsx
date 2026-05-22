import React from 'react';
import { Breadcrumb as Bc } from 'react-infosys';

interface IPros {
  style?: any;
}

export const Breadcrumb = (props: IPros) => {
  return <Bc style={props.style} />;
};

export default Breadcrumb;
