import React, { useEffect, useReducer } from 'react';
import { Row, Col } from 'antd';
import { Context, reducer, initialState, init } from './reducer';
import Authoritys from './authority';
import Menus from './menu';
import Permissions from './permission';

const AuthorityPermission = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    init(dispatch);
  }, []);

  return (
    <Context.Provider value={{ state, dispatch }}>
      <div>
        <Row gutter={16}>
          <Col span={6}>
            <Authoritys />
          </Col>
          <Col span={9}>
            <Menus />
          </Col>
          <Col span={9}>
            <Permissions />
          </Col>
        </Row>
      </div>
    </Context.Provider>
  );
};

export default AuthorityPermission;
