import './header.scss';

import React, { useEffect, useState } from 'react';
import { DevRibbon, useAuth, HeaderMenu, MenuType, useProfile, AuthConfig, Storage, AUTH_TOKEN_KEY } from 'react-infosys';
import { Dropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import UserInfo from './user-info';
import ChangePassword from './change-password';
//import img23 from '/assets/index/23.png';
import { sortBy } from 'lodash';

const Home: MenuType = {
  id: '99',
  text: '主页',
  url: '/main',
  sort: '1',
};
export const Header = props => {
  const { authentication, account, logout } = useAuth();
  const { profile } = useProfile();
  const [dataSource, setDataSource] = useState([Home]);
  const { isAuthenticated } = authentication;
  const [isOpen, setOpen] = useState(false);
  const history = useHistory();
  const [userOpen, setUserOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const token = Storage.session.get(AUTH_TOKEN_KEY) || Storage.local.get(AUTH_TOKEN_KEY);
  const Edu: MenuType = {
    id: '98',
    text: '在线教育',
    url: `/edu/web/oauth2/sso?token=${token}`,
    target: '_blank',
    sort: '100',
  };
  const Report: MenuType = {
    id: '100',
    text: '报表管理',
    url: `/modules/report`,
    sort: '80',
  };
  useEffect(() => {
    if (isAuthenticated) {
      axios.get('system/api/menu/header').then(res => {
        setDataSource(sortBy([Home, ...res.data], o => o.sort));
      });
    }
  }, [isAuthenticated]);

  const onMenuClick = menuItem => {
    // console.log(menuItem);
  };

  const handleUserInfo = () => {
    setUserOpen(true);
  };

  const handleChangePassword = () => {
    setPasswordOpen(true);
  };

  const handleLogout = async () => {
    try {
      await axios.get('system/api/account/logout');
      await axios.get('uaa/sso/logout');
    } finally {
      logout();
      history.push(AuthConfig.defaultLoginUrl);
    }
  };

  return (
    <>
      <div id="system-header">
        <DevRibbon isInProduction={profile.inProduction} ribbonEnv={profile.ribbonEnv} />
        <div className="logo">真珠体育</div>
        <HeaderMenu dataSource={dataSource} onClick={onMenuClick} theme="dark" />
      </div>
      <Dropdown isOpen={isOpen} toggle={() => setOpen(prevState => !prevState)} size="sm">
        <DropdownToggle color="primary" caret tag="div">
          {/*<img src={img23} alt={`${account.username}的个人信息`} />*/}
          <span style={{ color: '#ffffff', marginLeft: '10px' }}>{account.username}</span>
        </DropdownToggle>
        <DropdownMenu right>
          <DropdownItem header>{account.username}</DropdownItem>
          <DropdownItem onClick={handleUserInfo}>用户信息</DropdownItem>
          <DropdownItem onClick={handleChangePassword}>修改密码</DropdownItem>
          <DropdownItem divider />
          <DropdownItem onClick={handleLogout}>退出登录</DropdownItem>
        </DropdownMenu>
      </Dropdown>
      <UserInfo isOpen={userOpen} onClose={() => setUserOpen(false)} />
      <ChangePassword isOpen={passwordOpen} onClose={() => setPasswordOpen(false)} />
    </>
  );
};

export default Header;
