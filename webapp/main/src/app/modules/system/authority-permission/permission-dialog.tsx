import React, { useContext, useState } from 'react';
import { List, Checkbox, Row, Col } from 'antd';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Context, showPermissionDialog, savePermission, StateType } from './reducer';

export const PermissionDialog = () => {
  const { state, dispatch } = useContext(Context);
  const { permission = [], allPermission = [], permissionDialogVisible, selected } = state as StateType;
  const [checked, setChecked] = useState(permission);

  const handleChange = checkedValue => setChecked(checkedValue);

  const handleClose = () => showPermissionDialog(dispatch, false);

  const handleOpen = () => setChecked(permission.map(m => m.id));

  const handleSave = () => savePermission(dispatch, selected, checked);

  return (
    <Modal isOpen={permissionDialogVisible} toggle={handleClose} onOpened={handleOpen} backdrop="static">
      <ModalHeader toggle={handleClose}>编辑角色接口权限</ModalHeader>
      <ModalBody>
        <Checkbox.Group value={checked} onChange={handleChange} style={{ width: '100%' }}>
          <List
            dataSource={allPermission}
            rowKey="id"
            renderItem={item => (
              <List.Item>
                <Row style={{ width: '100%' }}>
                  <Col span={8}>
                    <Checkbox value={item.id}>{item.name}</Checkbox>
                  </Col>
                  <Col span={16} className="text-right text-muted">
                    {item.config}
                  </Col>
                </Row>
              </List.Item>
            )}
          />
        </Checkbox.Group>
      </ModalBody>
      <ModalFooter>
        <Button color="primary" onClick={handleSave}>
          <FontAwesomeIcon icon="save" />
          &nbsp;保存
        </Button>
        <Button color="secondary" onClick={handleClose}>
          取消
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default PermissionDialog;
