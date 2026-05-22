import React, { useEffect, useState, useMemo } from 'react';
import { useAuth, SiderMenu, useApp } from 'react-infosys';
import axios from 'axios';

export const getMenus = async headerId => {
  const res = await axios.get(`system/api/menu/sider/${headerId}`);
  return res.data;
};

export const Sider = props => {
  const { authentication } = useAuth();
  const [dataSource, setDataSource] = useState([]);
  const { isAuthenticated } = authentication;
  const { app } = useApp();

  useEffect(() => {
    if (isAuthenticated && app.currentHeader) {
      getMenus(app.currentHeader.id).then(data => setDataSource(data));
    }
  }, [isAuthenticated, app.currentHeader]);

  const onMenuClick = menuItem => {
    // console.warn(menuItem);
  };

  const menu = useMemo(() => {
    if (isAuthenticated) {
      return <SiderMenu dataSource={dataSource} onClick={onMenuClick} theme="dark" style={{ height: '100%', borderRight: 0 }} />;
    } else {
      return null;
    }
  }, [isAuthenticated, dataSource]);

  return <div>{menu}</div>;
};

export default Sider;
