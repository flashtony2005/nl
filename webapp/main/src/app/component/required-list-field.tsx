import React from 'react';
import lodash from 'lodash';

interface RequiredListFieldProps {
  record: any;
  value: any;
  children: JSX.Element | JSX.Element[];
}

const errorClassName = 'ant-form-item-has-error';

export const RequiredListField = (props: RequiredListFieldProps) => {
  const getClassName = () => {
    const { value, record } = props;
    if (!value && !lodash.isEmpty(record)) return errorClassName;
    return null;
  };

  return <div className={getClassName()}>{props.children}</div>;
};

export default RequiredListField;
