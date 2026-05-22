import React, { useContext } from 'react';
import { Divider, Menu } from 'antd';
import { Context, select, StateType } from './reducer';

export const Authority = () => {
  const { state, dispatch } = useContext(Context);
  const { authority = [] } = state as StateType;

  return (
    <div>
      <h4>角色清单</h4>
      <Divider className="border-success" />
      <Menu>
        {authority.map(auth => (
          <Menu.Item key={auth.name} onClick={() => select(dispatch, auth)}>
            {auth.description}
          </Menu.Item>
        ))}
      </Menu>
    </div>
  );
};

export default Authority;
