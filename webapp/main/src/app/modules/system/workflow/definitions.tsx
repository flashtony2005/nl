import React, { useContext } from 'react';
import { Divider, Menu } from 'antd';
import { Context, select, componenProps } from './reducer';

export const Definitions = ({ state }: componenProps) => {
  const dispatch = useContext(Context);
  const { definitions = [] } = state;

  return (
    <div>
      <h4>工作流清单</h4>
      <Divider className="border-success" />
      <Menu>
        {definitions.map(def => (
          <Menu.Item key={def.key} onClick={() => select(dispatch, def)}>
            {def.name}
          </Menu.Item>
        ))}
      </Menu>
    </div>
  );
};

export default Definitions;
