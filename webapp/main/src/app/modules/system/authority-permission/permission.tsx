import React, { useContext } from 'react';
import { Divider, List } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Context, showPermissionDialog, StateType } from 'app/modules/system/authority-permission/reducer';
import { Button } from 'reactstrap';
import PermissionDialog from './permission-dialog';

export const Permission = () => {
  const { state, dispatch } = useContext(Context);
  const { permission = [], selected } = state as StateType;

  return (
    <div>
      <h4>
        接口权限
        {selected ? (
          <Button
            color="primary"
            size="sm"
            className="ml-3"
            style={{ marginTop: -12 }}
            onClick={() => showPermissionDialog(dispatch, true)}
          >
            编辑
          </Button>
        ) : null}
      </h4>
      <Divider className="border-info" />
      <List
        dataSource={permission}
        rowKey="id"
        renderItem={item => (
          <List.Item>
            <List.Item.Meta
              title={
                <>
                  <FontAwesomeIcon icon="check" style={{ marginRight: '.5rem' }} className="text-success" />
                  {item.name}
                </>
              }
              description={item.config}
            />
          </List.Item>
        )}
      />
      <PermissionDialog />
    </div>
  );
};

export default Permission;
