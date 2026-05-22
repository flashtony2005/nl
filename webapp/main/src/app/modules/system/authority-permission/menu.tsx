import React, { useContext } from 'react';
import { List, Divider } from 'antd';
import { Button } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { StateType, Context, showMenuDialog } from './reducer';
import MenuDialog from './menu-dialog';

export const Menu = () => {
  const { state, dispatch } = useContext(Context);
  const { menu = [], selected } = state as StateType;

  return (
    <div>
      <h4>
        菜单权限
        {selected ? (
          <Button color="primary" size="sm" className="ml-3" style={{ marginTop: -12 }} onClick={() => showMenuDialog(dispatch, true)}>
            编辑
          </Button>
        ) : null}
      </h4>
      <Divider className="border-info" />
      <List
        dataSource={menu}
        rowKey="id"
        renderItem={item => {
          const { parentId, text } = item;
          const style: any = {};
          let icon = null;
          if (parentId) {
            style.textIndent = '1rem';
            icon = <FontAwesomeIcon icon="check" className="text-success mr-1" />;
          } else {
            style.fontWeight = 'bold';
          }
          return (
            <List.Item style={style}>
              {icon}
              {text}
            </List.Item>
          );
        }}
      />
      <MenuDialog />
    </div>
  );
};

export default Menu;
