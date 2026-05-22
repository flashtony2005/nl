import React, { useContext, useState } from 'react';
import { List, Checkbox, Tabs } from 'antd';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Context, showMenuDialog, saveMenu, StateType } from './reducer';

export const MenuDialog = () => {
  const { state, dispatch } = useContext(Context);
  const { menu = [], allMenu = [], allSubsystem = [], menuDialogVisible, selected } = state as StateType;
  const [checked, setChecked] = useState(menu);

  const handleChange = checkedValue => setChecked(checkedValue);

  const handleClose = () => showMenuDialog(dispatch, false);

  const handleOpen = () => setChecked(menu.map(m => m.id));

  const handleSave = () => saveMenu(dispatch, selected, checked);

  return (
    <Modal isOpen={menuDialogVisible} toggle={handleClose} onOpened={handleOpen} backdrop="static">
      <ModalHeader toggle={handleClose}>编辑角色菜单权限</ModalHeader>
      <ModalBody>
        <Checkbox.Group value={checked} onChange={handleChange} style={{ width: '100%' }}>
          <Tabs tabPosition="left">
            {allSubsystem.map(subsystem => (
              <Tabs.TabPane forceRender tab={subsystem.text} key={subsystem.id}>
                <div style={{ height: 500, overflowY: 'auto' }}>
                  <List
                    dataSource={allMenu.filter(m => m.systemId === subsystem.id)}
                    rowKey="id"
                    renderItem={item => {
                      const { parentId, text, id } = item;
                      const style: any = {};
                      let comp;
                      if (parentId) {
                        style.paddingLeft = '1rem';
                        comp = <Checkbox value={id}>{text}</Checkbox>;
                      } else {
                        style.fontWeight = 'bold';
                        comp = text;
                      }
                      return <List.Item style={style}>{comp}</List.Item>;
                    }}
                  />
                </div>
              </Tabs.TabPane>
            ))}
          </Tabs>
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

export default MenuDialog;
