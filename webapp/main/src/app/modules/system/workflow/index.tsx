import React, { useEffect, useReducer } from 'react';
import { Row, Col } from 'antd';
import { Context, init, initialState, reducer } from './reducer';
import Diagram from './diagram';
import Definitions from './definitions';

export const Workflow = props => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    init(dispatch);
  }, []);

  return (
    <Context.Provider value={dispatch}>
      <div>
        <Row gutter={16}>
          <Col span={6}>
            <Definitions state={state} />
          </Col>
          <Col span={18}>
            <Diagram state={state} />
          </Col>
        </Row>
      </div>
    </Context.Provider>
  );
};

export default Workflow;
