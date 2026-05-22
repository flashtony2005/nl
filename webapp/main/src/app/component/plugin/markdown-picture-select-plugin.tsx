import React, { useRef } from 'react';
import { PictureFilled } from '@ant-design/icons';
import { PluginProps } from 'react-markdown-editor-lite';
import PicturesWall from './picture-select-dialog';

export const PictureSelectPlugin = (props: PluginProps) => {
  const pictureWall = useRef<{ show: () => void; hide: () => void }>();

  const handleClick = () => pictureWall.current.show();

  const onSelect = item => {
    props.editor.insertText(`![${item.name}](${item.url})`, true);
    pictureWall.current.hide();
  };

  return (
    <>
      <span className="button" title="插入素材" onClick={handleClick}>
        <PictureFilled />
      </span>
      <PicturesWall ref={pictureWall} onSelect={onSelect} config={props.config} />
    </>
  );
};
// 如果需要的话，可以在这里定义默认选项
PictureSelectPlugin.defaultConfig = {};
PictureSelectPlugin.align = 'left';
PictureSelectPlugin.pluginName = 'picture-select';

export default PictureSelectPlugin;
