import { useMenu } from 'react-infosys';
import { getMenus } from './sider';

export const useNavigate = () => {
  const { setHeaderMenu, setSiderMenu } = useMenu();
  return {
    async goto(headerId: string, siderId?: string) {
      setHeaderMenu({ id: headerId });
      if (siderId) {
        const menus = await getMenus(headerId);
        setSiderMenu({ id: siderId, menus });
      }
    },
  };
};
